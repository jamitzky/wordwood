/* Provider registry / Abstract Factory boundary. All campaign and curriculum content is in PACK. */
const Language=(()=>{
 const p=PACK, target=p.code;
 const cjk=['ja','zh'].includes(target);
 const normalize=s=>String(s).normalize('NFC').toLocaleLowerCase(target).replace(/[’‘]/g,"'").replace(/\s+([?!.,;:])/g,'$1').replace(/[.!?;:。！？]+$/u,'').replace(/\s+/g,' ').trim().replace(cjk?/(?<=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])\s+(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu:/^$/g,'');
 const fr=target==='fr', foreign=target!=='en', es=target==='es', it=target==='it', tr=target==='tr';
 const adjective={en:'englisch',fr:'französisch',es:'spanisch',it:'italienisch',tr:'türkisch',ja:'japanisch',zh:'chinesisch'}[target];
 const uiExtra=p.uiExtra||{};
 const fromEnglish=new Map(Object.entries(p.translations).filter(([k,v])=>v.en&&v[target]).map(([k,v])=>[v.en,v[target]]));
 function native(e){return foreign?(uiExtra[e]||fromEnglish.get(e)||e):e}
 function ui(d,e){return uiLang==='de'?d.replace(/englisch(e[nmrs]?|$)/gi,(_,end)=>adjective+end).replace(/Englisch/g,adjective[0].toUpperCase()+adjective.slice(1)):foreign?(uiExtra[e]||p.translations[d]?.[target]||fromEnglish.get(e)||d):e}
 function targetText(t){return foreign?native(t):t}
 function canon(s){if(tr||cjk)return normalize(s);return normalize(s).replace(fr?/\b(?:le|la|les|un|une|des|du|de|au|aux)\s+|\bl'/g:es?/^(?:el|la|los|las|un|una|unos|unas)\s+/g:it?/^(?:il|lo|la|i|gli|le|un|uno|una)\s+|^l'|^un'/g:/\b(the|a|an)\b/g,'').replace(/\s+/g,' ').trim()}
 // The parser translates surface forms into canonical action/direction identifiers, not story prose.
 const commandNorm=s=>String(s).normalize('NFC').toLocaleLowerCase(tr?'tr':'en').replace(/’/g,"'").replace(/[^\p{L}\p{N}' ]/gu,' ').replace(/\s+/g,' ').trim();
 const reverse=new Map(Object.entries(p.commands).map(([id,word])=>[commandNorm(word),id]));
 const aliases=new Map();if(fr){for(const [id,form] of Object.entries(p.commandForms)){aliases.set(commandNorm(form),id);let bare=commandNorm(form).replace(/\b(?:le|la|les|un|une|des|du)\s+|\bl'/g,'');aliases.set(bare,id)}
  for(const [a,b] of Object.entries({'prends':'prendre','prend':'prendre','ouvre':'ouvrir','déverrouille':'déverrouiller','remplis':'remplir','verse':'verser','donne':'donner','attache':'attacher','sonne':'sonner','utilise':'utiliser','lis':'lire','allume':'allumer','regarde':'regarder','examine':'examiner','va':'aller','allez':'aller','inspecte':'examiner','cherche':'examiner','prenez':'prendre','ouvrez':'ouvrir'}))reverse.set(a,reverse.get(b)||b);reverse.set('allumer','turn_on');reverse.set('lumière','light');}
 const stripRomance=s=>s.replace(es?/\b(?:el|la|los|las|un|una|unos|unas|al|a)\s+/g:/\b(?:il|lo|la|i|gli|le|un|uno|una|a|al|allo|alla)\s+|\bl'|\bun'/g,'').trim();
 if(es||it){for(const [id,form] of Object.entries(p.commandForms)){aliases.set(commandNorm(form),id);aliases.set(stripRomance(commandNorm(form)),id)}
 const inf=es?{'ve':'ir','mira':'mirar','coge':'coger','toma':'coger','tomar':'coger','recoge':'coger','abre':'abrir','desbloquea':'desbloquear','usa':'usar','lee':'leer','da':'dar','ata':'atar','toca':'tocar','llena':'llenar','vierte':'verter','enciende':'encender','examina':'examinar'}:{'vai':'andare','guarda':'guardare','prendi':'prendere','raccogli':'prendere','apri':'aprire','sblocca':'sbloccare','usa':'usare','leggi':'leggere','dai':'dare','lega':'legare','suona':'suonare','riempi':'riempire','versa':'versare','accendi':'accendere','esamina':'esaminare'};
 for(const [a,b] of Object.entries(inf))reverse.set(a,reverse.get(b)||b);reverse.set(es?'encender':'accendere','turn_on');
 }
 if(tr){for(const [id,form] of Object.entries(p.commandForms)){aliases.set(commandNorm(form),id);let bare=commandNorm(form);if(bare.includes(' ')){let tokens=bare.split(' ');if(tokens.length===2)aliases.set(tokens.reverse().join(' '),id)}}
  const turkishExtra={'kuzey':'north','güney':'south','doğu':'east','batı':'west','kuzeye':'north','güneye':'south','doğuya':'east','batıya':'west','çevrene bak':'look around','çantam':'inventory','çanta':'inventory','sandığın kilidini aç':'unlock chest','lambayı aç':'turn on lamp','fener al':'take lantern','kutu aç':'open box','sandık aç':'unlock chest'};
  for(const [a,b] of Object.entries(turkishExtra))aliases.set(commandNorm(a),b);}
 if(cjk){for(const [id,form] of Object.entries(p.commandForms)){aliases.set(commandNorm(form).replace(/\s/g,''),id)}for(const [surface,id] of Object.entries(p.commandAliases||{}))aliases.set(commandNorm(surface).replace(/\s/g,''),id)}
 function parseCommand(raw){if(cjk)return aliases.get(commandNorm(raw).replace(/\s/g,''))||String(raw);if(tr){let s=commandNorm(raw);if(aliases.has(s))return aliases.get(s);let t=s.split(' ');if(t.length===2){let verb=reverse.get(t[1]),obj=reverse.get(t[0]);if(verb&&obj){let cmd=verb+' '+obj;return cmd==='open chest'||cmd==='unlock chest'?'unlock chest':cmd}}
 return s;}if(es||it){let s=commandNorm(raw);if(aliases.has(s))return aliases.get(s);s=stripRomance(s);if(aliases.has(s))return aliases.get(s);let tokens=s.split(' '), t=tokens.map(w=>reverse.get(w)||w).join(' ').replace('turn_on','turn on');if(t==='open chest')t='unlock chest';return t}if(!fr)return String(raw);let s=commandNorm(raw);if(aliases.has(s))return aliases.get(s);s=s.replace(/\b(?:le|la|les|un|une|des|du|de|au|aux)\s+|\bl'/g,'');if(aliases.has(s))return aliases.get(s);let tokens=s.split(' ').map(w=>reverse.get(w)||w);let t=tokens.join(' ').replace('turn_on','turn on').replace(/^(go) (?:to )?/,'go ');return t}
 function commandWord(w){return foreign?(p.commands[w]||w):w}
 function commandBank(raw,actions){if(cjk){return [...new Set([...raw.map(commandWord).filter(w=>w&&!/^[a-z ]+$/i.test(w)),...raw.filter(w=>['north','south','east','west'].includes(w)).flatMap(w=>(p.commandForms['go '+w]||'').split(' ')),...actions.flatMap(a=>(p.commandForms[a.cmd]||'').split(' ')),...(p.commandForms['look around']||'').split(' '),p.commandForms.inventory].filter(Boolean))]}if(tr){return [...new Set([...raw.filter(w=>!['the','to','in','on','with','turn'].includes(w)).map(commandWord),...raw.filter(w=>['north','south','east','west'].includes(w)).flatMap(w=>(p.commandForms['go '+w]||'').split(' ')),...actions.flatMap(a=>(p.commandForms[a.cmd]||'').split(' '))].filter(Boolean))]}if(es||it){return [...new Set([...raw.map(commandWord),...(es?['el','la','al','a']:['il','lo','la','a']),...actions.flatMap(a=>(p.commandForms[a.cmd]||'').split(' '))].filter(Boolean))]}if(!fr)return raw;let out=[...raw.map(commandWord),'la','le','les','l’eau','allumer','au',...(raw.includes('east')?['l’est']:[]),...(raw.includes('west')?['l’ouest']:[]),...actions.flatMap(a=>(p.commandForms[a.cmd]||'').split(' '))];return [...new Set(out.filter(Boolean))]}
 function miniText(en,de){return [targetText(en),de]}
 return {adjective,code:target,name:p.name,brand:p.brand,pack:p,ui,native,targetText,normalize,canon,parseCommand,commandWord,commandBank,miniText};
})();

const LANGS={[Language.code]:PACK.language},nativeNames={[Language.code]:Language.name},translations=structuredClone(PACK.translations);let uiLang=Language.code;
const all={[Language.code]:PACK.core.cards};const CAMPAIGN_PACKS={[Language.code]:{levels:PACK.levels}};
const schoolGapDE=PACK.schoolGapDE,schoolGrammarEN=PACK.schoolGrammar,phraseDE=PACK.phraseDE;
const rewardText={[Language.code]:['10 correct answers!','Perfect tour!','All pairs found!','Treasure found!'].map(Language.native)};
