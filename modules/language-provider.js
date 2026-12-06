/* Provider registry / Abstract Factory boundary. All campaign and curriculum content is in PACK. */
const Language=(()=>{
 const p=PACK, target=p.code;
 const normalize=s=>String(s).normalize('NFC').toLocaleLowerCase(target).replace(/[’‘]/g,"'").replace(/\s+([?!.,;:])/g,'$1').replace(/[.!?;:]+$/,'').replace(/\s+/g,' ').trim();
 const fr=target==='fr';
 const uiExtra=p.uiExtra||{};
 const fromEnglish=new Map(Object.entries(p.translations).filter(([k,v])=>v.en&&v[target]).map(([k,v])=>[v.en,v[target]]));
 function native(e){return fr?(uiExtra[e]||fromEnglish.get(e)||e):e}
 function ui(d,e){return uiLang==='de'?d:fr?(uiExtra[e]||p.translations[d]?.fr||native(e)):e}
 function targetText(t){return fr?native(t):t}
 function canon(s){return normalize(s).replace(fr?/\b(?:le|la|les|un|une|des|du|de|au|aux)\s+|\bl'/g:/\b(the|a|an)\b/g,'').replace(/\s+/g,' ').trim()}
 // The parser translates surface forms into canonical action/direction identifiers, not story prose.
 const commandNorm=s=>String(s).normalize('NFC').toLowerCase().replace(/’/g,"'").replace(/[^\p{L}\p{N}' ]/gu,' ').replace(/\s+/g,' ').trim();
 const reverse=new Map(Object.entries(p.commands).map(([id,word])=>[commandNorm(word),id]));
 const aliases=new Map();if(fr){for(const [id,form] of Object.entries(p.commandForms)){aliases.set(commandNorm(form),id);let bare=commandNorm(form).replace(/\b(?:le|la|les|un|une|des|du)\s+|\bl'/g,'');aliases.set(bare,id)}
  for(const [a,b] of Object.entries({'prends':'prendre','prend':'prendre','ouvre':'ouvrir','déverrouille':'déverrouiller','remplis':'remplir','verse':'verser','donne':'donner','attache':'attacher','sonne':'sonner','utilise':'utiliser','lis':'lire','allume':'allumer','regarde':'regarder','examine':'examiner','va':'aller','allez':'aller','inspecte':'examiner','cherche':'examiner','prenez':'prendre','ouvrez':'ouvrir'}))reverse.set(a,reverse.get(b)||b);reverse.set('allumer','turn_on');reverse.set('lumière','light');}
 function parseCommand(raw){if(!fr)return String(raw);let s=commandNorm(raw);if(aliases.has(s))return aliases.get(s);s=s.replace(/\b(?:le|la|les|un|une|des|du|de|au|aux)\s+|\bl'/g,'');if(aliases.has(s))return aliases.get(s);let tokens=s.split(' ').map(w=>reverse.get(w)||w);let t=tokens.join(' ').replace('turn_on','turn on').replace(/^(go) (?:to )?/,'go ');return t}
 function commandWord(w){return fr?(p.commands[w]||w):w}
 function commandBank(raw,actions){if(!fr)return raw;let out=[...raw.map(commandWord),'la','le','les','l’eau','allumer','au',...(raw.includes('east')?['l’est']:[]),...(raw.includes('west')?['l’ouest']:[]),...actions.flatMap(a=>(p.commandForms[a.cmd]||'').split(' '))];return [...new Set(out.filter(Boolean))]}
 function miniText(en,de){return [targetText(en),de]}
 return {code:target,name:p.name,brand:p.brand,pack:p,ui,native,targetText,normalize,canon,parseCommand,commandWord,commandBank,miniText};
})();

const LANGS={[Language.code]:PACK.language},nativeNames={[Language.code]:Language.name},translations=structuredClone(PACK.translations);let uiLang=Language.code;
const all={[Language.code]:PACK.core.cards};const CAMPAIGN_PACKS={[Language.code]:{levels:PACK.levels}};
const schoolGapDE=PACK.schoolGapDE,schoolGrammarEN=PACK.schoolGrammar,phraseDE=PACK.phraseDE;
const rewardText={[Language.code]:['10 correct answers!','Perfect tour!','All pairs found!','Treasure found!'].map(Language.native)};
