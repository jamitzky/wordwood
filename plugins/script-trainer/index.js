/* SPDX-License-Identifier: GPL-3.0-only
 * Script trainer: shared activity lifecycle for Kana, Kanji, Hanzi and radicals.
 * Learning state is supplied by PluginHost; this module owns only view state. */
PluginHost.register({id:'script-trainer',apiVersion:1,install(api){
 const decks=api.data.decks||[];
 const t=(de,ja,zh)=>api.text({de,ja,zh});
 const h=(tag,txt,cls)=>{let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
 const btn=(txt,fn,cls)=>{let b=h('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b};
 const row=()=>h('div',undefined,'row');
 const eligible=(d,mode)=>d.entries.filter(e=>mode==='meaning'?e.meaning:mode==='reading'||mode==='recognize'?e.reading:true);
 const key=mode=>({meaning:'meaning',reading:'reading',recognize:'recognize',memory:'memory'})[mode];
 function cue(e,m){return m==='recognize'?e.reading:e.glyph}
 function answer(e,m){return m==='meaning'?e.meaning:m==='recognize'?e.glyph:e.reading}
 function unique(a){return [...new Set(a)]}
 function itemTitle(e){return [e.glyph,e.kana&&e.kana!==e.glyph?e.kana:null,e.reading,e.meaning,e.notes].filter(Boolean).join(' · ')}
 api.activities.register('quiz',({deckId,mode})=>{
  const d=decks.find(d=>d.id===deckId);if(!d)throw Error('Unknown script deck');
  const pool=eligible(d,mode),skill=key(mode);
  const items=api.shuffle(pool).sort((a,b)=>api.learning.priority(b.id,skill)-api.learning.priority(a.id,skill));
  // Disambiguate readings with identical answers, while allowing identical prompt
  // readings to map to any valid glyph in the reverse direction.
  return {deck:d,mode,skill,pool,items:items.slice(0,10)};
 });
 function mount(root,{params}){
  let d=decks.find(x=>x.id===params.deckId);if(!d)throw Error('Unknown script deck');
  let disposed=false,timer=null;const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(!disposed)fn()},ms)};
  const title=()=>{root.replaceChildren();root.append(h('h1',d.icon+' '+api.text(d.title)))};
  function showDeck(){
   clearTimeout(timer);title();let data=api.storage.get(),help=!!data.readingHelp;
   root.append(h('p',t('Zeichen, Lesung und Bedeutung lernen.','文字・読み方・意味を学ぼう。','学习汉字、读音和字义。'),'muted'));
   const controls=row();if(d.entries.some(x=>x.meaning))controls.append(btn(t('Bedeutung','意味','字义'),()=>quiz('meaning'),'primary'));if(d.entries.some(x=>x.reading)){controls.append(btn(t('Lesung','読み方','读音'),()=>quiz('reading'),'primary'),btn(t('Zeichen erkennen','文字を選ぶ','选择汉字'),()=>quiz('recognize')))}
   controls.append(btn(t('Memory','神経衰弱','配对游戏'),memory));root.append(controls);
   let label=h('label'),checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.style.width='auto';checkbox.checked=help;checkbox.addEventListener('change',()=>{api.storage.set({...api.storage.get(),readingHelp:checkbox.checked});showDeck()});label.append(checkbox,document.createTextNode(' '+t('Lesehilfe anzeigen','読み方を表示','显示读音')));root.append(label);
   let grid=h('div',undefined,'grid script-gallery');for(const e of d.entries){let b=h('div',undefined,'stat');let glyph=h('strong',e.glyph);glyph.style.fontSize='2.4rem';glyph.lang=api.language;b.append(glyph);if(help)b.append(h('div',[e.kana,e.reading,e.notes].filter(Boolean).join(' · '),'muted'));if(e.meaning)b.append(h('div',e.meaning));if(e.reading){const audio=api.audio.button(e.kana||e.glyph);if(audio)b.append(audio)}grid.append(b)}root.append(grid)
  }
  function quiz(mode){
   const q=api.activities.create('quiz',{deckId:d.id,mode});let pos=0,correct=0;
   function next(){if(++pos===q.items.length){title();root.append(h('h2','🏆 '+correct+'/'+q.items.length),btn(t('Noch eine Runde','もう一度','再练习'),()=>quiz(mode),'primary'),btn(t('Zeichenübersicht','文字一覧','汉字列表'),showDeck));return}question()}
   function question(){clearTimeout(timer);title();let e=q.items[pos],right=answer(e,mode),prompt=cue(e,mode),valid=new Set(q.pool.filter(x=>cue(x,mode)===prompt).map(x=>answer(x,mode))),opts=api.shuffle([right,...api.shuffle(unique(q.pool.map(x=>answer(x,mode)).filter(x=>x&&!valid.has(x)))).slice(0,3)]);let locked=false,attempted=false;
    root.append(h('p',(pos+1)+' / '+q.items.length+' · 🍃 '+correct,'tag'),h('p',mode==='meaning'?t('Was bedeutet dieses Zeichen?','この文字の意味は？','这个字是什么意思？'):mode==='reading'?t('Wie wird dieses Zeichen gelesen?','この文字の読み方は？','这个字怎么读？'):t('Welches Zeichen passt zur Lesung?','この読み方に合う文字は？','哪个字与读音对应？')));
    let glyph=h('h2',prompt,'script-prompt');glyph.style.cssText='font-size:clamp(2rem,14vw,5rem);text-align:center;margin:12px 0;overflow-wrap:anywhere';root.append(glyph);
    const feedback=h('p','','muted');feedback.setAttribute('role','status');let bank=h('div',undefined,'grid script-choices');let tools=row();
    const skip=btn(t('Überspringen','スキップ','跳过'),()=>{if(locked)return;locked=true;if(!attempted)api.learning.record({itemId:e.id,skill:q.skill,correct:false});finish(false)}),hint=btn('💡 '+t('Hinweis','ヒント','提示'),()=>{if(locked)return;feedback.textContent=mode==='reading'?t('Achte auf die Form des Zeichens und die ähnlichen Laute.','文字の形と似た音に注意しよう。','注意字形和相近的读音。'):t('Vergleiche die Auswahl und erinnere dich an die Zeichenübersicht.','選択肢と文字一覧を思い出そう。','比较选项，回想字表。')});
    function finish(ok){bank.querySelectorAll('button').forEach(b=>b.disabled=true);hint.disabled=skip.disabled=true;feedback.textContent=(ok?'✅ ':'💡 ')+itemTitle(e);if(e.reading){const audio=api.audio.button(e.kana||e.glyph);if(audio)tools.append(audio);if(ok)api.audio.accepted(e.kana||e.glyph)}tools.append(btn(t('Weiter','次へ','继续')+' →',next,'primary'))}
    for(const v of opts){bank.append(btn(v,()=>{if(locked)return;if(v===right){locked=true;if(!attempted){correct++;api.learning.record({itemId:e.id,skill:q.skill,correct:true})}finish(true)}else{if(!attempted)api.learning.record({itemId:e.id,skill:q.skill,correct:false});attempted=true;feedback.textContent=t('Noch nicht ganz. Versuche es erneut.','もう少し。もう一度。','还不对，再试一次。')}}))}
    tools.append(hint,skip);root.append(bank,feedback,tools)
   }question()
  }
  function memory(){
   title();let mode=d.entries.some(e=>e.meaning)?'meaning':'reading',p=eligible(d,mode),seen=new Set(),items=api.shuffle(p).sort((a,b)=>api.learning.priority(b.id,'memory')-api.learning.priority(a.id,'memory')).filter(e=>{let v=answer(e,mode);if(seen.has(v))return false;seen.add(v);return true}).slice(0,6);
   let tiles=api.shuffle(items.flatMap((e,i)=>[{i,v:e.glyph},{i,v:answer(e,mode)}])),open=[],done=new Set(),failed=new Set(),locked=false;
   root.append(h('p',t('Finde die passenden Paare.','ペアを見つけよう。','找到配对。')));let status=h('p','','tag');status.setAttribute('role','status');root.append(status);let grid=h('div',undefined,'grid memory');root.append(grid);
   const actions=row();root.append(actions);actions.append(btn(t('Überspringen','スキップ','跳过'),()=>{clearTimeout(timer);for(let i=0;i<items.length;i++)if(!done.has(i))api.learning.record({itemId:items[i].id,skill:'memory',correct:false});title();root.append(h('h2',t('Lösung','答え','答案')));for(let e of items)root.append(h('p',itemTitle(e)));root.append(btn(t('Zur Übersicht','文字一覧','返回字表'),showDeck,'primary'))}));
   function render(){status.textContent=done.size+'/'+items.length;grid.replaceChildren();tiles.forEach((v,i)=>{let shown=open.includes(i)||done.has(v.i),b=btn(shown?v.v:'🍃',()=>flip(i),done.has(v.i)?'good':shown?'':'covered');b.disabled=locked||shown;b.setAttribute('aria-label',shown?v.v:t('Verdeckte Karte','裏向きのカード','盖住的卡片'));grid.append(b)})}
   function flip(i){if(locked||open.includes(i)||done.has(tiles[i].i))return;open.push(i);if(open.length===2){let [a,b]=open.map(i=>tiles[i].i);if(a===b){done.add(a);api.learning.record({itemId:items[a].id,skill:'memory',correct:!failed.has(a)});open=[];if(items[a].reading)api.audio.accepted(items[a].kana||items[a].glyph);if(done.size===items.length){render();actions.replaceChildren(btn(t('Noch eine Runde','もう一度','再练习'),memory,'primary'),btn(t('Zur Übersicht','文字一覧','返回字表'),showDeck));return}}else{failed.add(a);failed.add(b);locked=true;render();later(()=>{open=[];locked=false;render()},850);return}}render()}render()
  }
  showDeck();return ()=>{disposed=true;clearTimeout(timer)}
 }
 api.pages.register('deck',{mount});for(const d of decks)api.world.registerLocation(d.id,{title:d.title,icon:d.icon,page:'deck',params:{deckId:d.id}})
}});
