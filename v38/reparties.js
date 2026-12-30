'use strict';
const Reparties=(()=>{
 // Deux chutes pour une élimination, deux pour un gros tour, par classe.
 const lines=[
 ['Il a bougé ! Je visais celui de derrière.', 'Rends-moi la flèche. J’ai laissé une caution.', 'Vous avez vu ça ? Moi, j’avais fermé les yeux.', 'Et dire qu’au village on me confie que les pigeons.'],
 ['Je vous somme de vous relever ! … Bon, je gagne.', 'Son dernier mot, c’était « clong ». Un érudit.', 'Pour le roi ! Et les frais de déplacement !', 'Notez bien « charge héroïque ». J’ai glissé.'],
 ['Il voulait retourner à la nature. J’ai fait le trou.', 'Enfin quelqu’un qui va nourrir mes plantes.', 'C’était la dose pour un chêne. Tant pis.', 'Vous riez moins, là, de mon diplôme en salade.'],
 ['Ah. C’était donc ça, le petit dessin avec le crâne.', 'Je connais un sort pour le ramener. Enfin, la moitié.', 'Qui a éternué pendant la formule ? Refais voir.', 'Et ça, c’était juste pour allumer la pipe.'],
 ['Personne ne m’a vu ? Alors applaudissez discrètement.', 'Il m’a pas entendu venir. Moi non plus, d’ailleurs.', 'Je facture au coup. Vous allez adorer la note.', 'Discrétion parfaite. À part les hurlements.'],
 ['Bravo, mon petit ! Lâche ça. LÂCHE.', 'Je lui avais dit « assis ». Il débute.', 'C’est moi qui fais tout le boulot. Je l’encourage.', 'On partage la gloire. Les croquettes, c’est pour lui.'],
 null,
 ['Il a tenté de me contourner. Il est mort de vieillesse.', 'C’est lui qui a cogné mon bouclier avec sa tête.', 'On m’avait dit de tenir la porte. J’ai pris le mur.', 'Et encore, j’ai le frein à main.'],
 ['Il est mort demain. J’ai pris un peu d’avance.', 'Minute de silence ! Voilà, je l’ai passée.', 'J’ai recommencé ce tour neuf fois. Souriez un peu.', 'Gardez vos applaudissements, je les ai déjà entendus.'],
 ['Il avait une chance sur deux. Moi, les deux.', 'J’avais misé sur lui. J’suis vraiment con.', 'Je maîtrise parfaitement le hasard depuis ce matin.', 'Quelqu’un sait combien ça fait, double de beaucoup ?'],
 ['À la flotte ! … Ah oui, on est en salle.', 'Je l’ai eu à l’abordage. Il attendait le bateau.', 'J’ai le pied marin. Pour les mains, c’est moins sûr.', 'Ça, c’est ma technique de négociation au port.'],
 ['Tiens, ça devait juste enlever les verrues.', 'Je note « ne pas servir frais »… ni tiède.', 'Qui a rangé mes fioles par goût ?', 'J’ai enfin trouvé le dosage ! Où est mon cobaye ?'],
 ['Le public est froid. Celui-là surtout.', 'Mon premier fan à tomber dans les pommes. Enfin, je crois.', 'Je vais faire une chanson de ça. Douze couplets minimum.', 'Et maintenant, la même, mais avec les pieds !'],
 ['Il a dit « du calme ». Je trouve que c’est très calme, là.', 'Il m’a traité de brute. J’attends ses excuses.', 'QUI A DIT QUE JE GÉRAIS MAL MES ÉMOTIONS ?', 'J’ai compté jusqu’à trois. Après, j’ai tapé. Deux fois.'],
 ['J’avais mis « à blanc ». C’est le nom du fabricant.', 'Pile dans le mille ! Le mille, c’était lequel ?', 'Bonne nouvelle, le canon marche. Mauvaise nouvelle, mes oreilles.', 'Quoi ? Plus fort ! J’entends que des cloches !'],
 ['Je l’avais prédit ! Enfin, j’avais dit « un truc grave ».', 'Je vois une grande lumière… Ah, c’est de son côté.', 'J’avais vu ce tour en rêve. J’avais un plus joli chapeau.', 'Les astres sont formels. C’est ma tournée.']
 ];
 // Le premier texte est aussi celui de l’aperçu dans le panneau audio.
 const signatures=[
  ['J’ai eu le méchant ! C’était bien celui qui bougeait ?', 'C’est fou ce qu’on vise mieux avec les deux yeux ouverts.'],
  ['Qu’on prévienne le roi ! … Et qu’on lui dise que j’ai fait ça seul.', 'Barde ! Reprends depuis mon entrée. Avec plus de trompettes.', 'Ci-gît le seul témoin de ma roulade involontaire.', 'Mon écuyer, mon épée ! … Ah, je l’ai dans la main.'],
  ['Il a rejoint la forêt. Je le plante jeudi.', 'Les orties, ça se caresse dans le sens du poil. Les miennes mordent.'],
  ['Je vous expliquerais bien le sort… mais il faudrait d’abord vous expliquer les mots.', 'Ne vous épuisez pas à comprendre. Admirez.', 'Encore un qui confondait « ignifugé » et « inflammable ».', 'La modestie ? J’ai lu le livre. Très surfait.'],
  ['J’avais dit « couvrez-moi ». Pas « chantez mon prénom ».', 'J’ai fait le boulot de trois personnes. Devinez qui va facturer trois fois.', 'On devait pas laisser de témoin. Le barde vend déjà des billets.', 'Vous pouvez faire moins de bruit ? J’entends plus mes victimes.'],
  ['Non, on ne le garde pas. Tu m’as déjà fait le coup avec le nécromancien.', 'Moi, je dis « va chercher ». Pour le reste, il improvise.'],
  null,
  ['Il a dit « pousse-toi ». J’ai poussé. C’était pas clair.', 'Je suis pas lent. J’arrive en une seule fois.'],
  ['Il a demandé cinq minutes. Je les ai prises sur son espérance de vie.', 'Si quelqu’un trouve un mardi, il est à moi.'],
  ['Il a tiré le roi. J’ai tiré le premier.', 'Je reconnais ce dé. Il me doit de l’argent.'],
  ['Il a voulu voir la mer. J’ai fait au plus près avec un seau.', 'À bâbord ! … L’autre bâbord, bande de meubles !'],
  ['Je l’avais pourtant bien écrit, « usage externe ». Sur le bouchon.', 'J’ai mélangé deux trucs interdits. Ça fait un truc autorisé ?'],
  ['Il a jeté une pièce pour que j’arrête. C’était pas assez.', 'Le deuxième couplet est pire. Vous avez le temps de fuir.'],
  ['Je voulais juste… UNE SOIRÉE TRANQUILLE !', 'J’inspire… j’expire… ET J’EN AI MARRE !', 'Il m’a demandé si ça allait mieux. Maintenant, oui.', 'Qui a encore écrit « fragile » sur ma hache ?'],
  ['On avait dit un coup de semonce. Il était en plein dans la semonce.', 'J’ai trouvé pourquoi ça sifflait. C’est moi.'],
  ['Je lui avais dit de rester couché. Il a fini par écouter.', 'Tout était écrit. Sauf le prix des consommations.']
 ];
 function sample(role,index=0){
  const pool=signatures[role].concat(lines[role]);
  return pool[index%pool.length];
 }
 const bonus={
  double:['Deux d’un coup ! Qui c’est qui compte les points ?','On avait dit un chacun ? Ah, pardon.','Vous étiez ensemble ? Je vous ai gardé deux places.'],
  soin:['Ça tiendra jusqu’à l’escalier. Évite l’escalier.','J’ai remis les morceaux. Si ça gratte, c’est normal.','Tu me dois une bière. Par point de vie.'],
  piege:['Le panneau « piège » était sous le tapis. Fallait lire.','Ah ! C’est donc là que je l’avais mis !'],
  venin:['Ah, ça y est. Je commençais à douter du dosage.','Le goût de cerise, c’était pour faire passer le reste.'],
  esprit:['Non, on ne le rapporte pas à la maison !','Au pied ! … Pas le sien, le mien !']
 };
 // Les identifiants sont ceux des héros, pas ceux des classes : deux
 // exemplaires d’une même classe peuvent très bien se donner la réplique.
 const warning=['C’était un tir de sommation.','C’est le quatrième.','JE PEUX LE TAPER, LUI AUSSI ?'];
 const byRole=[
  ['Dans le mille !','Tu visais qui, à l’origine ?'],
  ['Barde ! Chante mon exploit !','Je cherche une rime avec « trébucher ».'],
  ['Je vais lui faire une couronne de fleurs.','Prends celles qui mordent. Au cas où.'],
  ['Prenez des notes, petites gens.','J’ai mis « boum ». Y a un accent ?'],
  ['On avait dit : pas de bruit.','C’est lui qui a crié en tombant.'],
  ['Qui c’est le bon petit monstre ?','Je réponds ou tu parles à la bestiole ?'],
  null,
  ['Il s’est cassé les dents sur mon bouclier.','Oui. Il en reste une dans ton sourire.'],
  ['J’ai gagné six secondes.','On peut les mettre sur ma pause ?'],
  ['Qui avait parié sur ma victoire ?','Personne. Même toi, t’as perdu.'],
  ['Pas de quartier !','Même pas celui avec la taverne ?'],
  ['Tu sens cette odeur d’amande ?','Non. Et je sens plus mes jambes non plus.'],
  ['Vous voulez un rappel ?','On veut le silence. Tu la connais ?'],
  ['LÀ, JE SUIS CALME !','On tient à t’en remercier de très loin.'],
  ['Alors ? Ça porte, ce canon ?','QUOI ?'],
  ['Tout s’est passé comme prévu.','Même le bout où tu t’es planquée ?']
 ];
 const pairs=[
  [3,4,'Discrétion absolue, comme demandé.','On voit les flammes depuis le village.'],
  [4,3,'Tu peux éteindre cette boule de feu ?','C’est le soleil. Je vais voir.'],
  [1,12,'Tu as retenu mon meilleur profil ?','Oui, de dos. Quand tu fuyais.'],
  [12,1,'J’ai fini ta chanson de geste.','Une chanson ? Pour le premier geste ?'],
  [13,2,'T’as rien pour les nerfs ?','Si. Mais t’as déraciné la pharmacie.'],
  [2,13,'Inspire par le nez. Expire par la bouche.','ET LA HACHE, JE LA SORS PAR OÙ ?'],
  [13,3,'J’ai fait comme dans ton bouquin.','Tu devais le lire, pas taper avec.'],
  [3,13,'C’est ce qu’on appelle la magie pure.','MOI AUSSI JE SAIS FAIRE DU BRUIT !'],
  [4,13,'On devait se fondre dans le décor.','JE SUIS DANS LE MUR !'],
  [13,4,'J’ai fait diversion !','Oui. Les trois royaumes regardent.'],
  [5,7,'Il peut dormir derrière ton bouclier ?','Il ronfle déjà dedans.'],
  [8,15,'On l’a déjà fait, ce tour ?','Oui. Et tu m’as déjà posé la question.'],
  [15,8,'J’ai vu ton avenir.','Garde-le, j’en reviens.'],
  [0,14,'Une flèche, et le tour est joué.','Une flèche, ça fait même pas trembler la table.'],
  [14,0,'Je crois que j’ai touché la cible.','Tu as touché toute la carte.'],
  [9,10,'Pile, je gagne. Face, tu paies.','Tranche, je te passe par-dessus bord.'],
  [10,9,'À nous le butin !','À propos… tu tiens beaucoup au bateau ?'],
  [11,5,'C’est ton familier, ce truc vert ?','C’était ma gourde avant ta potion.'],
  [7,11,'Mon bouclier fond.','Donc ça marche aussi sur le métal !']
 ];
 const context={
  double:[['Deux d’un coup !','Le formulaire n’a qu’une case.'],['J’ai droit à une prime ?','À deux enterrements.']],
  soin:[['Je t’ai remis sur pied.','Oui. Sur le mauvais.'],['Alors, combien de doigts ?','Sur quelle main ? J’en ai trois.']],
  piege:[['Tu vois, là ? C’était mon piège.','Je vois surtout mes bottes. Je te les avais prêtées.']],
  esprit:[['Rapporte !','Non ! On en a déjà un sous la table !']],
  venin:[['C’était bien du poison.','Alors, dans ma soupe, c’est quoi ?']],
  bloc:[['C’était un tir de sommation.','Le bouclier a très peur.']],
  copie:[['J’ai tout fait !','Évidemment. On porte le même nom.']],
  ko:[['Tu crois qu’il dort ?','Si oui, il a perdu son pyjama en fer.'],['Qu’est-ce qu’on dit à sa famille ?','Qu’on a retrouvé son casque.']],
  tour:[['T’as vu ce que j’ai fait ?','Oui. T’as fait sauter la caution.'],['Pas mal, hein ?','Tu refais pareil quand je regarde ?']]
 };
 function exchange(actor,state,kind,kill,patient){
  const allies=state.units.slice(0,state.count).filter(u=>u.id!==actor.id&&u.team===actor.team&&u.hp);
  if(!allies.length||!state.units[actor.id].hp)return null;
  const mate=r=>allies.find(u=>u.role===r);
  if(kind==='bloc'&&actor.role===3&&mate(4)){
   const trio=[actor,mate(4),mate(13)].filter(Boolean);
   return trio.map((hero,i)=>[hero,warning[i]]);
  }
  const partner=kind==='soin'?allies.find(u=>u.id===patient):null;
  if(kind==='soin'&&!partner)return null;
  let other=partner||allies[0],texts;
  if(kind)texts=choose('situ-'+kind,context[kind]);
  else{
   const match=pairs.find(([r,t])=>actor.role===r&&mate(t));
   if(match)other=mate(match[1]);
   const signature=actor.role!==1||other.role===12;
   const options=[...context[kill?'ko':'tour']];
   if(signature&&(kill||![2,7,9].includes(actor.role)))options.push(byRole[actor.role]);
   if(match)options.push(match.slice(2));
   else if(mate(actor.role)){other=mate(actor.role);options.push(context.copie[0])}
   const key='dialogue-'+actor.role+'-'+other.role+'-'+kill;
   if(!history.has(key)&&options.length>2){texts=options.at(-1);history.set(key,options.length-1)}
   else texts=choose(key,options);
  }
  return [[actor,texts[0]],[other,texts[1]]];
 }
 const history=new Map();
 function choose(key,list){
  if(list.length===1)return list[0];
  const last=history.get(key);
  let i=Math.floor((crypto.getRandomValues(new Uint32Array(1))[0]/4294967296)*(list.length-(last===undefined?0:1)));
  if(i>=last)i++;
  history.set(key,i);return list[i];
 }
 let current,turn,lastBig=-Infinity;
 let exchangeTimer,sceneNumber=0,sceneActive=false;
 function stop(){
  clearTimeout(exchangeTimer);sceneActive=false;
  $('banter').replaceChildren();Son.silenceVoice();
 }
 function present(rows,label,state,preview=false){
  stop();
  const box=preview?$('excerpt'):$('banter'),final=!preview&&state.winner!==null;
  const clips=rows.length>1?rows.map(([hero,line])=>Son.prepare(line,hero.role,preview)):[];
  const html=rows.map(([hero,line],i)=>markup(hero,i?'Réponse':label,line));
  function step(i){
   if(!preview&&state!==current)return;
   if(i>=rows.length||(!preview&&i>0&&!state.units[rows[i][0].id].hp)){
    sceneActive=false;
    if(!preview)box.replaceChildren();
    return;
   }
   const [hero,line]=rows[i];
   if(!final)box.innerHTML=html[i];
   if(!preview)sceneActive=true;
   const dubbed=Son.say(line,hero.role,preview,false,clips[i]);
   const started=Date.now();
   function advance(){
    if(Son.talking()&&Date.now()-started<11000){exchangeTimer=setTimeout(advance,dubbed?20:60);return}
    exchangeTimer=setTimeout(()=>step(i+1),dubbed?0:180);
   }
   exchangeTimer=setTimeout(advance,dubbed&&rows.length>1?400:Math.max(rows.length>1?1900:3500,line.length*58));
  }
  step(0);
  return html.join('');
 }
 const actors={"1":"chevalier","2":"druide","3":"mage","4":"assassin","5":"invocateur","7":"bastion","8":"horloger","9":"flambeur","10":"corsaire","11":"alchimiste","12":"barde","13":"berserker","14":"artilleur","15":"oracle"};
 function count(role){
  return actors[role]?signatures[role].length+lines[role].length:0;
 }
 function recording(role,line){
  const actor=actors[role];
  if(!actor)return null;
  const n=[warning[[3,4,13].indexOf(role)]??null,...signatures[role],...lines[role]].indexOf(line);
  return n<0?null:actor+'-'+n+'.mp3';
 }
 function demo(){
  present([3,4,13].map((role,i)=>[{role,team:0},warning[i]]),'Tir bloqué',null,true);
 }

 function reset(state){
  stop();current=state;turn=null;lastBig=-Infinity;sceneNumber=0;
 }
 function markup(a,label,line){
  return `<div class="quip" style="--camp:${colors[a.team]}">${face(a,56)}<div><b>${window.JEU3D?.gobelin?.(a)||roles[a.role].name} · ${label}</b><div>${line}</div></div></div>`;
 }
 function check(old,state,n){
  if(current!==state)reset(state);
  const a=active(old);
  if(!turn||turn.id!==a.id||turn.round!==old.round)turn={id:a.id,round:old.round,damage:0,heal:0,kills:0,blocked:false,patient:null};
  const kills=[],remaining=old.units.map(u=>u.hp);
  for(const e of state.events){
   const target=old.units[e.id];
   if(!target||target.role===6)continue;
   remaining[e.id]+=e.delta;
   const source=e.source??(n==='end'?null:a.id);
   if(source===null||source===undefined)continue;
   const actor=old.units[source];
   if(!actor||!lines[actor.role])continue;
   if(e.delta===0&&target.team!==actor.team&&actor.role===3&&source===a.id&&typeof n==='number'&&target.shield>0)turn.blocked=true;
   if(e.delta<0&&target.team!==actor.team){
    if(source===a.id&&n!=='end')turn.damage-=e.delta;
    if(remaining[e.id]===0){
     kills.push({actor,target:e.id,kind:e.venom?'venin':e.trap?'piege':e.from!=null?'esprit':null});
    }
   }else if(e.delta>0&&source===a.id&&target.team===a.team){turn.heal+=e.delta;if(target.id!==a.id)turn.patient=target.id}
  }
  const end=n==='end'||state.i!==a.id||state.round!==old.round||state.winner!==null;
  const stats=turn;
  if(end)turn=null;
  if(!Son.quips())return '';
  const pick=kills.find(k=>k.actor.team===state.winner)||kills[0];
  let actor=a,kind,label;
  if(pick){
   actor=pick.actor;
   if(actor.id===a.id)stats.kills+=kills.filter(k=>k.actor.id===a.id).length;
   const multi=actor.id===a.id?stats.kills>=2:kills.filter(k=>k.actor.id===actor.id).length>=2;
   kind=multi?'double':pick.kind;
   label=multi?'Carnage':state.winner===actor.team?'Dernier mot':'K.-O.';
   lastBig=Date.now();
  }else{
   if(!end||stats.kills||state.winner!==null||!state.units[a.id].hp||Date.now()-lastBig<5100)return '';
   if(sceneActive)return '';
   if(stats.blocked&&!stats.damage&&Son.dialogues())kind='bloc';
   else if(stats.heal>=30)kind='soin';
   else if(stats.damage<40)return '';
   label=kind==='bloc'?'Tir bloqué':kind?'+'+stats.heal+' PV':stats.damage+' dégâts';
   lastBig=Date.now();
  }
  if(!state.units[actor.id].hp)return '';
  const gobelin=(!kind||kind==='double')&&window.JEU3D?.gobelinDit?.(actor,!!pick);
  if(gobelin)return present([[actor,gobelin]],label,state);
  const chat=Son.dialogues()&&(kind==='bloc'||sceneNumber++%2===0);
  const rows=chat?exchange(actor,state,kind,!!pick,stats.patient):null;
  if(rows)return present(rows,label,state);
  if(kind==='bloc')return '';
  const pool=lines[actor.role].slice(pick?0:2,pick?2:4).concat(signatures[actor.role].filter((_,i)=>i%2===(pick?0:1)));
  const line=kind?choose(kind,bonus[kind]):choose(actor.role+'-'+!!pick,pool);
  return present([[actor,line]],label,state);
 }
 return {check,reset,sample,stop,demo,recording,count};
})();
