/* SPDX-License-Identifier: GPL-3.0-only
 * Local-only Web Speech adapter. No network fallback, no speech recognition. */
PluginHost.register({id:'speech',apiVersion:1,install(api){
 const locale={de:'de-DE',en:'en-GB',fr:'fr-FR',es:'es-ES',it:'it-IT',tr:'tr-TR',ja:'ja-JP',zh:'zh-CN'}[api.language];
 const labels={
 de:['Vorlesen','Langsam','Stopp','Sprachausgabe','Aktivieren','Richtige Antworten automatisch vorlesen','Adventure-Texte automatisch vorlesen','Lokale Stimme','Automatisch','Geschwindigkeit','Keine passende lokale Stimme verfügbar. Installiere eine Offline-Stimme in den Systemeinstellungen oder versuche einen anderen Browser.','Stimme testen','Letzte Antwort','Sprachausgabe fehlgeschlagen. Prüfe die lokale Stimme.','Nur lokale Stimmen · kein Netzwerk-Fallback','Sprachausgabe ist ausgeschaltet.'],
 en:['Read aloud','Slow','Stop','Speech','Enable speech','Read correct answers automatically','Read adventure texts automatically','Local voice','Automatic','Speed','No matching local voice. Install an offline voice in your system settings or try another browser.','Test voice','Last answer','Speech failed. Check the local voice.','Local voices only · no network fallback','Speech is disabled.'],
 fr:['Écouter','Lentement','Arrêter','Lecture audio','Activer','Lire les bonnes réponses automatiquement','Lire les récits automatiquement','Voix locale','Automatique','Vitesse','Aucune voix locale compatible. Installez une voix hors ligne ou essayez un autre navigateur.','Tester la voix','Dernière réponse','Échec de la lecture. Vérifiez la voix locale.','Voix locales uniquement · sans réseau','Lecture désactivée.'],
 es:['Escuchar','Despacio','Detener','Lectura en voz alta','Activar','Leer automáticamente las respuestas correctas','Leer automáticamente las historias','Voz local','Automática','Velocidad','No hay una voz local compatible. Instala una voz sin conexión o prueba otro navegador.','Probar voz','Última respuesta','Error de lectura. Comprueba la voz local.','Solo voces locales · sin conexión','Lectura desactivada.'],
 it:['Ascolta','Lentamente','Ferma','Lettura vocale','Attiva','Leggi automaticamente le risposte corrette','Leggi automaticamente le storie','Voce locale','Automatica','Velocità','Nessuna voce locale compatibile. Installa una voce offline o prova un altro browser.','Prova voce','Ultima risposta','Lettura non riuscita. Controlla la voce locale.','Solo voci locali · senza rete','Lettura disattivata.'],
 tr:['Sesli oku','Yavaş','Durdur','Sesli okuma','Etkinleştir','Doğru cevapları otomatik oku','Macera metinlerini otomatik oku','Yerel ses','Otomatik','Hız','Uygun yerel ses yok. Çevrimdışı bir ses yükle veya başka bir tarayıcı dene.','Sesi dene','Son cevap','Sesli okuma başarısız. Yerel sesi kontrol et.','Yalnızca yerel sesler · ağ yok','Sesli okuma kapalı.'],
 ja:['読み上げ','ゆっくり','停止','読み上げ設定','有効にする','正解を自動で読み上げる','冒険の文章を自動で読む','端末の音声','自動','速度','対応する端末の音声がありません。オフライン音声を追加するか別のブラウザーを試してください。','音声を試す','前の答え','読み上げに失敗しました。音声を確認してください。','端末の音声のみ・通信なし','読み上げは無効です。'],
 zh:['朗读','慢速','停止','语音设置','启用','自动朗读正确答案','自动朗读冒险故事','本地语音','自动','速度','没有合适的本地语音。请安装离线语音或尝试其他浏览器。','测试语音','上一题答案','朗读失败，请检查本地语音。','仅限本地语音 · 不联网','朗读已关闭。']};
 const t=i=>(labels[api.locale()]||labels.en)[i];
 const sample={de:'Willkommen im Vokabelwald!',en:'Welcome to Wordwood!',fr:'Bienvenue dans la forêt des mots !',es:'¡Bienvenido al bosque de palabras!',it:'Benvenuto nella foresta delle parole!',tr:'Kelime ormanına hoş geldin!',ja:'ことばの森へようこそ！',zh:'欢迎来到词语森林！'}[api.language];
 const engine=()=>window.speechSynthesis;
 let active=null,lastStory=null,error='',listeners=new Set();
 const preferences=()=>{const p=api.storage.get();return {enabled:p.enabled!==false,auto:p.auto===true,story:p.story===true,rate:Math.max(.5,Math.min(1.5,Number(p.rate)||.9)),voice:typeof p.voice==='string'?p.voice:''}};
 const norm=s=>String(s||'').replace(/_/g,'-').toLowerCase();
 function voices(){try{return (engine()?.getVoices()||[]).filter(v=>{if(v.localService!==true)return false;let l=norm(v.lang);return api.language==='zh'?(/^(?:zh(?:-(?:hans|hant))?(?:-(?:cn|sg|tw))?|cmn(?:-(?:hans|hant))?(?:-(?:cn|sg|tw))?)$/.test(l)):l===api.language||l.startsWith(api.language+'-')}).sort((a,b)=>(norm(b.lang)===norm(locale))-(norm(a.lang)===norm(locale))||Number(b.default)-Number(a.default))}catch{return []}}
 function voice(){let list=voices();return list.find(v=>v.voiceURI===preferences().voice)||list[0]}
 function available(){return !!(preferences().enabled&&engine()&&typeof window.SpeechSynthesisUtterance==='function'&&voice())}
 function status(){return !preferences().enabled?t(15):!available()?t(10):error||t(14)}
 function refresh(){document.querySelectorAll('[data-ww-speech]').forEach(b=>{b.disabled=!available();b.title=available()?(b.dataset.wwSlow==='1'?t(1):t(0)):status()});document.querySelectorAll('[data-ww-speech-status]').forEach(n=>n.textContent=status());document.querySelectorAll('[data-ww-stop]').forEach(b=>b.disabled=!active);for(const f of [...listeners])f()}
 function subscribe(f){listeners.add(f);return ()=>listeners.delete(f)}
 function stop(){let a=active;active=null;if(a){clearTimeout(a.timer);a.resolve(false)}try{engine()?.cancel()}catch{}refresh()}
 function speak(text,{slow=false,rate}={}){
  text=String(text).trim();if(!text||!available())return Promise.resolve(false);
  stop();error='';const v=voice();if(!v||v.localService!==true)return Promise.resolve(false);
  return new Promise(resolve=>{let u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=slow ? .65 :Math.max(.5,Math.min(1.5,Number(rate)||preferences().rate));
   let a={u,resolve,timer:null};active=a;
   function finish(ok,failed=false){if(active!==a)return;active=null;clearTimeout(a.timer);if(failed)error=t(13);resolve(ok);refresh()}
   u.onend=()=>finish(true);u.onerror=()=>finish(false,true);
   a.timer=setTimeout(()=>{if(active===a){finish(false,true);try{engine().cancel()}catch{}}},Math.min(120000,Math.max(15000,text.length*400)));
   try{engine().speak(u);refresh()}catch{finish(false,true)}
  })
 }
 function element(tag,text){let e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e}
 function button(text,{slow=false,storyKey}={}){if(!String(text||'').trim())return null;let b=element('button',slow?'🐢':'🔊');b.type='button';b.className='ww-speech';b.dataset.wwSpeech=text;b.dataset.wwSlow=slow?'1':'0';if(storyKey){b.dataset.wwStory=text;b.dataset.wwStoryKey=storyKey}b.setAttribute('aria-label',slow?t(1):t(0));b.title=available()?(slow?t(1):t(0)):status();b.disabled=!available();return b}
 document.addEventListener('click',e=>{let b=e.target.closest?.('[data-ww-speech]');if(b){e.preventDefault();speak(b.dataset.wwSpeech,{slow:b.dataset.wwSlow==='1'})}else if(e.target.closest?.('[data-ww-stop]'))stop()});
 engine()?.addEventListener?.('voiceschanged',refresh);
 window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 function beforePage(){stop()}
 function afterPage(root,view){refresh();let scene=root.querySelector('[data-ww-story]');if(!scene){lastStory=null;return}const key=scene.dataset.wwStoryKey||scene.dataset.wwStory;if(lastStory!==key){lastStory=key;if(preferences().story)speak(scene.dataset.wwStory)}}
 function accepted(text){
  if(!text.trim())return;
  const root=document.getElementById('app'),target=root?.querySelector('#feedback')||root?.querySelector('.wwtask')||root?.querySelector('.wwstory')||root?.querySelector('.plugin-content');
  if(target){root.querySelector('[data-ww-last-answer]')?.remove();const line=element('div');line.dataset.wwLastAnswer='1';line.className='ww-audio-last';line.append(element('small',t(12)+': '+text),button(text),button(text,{slow:true}));target.append(line)}
  if(preferences().auto)speak(text)
 }
 function mountSettings(root){
  const heading=element('h2','🔊 '+t(3));root.append(heading);let statusEl=element('p',status());statusEl.dataset.wwSpeechStatus='1';statusEl.className='muted';
  const save=(patch)=>{api.storage.set({...preferences(),...patch});if(!preferences().enabled)stop();refresh()};
  for(const [key,i] of [['enabled',4],['auto',5],['story',6]]){let label=element('label');label.className='setting';let check=element('input');check.type='checkbox';check.checked=preferences()[key];check.addEventListener('change',()=>save({[key]:check.checked}));label.append(element('span',t(i)),check);root.append(label)}
  let select=element('select');select.setAttribute('aria-label',t(7));let label=element('label',t(7));label.append(select);root.append(label);
  let speed=element('input');speed.type='range';speed.min='.5';speed.max='1.5';speed.step='.05';speed.value=preferences().rate;let rateLabel=element('label',t(9)+' · '+Number(speed.value).toFixed(2)+'×');rateLabel.append(speed);speed.addEventListener('input',()=>{rateLabel.firstChild.nodeValue=t(9)+' · '+Number(speed.value).toFixed(2)+'×';save({rate:Number(speed.value)})});root.append(rateLabel);
  const buttons=element('div');buttons.className='row';let demo=button(sample);demo.textContent='🔊 '+t(11);let slow=button(sample,{slow:true}),halt=element('button','⏹ '+t(2));halt.type='button';halt.dataset.wwStop='1';buttons.append(demo,slow,halt);root.append(buttons,statusEl);
  function fill(){if(!root.isConnected){listeners.delete(fill);return}let v=preferences().voice;select.replaceChildren();let opt=element('option',t(8));opt.value='';select.append(opt);for(let voice of voices()){let op=element('option',voice.name+' ('+voice.lang+')');op.value=voice.voiceURI;select.append(op)}select.value=[...select.options].some(o=>o.value===v)?v:'';select.disabled=!voices().length}
  select.addEventListener('change',()=>save({voice:select.value}));fill();subscribe(fill)
 }
 const style=element('style');style.textContent='.ww-speech{min-width:30px!important;width:auto!important;padding:3px 7px!important;font-size:15px!important;line-height:1.25!important;flex:0 0 auto!important;vertical-align:middle}.ww-audio-last{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin:5px 0}.ww-audio-last small{overflow-wrap:anywhere;flex:1;min-width:100px}.mini-logspeech{float:right;margin-left:4px}.plugin-settings label select,.plugin-settings label input[type=range]{display:block;width:100%}.script-gallery .ww-speech{margin-top:4px}';document.head.append(style);
 api.audio.register({available,speak,stop,subscribe,button,accepted,busy:()=>!!active,beforePage,afterPage});
 api.settings.register('speech',mountSettings)
}});
