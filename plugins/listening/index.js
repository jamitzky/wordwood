/* SPDX-License-Identifier: GPL-3.0-only
 * Listening challenge. Audio is optional, and answers are not enabled until
 * synthesis has actually finished. Uses the course's own listening skill. */
PluginHost.register({id:'listening',apiVersion:1,install(api){
 const labels={
 de:['Hörwald','Welches Wort hörst du?','Anhören','Langsam','Überspringen','Weiter','Richtig!','Versuche es erneut.','Lösung','Neue Runde','Keine passende lokale Stimme verfügbar oder Sprachausgabe deaktiviert.','Zu wenige geeignete Karten in diesem Kurs.','Die Stimme konnte nicht abgespielt werden.','Höre zuerst zu.','Hörverständnis'],
 en:['Listening Grove','Which word do you hear?','Listen','Slow','Skip','Next','Correct!','Try again.','Answer','New round','No matching local voice, or speech is disabled.','Not enough suitable cards in this course.','The voice could not be played.','Listen first.','Listening'],
 fr:['Forêt des sons','Quel mot entends-tu ?','Écouter','Lentement','Passer','Suivant','Bravo !','Réessaie.','Réponse','Nouvelle manche','Aucune voix locale compatible ou lecture désactivée.','Pas assez de cartes adaptées.','Impossible de lire la voix.','Écoute d’abord.','Compréhension orale'],
 es:['Bosque de sonidos','¿Qué palabra oyes?','Escuchar','Despacio','Saltar','Siguiente','¡Correcto!','Inténtalo de nuevo.','Respuesta','Nueva ronda','No hay voz local compatible o la lectura está desactivada.','No hay suficientes tarjetas adecuadas.','No se pudo reproducir la voz.','Escucha primero.','Comprensión auditiva'],
 it:['Bosco dei suoni','Quale parola senti?','Ascolta','Lentamente','Salta','Avanti','Corretto!','Riprova.','Risposta','Nuovo turno','Nessuna voce locale compatibile o lettura disattivata.','Non ci sono abbastanza carte adatte.','Impossibile riprodurre la voce.','Ascolta prima.','Comprensione orale'],
 tr:['Dinleme ormanı','Hangi kelimeyi duyuyorsun?','Dinle','Yavaş','Atla','Sonraki','Doğru!','Tekrar dene.','Cevap','Yeni tur','Uygun yerel ses yok veya sesli okuma kapalı.','Bu kursta yeterli uygun kart yok.','Ses çalınamadı.','Önce dinle.','Dinleme'],
 ja:['聞き取りの森','どの言葉が聞こえますか？','聞く','ゆっくり','スキップ','次へ','正解！','もう一度。','答え','新しい練習','対応する端末の音声がないか、読み上げが無効です。','適切なカードが足りません。','音声を再生できませんでした。','まず聞いてください。','聞き取り'],
 zh:['听力森林','你听到了哪个词？','听一听','慢速','跳过','下一题','正确！','再试一次。','答案','新一轮','没有合适的本地语音或朗读已关闭。','这个课程的合适卡片不足。','无法播放语音。','请先听。','听力']};
 const t=i=>(labels[api.locale()]||labels.en)[i];
 const el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
 const btn=(txt,fn,cls)=>{let b=el('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b};
 const clean=s=>String(s||'').normalize('NFC').trim().toLocaleLowerCase(api.language);
 function round(){
  let source=api.course.cards().filter(c=>c.tg&&c.de&&/\p{L}/u.test(c.tg)),basic=source.filter(c=>!c.generated);
  if(basic.length>=8)source=basic;
  let groups=new Map();for(const c of source){let k=clean(c.tg);let a=groups.get(k)||[];a.push(c);groups.set(k,a)}
  // Avoid multiple German answers for the same written prompt.
  let pool=[...groups.values()].filter(a=>new Set(a.map(c=>clean(c.de))).size===1).map(a=>a[0]);
  let items=api.shuffle(pool).map(c=>({c,p:api.course.priority(c.id,'listening')})).sort((a,b)=>b.p-a.p).map(x=>x.c).slice(0,10);
  return {pool,items}
 }
 api.activities.register('listen',round);
 api.pages.register('grove',{mount(root){
  let disposed=false,unsubscribe=()=>{},generation=0;
  function show(){
   unsubscribe();api.audio.stop();let q=api.activities.create('listen',{}),pos=0,score=0;
   function question(){
    unsubscribe();let token=++generation;api.audio.stop();root.replaceChildren(el('h1','🎧 '+t(0)));
    if(q.pool.length<4||!q.items.length){root.append(el('p',t(11)));return}
    const c=q.items[pos];let heard=false,locked=false,attempted=false,playing=false;
    const valid=new Set([clean(c.de),...(c.acceptedTranslations||[]).map(clean)]);
    let choices=[],seen=new Set(valid);for(const d of api.shuffle(q.pool)){if(d.id===c.id||clean(d.tg)===clean(c.tg)||seen.has(clean(d.de)))continue;seen.add(clean(d.de));choices.push(d.de);if(choices.length===3)break}
    if(choices.length<3){root.append(el('p',t(11)));return}
    root.append(el('p',(pos+1)+' / '+q.items.length+' · 🍃 '+score,'tag'),el('h2',t(1)));
    const controls=el('div',undefined,'row'),bank=el('div',undefined,'grid listening-choices'),status=el('p',t(13),'muted');status.setAttribute('role','status');
    async function play(slow){if(locked||playing)return;playing=true;refresh();const ok=await api.audio.speak(c.tg,{slow});if(disposed||token!==generation)return;playing=false;if(ok){heard=true;status.textContent='🎧 '+t(1)}else status.textContent=api.audio.available()?t(12):t(10);refresh()}
    let playButton=btn('🔊 '+t(2),()=>play(false),'primary'),slow=btn('🐢 '+t(3),()=>play(true)),skip=btn(t(4),()=>{if(!heard||locked||playing)return;if(!attempted)api.course.record(c.id,'listening',false);finish(false)});
    controls.append(playButton,slow,skip);
    function refresh(){let available=api.audio.available();playButton.disabled=slow.disabled=!available||playing||locked;skip.disabled=!heard||locked||playing;for(const b of bank.querySelectorAll('button'))b.disabled=!heard||locked||playing;if(!available&&!locked)status.textContent=t(10)}
    function finish(ok){locked=true;refresh();status.textContent=(ok?'✅ '+t(6):t(8))+': '+c.tg+' — '+c.de;let replay=api.audio.button(c.tg);if(replay)controls.append(replay);controls.append(btn(t(5)+' →',()=>{if(++pos===q.items.length){unsubscribe();api.audio.stop();root.replaceChildren(el('h1','🎧 '+t(0)),el('h2','🏆 '+score+'/'+q.items.length),btn(t(9),show,'primary'));return}question()},'primary'))}
    for(const answer of api.shuffle([c.de,...choices]))bank.append(btn(answer,()=>{if(!heard||locked||playing)return;if(answer===c.de){if(!attempted){score++;api.course.record(c.id,'listening',true)}finish(true)}else{if(!attempted)api.course.record(c.id,'listening',false);attempted=true;status.textContent=t(7)}}));
    root.append(controls,bank,status);refresh();unsubscribe=api.audio.subscribe(refresh)
   }question()
  }show();return ()=>{disposed=true;generation++;unsubscribe();api.audio.stop()}
 }});
 api.world.registerLocation('grove',{title:Object.fromEntries(Object.entries(labels).map(([k,v])=>[k,v[0]])),icon:'🎧',page:'grove'})
}});
