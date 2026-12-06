/* Turkish strategy: Turkish has no grammatical gender or definite article.
 * Keep suffixes attached to the word; no letter or artificial syllable puzzles. */
const TurkishStrategy=(()=>{
 const norm=Language.normalize, deNorm=s=>String(s).normalize('NFC').toLocaleLowerCase('de').replace(/[.!?;:]+$/,'').replace(/\s+/g,' ').trim();
 const words=s=>String(s).trim().split(/\s+/).filter(Boolean);
 function roleCard(c){let d=c.de.trim(),t=c.tg.trim(),z=c.topic||'';
  if(/Zahlen/.test(z))return 'number';if(/Farben/.test(z))return 'color';
  if(/Wochentage/.test(z))return 'weekday';if(/Monate/.test(z))return 'month';
  if(/Fragewörter/.test(z))return 'question';if(/Ortsangaben|Richtungen/.test(z))return 'place';
  if(/Eigenschaften|Gefühle/.test(z))return 'adjective';
  if(/Verben/.test(z)||/(?:mak|mek)$/.test(t))return 'verb';
  if(/^[A-ZÄÖÜ]/.test(d)&&!/[.!?]$/.test(d)&&!/^Ich |^Wir |^Du |^Sie /.test(d)&&! /Grüße|Sich vorstellen/.test(z))return 'noun';
  if(words(t).length>1||/[.!?]$/.test(t)||/Grüße|Sich vorstellen/.test(z))return 'phrase';return 'other'}
 function shape(c,picture=false){let de=c.de.trim(),tg=c.tg.trim(),role=roleCard(c);
  if(picture&&role==='noun')tg=tg.replace(/^bir\s+/i,'');
  return {de,tg,articleStyle:'',verb:role==='verb',role}}
 function accepted(c,field='tg',pic=false){return [...new Set([shape(c,pic)[field],...(field==='tg'?(c.accepted||[]):(c.acceptedTranslations||[]))].filter(Boolean))]}
 function display(c,field='tg',pic=false){return shape(c,pic)[field]}
 function matches(c,v,field='tg',pic=false){let normalize=field==='de'?deNorm:norm;return accepted(c,field,pic).some(a=>normalize(a)===normalize(v))}
 function context(c,field='tg'){return field==='tg'?c.context||'':c.targetContext||''}
 const lexical={shape,accepted,display,matches,context,caption(c,field='tg'){let t=context(c,field);return t?`<p class="sensecontext">${esc(t)}</p>`:''}};
 const lists=Object.fromEntries(Object.entries({verb:'gitmek gelmek okumak yazmak görmek duymak almak vermek açmak kapatmak beklemek anlamak sevmek istemek bilmek',noun:'ev okul kitap masa kapı pencere köpek kedi ağaç bahçe orman müzik araba bisiklet yol nehir kale',adjective:'büyük küçük güzel kötü iyi yavaş hızlı kolay zor yeni eski mutlu üzgün sakin soğuk sıcak',number:'bir iki üç dört beş altı yedi sekiz dokuz on',color:'kırmızı mavi yeşil sarı siyah beyaz turuncu mor gri',weekday:'pazartesi salı çarşamba perşembe cuma cumartesi pazar',month:'ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık',question:'ne nerede neden nasıl kim hangi',place:'burada orada sağda solda üstünde altında içinde önünde arkasında',other:'bugün yarın dün şimdi sonra bazen daima',phrase:'gidiyorum geliyorum okuyorum yazıyorum seviyorum istiyorum biliyorum görüyorum içiyorum yiyorum konuşuyorum',grammar:'ben sen biz siz onlar bir iki bu şu çok az için ile ama çünkü değil var yok daha önce sonra bugün dün yarın geldi gitti geliyor gidiyor'}).map(([k,v])=>[k,v.split(' ')]));
 function choose(answer,alternatives,config,valid){if(config.language==='de')return EnglishDistractors.choose(answer,alternatives,config,valid);
  let limit=config.level==='guided'?3:config.level==='hard'?7:5,blocked=new Set(valid.flatMap(words).map(norm)),out=[],add=w=>{w=String(w).replace(/[.!?;:,]+$/,'');if(w&&!blocked.has(norm(w))&&!out.some(x=>norm(x)===norm(w)))out.push(w)};
  let c=config.card,role=c?roleCard(c):null;
  if(c){let pool=shuffle(Vocabulary.cards().filter(x=>x.id!==c.id&&roleCard(x)===role&&deNorm(x.de)!==deNorm(c.de)));pool.sort((a,b)=>(b.topic===c.topic)-(a.topic===c.topic));for(let x of pool)if(words(x.tg).length===1)add(x.tg);shuffle(lists[role]||lists.other).forEach(add);if(role==='phrase')for(let x of pool)if(words(x.tg).length===words(answer).length)words(x.tg).forEach(add)}
  else{alternatives.flatMap(words).forEach(add);shuffle(lists.grammar).forEach(add)}if(out.length<limit)shuffle(lists[role]||lists.noun).forEach(add);return out.slice(0,limit)}
 return {lexical,distractors:{choose,roleCard},sentence:{variants(answer){return []}}};
})();
