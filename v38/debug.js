// Brise-Lames · Mode debug. F3 l'ouvre et le ferme. Ici le cœur, commun à la ville et au duel ;
// les commandes propres à la ville sont dans sources/debug-ville.js. Sans ce fichier, le jeu marche pareil.
// Fermé, il retient seulement les erreurs et les images lentes : une soustraction par image, rien d'affiché.
window.Debug=(()=>{
 const NOMS={menu:'Menu',rue:'En ville',passage:'En ville',alerte:'Embuscade',partie:'Combat',bilan:'Fin du combat',retour:'Retour en ville',trajet:'Trajet',quai:'Vers la grue',grue:'Grue',seuil:'Porte du 48',taverne:'Taverne',reprise:'Reprise',indisponible:'Quartier indisponible'}
 const temps=new Float32Array(240),journal=[],lentes=[],erreurs=[],rangs=[],details=[]
 let n=0,avant=0,reprise=true,ouvert=false,boite=null,trace=null,vitesse=1,lieu='',calls=0,triangles=0,prochain=0,boutons=[]
 const heure=()=>new Date().toLocaleTimeString('fr-FR')
 const garder=(liste,v,max)=>{liste.push(v);if(liste.length>max)liste.shift()}
 const moteur=()=>window.patrouille?.peintre||window.JEU3D?.monde?.r
 const enVille=()=>!!window.patrouille
 const accueil=()=>typeof Accueil!=='undefined'&&Accueil.ouvert()
 function ici(){
  const p=window.patrouille
  if(p?.pret){const f=p.etat.phase;return NOMS[f]||f}
  return p||!window.JEU3D?.pret?'Chargement':accueil()?'Accueil':'Duel'
 }

 // ---------- ce qui se retient en permanence
 const noter=m=>garder(erreurs,heure()+' '+String(m).slice(0,400),20)
 addEventListener('error',e=>noter(e.message||'fichier introuvable : '+(e.target?.src||e.target?.href||'?')),true)
 addEventListener('unhandledrejection',e=>noter('promesse : '+(e.reason?.stack||e.reason)))
 document.addEventListener('visibilitychange',()=>reprise=true)
 function image(t){
  requestAnimationFrame(image)
  const d=t-avant;avant=t
  if(reprise){reprise=false;return}
  temps[n++%240]=d
  if(d>50&&d<20000){
   const v=lentes.at(-1),o=ici()
   if(v&&v.ou===o&&t-v.t<1500){v.nb++;v.ms=Math.max(v.ms,d);v.t=t}else garder(lentes,{h:heure(),t,ms:d,nb:1,ou:o},12)
  }
  if(!ouvert)return
  const i=moteur()?.info
  if(i){i.autoReset=false;calls=i.render.calls;triangles=i.render.triangles;i.reset()} // une image du jeu, toutes passes comprises
  if(t>prochain){prochain=t+250;peindre()}
 }
 requestAnimationFrame(image)
 setInterval(()=>{const o=ici();if(o!==lieu){lieu=o;garder(journal,heure()+' '+o,14)}},400)

 // ---------- les commandes communes
 const libre=()=>typeof Distance==='undefined'||!Distance.actif()
 const enCombat=()=>libre()&&(enVille()?patrouille.enCombat:!accueil()&&s.winner===null&&!!window.JEU3D?.pret)
 const tour=()=>enCombat()?['Manche '+s.round+' · au tour de '+Combat.unitName(s.units[s.i])]:[]
 function finir(gagnant){
  if(!enCombat())return
  if(busy||window.JEU3D?.enCours){setTimeout(()=>finir(gagnant),120);return} // l'attaque en cours va à son terme
  api.triche?.()
  if(enVille())return patrouille.fin(gagnant)
  for(const u of s.units)if(u.team!==gagnant)u.hp=0
  s.winner=gagnant;render()
  dialog('Victoire · '+teams[gagnant],'<p>Fin décidée en mode debug.</p>','Nouveau match',true);Accueil.fin();Son.finish()
 }
 function allure(v){
  vitesse=v;const j=window.JEU3D;if(j){j.presse=v;j.H.vitesse=v}
 }
 function cacher(oui){
  document.querySelector('.toileDebug')?.classList.remove('toileDebug')
  if(oui)moteur()?.domElement.classList.add('toileDebug')
  document.documentElement.classList.toggle('sansInterface',oui)
  if(!oui)return
  const m=document.createElement('div');m.className='motDebug';m.textContent=matchMedia('(pointer:coarse)').matches?'Touche l’écran pour ramener l’interface':'F3 ou Échap ramène l’interface'
  document.body.append(m);setTimeout(()=>m.remove(),2600)
 }
 const cachee=()=>document.documentElement.classList.contains('sansInterface')

 // ---------- le rapport
 const nb=(v,d=0)=>v.toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d})
 function mesures(){
  let somme=0,k=0,pire=0
  const total=Math.min(n,240)
  for(let i=1;i<=total;i++){const d=temps[(n-i)%240];if(somme<1000){somme+=d;k++}pire=Math.max(pire,d)}
  return {ips:somme?1000*k/somme:0,pire}
 }
 function carte(){try{const g=moteur().getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)}catch{return 'inconnue'}}
 const toutes=()=>[...new Set([...erreurs,...(window.JEU3D?.erreurs||[]).filter(e=>!erreurs.some(x=>x.includes(String(e).slice(0,60)))).map(e=>String(e).slice(0,400))])]
 function resume(){
  const l=lentes.map(v=>v.h+' '+Math.round(v.ms)+' ms · '+v.ou+(v.nb>1?' ('+v.nb+' images)':'')),e=toutes()
  return 'Images de plus de 50 ms : '+(l.length?'\n '+l.join('\n '):'aucune')+'\nErreurs : '+(e.length?'\n '+e.join('\n '):'aucune')
 }
 function rapport(){
  const m=mesures(),j=window.JEU3D,r=moteur()
  return ['BRISE-LAMES · RAPPORT DE TEST',
   'Version '+(typeof Accueil!=='undefined'?Accueil.version:'?')+' · '+new Date().toLocaleString('fr-FR')+' · '+ici(),
   ...tour(),...details.flatMap(f=>f()),
   'Fenêtre '+innerWidth+' × '+innerHeight+', écran '+screen.width+' × '+screen.height+', interface × '+nb(window.Bureau?.ui||1,2)+', image × '+nb(r?.getPixelRatio()||0,2),
   'Qualité '+(j?.reglages?.finesse??'?')+' (niveau '+(j?.monde?.finesse??'?')+') · '+carte(),
   nb(m.ips)+' images par seconde, pire image '+nb(m.pire)+' ms',
   'Parcours :\n '+journal.join('\n '),resume()].join('\n')
 }
 async function copier(b){
  const t=rapport();let ok=false
  try{await navigator.clipboard.writeText(t);ok=true}catch{}
  const z=boite.querySelector('textarea')
  if(!ok){z.hidden=false;z.value=t;z.focus();z.select();try{ok=document.execCommand('copy')}catch{}if(ok)z.hidden=true}
  b.textContent=ok?'Rapport copié : colle-le dans la conversation':'Fais Ctrl + C, puis colle-le dans la conversation'
  setTimeout(()=>b.textContent=COPIER,4200)
 }
 const COPIER='Copier le rapport'

 // ---------- le panneau
 // Un rang : un titre et des boutons {mot, info, faire, quand (utilisable ?), oui (enfoncé ?), vue (affiché ?)}
 function rang(titre,liste,place=5){rangs.push({titre,liste,place});if(boite)construire()}
 rang('Combat',[
  {mot:'Gagner',faire:()=>finir(0),quand:enCombat},{mot:'Perdre',faire:()=>finir(1),quand:enCombat}
 ],3)
 rang('Vitesse',[
  ...[[.25,'× ¼'],[1,'× 1'],[2,'× 2'],[4,'× 4']].map(([v,mot])=>({mot,info:v<1?'Combat et marche au ralenti':'Vitesse du combat',faire:()=>allure(v),oui:()=>vitesse===v}))
 ],3.5)
 rang('Voir',[{mot:'Cacher l’interface',info:'Pour filmer ou photographier. F3 ou Échap la ramène',faire:()=>{replier();cacher(true)}}],6)
 function construire(){
  boite.querySelectorAll('.rang').forEach(x=>x.remove());boutons=[]
  const pied=boite.querySelector('.pied'),groupes=new Map()
  for(const r of [...rangs].sort((a,b)=>a.place-b.place)){if(!groupes.has(r.titre))groupes.set(r.titre,[]);groupes.get(r.titre).push(...r.liste)}
  for(const [titre,liste] of groupes){
   const d=document.createElement('div');d.className='rang';d.innerHTML='<b></b><div></div>';d.firstChild.textContent=titre
   for(const x of liste){
    const b=document.createElement('button');b.type='button';b.textContent=x.mot;if(x.info)b.title=x.info
    b.onclick=()=>{b.blur();x.faire();peindre()}
    boutons.push([b,x]);d.lastChild.append(b)
   }
   pied.before(d)
  }
 }
 function creer(){
  const st=document.createElement('style');st.textContent=STYLE;document.head.append(st)
  boite=document.createElement('section');boite.id='debug';boite.setAttribute('aria-label','Mode debug')
  boite.innerHTML='<div class="tete"><b>Mode debug</b><i>F3</i><button type="button" aria-label="Réduire" title="Réduire">–</button><button type="button" aria-label="Fermer" title="Fermer : tout revient à la normale">×</button></div><canvas width="528" height="72" aria-hidden="true"></canvas><p></p><div class="pied"><button type="button">'+COPIER+'</button><textarea rows="6" readonly hidden aria-label="Rapport"></textarea><span></span></div>'
  const [petit,croix]=boite.querySelectorAll('.tete button')
  croix.onclick=fermer;petit.onclick=()=>{const r=boite.classList.toggle('reduit');petit.textContent=r?'+':'–';petit.title=r?'Agrandir':'Réduire';petit.setAttribute('aria-label',petit.title);petit.blur()}
  const b=boite.querySelector('.pied button');b.onclick=()=>copier(b)
  trace=boite.querySelector('canvas').getContext('2d')
  document.body.append(boite);construire()
 }
 function peindre(){
  if(!ouvert)return
  const m=mesures(),e=toutes().length,p=boite.querySelector('p')
  p.innerHTML='<strong></strong>';p.firstChild.textContent=nb(m.ips)+' images/s'
  p.append(' · pire '+nb(m.pire)+' ms\n'+nb(calls)+' dessins · '+nb(triangles/1000)+' k triangles\n'+[ici(),...tour(),...details.flatMap(f=>f(true))].join('\n'))
  const c=trace,L=528,H=72;c.clearRect(0,0,L,H)
  c.fillStyle='#ffffff22';c.fillRect(0,H-16.7*2,L,1)
  for(let i=0;i<132;i++){
   const d=temps[(n-132+i+240)%240],h=Math.min(H,d*2);if(!d)continue
   c.fillStyle=d<17.5?'#5fd3c0':d<34?'#ffc956':'#ff7a5c';c.fillRect(i*4,H-h,3,h)
  }
  for(const [b,x] of boutons){
   b.hidden=x.vue?!x.vue():false;b.disabled=x.quand?!x.quand():false
   if(x.oui)b.setAttribute('aria-pressed',x.oui())
  }
  const z=boite.querySelector('.pied span');z.textContent=e?e+(e>1?' erreurs relevées':' erreur relevée')+', dans le rapport':'Aucune erreur';z.className=e?'mal':''
 }
 function ouvrir(){
  cacher(false);api.entre?.();if(!boite)creer()
  ouvert=true;boite.hidden=false;window.Bureau?.rendre();peindre()
 }
 // Fermer finit l'essai : vitesse normale, et la ville rend la vraie progression. Cacher l'interface le laisse en cours
 function fermer(){if(ouvert){replier();allure(1);api.quitte?.()}}
 function replier(){
  if(!ouvert)return
  ouvert=false;boite.hidden=true
  const i=moteur()?.info;if(i)i.autoReset=true
  document.activeElement?.blur()
 }
 const basculer=()=>ouvert?fermer():ouvrir()
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  // Interface cachée : Échap la ramène, et une touche qui ouvre une fenêtre aussi, sinon on ne la verrait pas
  if(cachee()&&/^(Escape|[mheo])$/i.test(e.key)){if(!e.repeat)ouvrir();if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation()}return}
  if(e.key!=='F3')return
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)basculer()
 },true)
 // Sans clavier, toucher l'écran sans glisser suffit
 let doigt=null
 addEventListener('pointerdown',e=>{doigt=cachee()&&e.pointerType==='touch'?[e.clientX,e.clientY,performance.now()]:null},true)
 addEventListener('pointerup',e=>{if(doigt&&cachee()&&Math.hypot(e.clientX-doigt[0],e.clientY-doigt[1])<12&&performance.now()-doigt[2]<450)setTimeout(ouvrir);doigt=null},true)
 // La case dans la fenêtre « Image et commandes » : la seule entrée sans clavier
 function completer(){
  const l=document.createElement('label');l.className='choix3d';l.innerHTML='Mode debug (F3)<input type="checkbox">'
  l.lastChild.checked=ouvert;l.lastChild.onchange=e=>e.target.checked?ouvrir():fermer();[...document.querySelectorAll('#modal .choix3d')].at(-1).after(l)
 }
 const STYLE=`
#debug{position:fixed;z-index:130;right:14px;top:206px;width:296px;max-height:calc(100vh / var(--ui,1) - 314px);overflow:auto;box-sizing:border-box;zoom:var(--ui,1);
 padding:10px 12px 12px;border-radius:12px;border:1px solid #ffc95699;background:#06202cf0;box-shadow:0 8px 26px #0008;color:#d9ecec;font:500 12.5px/1.45 "Segoe UI",sans-serif;scrollbar-width:thin;scrollbar-color:#2a6675 transparent}
#debug[hidden],#debug [hidden]{display:none!important}
#debug .tete{display:flex;align-items:center;gap:8px;margin-bottom:7px}#debug .tete b{flex:1;font:italic 700 18px/1 Georgia,serif;color:#ffcf5c}
#debug .tete i{font:600 11px/1 "Segoe UI",sans-serif;color:#fff1cf;border:1px solid #fff1cf77;border-radius:4px;padding:3px 5px}
#debug canvas{display:block;width:100%;height:36px;border-radius:6px;background:#0003}
#debug p{margin:7px 0 0;white-space:pre-line;font-variant-numeric:tabular-nums}#debug strong{font-size:15px;color:#fff1cf}
#debug .rang{margin-top:9px;padding-top:8px;border-top:1px solid #ffffff1c}#debug .rang>b{display:block;margin-bottom:5px;font-size:12px;color:#9cc7cc}#debug .rang>div{display:flex;flex-wrap:wrap;gap:5px}
#debug button{all:unset;box-sizing:border-box;cursor:pointer;padding:5px 9px;border-radius:7px;background:#17485a;color:#fff1cf;font:600 12.5px/1.3 "Segoe UI",sans-serif;text-align:center}
#debug button:hover{background:#236579}#debug button:focus-visible{outline:2px solid #ffc956;outline-offset:1px}#debug button[aria-pressed=true]{background:#ffc956;color:#132c36}#debug button:disabled{opacity:.36;cursor:default;background:#17485a;color:#fff1cf}
#debug .tete button{padding:2px 8px;font-size:16px;background:none}#debug.reduit :is(canvas,.rang,.pied){display:none}#debug.reduit p{height:1.6em;overflow:hidden}#debug .pied{display:grid;gap:7px;margin-top:11px}#debug .pied button{padding:8px 10px;background:#ffc956;color:#132c36}#debug .pied button:hover{background:#ffd97f}
#debug textarea{width:100%;box-sizing:border-box;font:11px/1.35 Consolas,monospace;color:#d9ecec;background:#0004;border:1px solid #ffffff33;border-radius:6px;resize:vertical}
#debug .pied span{font-size:12px;color:#9cc7cc}#debug .pied span.mal{color:#ff9c7a;font-weight:700}
@media(pointer:coarse){#debug{top:8px;right:8px;width:min(280px,84vw);max-height:72vh}#debug button{padding:8px 10px}}
html.sansInterface body *{visibility:hidden!important;cursor:none!important}html.sansInterface body :is(.toileDebug,.motDebug){visibility:visible!important}
.motDebug{position:fixed;z-index:131;left:50%;bottom:9vh;transform:translateX(-50%);padding:9px 18px;border-radius:999px;background:#06202cd9;color:#fff1cf;font:600 15px/1.3 "Segoe UI",sans-serif;pointer-events:none;animation:motDebug 2.6s both}@keyframes motDebug{0%{opacity:0}8%,72%{opacity:1}100%{opacity:0}}`
 const api={rang,details:f=>details.push(f),basculer,ouvrir,fermer,completer,noter,resume,rapport,cacher,triche:null,entre:null,quitte:null,
  get ouvert(){return ouvert},get cachee(){return cachee()},get vitesse(){return vitesse}}
 return api
})()
