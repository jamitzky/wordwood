
// A language-independent tile renderer. Answer strings and distractors come from language/quest data.
/* Vocabulary sense adapter: display context without changing stable learning IDs.
   Optional custom pack fields: context (German), targetContext (English),
   accepted (equivalent English answers), acceptedTranslations (German equivalents). */
const EnglishSentenceAnswers={variants(answer){const a=answer.trim(),v=[];let m=a.match(/^(.+?) (yesterday|tomorrow|today|every day)\.?$/i);if(m&&!/[?,]/.test(a)){let front=m[2][0].toUpperCase()+m[2].slice(1),rest=m[1].replace(/^(The|She|He|We|They|My|Your|It)\b/,x=>x.toLowerCase());v.push(front+' '+rest+'.')}if(a==='We do not have a dog.')v.push('We have no dog.');return [...new Set(v)]}};
const EnglishLexicon=(()=>{
 const entries={
 'achieve|erreichen':['ein Ziel erreichen','achieve a goal',[]],
 'look forward to|sich freuen auf':['in Erwartung von etwas Schönem (mit folgendem Nomen oder Verb auf -ing)','in anticipation of something pleasant',[]],
 'i like|ich mag': ['', '', []],
 'difficult|schwer': ['nicht einfach','not easy',['hard']],
 'easy|leicht': ['nicht schwierig','not difficult',['simple']],
 'tall|groß': ['Körpergröße','height of a person',[]],
 'short|klein': ['Körpergröße','height of a person',[]],
 'big|groß': ['Größe eines Gegenstands','size of an object',['large']],
 'small|klein': ['Größe eines Gegenstands','size of an object',['little']],
 'poor|arm': ['wenig Geld haben','having little money',[]],
 'rich|reich': ['viel Geld haben','having lots of money',['wealthy']],
 'ice cream|eis': ['zum Essen','frozen dessert',[]],
 'the bank|die bank': ['Geldinstitut','financial institution',[]],
 'right|rechts': ['Richtung','direction',[]],
 'left|links': ['Richtung','direction',[]],
 'the right|das recht': ['Anspruch oder Berechtigung','entitlement',[]],
 'the square|der platz': ['in einer Stadt','in a town',[]],
 'the class|die klasse': ['Schulklasse','school class',[]],
 'the break|die pause': ['Unterrichtspause','school break',[]],
 'clean|sauber': ['Eigenschaft','adjective',[]],
 'clean|putzen': ['Tätigkeit','verb',[]],
 'swim|schwimmen': ['Tätigkeit, Verb','verb',[]],
 'swimming|schwimmen': ['Sportart, Nomen','sport, noun',[]],
 'a lot of|viel': ['vor einem Nomen','before a noun',[]],
 'a lot|viel': ['ohne folgendes Nomen','without a following noun',[]],
 'lend|leihen': ['jemandem etwas geben, vorübergehend','give temporarily',[]],
 'lend|verleihen': ['jemandem etwas geben, vorübergehend','give temporarily',[]],
 'borrow|ausleihen': ['sich etwas von jemandem leihen','receive temporarily',[]],
 'disagree|widersprechen': ['anderer Meinung sein','have a different opinion',[]],
 'contradict|widersprechen': ['einer Aussage entgegentreten','challenge a statement',[]],
 'grey|grau': ['', '', ['gray']],
 'apologise|sich entschuldigen': ['', '', ['apologize']],
 'emphasise|betonen': ['', '', ['emphasize']],
 'prioritise|priorisieren': ['', '', ['prioritize']],
 'autumn|herbst': ['', '', ['fall']],
 'mum|mama': ['', '', ['mom']],
 'a trip|die reise': ['ein Ausflug oder eine Reise','a visit or excursion',[]],
 'journey|reise': ['Weg von einem Ort zum anderen','travel from one place to another',[]],
 'the clock|die uhr': ['Wand- oder Tischuhr','wall or table clock',[]],
 'the medicine|die medizin': ['Arzneimittel','medication',[]],
 'the head|der kopf': ['Körperteil','body part',[]],
 'the hair|die haare': ['auf dem Kopf','on the head',[]],
 'a leaf|ein blatt': ['an einem Baum','on a tree',[]],
 'leaves|blätter': ['an einem Baum','on a tree',[]],
 'wind|der wind': ['Wetter','weather',[]],
 'spring|frühling': ['Jahreszeit','season',[]],
 'fall|herbst': ['Jahreszeit','season',[]],
 'orange|orange': ['Farbe','colour',[]],
 'half past|halb': ['Uhrzeit, nach der vollen Stunde','time of day',[]],
 'their|ihr': ['Besitz von mehreren Personen','possessive, plural owners',[]],
 'she|sie': ['eine weibliche Person','one female person',[]],
 'you|du': ['eine Person, direkte Anrede','direct address',[]],
 'i want|ich möchte': ['', '', ['I would like',"I'd like"]],
 'an answer|die antwort': ['Nomen','noun',[]],
 'answer|antworten': ['Verb','verb',[]],
 'a question|die frage': ['Nomen','noun',[]],
 'work|die arbeit': ['Tätigkeit, Nomen','noun',[]],
 'match|streichholz': ['zum Anzünden','for lighting a fire',[]],
 'letter|brief': ['Post','mail',[]],
 'light|licht': ['Helligkeit','illumination',[]]
 };
 const n=s=>String(s).normalize('NFC').toLowerCase().replace(/’/g,"'").trim();
 function data(c){return entries[n(c.tg)+'|'+n(c.de)]||[]}
 function context(c,field='tg'){let d=data(c);return field==='tg'?(c.context||d[0]||''):(c.targetContext||d[1]||'')}
 // Presentation policy: use the dictionary infinitive and preserve the source article's meaning.
 const infinitiveHeads=new Set(('afford agree allocate answer apologise apologize arrange ask avoid be become believe belong borrow break bring brush build buy call carry catch charge choose clarify clean close collaborate come consider contradict cook cope dance decide describe do download draw drink eat encourage emphasise emphasize evaluate explain feed fill find finish forgive forget get give go greet happen have hear help implement improve insert invite keep know learn lend lie light listen live look make mean meet mention move negotiate need open paint pay play pour practise practice prepare protect persuade prioritise prioritize put read recover remember repair repeat replace return ride ring run say search see sell set share sing sit sleep speak stand stop suggest swim sweep take talk teach tell think tidy tie travel try turn understand use visit wait wake walk want wash watch wear win work write achieve congratulate cross whisper hang arrange refuse accept draw').split(' '));
 const massNouns=new Set(('bread milk water rice cheese juice money health work pain rain wind freedom peace war equality evidence knowledge information luggage wildlife pollution traffic music weather homework hair advice furniture equipment news fruit pasta meat fish').split(' '));
 const articleFor=s=>/^(?:honest|honou?r|hour|heir)\b/i.test(s)||/^[aeiou]/i.test(s)&&! /^(?:uni(?:t|v|c)|use|user|usual|eu|one|once)/i.test(s)?'an':'a';
 function shape(c,picture=false){let de=c.de.trim(),tg=c.tg.trim(),role=EnglishDistractors.roleCard(c),article=de.match(/^(der|die|das|ein|eine|einen|einem|einer|den|dem|des)\s+(?=[A-ZÄÖÜ])/),indef=article&&/^ein/.test(article[1]),eng=tg.match(/^(a|an|the)\s+/i),bare=tg.replace(/^(a|an|the)\s+/i,''),proper=/^(?:the )?(?:USA|UK|United States|United Kingdom|Netherlands|Switzerland)$/i.test(tg),startsWithPronoun=/^(?:ich|du|er|sie|es|wir|ihr)\s/i.test(de),last=de.split(/\s+/).at(-1),first=tg.replace(/^to\s+/i,'').split(/\s+/)[0].toLowerCase();
 let verb=!c.generated&&!startsWithPronoun&&!/[.!?]$/.test(tg)&&! /^(I|you|he|she|we|they|it)\s/i.test(tg)&&(!/^(?:Zahlen|Farben|Wochentage|Monate|Länder|Kleine Wörter|Ortsangaben|Eigenschaften|Charakter|Besitz|Fragewörter|Mengen)/.test(c.topic||''))&&(infinitiveHeads.has(first)||/^to\s/i.test(tg))&&(/^sich\s/.test(de)||/^[a-zäöüß-]+(?:en|eln|ern)$/.test(last)||/^zu\s/.test(de));
 if(verb){if(!/^to\s/i.test(tg))tg='to '+tg;return {de,tg,articleStyle:'',verb:true,role:'verb'}}
 let noun=(role==='noun'||!!article)&&!/^a lot(?: of)?$|^a little$/i.test(tg),articleStyle='';if(article&&/^[a-zäöüß-]+(?:en|eln|ern)$/.test(last)&&!verb&&de.split(/\s+/).length>2)return {de,tg,articleStyle:'',verb:false,role};if(!noun||proper)return {de,tg,articleStyle,verb:false,role};
 if(picture){tg=bare;articleStyle='bare'}else if(article&&eng){articleStyle=indef?'indef':'def';tg=(indef?(eng[1].toLowerCase()==='an'?'an':articleFor(bare)):'the')+' '+bare}else if(article&&!eng){if(tg==='trousers'&&indef){tg='a pair of trousers';articleStyle=''}else if(/^(?:shoes|socks|trousers|glasses)$/i.test(tg)&&indef){tg='a pair of '+tg}else if(massNouns.has(tg.toLowerCase())){de=de.slice(article[0].length);articleStyle='bare'}else if(indef){tg=articleFor(bare)+' '+bare;articleStyle='indef'}else{tg='the '+bare;articleStyle='def'}}else if(!article&&eng){tg=bare;articleStyle='bare'}
 return {de,tg,articleStyle,verb:false,role:'noun'}}
 function accepted(c,field='tg',picture=false){let f=shape(c,picture);let a=field==='tg'?[f.tg,...(data(c)[2]||[]),...(c.accepted||[])]:[f.de,...(c.acceptedTranslations||[])];if(field==='tg')a=a.map((v,i)=>{if(!i)return v;let x=v.trim(),bare=x.replace(/^(a|an|the)\s+/i,'');if(f.articleStyle==='def')return 'the '+bare;if(f.articleStyle==='indef')return articleFor(bare)+' '+bare;if(f.articleStyle==='bare')return bare;if(f.verb&&!/^to\s/i.test(x))return 'to '+x;return x});return [...new Set(a.filter(Boolean))]}
 function display(c,field='tg',picture=false){return shape(c,picture)[field]}
 function matches(c,v,field='tg',picture=false){return accepted(c,field,picture).some(a=>norm(a)===norm(v))}
 function caption(c,field='tg'){let t=context(c,field);return t?`<p class="sensecontext" lang="${field==='tg'?'de':'en'}">${esc(t)}</p>`:''}
 return {context,accepted,matches,caption,display,shape};
})();

/* Strategy: distractors are whole lexical units, selected by grammatical role and topic.
 * This is a lightweight heuristic, not a POS tagger. The curriculum remains replaceable.
 * Explicit grammar alternatives have priority. No letter/anagram exercises are generated. */
const EnglishDistractors=(()=>{
 const words=s=>String(s).normalize('NFC').trim().split(/\s+/).filter(Boolean);
 const key=s=>String(s).normalize('NFC').toLowerCase().replace(/’/g,"'").replace(/[.!?;,:]+$/,'');
 const clean=s=>key(s).replace(/^(a|an|the|der|die|das|ein|eine|einen|einem|einer) /,'');
 const groups={tg:{
  verb:'like love hate prefer need want know think hope believe remember forget choose understand learn read write speak listen ask answer help find take give open close carry buy sell make build repair travel wait work play eat drink walk run sleep swim sing dance draw explain describe avoid replace improve suggest decide protect consider achieve borrow lend accept refuse agree disagree',
  adjective:'good bad easy difficult cheap expensive big small tall short old new beautiful ugly fast slow hot cold warm clean dirty rich poor happy sad angry worried calm nervous brave shy friendly careful useful available possible different important serious strange curious clever tired hungry thirsty',
  noun:'book letter door window table chair desk key bag box bottle cup plate spoon fork pencil notebook ticket map bicycle bus train car house garden bridge river forest dog cat bird horse apple pear bread cake milk water teacher student friend family school shop station office library city street mountain',
  adverb:'always never sometimes often usually rarely today tomorrow yesterday soon already still slowly quickly carefully here there everywhere nowhere',
  preposition:'in on under above behind beside between near over from into with without for to at',
  pronoun:'I you he she we they it me him her us them',
  article:'a an the',determiner:'my your his her our their this that these those',
  conjunction:'and but or because although unless while if since',question:'what where when why how who which',
  auxiliary:'am is are was were be been being have has had do does did will would can could should must may might',
  number:'one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty sixty seventy eighty ninety hundred',
  color:'red blue green yellow black white orange brown pink grey purple',
  weekday:'Monday Tuesday Wednesday Thursday Friday Saturday Sunday',month:'January February March April May June July August September October November December',
  other:'yes no maybe please hello goodbye thanks'},de:{
  verb:'mögen lieben hassen brauchen wollen wissen denken hoffen glauben erinnern vergessen wählen verstehen lernen lesen schreiben sprechen zuhören fragen antworten helfen finden nehmen geben öffnen schließen tragen kaufen verkaufen machen bauen reparieren reisen warten arbeiten spielen essen trinken gehen laufen schlafen schwimmen singen tanzen zeichnen erklären beschreiben vermeiden ersetzen verbessern vorschlagen entscheiden schützen überlegen erreichen leihen zustimmen widersprechen',
  adjective:'gut schlecht leicht schwierig billig teuer groß klein alt neu schön hässlich schnell langsam heiß kalt warm sauber schmutzig reich arm glücklich traurig wütend besorgt ruhig nervös mutig schüchtern freundlich vorsichtig nützlich verfügbar möglich verschieden wichtig ernst seltsam neugierig klug müde hungrig durstig',
  noun:'Buch Brief Tür Fenster Tisch Stuhl Schreibtisch Schlüssel Tasche Kiste Flasche Tasse Teller Löffel Gabel Bleistift Heft Fahrkarte Karte Fahrrad Bus Zug Auto Haus Garten Brücke Fluss Wald Hund Katze Vogel Pferd Apfel Birne Brot Kuchen Milch Wasser Lehrer Schüler Freund Familie Schule Laden Bahnhof Büro Bibliothek Stadt Straße Berg',
  adverb:'immer nie manchmal oft meistens selten heute morgen gestern bald schon noch langsam schnell vorsichtig hier dort überall nirgends',preposition:'in auf unter über hinter neben zwischen bei von mit ohne für zu an',pronoun:'ich du er sie es wir ihr mich dich ihn uns euch',article:'der die das ein eine einen einem einer eines den dem des',determiner:'mein dein sein ihr unser euer dieser diese dieses',conjunction:'und aber oder weil obwohl während wenn damit seit',question:'was wo wann warum wie wer welcher welche welches',auxiliary:'bin bist ist sind seid war waren sein habe hast hat haben hatte werde wirst wird werden kann kannst können könnte soll sollte muss müssen',number:'eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig hundert',color:'rot blau grün gelb schwarz weiß orange braun rosa grau lila',weekday:'Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag',month:'Januar Februar März April Mai Juni Juli August September Oktober November Dezember',other:'ja nein vielleicht bitte hallo tschüss danke'}};
 const list={}, tokenIndex={};for(let f of ['tg','de']){list[f]={};tokenIndex[f]=new Map();for(let [r,v] of Object.entries(groups[f]))list[f][r]=v.split(' ');for(let r of ['article','pronoun','determiner','auxiliary','conjunction','question','number','weekday','month','color','preposition','verb','adjective','adverb','noun','other'])for(let w of list[f][r])if(!tokenIndex[f].has(key(w)))tokenIndex[f].set(key(w),r)}
 const rand=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function roleCard(c){let d=c.de.trim(),t=c.tg.trim(),topic=c.topic||'';if(/Zahlen/.test(topic))return 'number';if(/Farben/.test(topic))return 'color';if(/Wochentage/.test(topic))return 'weekday';if(/Monate/.test(topic))return 'month';if(/Fragewörter/.test(topic))return 'question';if(/Besitz/.test(topic))return 'determiner';if(/Ortsangaben/.test(topic))return 'preposition';if(/^(der|die|das|ein|eine)\s+[A-ZÄÖÜ]/.test(d)||/^(a|an|the)\s+/i.test(t))return 'noun';if(/^(ich|du|er|sie|wir|ihr)\s+/i.test(d))return 'phrase';if(/^[A-ZÄÖÜ]/.test(d)&&!/[.!?]$/.test(d))return 'noun';if(/^(sich |zu )/.test(d)||/(?:en|eln|ern)$/.test(d)&&!/[A-ZÄÖÜ]/.test(d)&&!(/Eigenschaften|Charakter|Gefühle|Farben/.test(topic)))return 'verb';if(/Eigenschaften|Charakter|Gefühle/.test(topic))return 'adjective';for(let r of ['pronoun','conjunction','question','adverb','preposition','auxiliary','verb','adjective','other'])if(list.tg[r].some(v=>key(v)===key(t)))return r;return 'other'}
 function roleToken(t,f,card=null){let k=key(t);let known=tokenIndex[f].get(k);if(known)return known;if(card){let ps=words(card[f]);if(ps.length===1)return card.role||roleCard(card);if((card.role||roleCard(card))==='noun'&&ps.length===2&&/^(a|an|the|der|die|das|ein|eine) /i.test(card[f])&&key(ps[1])===k)return 'noun';}if(f==='de'&&/^[A-ZÄÖÜ]/.test(t))return 'noun';if(f==='de'&&/(en|eln|ern)$/.test(k))return 'verb';if(f==='tg'&&/ly$/.test(k))return 'adverb';if(f==='tg'&&/(tion|ment|ness|ity|ship|ance|ence)$/.test(k))return 'noun';if(f==='tg'&&/(able|ible|ous|ive|ful|less|al)$/.test(k))return 'adjective';return 'other'}
 // Build indices once per installed pack. Avoid sampling across unrelated installed packs.
 let cachedPack=null, indexed=[];function corpus(){let p=Vocabulary.active();if(p!==cachedPack){cachedPack=p;indexed=p.cards.filter(c=>!c.generated).map(c=>({...c,role:roleCard(c)}))}return indexed}
 function lexical(c,f,target,accepted,limit){let p=corpus(),other=f==='tg'?'de':'tg',blocked=new Set(accepted.flatMap(words).map(key)),blockedFull=new Set(accepted.map(clean));let candidates=p.filter(x=>x.id!==c.id&&clean(x[other])!==clean(c[other])&&!blockedFull.has(clean(x[f])));let course=c.level||Vocabulary.level();let role=roleCard(c),parts=words(target),scores=new Map();function add(v,score){if(!v||blocked.has(key(v))||blockedFull.has(clean(v)))return;let k=key(v);if(!scores.has(k)||scores.get(k).score<score)scores.set(k,{v,score})}
 // Prefer content-word substitutions. For 'I like', choose other verbs, not random objects.
 let verbPhrase=f==='tg'&&/^(I|you|we|they|he|she)\s+/i.test(target)&&parts.length===2&&!/^(am|is|are|was|were|have|has|had|can|will|would|must|should|do|does|did)$/i.test(parts[1]);
 if(verbPhrase){let conjugate=/^(he|she)$/i.test(parts[0]),forms=/^(like|love|hate|prefer|likes|loves|hates|prefers)$/i.test(parts[1])?['like','love','hate','prefer','need','want','know','remember','understand','forget']:['play','eat','drink','speak','read','write','learn','work','live','walk','run','swim','sing','dance','listen'];for(let v of rand(forms))add(conjugate?(v.endsWith('e')?v+'s':v==='prefer'?'prefers':v+'s'):v,100+Math.random());}
 let roles=parts.map((w,i)=>{if(verbPhrase&&i===1)return 'verb';let r=roleToken(w,f,c);if(r==='other'&&parts.length>1&&i>0&&role==='noun')r='noun';if(r==='other'&&i===0&&role==='verb')r='verb';return r});
 for(let x of candidates){let ps=words(x[f]),same=x.topic===c.topic,near=x.level===course;let score=(same?25:0)+(near?12:0)+Math.random();if(parts.length===1){let v=ps.length===1?ps[0]:x.role===role&&/^(a|an|the|der|die|das|ein|eine) /i.test(x[f])&&ps.length===2?ps[1]:null;if(v&&((x.role===role&&role!=='phrase'&&role!=='other')||roleToken(v,f,x)===roles[0]&&roles[0]!=='other'))add(v,score+35)}else{
  // Match a phrase with the same grammatical frame; prefer substitutions in its content slots.
  for(let i=0;i<parts.length;i++){let r=roles[i];if(['article','pronoun','determiner','conjunction','other'].includes(r))continue;for(let j=0;j<ps.length;j++){let v=ps[j],rr=roleToken(v,f,x);if(rr===r||(ps.length===1&&x.role===r)){let aligned=ps.length===parts.length&&j===i,frame=aligned&&ps.some((w,k)=>k!==i&&key(w)===key(parts[k]));add(v,score+(frame?70:aligned?22:5)+(r==='verb'||r==='noun'||r==='adjective'?14:0))}}}
 }}
 for(let i=0;i<parts.length;i++){let r=roles[i];if(parts.length>1&&['article','pronoun','determiner','conjunction','other'].includes(r))continue;for(let v of rand(list[f][r]||list[f].other))add(v,15+Math.random())}
 // A tiny custom pack or an unclassified expression still needs useful choices.
 if(scores.size<limit){let fallback=roles.find(r=>['noun','verb','adjective','adverb','number','color','weekday','month','preposition','auxiliary','question'].includes(r))||role;for(let v of rand(list[f][fallback]||list[f].noun))add(v,1+Math.random())}
 return [...scores.values()].sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.v)
 }
 function exercise(target,alternatives,f,accepted,limit){let blocked=new Set(accepted.flatMap(words).map(key)),out=[],add=v=>{if(v&&!blocked.has(key(v))&&!out.some(x=>key(x)===key(v)))out.push(v)};let ps=words(target),roles=ps.map(w=>roleToken(w,f));let explicit=rand([...new Set(alternatives.flatMap(words))]);for(let v of explicit)if(roles.includes(roleToken(v,f))||ps.length===1)add(v);for(let v of explicit)add(v);let relevant=roles.filter(r=>!['article','pronoun','determiner','conjunction','other'].includes(r));for(let r of relevant)for(let v of rand(list[f][r]||[]))add(v);if(out.length<limit)for(let v of rand(list[f][roles[0]]||list[f].noun))add(v);return out.slice(0,limit)}
 function choose(answer,alternatives,config,accepted){let f=config.language==='de'?'de':'tg',limit=config.level==='guided'?3:config.level==='hard'?7:5;return config.card?lexical(config.card,f,answer,accepted,limit):exercise(answer,alternatives,f,accepted,limit)}
 return {choose,roleCard};
})();

