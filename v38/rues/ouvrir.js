// V38 : les aplats du large, dessinés ici une seule fois. Des couches plates qui se raccordent à gauche et à droite et défilent
// chacune à sa vitesse, comme les fonds d'une Game Boy Advance. L'écran de chargement et le menu en 3D prennent les mêmes.
window.Couches=(()=>{
 const hasard=g=>()=>{g=g*16807%2147483647;return g/2147483647},pi=Math.PI
 const toile=(l,h)=>{const c=document.createElement('canvas');c.width=l;c.height=h;return [c,c.getContext('2d')]}
 // Un cumulus : des boules rangées du fond vers l'avant, trois tons francs, un trait bleu, le dessous plat
 function nuage(L,H,r,pal,trait){
  const m=trait*2+4,[c,g]=toile(Math.ceil(L+2*m),Math.ceil(H+2*m)),b=[],base=m+H,n=Math.max(5,Math.round(L/H*4.2)),bosse=.30+.34*r()
  const enveloppe=u=>Math.pow(Math.max(0,Math.sin(pi*u)),.62)*(.50+.50*Math.exp(-(((u-bosse)/.21)**2))+.16*Math.exp(-(((u-bosse-.36)/.10)**2)))
  for(let k=2;k>=0;k--)for(let i=0;i<=n;i++){
   const u=Math.min(1,Math.max(0,(i+(r()-.5)*.55)/n)),e=enveloppe(Math.min(.97,Math.max(.03,u))),R=H*(.12+.17*e)*(.82+.36*r()),h=Math.max(R*.62,e*H*(k===2?.84+.10*r():k===1?.58:.27))
   b.push({x:m+R+u*(L-2*R),y:Math.max(m+R,base-h),R,k})
  }
  // Quelques petites boules sur la crête cassent la courbe
  for(let i=0;i<n*.8;i++){const u=.12+.76*r(),e=enveloppe(u),R=H*(.05+.06*r());b.unshift({x:m+R+u*(L-2*R),y:Math.max(m+R,base-e*H*.98),R,k:2})}
  const rond=(x,y,R)=>{g.beginPath();g.arc(x,y,R,0,7);g.fill()}
  g.fillStyle=pal[0];for(const q of b)rond(q.x,q.y,q.R+trait)
  const [f,s]=toile(c.width,c.height),r2=(x,y,R,t)=>{s.fillStyle=t;s.beginPath();s.arc(x,y,R,0,7);s.fill()}
  for(const q of b){r2(q.x,q.y,q.R,pal[1]);s.save();s.beginPath();s.arc(q.x,q.y,q.R,0,7);s.clip();r2(q.x-q.R*.13,q.y-q.R*.20,q.R*.93,pal[2]);r2(q.x-q.R*.24,q.y-q.R*.38,q.R*.78,pal[3]);s.restore()}
  s.globalCompositeOperation='source-atop';const d=s.createLinearGradient(0,base-H*.42,0,base);d.addColorStop(0,pal[1]+'00');d.addColorStop(1,pal[1]);s.fillStyle=d;s.fillRect(0,0,c.width,c.height)
  g.drawImage(f,0,0)
  // Le dessous : une ligne presque droite
  g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,c.height);g.lineTo(0,base-H*.05);for(let i=0;i<=14;i++)g.lineTo(i/14*c.width,base-H*(.045+.035*Math.sin(i*1.9+L)));g.lineTo(c.width,c.height);g.fill()
  return c
 }
 const PALETTES={loin:['#8fd2f4','#a9dcf6','#c3e8fa','#dcf3fc'],pres:['#4fa9dd','#a5d3f1','#e2f3fc','#ffffff']}
 // Une bande de nuages. grain : la même graine redonne le même ciel
 function nuages(l,h,{graine=7,nombre=6,taille=[.3,.8],palette='pres',trait=2.2,longueur=[1.9,3.2]}={}){
  const [c,g]=toile(l,h),r=hasard(graine),pal=PALETTES[palette],tous=[]
  for(let i=0;i<nombre;i++){const H=h*(taille[0]+(taille[1]-taille[0])*r()**1.4),L=H*(longueur[0]+(longueur[1]-longueur[0])*r());tous.push({x:(i+.15+.6*r())/nombre*l,y:h-H*(1.02+.0)-(r()<.45?r()*Math.max(0,h*.9-H)*.5:0),n:nuage(L,H,r,pal,trait),H})}
  tous.sort((a,b)=>a.H<b.H?1:-1)
  for(const {x,y,n} of tous)for(const s of [-l,0,l])g.drawImage(n,x-n.width/2+s,y-6)
  return c
 }
 // Les terres au loin : une chaîne bleue, puis des caps verts à falaises
 function iles(l,h,graine=21){
  const [c,g]=toile(l,h),r=hasard(graine)
  const relief=(x0,L,H,tons,falaise)=>{
   const n=Math.max(6,Math.round(L/(H*.55))),p=[]
   for(let i=0;i<=n;i++){const u=i/n,e=Math.pow(Math.sin(pi*Math.min(.985,Math.max(.015,u))),.75);p.push([x0+u*L,h-H*e*(.62+.38*r()*(i%2?1:.55)+(i%2?.12:0))])}
   const trace=(dx=0)=>{g.beginPath();g.moveTo(p[0][0]+dx,h+4);for(let i=0;i<p.length;i++)g.lineTo(p[i][0]+dx,p[i][1]);g.lineTo(p.at(-1)[0]+dx,h+4);g.closePath()}
   for(const dx of [-l,0,l]){
    g.save();trace(dx);g.fillStyle=tons[1];g.strokeStyle=tons[0];g.lineWidth=5;g.lineJoin='round';g.stroke();g.fill();g.clip()
    // La lumière vient de gauche : chaque versant gauche est clair, chaque versant droit dans l'ombre
    for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],monte=b[1]<a[1];g.beginPath();g.moveTo(a[0]+dx,a[1]);g.lineTo(b[0]+dx,b[1]);g.lineTo(b[0]+dx-(monte?.10:.55)*H,h+4);g.lineTo(a[0]+dx-(monte?.35:.10)*H,h+4);g.closePath();g.fillStyle=monte?tons[2]:tons[1];g.fill()}
    if(falaise){
     // Le pied des caps : une falaise claire, striée à l'encre
     const y=u=>h-H*(.30+.10*Math.sin(u*17+x0)+.05*Math.sin(u*41))
     g.beginPath();g.moveTo(x0+dx-9,h+4);for(let i=0;i<=40;i++)g.lineTo(x0+dx+i/40*L,y(i/40));g.lineTo(x0+dx+L+9,h+4);g.closePath();g.fillStyle='#e9b787';g.fill();g.strokeStyle='#a8623c';g.lineWidth=2.4;g.stroke()
     g.strokeStyle='#c98a5c';g.lineWidth=2;for(let i=0;i<34;i++){const u=r(),x=x0+dx+u*L,t=y(u)+4;g.beginPath();g.moveTo(x,t+r()*6);g.lineTo(x-3+6*r(),t+(h-t)*(.4+.5*r()));g.stroke()}
     // Des bosquets sur la crête
     for(let i=0;i<L/22;i++){const u=.06+.88*r(),q=p[Math.min(p.length-2,Math.floor(u*n))],w=p[Math.min(p.length-1,Math.floor(u*n)+1)],f=u*n%1,x=x0+dx+u*L,Y=q[1]+(w[1]-q[1])*f+6+r()*H*.22;for(const [k,t] of [[1.18,'#2c5e35'],[1,'#4f9a45'],[.62,'#7cc257']]){g.fillStyle=t;g.beginPath();g.arc(x-(1-k)*4,Y-(1-k)*5,(5+3*Math.sin(i*7))*k,0,7);g.fill()}}
    }
    g.restore()
   }
  }
  const bleu=['#5fa6d6','#7fbde2','#9bd0ec'],brume=['#86c4e6','#9dd2ed','#b2dff3'],vert=['#2f6a3c','#5aa552','#86c95e']
  for(let i=0;i<4;i++)relief((i+.1+.3*r())*l/4,l*(.20+.12*r()),h*(.62+.34*r()),brume)
  for(let i=0;i<4;i++)relief((i+.35+.3*r())*l/4,l*(.11+.09*r()),h*(.40+.22*r()),bleu)
  for(let i=0;i<3;i++)relief((i+.12+.5*r())*l/3,l*(.075+.075*r()),h*(.34+.20*r()),vert,true)
  return c
 }
 // Des vagues plates, pour l'écran de chargement et le volet : une crête festonnée, un liseré d'écume
 function vagues(l,h,{ton='#1b93b8',ombre='#0f6f97',ecume='#e9fbff',nombre=8,creux=.34,graine=3}={}){
  const [c,g]=toile(l,h),p=l/nombre,H=h*creux,y=x=>{const u=((x/p)%1+1)%1;return 12+H*(1-Math.pow(Math.sin(pi*u),.72))}
  const forme=d=>{g.beginPath();g.moveTo(-2,h+2);for(let x=-2;x<=l+2;x+=2)g.lineTo(x,y(x)+d);g.lineTo(l+2,h+2);g.closePath()}
  forme(-5);g.fillStyle='#0a4766';g.fill();forme(0);g.fillStyle=ecume;g.fill();forme(H*.24);g.fillStyle=ton;g.fill()
  g.save();forme(H*.24);g.clip();g.fillStyle=ombre;const r=hasard(graine)
  for(let i=0;i<nombre;i++){g.beginPath();g.ellipse((i+.72)*p,H*1.05+14,p*.30,H*.34,-.25,0,7);g.fill()}
  g.strokeStyle='#ffffff5c';g.lineWidth=4;g.lineCap='round';for(let i=0;i<nombre*2;i++){const x=(i+.2+.5*r())*p/2,Y=H*1.7+14+r()*(h-H*2),L=p*(.10+.14*r());g.beginPath();g.moveTo(x,Y);g.quadraticCurveTo(x+L/2,Y-6,x+L,Y);g.stroke()}
  g.restore();return c
 }
 return {nuages,iles,vagues}
})()

;// L'écran de chargement : les mêmes aplats que le menu. Ils glissent par le compositeur, donc sans à-coup même pendant que la ville se monte
const Chargement=(()=>{
 const boite=document.getElementById('rueChargement'),racine=boite.style,fonds=[['.c1',()=>Couches.nuages(2048,430,{graine:11,nombre:7,palette:'loin',trait:1.5,taille:[.3,.78]})],['.c2',()=>Couches.nuages(2048,640,{graine:29,nombre:4,taille:[.35,.94]})],['.c3',()=>Couches.iles(2048,180)],
  ['.v1',()=>Couches.vagues(1024,220,{ton:'#3fb0cd',ombre:'#2b93b5',nombre:7,graine:5})],['.v2',()=>Couches.vagues(1024,240,{ton:'#1f97bd',ombre:'#157ba0',nombre:5,graine:9})],['.v3',()=>Couches.vagues(1024,280,{ton:'#137ba3',ombre:'#0c6388',nombre:4,graine:3})]]
 let reste=fonds.length
 for(const [q,f] of fonds)f().toBlob(b=>{if(!--reste)boite.classList.add('peint');const u='url('+URL.createObjectURL(b)+')';boite.querySelector(q).style.backgroundImage=u;if(q==='.v3')document.getElementById('voletVague').style.setProperty('--vague',u)})
 // Les pièces de l'interface arrivent et se décodent maintenant : aucune fenêtre ne s'ouvrira sur un cadre vide
 const pieces=['parchemin','papier','papier-simple','papier-petit','papier-bouton','rouleau','ruban-mer','ruban-cire'].map(n=>{const i=new Image();i.src='interface/'+n+'.webp';i.decode().catch(()=>{});return i})
 let fait=0
 // f : de 0 à 1. Elle ne recule jamais
 return {pieces,avancer(f,mot){fait=Math.max(fait,Math.min(1,f));racine.setProperty('--f',fait.toFixed(3));const p=document.getElementById('rueProgres');if(p)p.value=fait*4;if(mot)document.getElementById('rueMessage').textContent=mot}}
})()
;(async()=>{
 const $r=x=>document.getElementById(x),affiche=e=>{
  $r('rueMessage').textContent='Ouverture interrompue. '+(e.message||e);console.error(e)
  const b=document.createElement('button');b.type='button';b.id='rueRecharger';b.textContent='Réessayer';b.onclick=()=>location.reload();$r('rueProgres').replaceWith(b)
 }
 const octets=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 window.extrairePort=s=>new Response(new Blob([octets(s)]).stream().pipeThrough(new DecompressionStream('gzip')))
 // Une coupure de connexion ne doit pas condamner la partie : trois essais avant de renoncer
 const demander=n=>new Promise((ok,ko)=>{const a=document.createElement('script');const non=()=>{a.remove();ko(Error('Fichier absent '+n))},limite=setTimeout(non,45000);a.onload=()=>{clearTimeout(limite);ok()};a.onerror=()=>{clearTimeout(limite);non()};a.src=n;document.body.appendChild(a)})
 window.librairiePort=async n=>{for(const pause of [500,1800])try{return await demander(n)}catch{await new Promise(ok=>setTimeout(ok,pause))}return demander(n)}
 try{
  // En ligne, pas de paquet : l'en-tête de la page déclare un fichier par module (sources/en-ligne.mjs)
  if(window.C3D){
   const lib=await extrairePort(C3D).json(),imports={}
   C3D=null
   for(const k in lib)imports[k]=URL.createObjectURL(new Blob([lib[k]],{type:'text/javascript'}))
   const im=document.createElement('script');im.type='importmap';im.textContent=JSON.stringify({imports});document.head.append(im)
  }
  Chargement.avancer(.14)
  const url=(b,t)=>URL.createObjectURL(new Blob([b],{type:t}))
  window.MODELES=Object.create(null);window.SONS={}
  const enCours=new Map(),lots=new Map()
  window.paquetPort=(k,v)=>lots.set(k,v)
  window.modelePort=k=>{
   if(!enCours.has(k))enCours.set(k,(async()=>{
    await librairiePort('vue3d/equipage/'+k+'.js')
    const donnees=lots.get(k)
    if(!donnees)throw Error('Modèle absent '+k)
    lots.delete(k)
    const b=await extrairePort(donnees).arrayBuffer()
    return MODELES[k]=url(b,'model/gltf-binary')
   })().catch(e=>{enCours.delete(k);throw e}))
   return enCours.get(k)
  }
  // Décoder en parallèle de la place, conserver la même promesse pour tout doublon.
  const prets=Promise.all([librairiePort('vue3d/sons.js'),
   ...['horloger','gros','flambeur','chef','corsaire','arbaletrier'].map(modelePort)])
  const T=await import('m2-three.module')
  Chargement.avancer(.22)
  await Promise.all([ouvrirPort(T),prets])
  Chargement.avancer(.44,'L’équipage prend ses affaires…')
  for(const k in S3D)SONS[k]=url(octets(S3D[k]),'audio/mpeg')
  S3D=null
  await import('m0-branche')
  await JEU3D.montage
  await window.patrouille.armer()
 } catch(e){affiche(e);window.patrouille?.souci(e)}
})()
