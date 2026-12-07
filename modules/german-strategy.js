/* German target / English support. Preserve authored articles and spelling.
 * The legacy Card.de field is the support text, not a locale code. */
const GermanStrategy=(()=>{
 const words=s=>TokenizerStrategy.split(s,{}), norm=Language.normalize;
 const roleCard=c=>/Zahlen/.test(c.topic)?'number':/Farben/.test(c.topic)?'color':/Verben/.test(c.topic)?'verb':/^(?:der|die|das|ein|eine)\s+[A-ZÄÖÜ]/.test(c.tg)||/^[A-ZÄÖÜ][\p{L}-]+$/u.test(c.tg)?'noun':'other';
 function shape(c,picture=false){let tg=c.tg.trim(),de=c.de.trim();if(picture)tg=tg.replace(/^(?:der|die|das|ein|eine)\s+/,'');return {tg,de,role:roleCard(c),articleStyle:'',verb:roleCard(c)==='verb'}}
 function accepted(c,field='tg',pic=false){return [...new Set([shape(c,pic)[field],...(field==='tg'?(c.accepted||[]):(c.acceptedTranslations||[]))].filter(Boolean))]}
 function display(c,field='tg',pic=false){return shape(c,pic)[field]}
 // Ignore sentence-final punctuation, not umlauts, articles or word order.
 function matches(c,v,field='tg',pic=false){return accepted(c,field,pic).some(a=>norm(a)===norm(v))}
 function context(c,field='tg'){return field==='tg'?c.context||'':c.targetContext||''}
 function choose(answer,alternatives,config,valid){let limit=config.level==='guided'?3:config.level==='hard'?7:5,blocked=new Set(valid.flatMap(words).map(norm)),out=[],field=config.language==='de'?'de':'tg';
 function add(w){w=String(w).trim().replace(/[.!?]+$/,'');if(w&&!blocked.has(norm(w))&&!out.some(x=>norm(x)===norm(w)))out.push(w)}
 if(config.card){let c=config.card,role=roleCard(c);if(field==='tg'&&role==='noun'&&/^(der|die|das|ein|eine)\s/.test(answer))['der','die','das','ein','eine'].forEach(add);
 let pool=shuffle(Vocabulary.cards({core:true}).filter(x=>x.id!==c.id&&roleCard(x)===role&&norm(x[field==='tg'?'de':'tg'])!==norm(c[field==='tg'?'de':'tg'])));pool.sort((a,b)=>(b.topic===c.topic)-(a.topic===c.topic));pool.forEach(x=>words(x[field]).forEach(add))}
 alternatives.flatMap(words).forEach(add);(field==='de'?'the a an in on under with is are have has not will would book house school go eat tomorrow':'der die das den dem ein eine einen ist sind war haben hat wird werden ich du er sie wir nicht kein im auf unter über mit weil dass obwohl aber gehen sehen lesen heute morgen gestern Buch Haus Schule Hund Katze').split(' ').forEach(add);return out.slice(0,limit)}
 return {lexical:{shape,accepted,display,matches,context,caption(c,field='tg'){let t=context(c,field);return t?'<p class="sensecontext">'+esc(t)+'</p>':''}},distractors:{choose,roleCard},sentence:{variants(){return []}}}
})();
