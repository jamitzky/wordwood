
/* SaveStore: storage adapter; SaveMemento: serialization boundary. */
const SaveStore=(()=>{let ok=true;const memory=new Map();return {read(key,fallback){try{let v=localStorage.getItem(key);if(v!==null)return JSON.parse(v)}catch{ok=false}return memory.has(key)?JSON.parse(memory.get(key)):fallback},write(key,value){const data=JSON.stringify(value);memory.set(key,data);try{localStorage.setItem(key,data)}catch{ok=false}return ok},get available(){return ok}}})();
const KEY='vokabelwald-adventure-v1', DAY=86400000;
let state=SaveStore.read(KEY,{})||{},legacy=SaveStore.read('vokabelwald-v3:stats',{})||{},storageOK=SaveStore.available;
let lang=Language.code,region=0,session=null,epoch=0,screen='home',currentQuest=0;
let prefs={gui:Language.code==='de'?Language.support:Language.code,auto:true,hints:true,fireworks:true,scope:'basic'};
Object.assign(prefs,SaveStore.read('wordwood-'+Language.code+'-prefs',(['en','fr'].includes(Language.code)?SaveStore.read(Language.code==='fr'?'wordwood-french-prefs':'wordwood-english-prefs',{}):{}))||{});if(!prefs.wordTiles51){prefs.gui=Language.code==='de'?Language.support:Language.code;prefs.wordTiles51=true;}
function savePrefs(){SaveStore.write('wordwood-'+Language.code+'-prefs',prefs)}
function resolveGUI(){if(![Language.support,Language.code].includes(prefs.gui))prefs.gui=Language.code;uiLang=prefs.gui}
const SaveMemento={capture(){return JSON.parse(JSON.stringify({format:'vokabelwald-3',state:{[Language.code]:S()},prefs:{...prefs}}))},serialize(){return JSON.stringify(this.capture(),null,2)}};
function save(){storageOK=SaveStore.write(KEY,state);if(!storageOK&&$('notice'))$('notice').textContent=tr('Speicherung nicht verfügbar – Fortschritt bleibt nur in dieser Sitzung.')}
function S(){return state[lang]??={leaves:legacy[lang]?.correct||0,items:{},story:0,visits:{}}}function page(html,view='activity',translate=true){PluginHost.beforePage(view);document.body.classList.toggle('mini-mode',view==='miniadventure');screen=view;epoch++;app.innerHTML=html+'<p id="notice" role="status" class="muted"></p>';if(!storageOK)$('notice').textContent='Speicherung nicht verfügbar.';if(translate)localize(app);chrome();renderTabs();PluginHost.afterPage(app,view);window.scrollTo(0,0)}
