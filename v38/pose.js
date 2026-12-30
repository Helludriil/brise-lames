"use strict";
// Écran de placement : pile ou face, puis chaque équipe pose un héros à son tour sur le vrai terrain. Les règles sont dans placement.js.
const Pose=(()=>{
 let e=null,minuteur;
 const actif=()=>!!e;
 const tour=()=>e.rotation[e.poses.length];
 const bot=t=>level===4||level>0&&t===1;
 const loin=t=>Distance.enCombat()&&t!==Distance.camp();
 const seul=t=>bot(t)||e.confie[t]||loin(t);
 // Rang de jeu du prochain héros posé par une équipe : le premier posé joue en premier.
 const rang=(t,k)=>2*k+(t===e.premier?1:2);
 const reste=t=>e.equipes[t].filter(h=>!e.poses.some(q=>q.h===h));
 const heros=(t,h)=>e.unites.get(h);
 function commencer({carte,equipes,cle=tideSeed(),premier=Math.random()<.5?0:1}){
  annuler();clearTimeout(timer);
  equipes=structuredClone(equipes);
  // Partie provisoire : elle sert seulement à afficher le terrain et les héros déjà posés.
  s=Combat.duel(carte,equipes,cle);
  const unites=new Map(),n=[0,0];
  for(const u of s.units)unites.set(equipes[u.team][n[u.team]++],u);
  for(const u of s.units){u.hp=0;u.p=-1}
  e={carte,cle,premier,equipes,unites,rotation:Placement.rotation(premier),poses:[],confie:[false,false],choix:null,piece:true};
  $('arena').innerHTML='';   // sinon le terrain de la carte précédente reste affiché
  parties=equipes;Aide.fermer();document.querySelector('main').classList.add('pose');
  affiche();piece();
 }
 function annuler(){clearTimeout(minuteur);e=null;$('pile').hidden=true;document.querySelector('main').classList.remove('pose')}
 const attend=(f,ms)=>{clearTimeout(minuteur);const lui=e;minuteur=setTimeout(()=>{
  if(e!==lui||!e)return;
  // Rien n'avance derrière une fenêtre, l'accueil, un onglet caché ou la pause du spectateur.
  if($('modal').open||document.hidden||Accueil.ouvert()||watching()&&paused){attend(f,300);return}
  f();
 },ms/(watching()?rate:1))};
 function piece(){
  const c=$('pile'),t=teams[e.premier],a=teams[1-e.premier];
  c.innerHTML='<i class="'+(matchMedia('(prefers-reduced-motion: reduce)').matches?'':'tourne ')+(e.premier?'face':'')+'"><b style="--c:'+colors[0]+'">T</b><b style="--c:'+colors[1]+'">C</b></i><p role="status"><strong style="color:'+['#0d6f69','#a83a29'][e.premier]+'">'+t+' joue en premier.</strong><br>'+a+' posera le dernier héros.</p>';
  c.hidden=false;Son.fx?.('fer',.35);
  const fin=()=>{if(!e?.piece)return;e.piece=false;c.hidden=true;affiche()};
  c.onclick=fin;attend(fin,3200);
 }
 function affiche(){
  if(!e)return;
  mode='pose';routes=new Map();hover=-1;
  const t=tour(),l=reste(t),auto=seul(t),k=e.poses.filter(q=>q.team===t).length;
  if(!l.includes(e.choix))e.choix=l[0];
  const u=heros(t,e.choix);s.i=u.id;
  $('sea').dataset.map=s.map;$('reliefLabels').hidden=s.flat;
  document.querySelector('#round small').textContent=maps[s.map].name;$('num').textContent='Placement';
  const maree=['Descente','Calme','Montée'];
  Object.assign($('water').parentElement.style,{display:'flex',flexDirection:'column-reverse'});
  $('water').textContent=maree[Combat.tideAt(s)+1];$('water').previousElementSibling.style.display='block';$('water').previousElementSibling.textContent='Manche 1';
  // En haut, l'ordre de jeu se remplit au fur et à mesure.
  $('order').classList.remove('many');
  $('order').innerHTML=[0,1,2,3,4,5].map(i=>{const c=i%2?1-e.premier:e.premier,q=e.poses.filter(q=>q.team===c)[i>>1];return '<div class="medal'+(q?'':' vide')+(!q&&c===t&&i>>1===k?' selected':'')+'" style="--team:'+colors[c]+'" title="'+teams[c]+(q?' · '+roles[q.h.role].name:' · à placer')+'">'+(q?face({role:q.h.role,team:c},42):'<b>'+(i+1)+'</b>')+'</div>'}).join('');
  $('portrait').innerHTML=face(u,84);
  $('card').innerHTML='<small style="color:'+colors[t]+'">'+teams[t]+(loin(t)?' · ton adversaire':auto?' · pose…':' · à toi')+'</small><h2>'+roles[u.role].name+'</h2><p>'+Combat.maxHp(u)+' PV　<span style="color:#ffcf74">'+u.maxAp+' PA</span>　<span style="color:#70e1db">'+u.maxMp+' PM</span></p><div id="wear">Jouera en position '+rang(t,k)+' sur 6</div><button id="passif" type="button" title="'+passif(u.role).effet+'">✦ '+passif(u.role).nom+'</button>';
  $('passif').onclick=passivePanel;
  for(const m of $('order').children)m.onclick=passivePanel;
  $('actions').classList.remove('manySpells','packed');
  $('actions').replaceChildren(...l.map((h,i)=>{const b=document.createElement('button');b.className=h===e.choix?'on':'';b.disabled=auto||e.piece;b.innerHTML='<kbd>'+(i+1)+'</kbd>'+face({role:h.role,team:t},54)+roles[h.role].name+'<span>'+portee(h)+'</span>';b.onclick=()=>{e.choix=h;affiche()};return b}));
  $('end').textContent=loin(t)?'Il se place…':auto?'Placement…':'Placer pour moi';$('end').disabled=auto||e.piece;
  $('end').title='Le jeu pose tes héros restants à ta place.';
  $('difficulty').value=level;$('difficulty').disabled=true;
  $('arena').classList.toggle('auto',auto||e.piece);
  playback();board();
  if(auto&&!e.piece&&!loin(t))attend(()=>{const [i,p]=Placement.choisir(Combat,e.carte,t,l,e.poses,e.premier,Math.random,e.confie[t]&&!bot(t)?3:level===4?bots[t]:Math.min(3,level));poser(l[i],p)},700);
 }
 const portee=h=>{const p=Placement.profil(Combat,h).portee;return p===1?'Au contact':'Portée '+p};
 function poser(h,p){
  const t=tour(),u=heros(t,h);
  if(!loin(t))Distance.pose(e.equipes[t].indexOf(h),p);
  e.poses.push({team:t,h,p});u.p=p;u.hp=Combat.maxHp(u);
  Son.start();Son.fx?.('fer',.3);
  if(e.poses.length<6){affiche();return}
  // On montre le dernier héros posé avant de commencer.
  mode='pose';s.i=u.id;hover=-1;$('arena').classList.add('auto');$('end').disabled=true;for(const b of $('actions').children)b.disabled=true;
  board();attend(lancer,900);
 }
 // Héros posé par le joueur d'en face : mêmes contrôles que pour un clic.
 function distant(i,p){
  if(!e||e.piece||e.poses.length>5||!loin(tour()))return false;
  const t=tour(),h=e.equipes[t][i];
  if(!h||!reste(t).includes(h)||!Number.isInteger(p)||camp(p)!==t||at(s,p))return false;
  poser(h,p);return true;
 }
 function lancer(){
  const {equipes,cases}=Placement.bilan(e.poses),{carte,cle,premier}=e;
  annuler();
  parties=equipes;s=Combat.duel(carte,equipes,cle,premier,cases);Reparties.reset(s);
  planned=null;mode='move';$('end').title='';render(teams[premier]+' commence · '+roles[active(s).role].name+' joue en premier.');
 }
 // Camp d'une case de départ, ou null si elle est neutre ou bloquée.
 const camp=p=>maps[s.map].walls.includes(p)?null:[0,1].find(t=>e.zones?.[t].includes(p)??Placement.zone(Combat,e.carte,t).includes(p))??null;
 const ouverte=p=>!e.piece&&!seul(tour())&&camp(p)===tour()&&!at(s,p);
 function conseil(p){
  if(e.piece)return 'Pile ou face…';
  if(e.poses.length===6)return 'Tout le monde est en place.';
  const t=tour(),nom=roles[e.choix.role].name;
  if(p<0)return loin(t)?'Ton adversaire place un héros…':seul(t)?teams[t]+' place un héros…':'Pose '+nom+' dans ta zone '+(t?'corail':'turquoise')+'. Tu peux choisir un autre héros en bas.';
  if(maps[s.map].walls.includes(p))return 'Obstacle · bloque la marche et la vue.';
  const v=at(s,p);if(v)return teams[v.team]+' · '+Combat.unitName(v)+' · '+v.hp+' PV';
  const c=camp(p);if(c===null)return 'Zone neutre · personne ne commence ici.';
  if(c!==t)return 'Zone de l’équipe '+teams[c]+'. Choisis une case de la tienne.';
  const proches=e.poses.filter(q=>q.team!==t).filter(q=>{const m=Placement.profil(Combat,q.h);return Combat.dist(q.p,p)<=m.portee+m.mp}).map(q=>roles[q.h.role].name);
  return [nom,'Hauteur '+Combat.height(s,p),Combat.sheltered(s,p)?'Abri (−3 à distance)':'',flow(s,p)?'Courant en fin de manche':'',proches.length?'Peut être touché dès la manche 1 par '+proches.join(', '):e.poses.some(q=>q.team!==t)?'Hors de portée des ennemis déjà posés':''].filter(Boolean).join(' · ');
 }
 function clic(p,doigt){
  if(!e||e.piece||seul(tour()))return;
  if(!ouverte(p)){$('hint').textContent=conseil(p);return}
  // Au doigt, un premier appui montre la case, le second pose le héros.
  if(doigt&&hover!==p){hover=p;board();$('hint').firstChild.textContent+=' · Touche encore pour poser.';return}
  poser(e.choix,p);
 }
 function confier(){if(e&&!e.piece&&e.poses.length<6&&!seul(tour())){e.confie[tour()]=true;affiche()}}
 const etat=()=>'Placement, '+(e?e.poses.length:0)+' héros posés sur 6';
 return {actif,distant,pret:()=>!!e&&!e.piece&&e.poses.length<6,commencer,annuler,affiche,camp,ouverte,conseil,clic,confier,etat,tour:()=>e&&e.poses.length<6?tour():null};
})();
