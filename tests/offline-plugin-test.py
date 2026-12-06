"""Open each isolated HTML file with network disabled; test real storage and script pages."""
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil,json,os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
editions=json.loads((ROOT/'editions.json').read_text(encoding='utf-8'))['editions']
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'])
    for e in editions:
        with TemporaryDirectory() as tmp:
            file=Path(tmp)/e['file'];shutil.copyfile(ROOT/'dist'/e['file'],file)
            context=browser.new_context(offline=True,viewport={'width':360,'height':640})
            p=context.new_page();errors=[];requests=[]
            p.on('pageerror',lambda err:errors.append(str(err)))
            context.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
            p.goto(file.as_uri(),wait_until='load')
            assert p.evaluate('Language.code')==e['code']
            assert p.evaluate('PluginHost.ids()')==e['plugins']
            assert p.locator('#app').inner_text().strip()
            p.evaluate('prefs.fireworks=false')
            if 'script-trainer' in e['plugins']:
                p.locator('.plugin-locations button').first.click()
                assert p.locator('.script-gallery').count()==1
                mode='reading' if e['code']=='ja' else 'meaning'
                p.locator('.plugin-content .primary').first.click()
                def current():
                    prompt=p.locator('.script-prompt').inner_text()
                    return p.evaluate("(g)=>PACK.pluginData['script-trainer'].decks[0].entries.find(x=>x.glyph===g)",prompt)
                item=current()
                before=p.evaluate('S().leaves')
                p.locator('.plugin-content').get_by_role('button',name={'ja':'スキップ','zh':'跳过'}[e['code']],exact=True).click()
                assert p.evaluate('S().leaves')==before
                record=p.evaluate("([id,k])=>Learning.record({id:'plugin:script-trainer:'+id,language:Language.code},k)",[item['id'],mode])
                assert record['errors']>=1 and record['days']==0
                p.locator('.plugin-content').get_by_role('button',name={'ja':'次へ →','zh':'继续 →'}[e['code']],exact=True).click()
                item2=current();answer=item2[mode]
                p.locator('.script-choices').get_by_role('button',name=answer,exact=True).click()
                assert p.evaluate('S().leaves')==before+1
                assert p.evaluate("([id,k])=>Learning.record({id:'plugin:script-trainer:'+id,language:Language.code},k).days>0",[item2['id'],mode])
                p.reload(wait_until='load')
                assert p.evaluate("([id,k])=>Learning.record({id:'plugin:script-trainer:'+id,language:Language.code},k).days>0",[item2['id'],mode])
                p.evaluate("Living.visit('home');changeGUI('de');Living.visit('home')")
                p.locator('.plugin-locations button').first.click()
                p.locator('.plugin-content').get_by_role('button',name='Memory',exact=True).click()
                assert p.locator('.plugin-content .memory button').count()==12
                p.locator('.plugin-content').get_by_role('button',name='Überspringen',exact=True).click()
                assert p.locator('.plugin-content').get_by_text('Lösung',exact=True).count()==1
                p.evaluate("Living.visit('home')")
                assert p.locator('#ww-plugin-root').count()==0
                p.evaluate("Campaign.settings()")
                p.once('dialog',lambda d:d.accept());p.locator('.resetzone button').click()
                assert not p.evaluate("Object.keys(S().items).some(x=>x.startsWith('plugin:'))")
                print('SCRIPT QUIZ, SKIP, MEMORY, RELOAD, RESET',e['code'],flush=True)
            assert not errors,errors
            assert not requests,requests
            print('FILE:// OFFLINE',e['code'],p.evaluate('storageOK'),flush=True)
            context.close()
    browser.close()
