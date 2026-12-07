"""German-specific support-language and pedagogical regression checks."""
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    path=Path(tmp)/'Wordwood-7.1-German.html'
    shutil.copyfile(ROOT/'dist'/path.name,path)
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    ctx=b.new_context(offline=True,viewport={'width':360,'height':640})
    page=ctx.new_page();errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    ctx.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:','ws:','wss:')) else None)
    page.goto(path.as_uri())
    assert page.evaluate("Language.code==='de'&&Language.support==='en'&&uiLang==='en'")
    assert page.locator('#gui option').all_text_contents()==['English','Deutsch']
    assert page.evaluate("Vocabulary.cards().length>=2100&&PACK.core.exercises.length>=100")
    assert page.evaluate("PACK.core.exercises.every(e=>!e.translation.includes('___'))")
    assert page.evaluate("PuzzleLexicon.matches({tg:'der Hund',de:'the dog'},'der Hund','tg')&&!PuzzleLexicon.matches({tg:'der Hund',de:'the dog'},'die Hund','tg')")
    assert page.evaluate("Language.parseCommand('nimm die Laterne')==='take lantern'&&Language.parseCommand('geh nach Norden')==='go north'")
    page.evaluate("Campaign.settings()")
    assert page.locator('#settingGUI option').all_text_contents()==['Deutsch','English']
    page.evaluate("changeGUI('de')")
    assert page.evaluate("uiLang==='de'")
    page.evaluate("changeGUI('en');Living.visit('home')")
    assert page.evaluate("uiLang==='en'")
    page.evaluate("let r=Campaign.levels()[0].rooms[0];Campaign.go(r.id);Campaign.begin(r)")
    assert page.locator('.wwprose').inner_text().strip()
    assert not errors,errors
    assert not requests,requests
    print('German edition: English support, articles, sentence prompts, commands, GUI and offline launch OK')
    ctx.close();b.close()
