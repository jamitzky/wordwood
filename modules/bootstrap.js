
S().curriculum=Vocabulary.validate(S().curriculum);if(S().campaign)S().campaign=Campaign.clean(S().campaign);savePrefs();
resolveGUI();if(S().living)S().living=Living.clean(S().living);if(!S().living?.visited&&!S().campaign?.room&&!Object.values(S().campaign?.progress||{}).some(p=>p.cards?.length))Living.visit('home');else home();
