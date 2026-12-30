"use strict";
// Écran d'accueil, chemin vers le combat, tutoriel jouable et avis des joueurs. Chargé avant jeu.js, qui appelle demarre() une fois prêt.
const Accueil=(()=>{
 const VERSION='V38',CLE='brise-lames.tutoriel.v1';
 const ecran=document.getElementById('accueil'),fond=document.querySelector('main');
 let pret=false;
 const bouton=(texte,action,classe='')=>{const b=document.createElement('button');b.type='button';b.className=classe;b.innerHTML=texte;b.onclick=action;return b};
 let commence=false,choix={};

 // ---------- Écran d'accueil ----------
 const ouvert=()=>!pret||!ecran.hidden;
 function page(titre,contenu,retour,classe=''){
  ecran.className=classe;ecran.replaceChildren();
  if(titre){const h=document.createElement('h2');h.textContent=titre;ecran.append(h)}
  ecran.append(...contenu);
  if(retour)ecran.append(bouton('← Retour',retour,'retour'));
  if(ecran.hidden){ecran.hidden=false;Aide.fermer()}
  fond.classList.add('repos');fond.inert=true;ecran.scrollTop=0;
  ecran.querySelector('button')?.focus({preventScroll:true});
 }
 function fermer(){ecran.hidden=true;fond.classList.remove('repos');fond.inert=false}
 const groupe=(classe,...enfants)=>{const d=document.createElement('div');d.className=classe;d.append(...enfants);return d};
 // V36 : dans la page du duel, l'accueil est le menu de la ville.
 function choisir(m){if(m==='ami'){choix={niveau:0,equipes:[]};equipe(0)}else mode_()}
 function titre(){
  if(api.retourVille&&!(commence&&s.winner===null)){api.retourVille();return}
  if(api.retourVille){
   const l=[bouton('Reprendre le combat',()=>{fermer();render()},'primary')];
   if(peutAbandonner())l.push(bouton('Abandonner le combat',()=>{fermer();render();abandonner()}));
   l.push(bouton('Menu principal<small>Ce combat sera perdu.</small>',()=>{Distance.quitter();api.retourVille()}));
   page('Combat en pause',[groupe('menu',...l)],null,'titre');return;
  }
  const neuf=!readList(CLE).length,t=document.createElement('div');t.className='enseigne';
  t.innerHTML='<h1>Brise-Lames</h1><p>Port-à-Faux est bâtie sur la coquille de Bernard. Trois héros contre trois, une seule guilde décide où il va.</p>';
  const jouer=bouton('Jouer',mode_,neuf?'':'primary'),apprendre=bouton('Apprendre à jouer'+(neuf?'<small>Première partie ? Commence ici.</small>':''),()=>tutoriel(0),neuf?'primary':'');
  const l=neuf?[apprendre,jouer]:[jouer,apprendre];
  if(commence&&s.winner===null&&(!Distance.actif()||Distance.enCombat()))l.unshift(bouton('Reprendre le combat',()=>{fermer();render()},'primary'),...(peutAbandonner()?[bouton('Abandonner le combat',()=>{fermer();render();abandonner()})]:[]));
  l.push(bouton('Regarder un combat',spectateur));
  page('',[t,groupe('menu',...l),groupe('petits',bouton('Son',()=>Son.panel()),bouton('Donner mon avis',avis),bouton('Exercices et essais',()=>{location.href='ACCUEIL.html'}))],null,'titre');
 }
 // L'atelier s'ouvre par-dessus l'accueil : le refermer ramène au menu. Deux équipes sont déjà tirées, tout reste modifiable.
 function spectateur(){atelier(true,4);$('autoTeams').click()}
 // Appelé par l'atelier au moment de lancer.
 function combat(){Distance.quitter();quitterTuto();commence=true;fermer()}
 function mode_(){
  const carte=(nom,texte,n)=>bouton('<b>'+nom+'</b><span>'+texte+'</span>',()=>{choix={niveau:n,equipes:[]};equipe(0)},'carte');
  page('Contre qui joues-tu ?',[groupe('cartes',
   carte('Ordinateur facile','Pour découvrir le jeu.',1),carte('Ordinateur normal','Il attaque, soigne et protège.',2),carte('Ordinateur difficile','Il prépare ses coups et lit la marée.',3),carte('Ordinateur expert','Il devine tes réponses avant de jouer. Bon courage.',5),...(api.retourVille?[]:[carte('Un ami, même écran','À deux ici, chacun son tour.',0),
   bouton('<b>Un ami, à distance</b><span>Chacun chez soi, avec un lien ou un code.</span>',()=>Distance.accueil(),'carte')]))],titre);
 }
 // Cinq trios prêts : les 15 classes sont toutes jouables sans passer par l'atelier.
 const trios=()=>[['Simple et solide. Idéal pour débuter.',ready()[1]],['Beaucoup de dégâts, mais fragile.',ready()[0]],['Un mur, des sauts et de la chance.',specialTeam(0)],['Attirer, empoisonner, soutenir.',specialTeam(1)],['Frapper fort, de près comme de loin.',specialTeam(2)]];
 function equipe(camp){
  const suite=e=>{if(choix.distance){Distance.choisi(e);return}choix.equipes[camp]=structuredClone(e);if(choix.niveau===0&&!camp)equipe(1);else{if(choix.niveau)choix.equipes[1]=choix.niveau===5?Adversaire.trio():autoParty();arene()}};
  const l=trios().map(([texte,e])=>bouton('<i>'+e.map(h=>face({role:h.role,team:camp},50)).join('')+'</i><b>'+e.map(h=>roles[h.role].name).join(' · ')+'</b><span>'+texte+'</span>',()=>suite(e),'carte'));
  l.push(bouton('<b>Surprise</b><span>Trois héros tirés au hasard, déjà équipés.</span>',()=>suite(autoParty()),'carte'));
  l.push(bouton('<b>Composer moi-même</b><span>L’atelier complet : classes, objets, runes et sorts.</span>',()=>atelier(!choix.distance,choix.niveau),'carte'));
  page(choix.niveau||choix.distance?'Choisis ton équipe':camp?'L’équipe Corail':'L’équipe Turquoise',[groupe('cartes larges',...l)],()=>choix.distance?Distance.accueil():camp?equipe(0):api.retourVille&&!choix.niveau?titre():mode_());
 }
 function arene(){
  const infos=[['dos-decor.jpg','Des canaux à traverser et des dalles hautes.'],['glace-decor.jpg','Des chenaux glacés et des hauteurs à prendre.'],['faille-decor.jpg','Une crête à tenir entre les coulées de lave.']];
  page('Où vous battez-vous ?',[groupe('cartes lieux',...infos.map(([img,texte],i)=>bouton('<img src="'+img+'" alt=""><b>'+maps[i].name[0].toUpperCase()+maps[i].name.slice(1)+'</b><span>'+texte+'</span>',()=>{choix.carte=i;if(choix.distance){Distance.lieu(i);equipe(0)}else lancer(choix)},'carte')))],()=>choix.distance?Distance.accueil():equipe(choix.niveau?0:1));
 }
 // À distance, celui qui crée le combat choisit aussi le lieu.
 function areneDistante(){choix={niveau:0,equipes:[],distance:true};arene()}
 function equipeDistante(){choix={niveau:0,equipes:[],distance:true};equipe(1)}
 function lancer({niveau,equipes,carte,cle,premier,distance}){
  if(!distance)Distance.quitter();
  quitterTuto();clearTimeout(timer);paused=false;replay=null;planned=null;
  level=niveau;commence=true;fermer();Son.start(true);Pose.commencer({carte,equipes,cle,premier});
 }
 // Fin de partie : revanche, accueil ou avis, sans repasser par l'atelier.
 function fin(){
  const ligne=$('modal').querySelector('.row:last-child'),carte=s.map,niveau=level,equipes=parties;
  if(Distance.enCombat()){Distance.fin(ligne);return}
  $('new').onclick=()=>{$('modal').close();mode_()};
  if(!replay)ligne.prepend(bouton('Revanche',()=>{$('modal').close();lancer({niveau,equipes,carte})}));
  ligne.append(bouton('Accueil',()=>{$('modal').close();titre()}),bouton('Donner mon avis',avis));
 }

 // ---------- Tutoriel ----------
 let etape=-1,bravo=false;
 const enTuto=()=>etape>=0;
 // Un petit duel préparé : l'Archer du joueur face à un Mage qui ne joue pas.
 function scene({moi,lui,rang=0,pv,maree}){
  const kit=()=>({...Combat.blank(),spells:[true,true,false]});
  parties=[[0,0,0],[3,3,3]].map(t=>t.map(role=>({role,kit:kit()})));
  let graine=1;s=Combat.duel(0,parties,graine);
  while(maree!=null&&Combat.tideAt(s)!==maree)s.tideSeed=++graine;
  s.units.forEach((u,i)=>{if(i!==rang&&i!==1)u.hp=0});
  s.i=rang;s.units[rang].p=moi;s.units[rang].ap=6;s.units[1].p=lui;if(pv)s.units[1].hp=pv;
 }
 const ETAPES=[
  {titre:'Marcher',prepare:()=>scene({moi:38,lui:42}),
   consigne:()=>'Tu joues l’Archer. Les cases turquoise sont à ta portée. Choisis-en une pour marcher.',guide:()=>null,
   permis:n=>n==='move'?null:'D’abord, marche sur une case turquoise.',reussi:n=>n==='move',
   bravo:()=>'Chaque case coûte 1 PM, et 2 pour grimper d’un niveau. Tes PM reviennent à chaque tour.'},
  {titre:'Lancer un sort',prepare:()=>scene({moi:38,lui:42}),
   consigne:()=>mode===0?'Maintenant, vise le Mage. Avant de tirer, regarde le résultat annoncé et ce qui l’explique.':'Choisis Tir précis en bas de l’écran.',guide:()=>mode===0?null:0,
   permis:n=>n===0?null:'Ici, utilise Tir précis.',reussi:n=>n===0,
   bravo:()=>'Un sort coûte des PA. Comme tu n’avais pas marché, l’Archer a gagné 3 dégâts : c’est son passif.'},
  {titre:'Pousser',prepare:()=>scene({moi:39,lui:40}),
   consigne:()=>mode===1?'Vise le Mage pour le faire tomber.':'Le Mage est perché tout en haut. Choisis Bourrasque pour le pousser.',guide:()=>mode===1?null:1,
   permis:n=>n===1?null:'Ici, utilise Bourrasque.',reussi:n=>n===1,
   bravo:()=>'Sa chute lui a coûté 12 PV de plus : 6 par niveau. Pousser un ennemi contre un obstacle fait mal aussi.'},
  {titre:'La marée',prepare:()=>scene({moi:48,lui:42,rang:4,maree:1}),
   consigne:()=>active(s).anchor?'Tu es amarré. Termine ton tour pour voir passer la marée.':'Tu es sur un courant. En fin de manche, il va te jeter contre le tonneau. Choisis Amarrer pour résister.',guide:()=>active(s).anchor?'end':'anchor',
   permis:n=>n==='anchor'||n==='end'?null:'Ici, reste sur le courant et choisis Amarrer.',reussi:n=>n==='end',
   bravo:()=>s.units[4].hp<Combat.maxHp(s.units[4])?'Aïe, un choc de 8 dégâts ! Amarrer coûte 1 PA et t’aurait gardé sur place.':'Tu n’as pas bougé. La direction de la marée est annoncée en haut à droite, une manche à l’avance.'},
  {titre:'Gagner',prepare:()=>scene({moi:38,lui:42,pv:12}),
   consigne:()=>'Le Mage n’a plus que 12 PV. À toi de jouer : mets-le K.-O. !',guide:()=>null,
   permis:()=>null,reussi:()=>s.winner===0,
   bravo:()=>'Une équipe gagne quand les trois héros d’en face sont K.-O. Avant un vrai combat, tu choisiras où placer tes héros. De petits conseils t’expliqueront le reste.'}
 ];
 function tutoriel(n){
  Distance.quitter();
  Pose.annuler();
  clearTimeout(timer);replay=null;planned=null;paused=false;level=0;commence=false;etape=n;bravo=false;
  ETAPES[n].prepare();Reparties.reset(s);Aide.fermer();if(ouvert())fermer();fond.classList.add('tuto');mode='move';Son.start(n===0);render();
 }
 function quitterTuto(){if(!enTuto())return;etape=-1;bravo=false;fond.classList.remove('tuto');$('tuto').hidden=true}
 function finTuto(){
  persist(CLE,['fait']);quitterTuto();
  if(api.retourVille){
   page('Bien joué !',[groupe('menu',
    bouton('Chasse aux gobelins<small>Libère les neuf quartiers de la ville.</small>',()=>{location.href='index.html#ville'},'primary'),
    bouton('Mon premier duel<small>Contre l’ordinateur facile, au Gué.</small>',()=>lancer({niveau:1,equipes:[ready()[1],autoParty()],carte:0})),
    bouton('Menu principal',titre))],null,'titre');return;
  }
  page('Bien joué !',[groupe('menu',
   bouton('Mon premier combat<small>Contre l’ordinateur facile, au Gué.</small>',()=>lancer({niveau:1,equipes:[ready()[1],autoParty()],carte:0}),'primary'),
   bouton('Choisir mon combat',mode_),bouton('Retour à l’accueil',titre))],null,'titre');
 }
 // Appelé à chaque affichage : la consigne suit ce que fait le joueur.
 function suit(){
  if(!enTuto())return;
  const e=ETAPES[etape],c=$('tuto');c.hidden=false;
  c.innerHTML='<small></small><b></b><p role="status"></p><div></div>';
  c.children[0].textContent='Étape '+(etape+1)+' sur '+ETAPES.length;c.children[1].textContent=bravo?'Bien joué !':e.titre;c.children[2].textContent=bravo?e.bravo():e.consigne();
  const d=c.lastChild;
  if(bravo)d.append(bouton(etape===ETAPES.length-1?'Terminer':'Suite',()=>etape===ETAPES.length-1?finTuto():tutoriel(etape+1),'ok'));
  else d.append(bouton('Quitter le tutoriel',()=>{persist(CLE,['fait']);quitterTuto();titre()},'stop'));
  document.querySelectorAll('.guide').forEach(b=>b.classList.remove('guide'));
  const g=bravo?null:e.guide();
  if(g==='end')$('end').classList.add('guide');
  else if(g==='anchor')$('actions').lastElementChild?.classList.add('guide');
  else if(typeof g==='number')$('actions').children[g+1]?.classList.add('guide');
  Aide.placer(c);
 }
 // Vrai si le tutoriel n'attend pas cette action ; la raison s'affiche.
 function refuse(n){
  if(!enTuto())return false;
  const r=bravo?'Lis la carte, puis choisis '+(etape===ETAPES.length-1?'Terminer.':'Suite.'):ETAPES[etape].permis(n);
  if(r)$('hint').textContent=r;
  return !!r;
 }
 // Après une action réussie. Rend vrai si le tutoriel s'occupe de la suite.
 function apres(n){
  if(!enTuto())return false;
  if(ETAPES[etape].reussi(n)){bravo=true;suit()}
  else if(etape===ETAPES.length-1&&n==='end')tutoriel(etape);   // on repart de la même scène, sans rester bloqué
  else suit();
  return true;
 }

 // ---------- Avis ----------
 let partie=null,actions=[];
 function noter(avant,n,p,hit){
  if(partie!==avant&&partie!==s){partie=s;actions=[]}
  partie=s;
  const a=active(avant);
  const quoi=n==='move'?'marche':n==='end'?'fin du tour':n==='anchor'?'Amarrer':n==='boots'?'Bottes d’écume':roles[a.role].skills[n][0]+(hit?.v&&hit.v.id!==a.id?' sur '+Combat.unitName(hit.v):'');
  actions.push('M'+avant.round+' '+teams[a.team]+' '+Combat.unitName(a)+' : '+quoi+(typeof n==='number'&&hit?.delta?' ('+hit.delta+' PV)':''));
  if(actions.length>10)actions.shift();
 }
 function details(){
  const l=['Version : '+VERSION,'Écran : '+innerWidth+' × '+innerHeight+(matchMedia('(pointer:coarse)').matches?', tactile':', souris')];
  if(commence||enTuto()){
   l.push(enTuto()?'Tutoriel, étape '+(etape+1):'Mode : '+(Distance.enCombat()?'À distance, '+teams[Distance.camp()]:difficulties[level]),'Carte : '+maps[s.map].name+', '+(Pose.actif()?Pose.etat():'manche '+s.round)+(s.winner===null?'':s.winner===2?', match nul':', victoire '+teams[s.winner]+(s.abandon===undefined?'':' par abandon')));
   for(const t of [0,1])l.push(teams[t]+' : '+s.units.slice(0,s.count).filter(u=>u.team===t&&(u.hp||!enTuto()&&!Pose.actif())).map(u=>Combat.unitName(u)+' '+u.hp+' PV').join(', '));
   if(actions.length&&partie===s)l.push('Dernières actions :',...actions.map(a=>'- '+a));
  }
  return l.join('\n');
 }
 function avis(){
  const texte=details();
  dialog('Donner mon avis','<p>Dis ce que tu as vu ou ressenti, même en une phrase.</p><label class="avisSujet">C’est à propos de<select id="avisSujet"><option>Un bug</option><option>Une classe trop forte</option><option>Une classe trop faible</option><option>Quelque chose que je n’ai pas compris</option><option>Une idée</option><option>Autre chose</option></select></label><textarea id="avisTexte" rows="4" maxlength="1500" aria-label="Ton avis" placeholder="Écris ici…"></textarea><details><summary>Voir ce que le jeu ajoute</summary><pre id="avisPlus"></pre></details><p id="avisEtat" role="status">Rien n’est envoyé tout seul. Copie ton message, puis envoie-le à la personne qui t’a donné le jeu.</p>');
  $('avisPlus').textContent=texte;
  // Une fois le combat fini, refermer ramène au menu et non devant un plateau figé.
  if(!ouvert()&&commence&&s.winner!==null){const partir=()=>{$('modal').close();titre()};$('close').onclick=partir;$('modal').oncancel=e=>{e.preventDefault();partir()}}
  const copier=bouton('Copier mon message',async()=>{
   const mot=$('avisTexte').value.trim();
   if(!mot){$('avisEtat').textContent='Écris d’abord une phrase.';$('avisTexte').focus();return}
   const tout='AVIS BRISE-LAMES · '+$('avisSujet').value+'\n\n'+mot+'\n\n'+$('avisPlus').textContent;let ok=false;
   try{await navigator.clipboard.writeText(tout);ok=true}catch{
    const z=document.createElement('textarea');z.value=tout;$('modal').append(z);z.select();try{ok=document.execCommand('copy')}catch{}z.remove();
   }
   $('avisEtat').textContent=ok?'Message copié. Colle-le dans Discord, un SMS ou un mail.':'Copie impossible ici. Sélectionne le texte et copie-le à la main.';
   if(!ok){$('avisTexte').maxLength=9999;$('avisTexte').value=tout;$('avisTexte').select()}
  },'primary');
  $('modal').querySelector('.row:last-child').append(copier);
 }

 function demarre(){
 pret=true;
 $('setup').onclick=()=>titre();
 $('avis').onclick=avis;
 $('help').addEventListener('click',()=>$('modal').querySelector('.row:last-child').append(bouton('Donner mon avis',avis),bouton('Refaire le tutoriel',()=>{$('modal').close();tutoriel(0)})));
 // Les liens directs (arène, bots, exercices, réglages) continuent d'ouvrir le combat tout de suite.
 const lien=new URLSearchParams(location.search);
 if(['arene','demo','bots','bonus','choc','pm','relief'].some(k=>lien.has(k))){commence=true;if((lien.has('arene')||lien.has('bots'))&&!lien.has('demo'))Pose.commencer({carte:s.map,equipes:parties});else render()}else titre();
 if(lien.has('rejoindre'))Distance.rejoindre(lien.get('rejoindre'));
 }
 const api={demarre,choisir,page,bouton,groupe,version:VERSION,areneDistante,equipeDistante,oublier:()=>{commence=false},combat,ouvert,refuse,apres,suit,fin,noter,titre,tutoriel,avis,details,enTuto,lancer};
 return api;
})();
