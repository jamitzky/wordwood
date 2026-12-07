from pathlib import Path
import os, json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage']);
 root=Path(__file__).resolve().parents[1]
 for edition in json.loads((root/'editions.json').read_text(encoding='utf-8'))['editions']:
  if edition['profile']!='campaign':continue
  f=root/'dist'/edition['file']
  p=b.new_page(viewport={'width':360,'height':640});err=[];p.on('pageerror',lambda e:err.append(str(e)));p.evaluate("Object.defineProperty(window,'localStorage',{value:{data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=String(v)}}})");p.set_content(f.read_text())
  p.evaluate('''()=>{prefs.fireworks=false;let r=Campaign.levels()[0].rooms[0];Campaign.go(r.id);Campaign.begin(r);WordTiles.reveal('campaign');WordTiles.continueSkip('campaign');if(Campaign.state().progress[r.id].skipped!==1)throw Error('skip');for(let r of Campaign.levels()[0].rooms)Campaign.state().progress[r.id]={solved:true};for(let r of Campaign.levels()[1].rooms)Campaign.state().progress[r.id]={solved:true};Campaign.state().mini[0]={room:2,flags:['lamp','key','finish'],visited:[0,1,2],history:[]};Living.visit('animals');Living.startJob(1);for(let i=0;i<mem.cards.length;i++){let pos=mem.tiles.map((t,k)=>t.i===i?k:-1).filter(k=>k>=0);flip(pos[0]);flip(pos[1])}if(!S().living.quests['animals:1'])throw Error('memory award');Campaign.state().mini[0]={room:0,flags:[],visited:[0],history:[]};Mini.open(0)}''')
  y=p.locator('#miniExecute').bounding_box()['y'];p.evaluate("Mini.execute(({de:'nimm die Laterne',fr:'prends la lanterne',es:'coge el farol',it:'prendi la lanterna',en:'take lantern',tr:'feneri al',ja:'ランタンを取る',zh:'拿灯笼'})[Language.code])");assert abs(p.locator('#miniExecute').bounding_box()['y']-y)<2;p.evaluate("Mini.execute(({de:'geh nach Norden',fr:'va au nord',es:'ve al norte',it:'vai a nord',en:'go north',tr:'kuzeye git',ja:'北へ行く',zh:'向北走'})[Language.code])");assert abs(p.locator('#miniExecute').bounding_box()['y']-y)<2;assert p.evaluate('Campaign.state().mini[0].room')==1
  p.locator('.mini-top button').first.click();p.locator('.mini-top button').last.click();assert abs(p.locator('#miniExecute').bounding_box()['y']-y)<2
  p.evaluate("Mini.execute(({de:'öffne die Kiste',fr:'ouvre la boîte',es:'abre la caja',it:'apri la scatola',en:'open box',tr:'kutuyu aç',ja:'箱を開ける',zh:'打开盒子'})[Language.code])");assert p.evaluate("Campaign.state().mini[0].flags.includes('key')")
  print('MEMORY SKIP MOBILE AND ALIASES',f.name,err,p.evaluate('storageOK'),flush=True)
  assert not err, err
  p.close()
 b.close()
