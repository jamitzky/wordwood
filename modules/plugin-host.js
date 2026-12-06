/* SPDX-License-Identifier: GPL-3.0-only
 * Plugin Registry / Mediator / Observer. A trusted build-time extension API, not a sandbox.
 * Dependencies are injected at bootstrap; plugins never need controller globals. */
const PluginHost=(()=>{
 const VERSION=1, plugins=new Map(), pages=new Map(), activities=new Map(), places=new Map(), listeners=new Map(), settings=new Map();
 let audio=null;
 let services=null, current=null, cleanup=null, initialized=false;
 const valid=id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(id);
 const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const fail=m=>{throw new Error('Plugin API: '+m)};
 function register(def){if(initialized||!valid(def?.id)||def.apiVersion!==VERSION||typeof def.install!=='function'||plugins.has(def.id))fail('invalid or duplicate plugin');plugins.set(def.id,def)}
 function put(map,owner,id,value){if(!valid(id)||map.has(owner+':'+id))fail('invalid or duplicate registration: '+id);map.set(owner+':'+id,{...value,owner,id});return owner+':'+id}
 function scopedKey(owner,itemId){if(typeof itemId!=='string'||!itemId.length||itemId.length>200||itemId.includes('|'))fail('invalid item id');return 'plugin:'+owner+':'+itemId}
 function card(owner,itemId){return {id:scopedKey(owner,itemId),language:services.language()}}
 function skill(k){if(!valid(k))fail('invalid skill');return k}
 function emit(type,data){for(const f of [...(listeners.get(type)||[])]){try{f(copy(data))}catch(e){console.error('Plugin event '+type,e)}}}
 function title(v){return typeof v==='string'?v:v?.[services.locale()]??v?.de??v?.en??''}
 function api(owner){return Object.freeze({
  version:VERSION,language:services.language(), data:copy(services.data(owner)),
  text:title, locale:()=>services.locale(),
  pages:Object.freeze({register(id,def){if(typeof def?.mount!=='function')fail('page mount required');return put(pages,owner,id,def)},open(id,params={}){open(owner+':'+id,params)},back(){services.home()}}),
  activities:Object.freeze({register(id,create){if(typeof create!=='function')fail('activity factory required');return put(activities,owner,id,{create})},create(id,args){const a=activities.get(owner+':'+id);if(!a)fail('unknown activity '+id);return a.create(copy(args))}}),
  world:Object.freeze({registerLocation(id,def){if(!valid(def?.page))fail('location page required');return put(places,owner,id,def)}}),
  settings:Object.freeze({register(id,mount){if(typeof mount!=='function')fail('settings mount required');return put(settings,owner,id,{mount})}}),
  audio:Object.freeze({
   register(adapter){if(audio||!adapter||typeof adapter.speak!=='function'||typeof adapter.available!=='function')fail('invalid or duplicate audio adapter');audio=adapter},
   available:()=>!!audio?.available(),
   speak:(text,options={})=>audio?.speak(String(text),options)??Promise.resolve(false),
   stop:()=>audio?.stop(),busy:()=>!!audio?.busy(),
   subscribe:fn=>audio?.subscribe(fn)??(()=>{}),
   button:(text,options={})=>audioButton(text,options),
   accepted:text=>audioAccepted(text)
  }),
  course:Object.freeze({cards:()=>copy(services.courseCards()),record(itemId,skillName,correct){if(typeof correct!=='boolean')fail('correct must be boolean');const c=services.courseCards().find(x=>x.id===itemId);if(!c)fail('unknown course item');const k=skill(skillName);services.learning.record(c,correct,k);if(correct)services.reward();return copy(services.learning.get(c,k))},priority(itemId,k){const c=services.courseCards().find(x=>x.id===itemId);return c?services.learning.priority(c,skill(k)):0}}),
  events:Object.freeze({on(type,fn){if(typeof fn!=='function'||!['learning:result','navigation:open','navigation:close'].includes(type))fail('invalid event subscription');let set=listeners.get(type)||new Set();set.add(fn);listeners.set(type,set);return ()=>set.delete(fn)}}),
  learning:Object.freeze({get(itemId,k){return copy(services.learning.get(card(owner,itemId),skill(k)))},due(itemId,k){return services.learning.due(card(owner,itemId),skill(k))},priority(itemId,k){return services.learning.priority(card(owner,itemId),skill(k))},record(result){if(typeof result?.correct!=='boolean')fail('correct must be boolean');const c=card(owner,result.itemId),k=skill(result.skill);services.learning.record(c,result.correct,k);if(result.correct)services.reward();return copy(services.learning.get(c,k))}}),
  storage:Object.freeze({get(){return copy(services.getState(owner))||{}},set(value){if(!value||typeof value!=='object'||Array.isArray(value))fail('state must be object');services.setState(owner,copy(value))}}),
  shuffle:xs=>services.shuffle(xs)
 })}
 function start(injected){if(initialized)fail('already initialized');services=injected;initialized=true;for(const p of plugins.values())p.install(api(p.id));for(const l of places.values())if(!pages.has(l.owner+':'+l.page))fail('unregistered page '+l.page)}
 function beforePage(view){audio?.beforePage?.(view);if(current){const old=current;current=null;const dispose=cleanup;cleanup=null;try{dispose?.()}finally{emit('navigation:close',{route:old.route})}}}
 function button(label,fn,icon){const b=document.createElement('button');b.type='button';b.textContent=(icon?icon+' ':'')+label;b.addEventListener('click',fn);return b}
 function audioButton(text,options={}){if(!audio||!String(text||'').trim())return null;return audio.button(String(text),options)}
 function audioMarkup(text,options={}){const b=audioButton(text,options);return b?.outerHTML||''}
 function audioAccepted(text){if(audio&&String(text||'').trim())audio.accepted(String(text))}
 function afterPage(root,view){if(!initialized)return;
  if(view==='campaignsettings'||view==='settings'){for(const s of settings.values()){const box=document.createElement('section');box.className='wwcard plugin-settings';box.dataset.pluginSettings=s.owner;root.append(box);s.mount(box)}}
  audio?.afterPage?.(root,view);
  if(!places.size||!['livingside','campaignmap','plugin-hub'].includes(view))return;const section=document.createElement('section');section.className='wwcard plugin-locations';const h=document.createElement('h2');h.textContent=title({de:'📚 Lernorte',en:'📚 Learning places',fr:'📚 Lieux d’apprentissage',es:'📚 Lugares de aprendizaje',it:'📚 Luoghi di apprendimento',tr:'📚 Öğrenme yerleri',ja:'📚 学習の場所',zh:'📚 学习地点'});section.append(h);const grid=document.createElement('div');grid.className='grid';for(const l of places.values())grid.append(button(title(l.title),()=>open(l.owner+':'+l.page,l.params||{}),l.icon));section.append(grid);root.append(section)}
 function open(route,params={}){const p=pages.get(route);if(!p)fail('unknown page '+route);services.view('<section class="wwcard" id="ww-plugin-root" data-learning></section>','plugin',false);const root=document.getElementById('ww-plugin-root');current={route,params:copy(params)};const nav=document.createElement('div');nav.className='row';nav.append(button(title({de:'Zurück zu den Lernorten',en:'Back to learning places',fr:'Retour aux lieux d’apprentissage',es:'Volver a los lugares de aprendizaje',it:'Torna ai luoghi di apprendimento',tr:'Öğrenme yerlerine dön',ja:'学習の場所へ',zh:'返回学习地点'}),()=>services.home(),'←'));root.append(nav);const target=document.createElement('div');target.className='plugin-content';root.append(target);const d=p.mount(target,{params:copy(params),text:title});cleanup=typeof d==='function'?d:null;emit('navigation:open',{route})}
 function refresh(){if(!current)return false;const {route,params}=current;open(route,params);return true}
 return Object.freeze({register,start,beforePage,afterPage,open,refresh,emit,audioMarkup,audioAccepted,audioBusy:()=>!!audio?.busy(),hasPages:()=>pages.size>0,version:VERSION,ids:()=>[...plugins.keys()]})
})();
