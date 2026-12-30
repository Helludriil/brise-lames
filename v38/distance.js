"use strict";
// Combat à distance : chacun chez soi, un joueur par équipe. Les deux jeux rejouent les mêmes coups et comparent leur état après chacun.
const Distance=(()=>{
 let lien=null,role=0,code='',phase='',equipe=null,autre=null,carte=0,file=[],relance=null,titrePage=document.title,arrete=false;
 // phase : salon (attente de l'ami), choix (équipes), combat, fin.
 const actif=()=>!!lien||arrete;
 const camp=()=>role;
 const enCombat=()=>actif()&&(phase==='combat'||phase==='fin');
 const loin=()=>enCombat()&&active(s).team!==role;
 const attente=()=>loin()||arrete;
 const page=(...x)=>Accueil.page(...x),bouton=(...x)=>Accueil.bouton(...x),groupe=(...x)=>Accueil.groupe(...x);
 const texte=(t,classe='')=>{const p=document.createElement('p');p.className='distanceTexte '+classe;p.textContent=t;return p};
 // Empreinte courte : deux chaînes égales donnent la même.
 function empreinte(t){let h=0x811c9dc5;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),0x01000193);return (h>>>0).toString(36)}
 const regles=()=>empreinte(JSON.stringify([Combat.roles,Combat.gear,Combat.options,Combat.maps,Combat.beasts,Combat.limit]));
 const etat=()=>empreinte(JSON.stringify([s.round,s.i,s.winner,s.traps,s.units]));

 // ---------- Salon ----------
 function accueil(){
  quitter();
  if(!Liaison.possible()){page('Jouer à distance',[texte(window.EN_LIGNE?'Cette version en ligne ne peut pas relier deux joueurs. Le duel à distance marche dans le jeu installé sur ton ordinateur.':'Ce navigateur ne permet pas de jouer à distance. Essaie avec Chrome, Edge, Firefox ou Safari à jour.')],Accueil.titre);return}
  page('Jouer à distance',[texte('Chacun joue chez soi, avec trois héros. L’un crée le combat, l’autre le rejoint avec un lien ou un code.'),
   groupe('menu',bouton('Créer un combat',creer,'primary'),bouton('Rejoindre un combat',()=>rejoindre())),
   texte('Joue avec des gens que tu connais : pour se relier directement, les deux appareils échangent leur adresse internet.','petit')],Accueil.titre);
 }
 const adresse=()=>location.protocol==='file:'?'':location.origin+location.pathname+'?rejoindre='+code;
 function creer(){
  quitter();role=0;code=Liaison.hasard(6);phase='salon';
  salon('Préparation du code…');ouvrir(true);
 }
 function salon(message,pret=false){
  const url=adresse(),etatP=texte(message);etatP.setAttribute('role','status');
  const c=document.createElement('output');c.className='code';c.textContent=pret?code.slice(0,3)+' '+code.slice(3):'… …';
  const l=[texte('Envoie ce code à ton ami'+(url?', ou le lien':'')+' :'),c];
  if(pret){
   const copier=(nom,valeur)=>{const b=bouton(nom,async()=>{
    let ok=false;try{await navigator.clipboard.writeText(valeur);ok=true}catch{}
    if(!ok){const z=document.createElement('textarea');z.value=valeur;document.body.append(z);z.select();try{ok=document.execCommand('copy')}catch{}z.remove()}
    b.textContent=ok?'Copié !':'Copie impossible ici';setTimeout(()=>{b.textContent=nom},1800)});return b};
   const b=[copier('Copier le code',code)];
   if(url){b.unshift(copier('Copier le lien',url));if(navigator.share)b.push(bouton('Partager',()=>navigator.share({title:'Brise-Lames',text:'Viens m’affronter à Brise-Lames !',url}).catch(()=>{})))}
   l.push(groupe('petits',...b));
  }
  l.push(etatP);if(!url&&pret)l.push(texte('Ce jeu est ouvert depuis un fichier : ton ami doit avoir la même version et taper le code.','petit'));
  page('Ton combat à distance',l,accueil);
 }
 function rejoindre(recu=''){
  if(!Liaison.possible())return accueil();
  quitter();
  const champ=document.createElement('input');champ.className='code';champ.maxLength=9;champ.autocomplete='off';champ.spellcheck=false;champ.setAttribute('aria-label','Code du combat');champ.placeholder='ABC 234';champ.value=Liaison.propre(recu);
  const va=()=>{const c=Liaison.propre(champ.value);if(c.length!==6){avis.textContent='Le code contient 6 lettres ou chiffres.';champ.focus();return}
   role=1;code=c;phase='salon';page('Connexion',[texte('On cherche le combat '+c.slice(0,3)+' '+c.slice(3)+'…')],accueil);ouvrir(false)};
  const avis=texte(recu?'Ton ami t’invite à l’affronter.':'Tape le code donné par ton ami.');avis.setAttribute('role','status');
  champ.onkeydown=e=>{if(e.key==='Enter')va()};
  page('Rejoindre un combat',[avis,champ,groupe('menu',bouton('Rejoindre',va,'primary')),texte('Joue avec des gens que tu connais : pour se relier directement, les deux appareils échangent leur adresse internet.','petit')],accueil);
 }
 const MOTIFS={code:'Ce code est déjà pris. Crée un nouveau combat.',service:'Le service de mise en relation ne répond pas. Réessaie dans un instant.',plein:'Ce combat a déjà deux joueurs.',version:'Vous n’avez pas la même version du jeu. Rechargez la page tous les deux, puis recommencez.',
  injoignable:'Impossible de joindre ton ami. Vérifie le code, et qu’il a gardé la page ouverte. Certains réseaux mobiles bloquent aussi la connexion directe : essayez tous les deux en Wi-Fi.'};
 function ouvrir(hote){
  file=[];equipe=autre=null;arrete=false;
  const jeton={};lien=null;
  const l=Liaison.ouvrir({code,hote,presentation:{version:Accueil.version,regles:regles()},accepte:m=>m.version===Accueil.version&&m.regles===regles()?null:'version'},{
   message:m=>{if(lien===l)recevoir(m)},
   etat:(nom,detail)=>{if(jeton.pret&&lien!==l)return;suivre(nom,detail)}
  });
  lien=l;jeton.pret=true;relance=setInterval(avancer,120);
 }
 function suivre(nom,detail){
  if(nom==='attente'&&phase==='salon')salon('En attente de ton ami… Garde cette page ouverte.',true);
  else if(nom==='relie'){bandeau('');if(phase==='salon'){phase='choix';Son.fx?.('fer',.35);if(role)Accueil.equipeDistante();else Accueil.areneDistante()}}
  else if(nom==='perdu')bandeau('Connexion perdue. On essaie de la rétablir…');
  else if(nom==='parti'||nom==='refus'){
   const enJeu=enCombat(),fini=phase==='fin';nettoyer();
   const mot=nom==='refus'?MOTIFS[detail]||MOTIFS.injoignable:'Ton ami a quitté.';
   if(!enJeu)page('Combat à distance',[texte(mot),groupe('menu',bouton('Réessayer',accueil,'primary'))],Accueil.titre);
   else if(fini)adieuFin(mot);
   else arreter(mot);
  }
 }
 // Le combat s'arrête sans vainqueur : plus personne en face, ou deux jeux qui ne sont plus d'accord.
 function arreter(mot){
  arrete=true;phase='combat';clearTimeout(timer);Pose.annuler();
  if($('modal').open)$('modal').close();
  dialog('Combat interrompu','<p></p><p>Il s’arrête sans vainqueur.</p>','Accueil',true);
  $('modal').querySelector('p').textContent=mot;
  $('new').onclick=()=>{$('modal').close();quitter();Accueil.oublier();Accueil.titre()};
 }
 function adieuFin(mot){const p=$('distanceFin');if(p){p.textContent=mot+' Pas de revanche possible.';for(const b of document.querySelectorAll('[data-distance]'))b.disabled=true}}

 // ---------- Équipes et départ ----------
 // Ne garde que ce qui décrit une équipe, puis laisse le moteur vérifier objets, sorts et budget.
 function lire(e){
  try{
   const t=e.map(h=>({role:h.role,kit:{spells:h.kit.spells.map(Boolean),items:h.kit.items.map(Number),rune:h.kit.rune}}));
   if(t.length!==3)return null;
   Combat.duel(0,[t,t]);return t;
  }catch{return null}
 }
 function choisi(e){
  const t=lire(structuredClone(e));if(!t||!lien)return false;
  equipe=t;lien.envoyer({t:'equipe',equipe:t});
  if(phase==='choix')patienter();
  partir();return true;
 }
 function patienter(){page('Équipe prête',[texte(autre?'C’est parti…':'On attend que ton ami choisisse la sienne.')],accueil)}
 function partir(){
  if(role||!equipe||!autre||phase==='combat')return;
  const d={carte,cle:tideSeed(),premier:Math.random()<.5?0:1};
  lien.envoyer({t:'debut',...d});commencer(d);
 }
 function commencer(d){
  const equipes=role?[autre,equipe]:[equipe,autre];phase='combat';file=[];autre=null;carte=d.carte;
  if($('modal').open)$('modal').close();
  Accueil.lancer({niveau:0,equipes,carte:d.carte,cle:d.cle,premier:d.premier,distance:true});
 }

 // ---------- Messages ----------
 function recevoir(m){
  if(m.t==='equipe'){
   if(phase!=='choix'&&phase!=='fin'&&phase!=='combat')return;
   autre=lire(Array.isArray(m.equipe)?m.equipe:[]);
   if(!autre){lien.fermer();suivre('refus','version');return}
   const p=$('distanceFin');if(p&&phase==='fin'&&!equipe)p.textContent='Ton ami est prêt pour la revanche.';
   if(phase!=='combat')partir();
  }else if(m.t==='debut'){
   if(!role||!equipe||!autre||phase==='combat'||![0,1,2].includes(m.carte)||!Number.isInteger(m.cle)||m.cle<1||m.cle>1e8+1||![0,1].includes(m.premier))return;
   commencer(m);
  }else if(['pose','coup','ordre','abandon'].includes(m.t))file.push(m);
 }
 // Les coups de l'autre attendent la fin des animations et des fenêtres ouvertes.
 let occupe=false;
 async function avancer(){
  titreOnglet();
  if(occupe||!file.length||phase!=='combat'||arrete)return;
  const m=file[0];
  if(m.t==='pose'){
   if(!Pose.actif()||!Pose.pret()||Accueil.ouvert())return;
   file.shift();if(!Pose.distant(m.h,m.p))desaccord();return;
  }
  if(Pose.actif()||busy||Accueil.ouvert()||$('modal').open)return;
  file.shift();if(s.winner!==null)return;
  if(m.t==='abandon'){capituler(1-role,true);return}
  if(!loin()){desaccord();return}
  if(m.t==='ordre'){if(!Combat.command(s,m.id,m.ordre)){desaccord();return}board();verifier(m);return}
  if(!valable(m)){desaccord();return}
  occupe=true;const jeu=s;
  try{await execute(m.n,m.p,true,m.r)}finally{occupe=false}
  if(s===jeu)verifier(m);
 }
 const valable=m=>(['move','end','boots','anchor'].includes(m.n)||Number.isInteger(m.n)&&m.n>=0&&m.n<roles[active(s).role].skills.length)
  &&(m.n==='move'||typeof m.n==='number'?Number.isInteger(m.p)&&m.p>=0&&m.p<81:true)&&typeof m.r==='number'&&m.r>=0&&m.r<1;
 function verifier(m){if(m.e!==etat())desaccord()}
 function desaccord(){lien?.fermer();nettoyer();arreter('Les deux jeux ne sont plus d’accord sur la partie.')}

 // Appelés par le jeu après une action réussie du joueur de cet écran.
 const envoie=m=>{if(lien&&phase==='combat')lien.envoyer(m)};
 const coup=(n,p,r)=>envoie({t:'coup',n,p:Number.isInteger(p)?p:null,r,e:etat()});
 const ordre=(id,o)=>envoie({t:'ordre',id,ordre:o,e:etat()});
 const pose=(h,p)=>envoie({t:'pose',h,p});
 const abandon=()=>envoie({t:'abandon'});

 // ---------- Fin, revanche et départ ----------
 function fin(ligne){
  phase='fin';equipe=null;
  const mienne=()=>parties[role],etatP=texte(autre?'Ton ami est prêt pour la revanche.':'Vous pouvez rejouer ensemble tout de suite.');etatP.id='distanceFin';etatP.setAttribute('role','status');
  ligne.before(etatP);
  const pret=()=>{etatP.textContent='On attend ton ami…';for(const b of document.querySelectorAll('[data-distance]'))b.disabled=true};
  const encore=bouton('Revanche',()=>{pret();choisi(mienne())},'primary');
  const change=bouton('Changer d’équipe',()=>{$('modal').close();phase='choix';if(role)Accueil.equipeDistante();else Accueil.areneDistante()});
  for(const b of [encore,change])b.dataset.distance='';
  ligne.replaceChildren(encore,change,bouton('Accueil',()=>{$('modal').close();quitter();Accueil.titre()}),bouton('Donner mon avis',()=>{Accueil.avis();quitter()}));
  if(!lien)adieuFin('Ton ami a quitté.');
 }
 function nettoyer(){clearInterval(relance);lien=null;file=[];bandeau('');document.title=titrePage}
 function quitter(){const l=lien;nettoyer();l?.fermer();arrete=false;phase='';equipe=autre=null}
 function bandeau(t){
  const b=$('distance');b.hidden=!t;b.replaceChildren();if(!t)return;
  b.append(t,bouton('Quitter',()=>{const enJeu=enCombat()&&phase==='combat';const l=lien;nettoyer();l?.fermer();if(enJeu)arreter('Tu as quitté le combat.');else{quitter();if($('modal').open)$('modal').close();Accueil.titre()}}));
 }
 // L'onglet prévient quand c'est à toi, si tu regardes ailleurs.
 function titreOnglet(){
  const a=document.hidden&&phase==='combat'&&s.winner===null&&!busy&&(Pose.actif()?Pose.tour()===role:!loin());
  const t=a?'● À toi de jouer · Brise-Lames':titrePage;if(document.title!==t)document.title=t;
 }
 addEventListener('beforeunload',e=>{if(lien&&phase==='combat'&&s.winner===null){e.preventDefault();e.returnValue=''}});
 addEventListener('pagehide',()=>lien?.fermer());
 return {actif,camp,enCombat,loin,attente,accueil,rejoindre,choisi,lieu:c=>{carte=c},coup,ordre,pose,abandon,fin,quitter,etat,equipe:()=>equipe,salon:()=>!!lien&&phase==='choix',
  phase:()=>phase,liaison:()=>lien,code:()=>code};
})();
