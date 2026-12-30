// Le confort sur ordinateur, commun à la ville et au duel : taille de l'interface selon l'écran, souris libre,
// flèches dans les menus, réglages. Sur téléphone et tablette, ce fichier ne change rien.
window.Bureau=(()=>{
 const CLE='brise-lames.bureau.1',racine=document.documentElement
 const ordi=matchMedia('(pointer:fine) and (min-width:1101px) and (min-height:541px)')
 const TAILLES={petite:.85,auto:1,grande:1.2,geante:1.4}
 const R={taille:'auto',libre:true,vitesse:1,inverse:false}
 try{const l=JSON.parse(localStorage.getItem(CLE)||'{}');for(const k in R)if(typeof l[k]===typeof R[k])R[k]=l[k]}catch{}
 if(!TAILLES[R.taille])R.taille='auto'
 R.vitesse=Math.min(2.5,Math.max(.3,R.vitesse||1))
 const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(R))}catch{}}

 // ---------- la taille : d'origine jusqu'à 960 px de haut, puis elle grandit avec l'écran.
 // Sur un écran très large, l'interface se resserre vers le centre au lieu de partir dans les coins.
 let ui=1
 function mesurer(){
  const L=innerWidth,H=innerHeight,oui=ordi.matches
  ui=oui?Math.max(.75,Math.min(Math.max(1,Math.min(H/960,L/1500))*TAILLES[R.taille],L/1080,H/640)):1
  ui=Math.round(ui*100)/100
  racine.classList.toggle('bureau',oui)
  // En pixels déjà divisés par la taille : dans un bloc agrandi, ils redonnent la vraie fenêtre
  for(const [k,v] of [['--ui',ui],['--large',L/ui+'px'],['--haut',H/ui+'px'],['--marge',Math.max(0,(L-2*H)/2)/ui+'px'],['--groupe',Math.max(28,(L/ui-1560)/2)+'px']])racine.style.setProperty(k,v)
  requestAnimationFrame(()=>window.JEU3D?.mesurer?.())
 }
 mesurer();addEventListener('resize',mesurer);ordi.addEventListener('change',mesurer)

 // ---------- la souris libre : un clic sur l'image, et elle tourne la vue sans rien tenir. Échap la rend.
 let refusee=false,deja=false,aReprendre=false,parNous=false
 const prise=()=>!!document.pointerLockElement
 function prendre(toile){
  if(!ordi.matches||!R.libre||refusee||prise()||!toile.requestPointerLock)return
  try{toile.requestPointerLock()?.catch?.(()=>{if(!deja)refusee=true;dispatchEvent(new Event('souris'))})}catch{refusee=true}
 }
 // Une fenêtre s'ouvre, un combat commence : la souris revient toute seule, et repart avec la promenade
 function rendre(){if(prise()){parNous=aReprendre=true;document.exitPointerLock()}}
 function reprendre(toile){if(aReprendre){aReprendre=false;prendre(toile)}}
 document.addEventListener('pointerlockchange',()=>{
  if(prise())deja=true;else if(!parNous)aReprendre=false
  parNous=false;dispatchEvent(new Event('souris'))
 })
 // Au moment de la prise, certains navigateurs envoient un grand saut : on le borne
 const pas=v=>Math.max(-180,Math.min(180,v||0))
 const deplacement=e=>[pas(e.movementX)*.46*R.vitesse,pas(e.movementY)*.46*R.vitesse*(R.inverse?-1:1)]

 // ---------- les flèches vont d'un bouton à l'autre, dans la direction demandée. Rend vrai si la touche a servi
 const SENS={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],z:[0,-1],w:[0,-1],s:[0,1],q:[-1,0],a:[-1,0],d:[1,0]}
 function fleches(touche,boite){
  const d=SENS[touche];if(!d)return false
  const l=[...boite.querySelectorAll('button,summary')].filter(b=>!b.disabled&&b.getClientRects().length),ici=document.activeElement
  if(l.length<2){boite.scrollBy({top:d[1]*90});l[0]?.focus({preventScroll:true});return true}
  if(!l.includes(ici)){l[0].focus();return true}
  // Le bouton doit commencer après le bord de celui-ci ; à distance égale, le mieux aligné gagne
  const c=ici.getBoundingClientRect(),ecart=(a1,a2,b1,b2)=>Math.max(0,a1-b2,b1-a2)
  let mieux=null,note=1e9
  for(const b of l){
   const r=b.getBoundingClientRect(),le=d[0]>0?r.left-c.right:d[0]<0?c.left-r.right:d[1]>0?r.top-c.bottom:c.top-r.bottom
   if(b===ici||le<-6)continue
   const cote=d[0]?ecart(r.top,r.bottom,c.top,c.bottom):ecart(r.left,r.right,c.left,c.right)
   const n=le+3*cote+.01*(Math.abs(r.left-c.left)+Math.abs(r.top-c.top))
   if(n<note){note=n;mieux=b}
  }
  if(!mieux&&d[1])mieux=d[1]>0?l[0]:l.at(-1) // au bout de la liste, on revient au début
  mieux?.focus();mieux?.scrollIntoView({block:'nearest'})
  return true
 }

 // ---------- les réglages, ajoutés à la fenêtre « Image et commandes »
 function reglages(apres){
  if(!ordi.matches)return
  const enVille=!!document.getElementById('rueVue')
  const bloc=document.createElement('div');bloc.className='reglagesBureau'
  bloc.innerHTML=`<label class="choix3d">Taille de l’interface<select id="bTaille"><option value="auto">Selon l’écran</option><option value="petite">Plus petite</option><option value="grande">Plus grande</option><option value="geante">Très grande</option></select></label>`+(enVille?`
   <label class="choix3d">Souris en ville<select id="bLibre"><option value="1">Un clic, et elle tourne la vue</option><option value="">Glisser pour tourner</option></select></label>
   <label class="choix3d">Vitesse de la souris<input type="range" id="bVitesse" min=".3" max="2.5" step=".1"></label>
   <label class="choix3d">Inverser haut et bas<input type="checkbox" id="bInverse"></label>`:'')
  apres.after(bloc)
  const q=i=>bloc.querySelector('#'+i)
  q('bTaille').value=R.taille;q('bTaille').onchange=e=>{R.taille=e.target.value;garder();mesurer()}
  if(!enVille)return
  q('bLibre').value=R.libre?'1':'';q('bLibre').onchange=e=>{R.libre=!!e.target.value;garder();dispatchEvent(new Event('souris'))}
  q('bVitesse').value=R.vitesse;q('bVitesse').oninput=e=>{R.vitesse=+e.target.value;garder()}
  q('bInverse').checked=R.inverse;q('bInverse').onchange=e=>{R.inverse=e.target.checked;garder()}
 }
 return {get actif(){return ordi.matches},get ui(){return ui},get libre(){return ordi.matches&&R.libre&&!refusee},reglages:R,prise,prendre,rendre,reprendre,deplacement,fleches,completer:reglages,mesurer}
})()
