/* SPDX-License-Identifier: GPL-3.0-only
 * Unicode word boundaries. Authored tokens win; Intl.Segmenter is an offline fallback.
 * Do not turn unfamiliar script into individual code points. */
const TokenizerStrategy=(()=>{
 const clean=s=>String(s).normalize('NFC').trim().replace(/[.!?。！？]+$/u,'').trim();
 const cjk=()=>['ja','zh'].includes(Language.code);
 const joiner=config=>cjk()&&config?.language!=='de'?'':' ';
 function split(value,config={}){const s=clean(value);if(!s)return [];
  if(Array.isArray(config.tokens)&&config.tokens.length&&Language.normalize(config.tokens.join(joiner(config)))===Language.normalize(s))return [...config.tokens];
  if(!cjk()||config.language==='de')return s.split(/\s+/).filter(Boolean);
  if(config.card&&!config.card.generated)return [s.replace(/\s+/g,'')];
  if(/\s/.test(s))return s.split(/\s+/).filter(Boolean);
  if(typeof Intl.Segmenter==='function'){const parts=[];for(const x of new Intl.Segmenter(Language.code,{granularity:'word'}).segment(s)){if(!x.segment.trim())continue;if(!x.isWordLike&&parts.length&&/^[、，,。！？!?；;：:]+$/u.test(x.segment))parts[parts.length-1]+=x.segment;else parts.push(x.segment)}return parts.length?parts:[s]}
  return [s];
 }
 return {split,joiner};
})();
const CJKStrategy=(()=>{
 const norm=Language.normalize, deNorm=s=>String(s).normalize('NFC').toLocaleLowerCase('de').replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
 function roleCard(c){let z=c.topic||'',d=c.de||'';if(/Zahlen/.test(z))return 'number';if(/Farben/.test(z))return 'color';if(/Wochentage/.test(z))return 'weekday';if(/Monate/.test(z))return 'month';if(/Verben/.test(z))return 'verb';if(/Eigenschaften|Gefühle/.test(z))return 'adjective';if(/Fragewörter/.test(z))return 'question';if(/Grüße|Sich vorstellen|Kleine Wörter/.test(z))return 'phrase';return /^[A-ZÄÖÜ]/.test(d)&&!/[.!?]$/.test(d)?'noun':'other'}
 function shape(c){return {de:c.de.trim(),tg:c.tg.trim(),articleStyle:'',verb:roleCard(c)==='verb',role:roleCard(c)}}
 function accepted(c,field='tg'){return [...new Set([shape(c)[field],...(field==='tg'?(c.accepted||[]):(c.acceptedTranslations||[]))].filter(Boolean))]}
 function display(c,field='tg'){return shape(c)[field]}
 function matches(c,v,field='tg'){const n=field==='de'?deNorm:norm;return accepted(c,field).some(x=>n(x)===n(v))}
 function context(c,field='tg'){return field==='tg'?c.context||'':c.targetContext||''}
 const lexical={shape,accepted,display,matches,context,caption(c,field='tg'){const v=context(c,field);return v?`<p class="sensecontext">${esc(v)}</p>`:''}};
 const lists=Language.code==='ja'?{noun:['本','学校','犬','猫','電車','家','水','花','木','車'],verb:['読む','書く','食べる','飲む','行く','来る','見る','聞く'],adjective:['大きい','小さい','赤い','青い','新しい','古い','速い','遅い'],grammar:['は','が','を','に','で','の','と','も','です','ます','ない','ある','いる','私','本','水']}:{noun:['书','学校','狗','猫','火车','房子','水','花','树','车'],verb:['读','写','吃','喝','去','来','看','听','学习','工作'],adjective:['大','小','红','蓝','新','旧','快','慢'],grammar:['我','你','他','的','了','吗','是','有','在','不','也','想','很','和','一个','一只']};
 function choose(answer,alternatives,config,valid){if(config.language==='de')return EnglishDistractors.choose(answer,alternatives,config,valid);
  let limit=config.level==='guided'?3:config.level==='hard'?7:5,blocked=new Set(valid.flatMap(x=>TokenizerStrategy.split(x,config)).map(norm)),out=[];
  function add(w){w=String(w).trim().replace(/[.!?。！？,，]+$/u,'');if(w&&!blocked.has(norm(w))&&!out.some(x=>norm(x)===norm(w)))out.push(w)}
  if(config.card){let c=config.card,role=roleCard(c),pool=shuffle(Vocabulary.cards().filter(x=>x.id!==c.id&&!x.generated&&roleCard(x)===role&&deNorm(x.de)!==deNorm(c.de)));pool.sort((a,b)=>(b.topic===c.topic)-(a.topic===c.topic));pool.forEach(x=>add(x.tg));shuffle(lists[role]||lists.noun).forEach(add)}
  else{alternatives.flatMap(x=>TokenizerStrategy.split(x,{...config,tokens:undefined})).forEach(add);shuffle(lists.grammar).forEach(add)}if(out.length<limit)shuffle(lists.noun).forEach(add);return out.slice(0,limit)}
 return {lexical,distractors:{choose,roleCard},sentence:{variants(){return []}}};
})();
