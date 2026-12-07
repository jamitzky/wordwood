"""Exercise the local-only speech adapter using a deterministic browser voice double.
Real acoustic quality depends on installed system voices and is not asserted here."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json,os,shutil
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
EDITIONS=json.loads((ROOT/'editions.json').read_text(encoding='utf-8'))['editions']
MOCK=r"""
window.wwSpoken=[];
window.wwVoices=[];
window.wwFail=false;
const fake=new EventTarget();
let timer;
fake.getVoices=()=>window.wwVoices;
fake.cancel=()=>clearTimeout(timer);
fake.speak=u=>{
  window.wwSpoken.push({text:u.text,lang:u.lang,voice:u.voice.voiceURI,local:u.voice.localService,rate:u.rate});
  timer=setTimeout(()=>{if(window.wwFail)u.onerror?.({error:'synthesis-failed'});else u.onend?.()},70);
};
Object.defineProperty(window,'speechSynthesis',{value:fake});
Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}}});
window.wwSetVoices=v=>{window.wwVoices=v;fake.dispatchEvent(new Event('voiceschanged'))};
"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'])
    for e in EDITIONS:
        with TemporaryDirectory() as tmp:
            file=Path(tmp)/e['file'];shutil.copyfile(ROOT/'dist'/e['file'],file)
            context=browser.new_context(offline=True,viewport={'width':360,'height':640})
            p=context.new_page();errors=[];requests=[]
            p.on('pageerror',lambda err:errors.append(str(err)))
            context.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
            p.add_init_script(MOCK);p.goto(file.as_uri(),wait_until='load')
            p.evaluate("prefs.fireworks=false;changeGUI('de');Campaign.settings()")
            settings=p.locator('[data-plugin-settings="speech"]')
            assert settings.count()==1
            demo=settings.locator('[data-ww-speech]').first
            assert demo.is_disabled()
            locale={'de':'de-DE','en':'en-GB','fr':'fr-FR','es':'es-ES','it':'it-IT','tr':'tr-TR','ja':'ja-JP','zh':'zh-CN'}[e['code']]
            remote={'name':'Remote','lang':locale,'localService':False,'voiceURI':'remote','default':True}
            wrong={'name':'Wrong','lang':'ru-RU','localService':True,'voiceURI':'wrong','default':True}
            if e['code']=='zh':wrong={'name':'Cantonese','lang':'zh-HK','localService':True,'voiceURI':'wrong','default':True}
            local={'name':'Offline','lang':locale,'localService':True,'voiceURI':'offline','default':False}
            p.evaluate('v=>wwSetVoices(v)',[remote,wrong])
            assert demo.is_disabled()
            p.evaluate('v=>wwSetVoices(v)',[remote,wrong,local])
            assert demo.is_enabled()
            assert settings.locator('select option').count()==2
            demo.click();p.wait_for_function('wwSpoken.length===1&&!PluginHost.audioBusy()')
            assert p.evaluate("wwSpoken[0].local&&wwSpoken[0].voice==='offline'")
            settings.locator('[data-ww-speech]').nth(1).click()
            p.wait_for_function('wwSpoken.length===2&&!PluginHost.audioBusy()')
            assert p.evaluate('wwSpoken[1].rate')==.65
            settings.locator('input[type=checkbox]').first.uncheck();assert demo.is_disabled()
            settings.locator('input[type=checkbox]').first.check();assert demo.is_enabled()
            # Listening: fail closed until completed synthesis, no answer in prompt.
            p.evaluate("PluginHost.open('listening:grove')")
            bank=p.locator('.listening-choices button')
            assert bank.count()==4 and bank.first.is_disabled()
            listen=p.locator('.plugin-content').get_by_role('button',name='🔊 Anhören',exact=True)
            p.evaluate('wwFail=true');listen.click()
            p.wait_for_function('!PluginHost.audioBusy()')
            assert bank.first.is_disabled()
            p.evaluate('wwFail=false');listen.click()
            p.wait_for_function("document.querySelector('.listening-choices button:not(:disabled)')")
            spoken=p.evaluate('wwSpoken.at(-1).text')
            answer=p.evaluate("t=>Vocabulary.cards().find(c=>c.tg===t).de",spoken)
            before=p.evaluate('S().leaves')
            bank.get_by_text(answer,exact=True).click()
            assert p.evaluate('S().leaves')==before+1
            assert p.evaluate("Object.entries(S().items).some(([k,v])=>k.endsWith('|listening')&&v.days>0)")
            p.locator('.plugin-content').get_by_role('button',name='Weiter →',exact=True).click()
            assert bank.first.is_disabled()
            listen.click();p.wait_for_function("document.querySelector('.listening-choices button:not(:disabled)')")
            before=p.evaluate('S().leaves')
            p.locator('.plugin-content').get_by_role('button',name='Überspringen',exact=True).click()
            assert p.evaluate('S().leaves')==before
            assert p.evaluate("Object.entries(S().items).some(([k,v])=>k.endsWith('|listening')&&v.errors>0)")
            p.evaluate("Campaign.settings()")
            settings.locator('input[type=checkbox]').nth(1).check()
            # Accepted answer hook and manual last-answer replay.
            before=p.evaluate('wwSpoken.length')
            p.evaluate("PluginHost.audioAccepted('Test')")
            p.wait_for_function('(n)=>wwSpoken.length===n+1&&!PluginHost.audioBusy()',arg=before)
            # Missing voice after a successful session.
            p.evaluate('v=>wwSetVoices(v)',[remote,wrong])
            assert demo.is_disabled()
            p.evaluate("PluginHost.open('listening:grove')")
            assert p.locator('.plugin-content').get_by_role('button',name='🔊 Anhören',exact=True).is_disabled()
            p.reload(wait_until='load')
            assert p.evaluate("Object.keys(S().items).some(k=>k.endsWith('|listening'))")
            assert p.evaluate("S().plugins.speech.auto===true")
            assert not errors,errors
            assert not requests,requests
            print('LOCAL VOICES, SLOW, FAIL CLOSED, LISTENING, SAVE',e['code'],flush=True)
            context.close()
    browser.close()
