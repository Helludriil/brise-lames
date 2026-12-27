// Personnages animés du jeu : une planche d'images par classe (et par mouvement, dans persos ; réglages dans fiches.js).
const Anime=(()=>{
 const DUREE={attente:2200,marche:560,touche:460,ko:800};       // durée d'un cycle, en millisecondes
 const etats=new Map(),repris=new Map(),calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const k=78/310;
 const a=u=>!!FICHES[u.role];
 const temps=(f,nom)=>DUREE[nom]||f.sorts[+nom.slice(1)].ms;
 const pretes={},source=(r,nom)=>'persos/'+r+'/'+nom+'.webp';
 // Charge d'avance les mouvements d'une classe présente, pour éviter un vide au premier geste.
 function prepare(r){if(pretes[r])return;pretes[r]=Object.keys(FICHES[r].anims).map(n=>{const i=new Image();i.src=source(r,n);return i})}
 function dessin(u){
  prepare(u.role);
  const f=FICHES[u.role];
  return `<g class="anime" data-id="${u.id}" data-role="${u.role}" data-camp="${u.team?-1:1}" transform="scale(${u.team?-1:1} 1)"><svg x="${-39-f.gx*k}" y="${-77-f.gy*k}" width="${f.larg*k}" height="${f.haut*k}" viewBox="0 0 ${f.larg} ${f.haut}" overflow="hidden"></svg></g>`;
 }
 // Une image par mouvement, à sa taille, montrée seulement une fois chargée : jamais de planche écrasée.
 function planche(n,f,nom){
  const vue=n.firstElementChild;let im=vue.querySelector('[data-nom="'+nom+'"]');
  if(im)return im;
  im=document.createElementNS('http://www.w3.org/2000/svg','image');
  im.dataset.nom=nom;im.setAttribute('visibility','hidden');
  im.setAttribute('width',f.larg*8);im.setAttribute('height',f.haut*Math.ceil(f.anims[nom][1]/8));im.setAttribute('preserveAspectRatio','none');
  im.addEventListener('load',()=>{im.dataset.prete='1'},{once:true});
  im.setAttribute('href',source(n.dataset.role,nom));vue.append(im);return im;
 }
 // Lance un mouvement ; « sens » vaut 1 vers la droite, -1 vers la gauche.
 function joue(u,nom,duree,sens,vitesse=1){
  if(a(u))etats.set(u.id,{nom,debut:performance.now(),duree,sens,vitesse});
 }
 // Lance le geste propre au sort n ; rend sa fiche (geste, durée).
 function sort(u,n,sens,vitesse=1){
  const f=FICHES[u.role].sorts[n];joue(u,'s'+n,f.ms/vitesse,sens,vitesse);return f;
 }
 function image(t){
  for(const n of document.querySelectorAll('#arena .anime')){
   const f=FICHES[n.dataset.role],id=+n.dataset.id,camp=+n.dataset.camp;
   let e=etats.get(id);
   if(e&&t-e.debut>=e.duree){etats.delete(id);repris.set(id,t);e=null}       // le repos reprend à sa première image, sans saut
   const nom=e?e.nom:'attente',[,nb]=f.anims[nom],T=temps(f,nom);
   const age=e?Math.max(0,t-e.debut)*e.vitesse:repris.has(id)?t-repris.get(id):t+id*730;
   const boucle=nom==='attente'||nom==='marche';
   const i=calme?0:boucle?Math.floor(age/T*nb)%nb:Math.min(nb-1,Math.floor(age/T*nb));
   const c=i,cle=nom+c+'/'+(e?.sens||camp);
   if(n.dataset.cle===cle)continue;
   // Le mouvement précédent reste affiché tant que le nouveau n'est pas chargé.
   const im=planche(n,f,nom);if(n.dataset.nom&&!im.dataset.prete)continue;
   n.dataset.cle=cle;
   n.setAttribute('transform','scale('+(e?.sens||camp)+' 1)');
   im.setAttribute('x',-(c%8)*f.larg);im.setAttribute('y',-Math.floor(c/8)*f.haut);
   if(n.dataset.nom!==nom){n.dataset.nom=nom;for(const q of im.parentNode.children)q.setAttribute('visibility',q===im?'inherit':'hidden')}
  }
  requestAnimationFrame(image);
 }
 requestAnimationFrame(image);
 return {a,dessin,joue,sort,PAS:280,TOUCHE:DUREE.touche};
})();
