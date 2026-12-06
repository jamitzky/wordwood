/* Compose the shared engine and the build-selected plugins. */
function pluginHome(){if(PACK.profile==='script-preview'){page('<section class="wwcard"><h1>🦊 '+esc(Language.brand)+'</h1><p>'+esc(Language.ui('Schriftwelten – Entwicklungsvorschau','Script worlds – development preview'))+'</p></section>','plugin-hub',false);return}Living.visit('home')}
PluginHost.start({
 language:()=>Language.code,locale:()=>uiLang,
 data:id=>PACK.pluginData?.[id]||{},
 view:page,home:pluginHome,shuffle,
 getState:id=>S().plugins?.[id],
 setState:(id,value)=>{(S().plugins??={})[id]=value;save()},
 learning:{get:Learning.record,due:Learning.due,priority:Learning.priority,record:Learning.update},
 reward:()=>{S().correctAnswers=(S().correctAnswers||0)+1;save();if(S().correctAnswers%10===0)fireworks(0)}
});
S().curriculum=Vocabulary.validate(S().curriculum);if(S().campaign)S().campaign=Campaign.clean(S().campaign);savePrefs();
resolveGUI();if(PACK.profile==='script-preview'){document.querySelector('.gui-label').hidden=false;pluginHome()}else {if(S().living)S().living=Living.clean(S().living);if(!S().living?.visited&&!S().campaign?.room&&!Object.values(S().campaign?.progress||{}).some(p=>p.cards?.length))Living.visit('home');else home();
}
