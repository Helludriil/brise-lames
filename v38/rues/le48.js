// Le 48 · décor et lumière du Fanal
;(()=>{
const globalThis={}
// Le 48 • Boissons et service. Dimensions d'atelier en millimètres, sortie en mètres.
// Tous les volumes se posent sur Y = 0. Face +Z. Les liquides et reflets sont opaques.
globalThis.lotBoissons=function(T,ajout){
  const PI=Math.PI, tour=2*PI, S=Math.sin, C=Math.cos
  const or=0xd79943,clair=0xffd079,bois=0x96512c,brun=0x4a271e,cuir=0x753a22,
    metal=0x394251,acier=0x879697,argent=0xc6d8d0,nuit=0x20363d,mer=0x16706b,
    algue=0x28583b,sang=0xb5392d,cire=0x831729,blanc=0xffe6aa,sel=0xfff3d9,bleu=0x20506e
  const mats=new Map()
  function mat(c){
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.68}))
    return mats.get(c)
  }
  let g
  function objet(id,nom,f){
    g=new T.Group();g.name=nom;f()
    // Recentrer même les anses et becs non symétriques.
    const b=new T.Box3().setFromObject(g,true),ctr=b.getCenter(new T.Vector3())
    g.children.forEach(o=>{o.position.x-=ctr.x;o.position.y-=b.min.y;o.position.z-=ctr.z})
    g.scale.setScalar(.001);ajout(id,nom,g)
  }
  function ajouter(geo,c,x=0,y=0,z=0){
    const o=new T.Mesh(geo,mat(c));g.add(o);o.position.set(x,y,z);return o
  }
  function caisse(x,y,z,w,h,d,c,rot=0){
    const o=ajouter(new T.BoxGeometry(w,h,d),c,x,y,z);o.rotation.z=rot;return o
  }
  function galet(x,y,z,w,h,d,c,p=0){
    const o=ajouter(new T.IcosahedronGeometry(1,p),c,x,y,z);o.scale.set(w,h,d);return o
  }
  // Section de révolution, avec un éventuel retour de matière vers l'intérieur.
  // Une couleur en troisième position s'applique à la bande suivante.
  function filet(profil,c,n=12,forme=null){
    const p=new Map()
    const lignes=profil.map(([r,y],i)=>Array.from({length:n},(_,j)=>{
      const a=tour*j/n-PI/n
      return forme?forme(r,y,a,i):[r*S(a),y,r*C(a)]
    }))
    for(let i=0;i<lignes.length-1;i++){
      const a=lignes[i],b=lignes[i+1]
      for(let j=0;j<n;j++){
        const k=(j+1)%n,teinte=profil[i][2]??c
        const m=typeof teinte==='function'?teinte(j):teinte
        if(!p.has(m))p.set(m,[])
        if(profil[i][0])p.get(m).push(...a[j],...a[k],...b[j])
        if(profil[i+1][0])p.get(m).push(...b[j],...a[k],...b[k])
      }
    }
    const ensemble=new T.Group();g.add(ensemble)
    for(const [m,v] of p){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals()
      const o=new T.Mesh(geo,mat(m));ensemble.add(o)
    }
    return ensemble
  }
  function cyl(r,y,h,c,n=12,x=0,z=0){
    const o=filet([[0,y],[r,y],[r,y+h],[0,y+h]],c,n)
    o.position.set(x,0,z);return o
  }
  function face(x,y,z,r,h,c,n=12){
    const o=cyl(r,0,h,c,n);o.rotation.x=PI/2;o.position.set(x,y,z);return o
  }
  function cerclage(r,y,h,c=or,n=12){
    const d=Math.min(2.2,h*.2)
    return filet([[r-5,y],[r-d,y],[r,y+d],[r,y+h-d],[r-d,y+h],[r-5,y+h],[r-5,y]],c,n)
  }
  // Tube polygonal le long d'une série de points XY, rayon variable.
  function anse(chemin,c,n=7,z=0){
    const o=filet(chemin.map(([r,y])=>[r,y]),c,n,(r,_,a,i)=>{
      const [ray,y,x]=chemin[i],A=chemin[Math.max(0,i-1)],B=chemin[Math.min(chemin.length-1,i+1)]
      const t=Math.atan2(B[1]-A[1],B[2]-A[2])
      return [x+ray*S(a)*S(t),y-ray*S(a)*C(t),z+ray*C(a)]
    })
    return o
  }
  function courbe(p,c,n=7,z=0){
    const l=p.map(([x,y,r])=>[r,y,x])
    const A=l[0],B=l[l.length-1]
    // Décaler les bouchons de quelques dixièmes pour préserver les tangentes.
    const bouchon=(a,b)=>[0,a[1]+(a[1]-b[1])*.01,a[2]+(a[2]-b[2])*.01]
    return anse([bouchon(A,l[1]),...l,bouchon(B,l[l.length-2])],c,n,z)
  }
  function blason(y,z,r,c=mer,accent=clair){
    face(0,y,z,r,3,or,8);face(0,y,z+3,r*.79,1.8,c,8)
    caisse(0,y,z+5.1,r*.48,r*.48,1.8,accent,PI/4)
    for(const s of [-1,1])caisse(s*.45*r,y,z+5.2,.09*r,.09*r,2,accent,PI/4)
  }
  const planche=j=>[0xc77932,0xad5729,0xcf8035,0xa65027,0xd89043][j%5]
  function hanse(c,clous){
    courbe([[56,143,12],[93,154,14],[114,144,14],[121,120,14],[117,84,13],[102,54,13],[81,41,12],[57,46,12]],c,8)
    for(const y of [45,145])caisse(72,y,0,20,28,30,clous)
    for(const y of [45,145])face(75,y,14,4,3,c,7)
  }
  function mousse(fonce=false){
    const creme=fonce?0xffdda1:sel,miel=fonce?0xe7a55c:0xffdf8b
    cyl(65,178,18,miel)
    const coulees=fonce?[[.58,32],[-1.2,21]]:[[-.58,48],[-.23,22],[1.25,36],[2.5,24]]
    // Une seule peau relie la couronne, les coulées et le dôme.
    const n=72,pts=[],ix=[],courbes=[[53,185,0],[67,189,.95],[71,190,1],[74,194,.86],[74.6,198,.24],[69,204,0],[56,212,0],[37,220,0],[18,223,0]]
    for(const [j,[ray,y,q]] of courbes.entries()){
      for(let i=0;i<n;i++){
        const a=tour*i/n,f=1.6*S(a*4)+.99*C(a*9)+1.4*C(a*6)
        const offset=coulees.reduce((s,[x,l])=>s+l*Math.exp(-Math.pow(Math.atan2(S(a-x),C(a-x))/.125,2)),0)
        const rr=ray+f*.48
        pts.push(S(a)*rr,y+f-q*offset,C(a)*rr)
        if(j){const u=j*n+i,v=j*n+(i+1)%n;ix.push(u-n,v-n,u,v-n,v,u)}
      }
    }
    const sommet=pts.length/3;pts.push(0,224,0)
    for(let i=0;i<n;i++)ix.push(sommet-n+i,sommet-n+(i+1)%n,sommet)
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals();ajouter(geo,creme)
    for(let i=0;i<16;i++){
      const a=i*2.381,r=13+i*19%50,d=2.2+(i*3.1)%6.1
      ajouter(new T.SphereGeometry(d,8,6),i%4?creme:sel,S(a)*r,223-r*r*.0036,C(a)*r)
    }
  }
  function chope(style){
    const vide=style===0,boisee=style===2,etain=style===3
    const c=vide?planche:boisee?0x572016:etain?acier:0xf59918
    const bord=etain||vide?argent:or,fer=boisee?or:etain?acier:metal
    const n=14
    filet([[0,0,brun],[60,0,fer],[66,5],[67,24],[69,82],[66,160],[67,179,bord],[69,184,bord],
      [68,190,bord],[60,190,etain?metal:brun],[57,180,etain?metal:brun],[55,17,brun],[0,17]],c,n)
    hanse(etain?metal:boisee||vide?cuir:0xf3b13e,bord)
    for(const h of [13,153]){
      cerclage(71,h,17,fer,n);cerclage(72,h+13,3,bord,n)
      for(let i=0;i<n;i+=2){const a=i*tour/n;galet(70*S(a),h+7,70*C(a),4,4,4,bord)}
    }
    if(!vide&&!etain){
      for(const i of [1,4,6,9,12]){
        const a=i*tour/n
        const o=caisse(66*S(a),92,66*C(a),6,111,3,boisee?0x963c1e:0xffce52)
        o.rotation.y=a
      }
      for(const [a,y,r] of [[-.8,76,6],[.81,122,4],[.88,93,7],[-1.3,136,3],[2.36,88,5],[3.3,49,6]])galet(S(a)*68,y,C(a)*68,r,r,r,boisee?0xbd6b29:0xffe489)
      blason(89,66,23,boisee?sang:mer)
      mousse(boisee)
    }
    if(etain){blason(95,65,28,bleu);cerclage(70,39,7,argent,n);cerclage(70,137,6,argent,n)}
  }
  objet('chope-blonde','Blonde du 48',()=>chope(1))
  objet('chope-brune','Brune des dockers',()=>chope(2))
  objet('chope-vide','Chope de bois vide',()=>chope(0))
  objet('chope-etain','Chope en étain du capitaine',()=>chope(3))
  objet('chope-renversee','Dernière tournée renversée',()=>{
    chope(0)
    const tombe=new T.Group()
    for(const o of [...g.children])tombe.add(o)
    g.add(tombe);tombe.rotation.set(0,0,PI/2);tombe.position.set(175,76,10)
    // Anse en haut, lèvre dirigée vers la flaque.
    for(const [x,z,r,d] of [[-69,12,126,78],[-155,58,66,43],[-80,-55,74,40],[-167,-76,15,12],[30,-96,25,17]]){
      const o=cyl(r,0,4+(x+200)%3,0xe68c1b,13,x,z);o.scale.z=d/r
    }
    for(const [x,y,z,r] of [[-31,15,5,36],[-34,14,39,23],[-49,9,-19,20],[-75,6,27,12],[-91,5,43,9],[-145,5,45,7]])galet(x,y,z,r,r*.49,r,blanc,1)
  })
  objet('chope-couvercle','Chope de cérémonie à couvercle',()=>{
    chope(3)
    filet([[0,189],[76,189],[76,196,or],[71,199],[68,203],[46,209],[34,219],[11,223],[0,223]],argent,14)
    cerclage(56,206,4,or,14)
    cyl(9,220,10,cuir);galet(0,231,0,15,12,15,or)
    caisse(72,178,0,16,38,26,or);face(74,195,-19,10,38,or)
    caisse(91,204,0,32,8,22,metal,.45)
  })
  objet('corne','Corne à boire du large',()=>{
    courbe([[-119,49,1],[-92,51,13],[-50,60,26],[-15,82,35],[10,115,41],[22,147,48],[24,201,57]],blanc,11)
    cyl(61,188,18,or,11,24);cyl(53,205,2,brun,11,24)
    cyl(50,206,4,0xa54817,11,24)
    for(const z of [-29,29]){
      courbe([[-81,4,6],[-56,7,6],[-27,51,8],[21,64,7],[49,8,6],[68,4,6]],metal,7,z)
      face(8,56,z-5,6,11,or)
    }
    for(const x of [-61,46])face(x,7,-36,6,72,or)
    const bijou=cerclage(46,111,12,or,11);bijou.rotation.z=-.42;bijou.position.set(-38,6,0)
    face(15,119,38,9,7,mer,6)
  })
  objet('gobelet','Gobelet à douelles',()=>{
    filet([[0,0],[36,0],[40,6],[52,110,or],[43,110,brun],[31,14,brun],[0,14]],planche,10)
    cerclage(43,7,10,metal,10);cerclage(54,91,9,metal,10)
    for(const y of [11,95])face(0,y,y===11?40:50,3,3,or,7)
  })
  function verre(r,h,base,boisson,rempli){
    const haut=base+3+(r-base-3)*(rempli-7)/(h-11)
    filet([[0,0,mer],[base,0],[base+3,7,boisson],[haut,rempli],[r,h-4,sel],[r-1,h,sel],
      [r-6,h,mer],[haut-5,rempli,clair],[0,rempli]],0x76adac)
    const reflet=caisse(0,rempli*.6,base-1,5,rempli*.67,3,sel)
    reflet.rotation.x=Math.atan((r-base)/h);reflet.position.z=(base+3+(r-base-3)*(rempli*.6-7)/(h-11))*.966+1
    reflet.position.x=0;cerclage(base+4,3,7,argent)
  }
  objet('verre','Verre de cidre',()=>verre(48,148,34,0xf5a719,108))
  objet('coupe','Coupe de vin du maître de chai',()=>{
    filet([[0,0],[43,0],[46,6],[15,17],[9,24],[9,81],[35,92],[51,110],[60,158,clair],[55,161,cuir],[48,109,brun],[0,93]],or)
    galet(0,48,0,18,21,18,mer,1)
    for(const h of [26,67,81])cerclage(14,h,7,clair)
    cerclage(60,144,6,mer)
    cyl(53,137,6,cire)
    blason(126,52,13,mer)
  })
  function bec(c,d,r,an,h=1){
    const p=[[0,0],[.64,0],[.72,7],[.72,18],[.9,36],[1,93],[.95,147],[.77,187],[.5,211],[.5,234],[.6,258,d],[.61,267,d],[.52,268,an],[.44,238,an],[.43,213,an],[0,206]]
    filet(p.map(([a,y,t])=>[r*a,h*y,t]),c,16,(a,y,t,i)=>{
      const pince=i>=9&&i<=12?Math.max(0,-S(t))**18:0
      return [a*S(t)-47*pince,y+20*pince,a*C(t)]
    })
    for(const [a,y,k] of [[.76,7,11],[1.02,97,9],[1.006,113,5],[.55,218,10]])cerclage(a*r,y*h,k,d,16)
    courbe([[r*.44,231*h,15],[r*.89,239*h,15],[r*1.29,226*h,15],[r*1.4,195*h,15],[r*1.34,164*h,14],[r*1.14,136*h,14],[r*.85,119*h,17]],d,8)
    for(let i=0;i<16;i++){
      const a=i*tour/16,o=caisse(S(a)*r*.958,137*h,C(a)*r*.958,14,14,4,d,PI/4)
      o.rotation.order='YXZ';o.rotation.y=a
    }
  }
  objet('pichet','Pichet du port',()=>bec(mer,blanc,93,nuit))
  objet('cruche','Cruche en terre vernissée',()=>{
    filet([[0,0],[72,0],[76,12],[104,60],[112,122],[94,183],[52,220],[39,242],[39,274,brun],[49,277],[49,290],[38,291,brun],[31,270,brun],[0,240]],0xb74520,14)
    for(const s of [-1,1])courbe([[39*s,255,12],[82*s,259,13],[112*s,240,14],[120*s,208,15],[107*s,180,13],[84*s,163,13]],cuir,8)
    for(const y of [86,126,150])cerclage(y===86?112:y===126?114:107,y,8,blanc,14)
    blason(107,108,31,mer)
  })
  objet('carafe','Carafe en grès bleu',()=>{
    filet([[0,0],[56,0],[82,25],[91,82],[73,142],[36,185],[29,216],[33,272],[49,294,argent],[47,301],[40,301,nuit],[24,252,nuit],[0,195]],bleu,12)
    for(const [h,r] of [[15,76],[70,92],[83,92],[199,36],[213,34],[269,37]])cerclage(r,h,6,clair)
    blason(115,79,20,sang)
  })
  // Les bouteilles ont leur propre profil, leur sceau et leur bouchon.
  function bouteille(p,c,d,e,b,h,w,etiquette=blanc,n=12){
    filet([[0,0],...p,[0,h]],c,n)
    const col=p[p.length-1][0]
    cyl(col*.8,h-1,18,0xd18c52,n);cyl(col*.8,h+15,3,0xe9ad67,n)
    cerclage(col+4,h-13,13,d,n);cerclage(col+3,h-36,6,or,n)
    cerclage(b+1,6,6,e,n)
    if(w){
      cyl(b+1,w,66,etiquette,n)
      for(const y of [w+3,w+59])cerclage(b+2,y,4,d,n)
      blason(w+33,b*C(PI/n),21,d)
      for(const y of [w+18,w+25,w+32,w+39,w+46])caisse(0,y,-(b+1)*C(PI/n),y%2?26:19,2,2,cuir)
    }
    const l=col*C(PI/n)
    caisse(0,h-46,l,12,31,4,d)
    face(0,h-56,l,11,6,d,10);face(0,h-56,l+5,6,2,or,6)
  }
  objet('bouteille-verte','Vin des coteaux',()=>{
    bouteille([[39,0],[47,9],[47,196],[44,216],[34,233],[19,245],[17,317]],algue,cire,mer,47,317,77)
    caisse(37,175,29,5,73,4,0x82be83).rotation.y=.9
  })
  objet('bouteille-rouge','Réserve de la capitainerie',()=>{
    bouteille([[42,0],[55,13],[55,151],[52,178],[32,232],[19,254],[19,292]],0x651930,or,0x9a3e34,55,292,56,mer)
    cerclage(56,158,8,or)
  })
  objet('bouteille-bleue','Eau-de-vie des brumes',()=>{
    bouteille([[35,0],[44,10],[44,160],[39,226],[19,259],[16,353]],0x1b6487,mer,0x40a7bc,44,353,42,blanc,8)
    for(const y of [180,195,210])cerclage(45-(y-180)/15,y,4,0x66c0c6,8)
  })
  objet('flacon','Flacon de sirop de canne',()=>{
    bouteille([[37,0],[49,8],[58,68],[49,95],[20,110],[20,148]],0xb55419,sang,0xde8e32,49,148,0,blanc,10)
    blason(59,54,23,sang)
  })
  objet('fiole','Fiole de bitter marin',()=>{
    bouteille([[23,0],[31,8],[40,39],[25,90],[13,112],[13,176]],0x526332,mer,0x7f9a43,32,176,0,blanc,9)
    cerclage(29,82,6,or,9);blason(44,36,16,mer)
  })
  objet('gourde','Gourde du matelot',()=>{
    filet([[0,0],[62,0],[79,22],[91,89],[82,142],[61,174],[24,191],[24,220],[0,220]],bois,14).scale.z=.54
    cyl(19,181,38,cuir);cyl(25,210,12,or);cyl(16,220,17,0xc17a40)
    for(const s of [-1,1]){
      courbe([[s*64,56,11],[s*76,112,11],[s*72,159,11],[s*23,200,11]],brun)
      face(0,93,s===1?44:-49,37,5,cuir,12)
      for(const z of [-1,1])caisse(s*31,100,42*z,16,176,8,brun,s*.45)
    }
    blason(93,49,29,bleu)
  })
  objet('plateau','Plateau ovale des serveurs',()=>{
    const lot=new T.Group()
    filet([[0,0],[216,0],[239,5],[269,37,or],[269,44,clair],[257,45],[230,12],[0,12]],bois,20)
    cerclage(265,30,7,or,20)
    for(let i=-3;i<=3;i++)caisse(0,11.8,i*60,Math.sqrt(219**2-(i*60)**2)*2,1.1,3,cuir)
    for(const o of [...g.children])lot.add(o)
    g.add(lot);lot.scale.z=.69
    for(const s of [-1,1]){caisse(255*s,41,0,22,14,100,brun);for(const z of [-42,42])cyl(5,45,5,or,7,255*s,z)}
  })
  objet('flute','Flûte de fête',()=>{
    filet([[0,0],[37,0],[39,5],[8,12],[6,95],[25,118],[34,166],[31,228,clair],[28,229,mer],[25,165,mer],[0,113]],0xa6dad9)
    cyl(29,186,3,0xf2bc43);cerclage(34,217,5,or);galet(0,66,0,11,12,11,mer)
  })
  function citron(x,y,z,r){
    face(x,y,z,r,9,0x769329);face(x,y,z+9,r*.87,2,sel);face(x,y,z+11,r*.75,2,0xf2cc39)
    for(let i=0;i<4;i++)caisse(x,y,z+13,1.6,r*1.6,1,sel,i*PI/4)
  }
  objet('rhum-citron','Rhum au citron vert',()=>{
    verre(51,92,44,0xb95b1a,71)
    citron(-34,96,23,29)
    for(const [x,z] of [[22,-7],[-12,-16],[0,14]])caisse(x,75,z,22,20,19,0xc1e4dc,.35).rotation.y=x*.36
  })
  objet('bouteille-rhum','Rhum vieux des cales',()=>{
    bouteille([[56,0],[66,15],[66,138],[61,165],[26,189],[23,252]],0x973b14,cire,0xd7751c,66,252,44,0xf7cb7f,8)
    for(const y of [20,122,134])cerclage(68,y,5,or,8)
    cerclage(27,205,12,cuir,8)
  })
  objet('bol-punch','Bol de punch aux agrumes',()=>{
    filet([[0,0],[75,0],[79,14],[57,27],[106,57],[139,96],[156,144,or],[149,149,blanc],[141,132],[0,45]],mer,16)
    cerclage(157,133,9,or,16)
    cerclage(142,94,5,blanc,16)
    cyl(137,118,9,0xcf461b,16)
    for(const [x,z,k] of [[-60,18,.2],[20,-60,-.33],[71,53,-.42]]){
      const debut=g.children.length;citron(0,0,0,31)
      const tranche=new T.Group();for(const o of g.children.slice(debut))tranche.add(o)
      g.add(tranche);tranche.rotation.set(-PI/2+k,0,x);tranche.position.set(x,122,z)
    }
    for(const [x,z] of [[93,-16],[-21,-42],[-24,70],[6,42]])galet(x,128,z,13,9,13,cire)
    courbe([[-68,120,11],[-123,190,9],[-189,250,10]],cuir,8,-35)
    galet(-64,128,-35,31,11,33,bois,1)
  })
}

// Chez le 48 — vaisselle, plats et jeux de comptoir.
// Les cotes d'atelier sont en centimètres, les modèles livrés en mètres.
globalThis.lotCuisine=function(T,ajout){
 const C={or:0xe9a33b,clair:0xffdc77,fer:0x394251,acier:0xb5c6c6,ivoire:0xffedc4,sel:0xfffbdd,
  brun:0x4a271e,bois:0x96512c,chene:0xc0743c,miel:0xe89747,pin:0x16706b,emeraude:0x0b4345,bleu:0x346587,
  rouge:0xb5392d,tomate:0xea4930,rose:0xf28a65,orange:0xed8623,vert:0x57812b,pousse:0xa5bc39,olive:0x314b21,violet:0x5d3457}
 const pi=Math.PI,tau=2*pi,s=Math.sin,c=Math.cos,mats=new Map(),V=T.Vector3
 function materiau(cl){
  if(!mats.has(cl)){
   const metal=[C.or,C.clair,C.fer,C.acier].includes(cl)
   mats.set(cl,new T.MeshStandardMaterial({color:cl,flatShading:true,roughness:metal?.39:.77,metalness:metal?.32:0}))
  }
  return mats.get(cl)
 }
 function placer(g,o,x=0,y=0,z=0){o.position.set(x,y,z);g.add(o);return o}
 function groupe(g,x=0,y=0,z=0,a=0){const t=placer(g,new T.Group(),x,y,z);t.rotation.y=a;return t}
 function mesh(g,geo,col,x,y,z){return placer(g,new T.Mesh(geo,materiau(col)),x,y,z)}
 function bloc(g,x,y,z,a,b,d,col){return mesh(g,new T.BoxGeometry(a,b,d),col,x,y,z)}
 function cyl(g,x,y,z,r,h,col,n=10,b=r){return mesh(g,new T.CylinderGeometry(r,b,h,n),col,x,y,z)}
 function boule(g,x,y,z,a,b,d,col,n=8,m=5){let t=mesh(g,new T.SphereGeometry(1,n,m),col,x,y,z);t.scale.set(a,b,d);return t}
 function pepin(g,x,y,z,a,b,d,col){let t=mesh(g,new T.IcosahedronGeometry(1,0),col,x,y,z);t.scale.set(a,b,d);return t}
 function tige(g,a,b,r,col,n=6,rb=r){
  const A=new V(...a),B=new V(...b),M=A.clone().lerp(B,.5)
  const t=cyl(g,M.x,M.y,M.z,rb,A.distanceTo(B),col,n,r)
  t.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());return t
 }
 function tour(g,x,y,z,profil,col,n=16){
  const geo=new T.LatheGeometry(profil.map(p=>new T.Vector2(...p)),n)
  // Sur l'axe du tour, une seule des deux faces d'un quadrilatère a une surface.
  const index=geo.index.array,faces=[],axe=i=>profil[i%profil.length][0]===0
  for(let i=0;i<index.length;i+=3){
   const a=index[i],b=index[i+1],d=index[i+2]
   if(axe(a)+axe(b)+axe(d)<2)faces.push(a,b,d)
  }
  geo.setIndex(faces);return mesh(g,geo,col,x,y,z)
 }
 function anse(g,x,y,z,r,w,col,angle=tau,n=12){return mesh(g,new T.TorusGeometry(r,w,5,n,angle),col,x,y,z)}
 function prisme(g,x,y,z,points,h,col){
  const pts=points.map(a=>new T.Vector2(...a)),v=[]
  if(T.ShapeUtils.isClockWise(pts))pts.reverse()
  const plan=(i,k)=>[pts[i].x,k,pts[i].y]
  for(const [a,b,d] of T.ShapeUtils.triangulateShape(pts,[]))v.push(...plan(a,0),...plan(b,0),...plan(d,0),...plan(d,h),...plan(b,h),...plan(a,h))
  for(let i=0;i<pts.length;i++){
   let j=(i+1)%pts.length
   v.push(...plan(i,0),...plan(i,h),...plan(j,h),...plan(i,0),...plan(j,h),...plan(j,0))
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals()
  return mesh(g,geo,col,x,y,z)
 }
 function plaque(g,x,y,z,a,b,h,col,r=.55){
  a/=2;b/=2;return prisme(g,x,y,z,[[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]],h,col)
 }
 function piece(id,nom,creer){
  const o=new T.Group(),atelier=groupe(o)
  atelier.scale.setScalar(.01)
  creer(atelier)
  const box=new T.Box3().setFromObject(o,true),milieu=box.getCenter(new V())
  atelier.position.set(-milieu.x,-box.min.y,-milieu.z)
  o.name=nom;o.updateMatrixWorld(true);ajout(id,nom,o)
 }
 function plat(g,l,p,decor=false){
  const f=groupe(g);f.scale.set(l/28,1,p/28)
  tour(f,0,0,0,[[0,.44],[7,.44],[7,0],[8,0],[8,.58],[10,.81],[13.93,2.4],[14,2.9],[13.74,3.24],[12.72,3.24],[12.1,3],[9.4,1.53],[0,1.53]],C.ivoire,20)
  tour(f,0,0,0,[[13.2,3.27],[13.85,3.27],[14.04,2.91],[14.04,2.65],[13.9,2.65],[13.2,3.27]].reverse(),C.pin,20)
  tour(f,0,0,0,[[11.1,2.49],[11.52,2.73],[11.1,2.51]],C.or,20)
  if(decor)for(let i=0;i<10;i++){let a=tau*i/10;bloc(f,12.42*s(a),3.17,12.42*c(a),.77,.16,.77,C.pin).rotation.y=a+.785}
 }
 function feuille(g,x,y,z,a,col=C.vert,k=1){
  const t=groupe(g,x,y,z,a)
  pepin(t,0,.7*k,1.75*k,1.5*k,.52*k,2.7*k,col).rotation.x=-.37
  tige(t,[0,.32*k,0],[0,1.6*k,3.4*k],.12*k,C.pousse,4)
 }
 function citron(g,x,y,z,a){
  const t=groupe(g,x,y,z,a);t.rotation.x=.25
  cyl(t,0,0,0,3.1,1.2,0xf5b514,12);cyl(t,0,.59,0,2.85,.13,C.sel,12);cyl(t,0,.67,0,2.46,.13,0xffd741,12)
  for(let i=0;i<3;i++)bloc(t,0,.755,0,.16,.08,5.0,C.sel).rotation.y=i*pi/3
 }
 function pain(g,x,y,z,a,k=1){
  const t=groupe(g,x,y,z,a);t.scale.set(1.48*k,k,k)
  tour(t,0,0,0,[[0,0],[6.4,0],[9,1.64],[10.5,4.2],[10.4,6.6],[9,9.3],[6.8,11],[3.5,11.8],[0,12]],0xc76c27,14)
  tour(t,0,0,0,[[9.1,2],[9,1.54],[6.42,-.01],[9.2,1.58],[9.38,2.15],[9.1,2]],0x934119,14)
  for(let i=-1;i<=1;i++){
   const h=groupe(t,i*4.85,11.26-Math.abs(i)*.97,0,-.28);h.rotation.z=-i*.29
   boule(h,0,0,0,1.31,1.25,6.44,0xe29b45,8,4)
   boule(h,.04,.62,0,.91,.85,5.56,0xffce80,8,4)
  }
  for(let i=0;i<8;i++){const a=i*tau/8+.12;pepin(t,s(a)*7,10.96,c(a)*7,.17,.22,.52,C.ivoire).rotation.y=2*a}
 }
 piece('assiette','Faïence du port',g=>plat(g,28,28,true))
 piece('miche','Miche de campagne',g=>pain(g,0,0,0,0))
 function tome(g,x,y,z,a,k=1){
  let t=groupe(g,x,y,z,a);t.scale.setScalar(k)
  const tranche=(r,h,e,col)=>{
   let pts=[[0,0]];for(let i=0;i<=15;i++){let a=.67+i*(tau-1.34)/15;pts.push([r*s(a),r*c(a)])}
   prisme(t,0,h,0,pts,e,col)
  }
  tranche(13.13,0,.73,0xcb6523);tranche(13,.73,7.88,0xffcf55);tranche(13.18,8.61,.78,0xe59124)
  for(let i=0;i<15;i++){
   const a=.67+(i+.5)*(tau-1.34)/15
   bloc(t,12.91*s(a),4.655,12.91*c(a),4.25,7.93,.34,i%2?0xd3692b:0xc95628).rotation.y=a
  }
  for(let sign of [-1,1]){
   const f=groupe(t,0,0,0,.67*sign)
   for(let [y,z,r] of [[2.6,3,.75],[5.3,6.7,1.44],[2.5,10,.63],[6,11.4,.65]])boule(f,0,y,z,.17,r,r,0xda8d28,7,4)
  }
  cyl(t,0,9.45,-4,4.6,.15,C.ivoire,12);cyl(t,0,9.54,-4,3.6,.09,C.rouge,12)
  prisme(t,0,9.61,-4,[[0,-2.8],[.85,-.8],[2.7,0],[.85,.7],[0,2.7],[-.75,.7],[-2.8,0],[-.75,-.7]],.13,C.clair)
 }
 piece('fromage','Tomme entamée',g=>tome(g,0,0,0,-.19))
 piece('plat-poisson','Dorade au citron',g=>{
  plat(g,54,34)
  for(let i=0;i<6;i++)feuille(g,i*3-11,1.8,-4.75,pi+(i-3)*.51,i%2?C.vert:C.pousse,1.36)
  const f=groupe(g,-2.2,4.7,0,.08)
  boule(f,0,0,0,15.6,3.75,6.64,0x68aca3,12,7)
  boule(f,-10.04,.4,0,6.45,3.48,5.4,0x428388,9,6)
  boule(f,.4,.06,2.66,12.37,2.8,4,0xffdda1,10,5)
  prisme(f,0,-.8,0,[[11,-.8],[21,-6.84],[20,-2.3],[18,0],[20.7,6.55],[11,1.2]],1.33,0xe99246)
  for(let i of [-1,1])prisme(f,0,-.73,0,[[-4,i*4.9],[4,i*9.15],[3,i*4.65]],1.26,0xdb793f)
  for(let i=-1;i<=1;i++)boule(f,i*4+1,3.26-.16*Math.abs(i),0,.57,.45,4.4,0x285e63,7,4).rotation.y=-.49
  boule(f,-11.63,3.62,.02,1.50,.65,1.53,C.ivoire);boule(f,-11.98,4.11,.03,.87,.49,.93,0x192331)
  pepin(f,-12.35,4.5,.15,.25,.21,.23,C.sel)
  citron(g,7,3.44,7.8,-.4);citron(g,11,3.86,5.43,-.1)
  feuille(g,-8,2.25,5.8,-1.16);feuille(g,-8,2.25,5.8,-.37,C.pousse)
 })
 piece('poulet','Poulet rôti des haleurs',g=>{
  plat(g,46,36)
  boule(g,-2.1,9.4,-1.7,13.4,9.5,10.4,0xb64d1a,12,7)
  boule(g,-3.15,11.5,-1.8,11.42,8.98,9.36,0xe88323,12,7)
  for(let i of [-1,1]){
   boule(g,4.5,7.59,6.13*i,7.77,5.77,5.62,0xcf601d,9,6).rotation.z=.39
   tige(g,[7,8,6*i],[13.4,11.57,7.77*i],4.6,0xc45c1a,10,1.92)
   tige(g,[12.2,11.01,7.6*i],[16.4,13.8,8.1*i],1.3,C.ivoire,8)
   for(let j of [-1,1])boule(g,16.56,13.95,8.1*i+j*1.08,1.68,1.61,1.41,C.ivoire,7,4)
   boule(g,-9.41,7.3,8.6*i,5.74,3,2.7,0xbc4e1b).rotation.z=-.66
  }
  for(let [x,z] of [[-13,8],[-15,5],[-10,11],[13,3],[13,-1]])boule(g,x,4.28,z,2.1,2.05,2.2,C.tomate,7,5)
  for(let i=0;i<4;i++)feuille(g,-4+i*2,2.1,9.39,i*.65-.9,i%2?C.vert:C.pousse)
  feuille(g,-2,20.36,-1,-1.93);feuille(g,-2,20.36,-1,1.24,C.pousse)
 })
 function soupe(g){
  tour(g,0,0,0,[[0,0],[6,0],[6,1],[9,3],[11,8],[11.3,9],[10.4,9],[9.8,7.95],[0,7.95]],C.pin,16)
  cyl(g,0,8,0,10.05,.46,0xca4e16,16)
  anse(g,0,9,0,10.86,.57,C.ivoire,tau,16).rotation.x=pi/2
  for(let i of [-1,1])anse(g,i*10.4,7.6,0,2.38,.81,C.emeraude,tau,8).rotation.x=pi/2
  for(let i=0;i<8;i++){
   let x=5.8*s(i*.78),z=5.8*c(i*.78)
   bloc(g,x,8.35,z,2.1,1.4,2.1,i%2?C.orange:C.clair).rotation.set(.3,i*.71,-.15)
   pepin(g,x*.59,8.35,z*.59,.87,.83,.88,C.pousse)
  }
  feuille(g,0,8.28,0,.68);feuille(g,0,8.29,0,-1.62,C.pousse)
 }
 piece('soupe','Soupe de potiron',soupe)
 piece('fruits','Coupe du marché',g=>{
  let f=groupe(g);f.scale.z=.87
  tour(f,0,0,0,[[0,0],[10,0],[10,1],[6,2],[6,4],[12,5],[19,10],[18.7,11],[17,11],[10,6],[0,5]],C.pin)
  anse(f,0,10.7,0,18.3,.77,C.or,tau,16).rotation.x=pi/2
  for(let i=0;i<10;i++){
   let x=i<7?12*s(i*.9):(i-8)*6,z=i<7?10*c(i*.9):i===7?-4:1,y=i<7?11.2:17.2
   boule(g,x,y,z,4.7,4.75,4.78,[C.rouge,C.orange,C.pousse,C.tomate][i%4],8,5)
   tige(g,[x,y+3,z],[x+.6,y+5.73,z],.41,C.brun,5)
   if(i%2)feuille(g,x,y+4.57,z,i*.7,C.vert,.83)
  }
  for(let i=0;i<11;i++)pepin(g,2+(i%3)*2.5,17-Math.floor(i/3)*1.62,8+Math.floor(i/3)*2.45,2,2,2,i%2?C.violet:0x834f76)
 })
 piece('panier-pain','Panier du boulanger',g=>{
  let f=groupe(g);f.scale.z=.72
  tour(f,0,0,0,[[0,0],[14,0],[19,11],[17,11],[13,1.5],[0,1.5]],C.chene)
  for(let i=0;i<4;i++)anse(f,0,1.5+3*i,0,14.7+i*1.41,.84,i%2?C.miel:C.bois,tau,16).rotation.x=pi/2
  for(let i=0;i<16;i++){let a=tau*i/16;tige(f,[14*s(a),0,14*c(a)],[19*s(a),11,19*c(a)],.56,C.bois,4)}
  for(let i of [-1,1])pain(g,1.73*i,7.5,5.4*i,.19*i,.76)
  anse(g,0,10,0,17.64,1.18,C.chene,pi,14)
 })
 function planche(g){
  plaque(g,0,0,0,34,21,2.1,C.chene,2)
  plaque(g,20.47,0,0,12,6.6,2.1,C.chene,1)
  cyl(g,23.36,2.12,0,1.23,.12,C.brun,8)
  for(let i of [-1,1])bloc(g,0,2.11,7*i,31,.05,.22,C.bois)
 }
 piece('planche','Planche à découper',planche)
 piece('charcuterie','Planche des matelots',g=>{
  planche(g);tome(g,-8,2.11,-.8,.15,.61)
  for(let i=0;i<6;i++){
   let t=groupe(g,3+i*1.97,2.6+i*.37,2.74+.86*s(i),i)
   t.rotation.z=.14
   cyl(t,0,0,0,3.8,.84,C.ivoire,10);cyl(t,0,.41,0,3.37,.19,C.rouge,10)
   for(let j=0;j<4;j++)cyl(t,1.8*s(j*1.57),.54,1.8*c(j*1.57),.47,.11,C.rose,5)
  }
  for(let i=0;i<4;i++)boule(g,2+3.46*i,3.78,-5.7,1.64,1.6,1.8,i%2?C.olive:C.vert,6,4)
 })
 piece('tarte','Tarte aux fruits rouges',g=>{
  plat(g,34,34);cyl(g,0,3.86,0,13.8,4.65,C.chene,16,11.8);cyl(g,0,6.14,0,12.85,.7,C.rouge,16)
  for(let i=0;i<14;i++){const a=i*tau/14;pepin(g,9.98*s(a),6.71,9.98*c(a),2.6,1.12,2.2,i%2?C.violet:0x9c2346)}
  for(let j of [-1,1])for(let i=-2;i<=2;i++){let t=groupe(g,0,7.26+j*.29,0,j*.785);plaque(t,i*4.4,0,0,1.62,2*Math.sqrt(157-i*i*19.36),.87,C.miel)}
  anse(g,0,6.63,0,13.19,1.3,0xe08e32,tau,22).rotation.x=pi/2
 })
 piece('huitres','Huîtres de la Criée',g=>{
  plat(g,40,40)
  for(let i=0;i<7;i++){
   let t=groupe(g,0,3,0,i*tau/7)
   boule(t,0,0,10,4,1.9,6,C.fer,7,4)
   boule(t,0,.77,10,3.76,1.64,5.71,C.sel,7,4)
   boule(t,0,1.8,10,2.32,1.36,3.65,0xd4ac86,7,4)
   pepin(t,.52,2.87,10.55,1.4,.74,2.2,C.ivoire)
  }
  citron(g,0,2.94,0,.32);citron(g,1.18,4,0,.11)
 })
 function manche(g){
  plaque(g,-5.32,0,0,11.31,1.86,1.22,C.brun)
  for(let i of [-9,-3])cyl(g,i,1.22,0,.34,.21,C.or,7)
  bloc(g,.08,.72,0,1.22,1.46,2.09,C.or)
 }
 piece('couteau','Couteau de marin',g=>{
  manche(g);prisme(g,0,.53,0,[[.25,-1.35],[13.2,-1.35],[11,.38],[8.3,1.36],[.25,1.36]],.31,C.acier)
  prisme(g,0,.85,0,[[.25,-1.35],[12,-1.35],[6,-.74],[.25,-.61]],.1,C.fer)
 })
 piece('fourchette','Fourchette en étain',g=>{
  manche(g);plaque(g,3.1,.47,0,6,1.2,.43,C.acier,.2);plaque(g,5.75,.43,0,2.8,3.19,.47,C.acier)
  for(let i=-1;i<=1;i++)tige(g,[6,.68,i*1.19],[11.2,.94,i*1.19],.4,C.acier,5,.11)
 })
 piece('cuillere','Cuillère en bois',g=>{
  plaque(g,-2,.13,0,18,1.65,.91,C.chene)
  let t=groupe(g,9,0,0);t.scale.x=1.48
  tour(t,0,0,0,[[0,0],[1.56,0],[2.94,1.22],[2.73,1.52],[1.46,.63],[0,.49]],C.miel,10)
 })
 piece('saliere','Salière de grès',g=>{
  tour(g,0,0,0,[[0,0],[3.4,0],[3.69,.7],[2.56,6.82],[2.36,7],[0,7]],C.ivoire,12)
  cyl(g,0,1.04,0,3.61,.62,C.pin,12,3.75);cyl(g,0,7.11,0,2.82,1.51,C.or,12,2.98)
  for(let i=-1;i<=1;i++)cyl(g,i*1.25,7.89,0,.33,.13,C.brun,6)
 })
 piece('poivrier','Moulin à poivre',g=>{
  tour(g,0,0,0,[[0,0],[3.67,0],[3.67,1],[3,2],[3.52,4],[2.1,8],[2.47,11],[3.74,11.66],[3.74,12.5],[0,12.5]],C.bois,12)
  cyl(g,0,12.61,0,3.57,.96,C.or,12);boule(g,0,15,0,3.74,3.34,3.74,C.brun,12,7);cyl(g,0,18.4,0,1,1.32,C.or,8)
 })
 piece('mortier','Mortier et pilon',g=>{
  tour(g,0,0,0,[[0,0],[6,0],[6,.9],[5,2],[8,5],[9,10],[8.6,11],[7.3,11],[6.8,6],[3.2,3.2],[0,3.2]],0x81827b,14)
  tige(g,[-1.3,5,0],[9,20,0],2.8,C.chene,10,1.59);boule(g,9,20,0,2,2,2,C.bois)
  for(let i=0;i<7;i++)feuille(g,-2,8.6,0,i*.87,i%2?C.vert:C.pousse)
 })
 piece('ail','Tresse d’ail',g=>{
  for(let j=0;j<3;j++){
   let t=groupe(g,-6+j*6,0,Math.abs(j)*.34)
   for(let i=0;i<7;i++)boule(t,1.93*s(i*.9),2.96,1.89*c(i*.9),1.37,3,1.36,C.ivoire,6,4)
   tige(t,[0,3.6,0],[5-j*5,10,0],1.2,C.miel,6,.63)
  }
  cyl(g,0,9.3,0,2,1.29,C.bois,8)
 })
 piece('cocotte','Cocotte en fonte',g=>{
  tour(g,0,0,0,[[0,0],[10,0],[14,2.31],[16,8],[15,14],[16,15],[16,16],[0,16]],C.fer,16)
  cyl(g,0,16.3,0,16.55,.93,C.or,16);cyl(g,0,18.5,0,8,3.67,C.emeraude,16,16.6)
  boule(g,0,21,0,3.12,1.98,3.12,C.or,10,5)
  for(let i of [-1,1])anse(g,15.64*i,13,0,4,.97,C.fer,tau,10).rotation.x=pi/2
 })
 function ecu(g,x,y,z,a){
  const t=groupe(g,x,y,z,a)
  cyl(t,0,.24,0,1.89,.48,C.or,10);cyl(t,0,.51,0,1.53,.1,C.clair,10)
  bloc(t,0,.57,0,1.41,.08,1.41,C.or).rotation.y=.785
 }
 piece('pieces','Butin de la tablée',g=>{
  for(let [x,z,n] of [[-2,-2,7],[2.5,-1,4],[4.29,3.54,1],[-6.65,2.77,1],[-1.88,4.76,1],[7.48,-4.55,1],[-7,-4,2]])
   for(let j=0;j<n;j++)ecu(g,x+.11*s(j),j*.58,z+.16*c(j),j*.4+x)
 })
 piece('bourse','Bourse du capitaine',g=>{
  tour(g,0,0,0,[[0,0],[4.66,0],[7,2.43],[7.69,5.51],[6.88,8.52],[3.22,11.86],[2.77,13.43],[5.01,15.46],[4.9,16.33],[3.61,16.31],[2.2,13.74],[0,13]],C.bois,11)
  for(let i=0;i<8;i++){
   let a=tau*i/8
   tige(g,[3*s(a),12,3*c(a)],[5.2*s(a),16.6+i%3*.56,5.2*c(a)],.38,C.chene,5,.88)
  }
  for(let i of [12,13])anse(g,0,i,0,3.51,.64,C.or).rotation.x=pi/2
  for(let i of [-1,1]){tige(g,[0,12,4],[i*2.7,7,8],.31,C.or);boule(g,i*2.7,7,8,.75,.9,.75,C.clair)}
  ecu(g,6,0,6,.47);ecu(g,1,0,10,.79)
 })
 function figure(g,x,z,k,cl,coeur){
  const t=groupe(g,x,.17,z);t.scale.setScalar(k)
  const pts=coeur?[[0,1.8],[-1.62,-.13],[-1.48,-1.2],[-.73,-1.55],[0,-.96],[.73,-1.55],[1.48,-1.2],[1.62,-.13]]:[[0,2],[-1.5,0],[0,-2],[1.5,0]]
  prisme(t,0,0,0,pts,.052,cl)
 }
 piece('cartes','Main de corsaire',g=>{
  for(let j=0;j<4;j++){
   let t=groupe(g,(j-1.5)*4.41,j*.27,Math.abs(j-1.5)*1.61,(1.5-j)*.37)
   let cl=j%2?C.rouge:C.emeraude
   plaque(t,0,0,0,8.2,12.4,.15,C.ivoire,.51)
   for(let i of [-1,1])figure(t,-i*2.59,-i*4.44,.45,cl,j%2)
   figure(t,0,0,1.34,cl,j%2)
  }
 })
 piece('des','Trois dés d’os',g=>{
  for(let j=0;j<3;j++){
   let t=groupe(g,(j-1)*4.84,1.79,j===1?-3.11:1.55,[.44,.19,-.25][j])
   let f=groupe(t);f.rotation.x=[0,pi/2,-pi/2][j]
   plaque(f,0,-1.79,0,3.58,3.58,3.58,C.ivoire,.34)
   const points=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[1,1],[0,0]],[[-1,-1],[-1,1],[1,-1],[1,1]]]
   points.push([...points[4],[0,0]],[...points[4],[-1,0],[1,0]])
   for(let [x,z,n] of [[0,0,1],[pi,0,6],[pi/2,0,3],[-pi/2,0,4],[0,pi/2,2],[0,-pi/2,5]]){
    let u=groupe(f);u.rotation.set(x,0,z)
    for(let [a,b] of points[n])cyl(u,a,1.792,b,n===1?.54:.32,.05,n===1?C.rouge:C.brun,6)
   }
  }
 })
 piece('jeu-du-moulin','Jeu du moulin',g=>{
  plaque(g,0,0,0,41,41,2.51,C.brun,1.86)
  plaque(g,0,2.51,0,38.44,38.44,.31,C.miel,1.24)
  for(let x of [-1,1])for(let z of [-1,1])cyl(g,x*18.15,2.81,z*18.15,.62,.34,C.or,8)
  for(let i=0;i<4;i++){
   let t=groupe(g,0,2.83,0,i*pi/2)
   bloc(t,0,.02,11,.42,.09,10,C.brun)
   for(let j=0;j<3;j++){
    const a=16-5*j;bloc(t,0,.02,a,2*a+.41,.09,.41,C.brun)
    for(let b of [0,a]){
     cyl(t,b,.06,a,.72,.14,C.brun,7)
     const n=(j*7+i*2+b)%5
     if(n>=2)continue
     cyl(t,b,.72,a,1.92,1.34,n?C.rouge:C.emeraude,10,2.1)
     cyl(t,b,1.41,a,1.44,.21,n?C.tomate:C.pin,10)
    }
   }
  }
 })
 piece('bougeoir-table','Chandelle du soir',g=>{
  tour(g,0,0,0,[[0,0],[6,0],[6.45,.84],[3.46,1.53],[1.22,2.92],[1.05,4.8],[5.91,6],[6.23,7],[5.6,7],[4.98,6.52],[0,6.22]],C.or,14)
  anse(g,5.38,4,0,2.66,.59,C.or)
  cyl(g,0,12.4,0,2.61,12,C.ivoire,12)
  cyl(g,0,18.55,0,2.69,.67,C.sel,12)
  for(let j=0;j<7;j++){
   let a=tau*j/7,l=[2.5,4.52,1,2.6,1.69,5.38,1.21][j]
   boule(g,2.48*s(a),18.86-l/2,2.48*c(a),.58,l/2,.61,C.sel,6,4)
  }
  tige(g,[0,18.6,0],[.28,20.44,0],.19,C.brun)
  tour(g,0,19.28,0,[[0,0],[1,.42],[1.36,1.73],[1.07,2.94],[0,6.27]],0xff922b,9).rotation.z=-.096
  boule(g,.15,21,1,.77,1.46,.39,C.sel,7,4)
 })
}

// Mobilier du 48. Les plateaux, tablettes et axes de fixation se mesurent en mètres.
globalThis.lotMobilier=function(T,ajout){
 const bois=0x96512c, miel=0xd89043, sombre=0x4a271e, brun=0x653422, or=0xd79943, clair=0xffd079, bronze=0x89502d, fer=0x394251,acier=0x626677,creme=0xffe6aa,bleu=0x16706b,ombre=0x123e43,rouge=0xb5392d
 const lames=[0xb86a36,0xc17b42,0xbd6e36,0xd18a49,0xa65d30,0xc47a3f,0xb86c35]
 const teintes=[0x23575a,0x1d6260,0x21736d,0x266865]
 const PI=Math.PI, v=(x,y,z)=>new T.Vector3(x,y,z), mats=new Map()
 let g=new T.Group()
 function objet(id,nom){g.name=nom;ajout(id,nom,g);g=new T.Group()}
 function m(geo,c,x=0,y=0,z=0){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.8,metalness:0}))
  const o=new T.Mesh(geo,mats.get(c));g.add(o);o.position.set(x,y,z);return o
 }
 const b=(x,y,z,w,h,d,c)=>m(new T.BoxGeometry(w,h,d),c,x,y,z)
 function cyl(x,y,z,r,h,c,n=12,r2=r){
  const geo=new T.CylinderGeometry(r,r2,h,n).toNonIndexed();geo.computeVertexNormals()
  return m(geo,c,x,y,z)
 }
 const rond=(x,y,z,r,h,c,n=10)=>{const a=cyl(x,y,z,r,h,c,n);a.rotation.x=PI/2;return a}
 const clou=(x,y,z,r=.017,c=or)=>rond(x,y,z,r,.013,c,6)
 const coin=(x,y,z,l,c)=>{const a=b(x,y,z,l,l,.022,c);a.rotation.z=PI/4;return a}
 function trait(a,f,r,c,n=6,s=r){
  const u=v(...a),d=v(...f).sub(u),p=u.clone().addScaledVector(d,.5)
  const o=cyl(p.x,p.y,p.z,s,d.length(),c,n,r)
  o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o
 }
 // Prisme à pans coupés. La première et la dernière face sont horizontales.
 function prisme(x,y,z,w,h,d,c,k=.024){
  const X=w/2,Z=d/2,t=Math.min(k,X*.8,Z*.8)
  const pts=[[-X+t,-Z],[X-t,-Z],[X,-Z+t],[X,Z-t],[X-t,Z],[-X+t,Z],[-X,Z-t],[-X,-Z+t]]
  return lame(x,y,z,pts,h,c)
 }
 function lame(x,y,z,points,h,c){
  const s=new T.Shape(points.map(([X,Z])=>new T.Vector2(X,-Z)))
  const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false})
  geo.rotateX(-PI/2);geo.translate(0,-h/2,0)
  return m(geo,c,x,y,z)
 }
 function planches(x,y,z,L,P,e,n){
  const step=P/n
  for(let i=0;i<n;i++){
   const Z=z-P/2+(i+.5)*step
   prisme(x,y-e/2,Z,L,e,step-.005,lames[i%7],.013)
   for(const s of [-1,1])cyl(x+s*(L/2-.085),y-.003,Z,.013,.008,brun,6)
   for(let j=0;j<2;j++){
    const X=x+L*((i*13+j*3)%9-4)*.068
    const q=lame(X,y-.001,Z+step*(j-.5)*.49,[[-L*.129,0],[L*.028,-.005],[L*.116,0],[0,.004]],.003,j?0x9a532a:0xdf9750)
    q.rotation.y=(i%3-1)*.025
   }
  }
 }
 function etoile(x,y,z,R){
  rond(x,y,z,R,.034,bronze,16);rond(x,y,z+.016,R*.92,.018,or,16)
  rond(x,y,z+.027,R*.79,.01,ombre,16)
  for(let i=0;i<4;i++){
   const a=i*PI/2
   const aig=cyl(x+Math.sin(a)*R*.4,y+Math.cos(a)*R*.4,z+.043,.002,R*.86,i?clair:rouge,4,R*.21)
   aig.rotation.z=-a
  }
  rond(x,y,z+.06,R*.133,.02,creme,8)
 }
 function caisson(L,P,H,n,marin){
  const Z=P/2
  b(0,H/2,0,L-.06,H-.045,P-.07,brun)
  for(const a of [-1,1])for(const s of [-1,1])prisme(a*(L/2-.075),H/2,s*(Z-.07),.15,H,.14,sombre)
  for(const h of [.07,H-.075]){
   prisme(0,h,0,L,.14,P,bois)
   prisme(0,h+.033,0,L+.012,.021,P+.012,miel)
  }
  for(let i=0;i<n;i++){
   const l=(L-.24)/n,X=(i-(n-1)/2)*l
   for(let j=0;j<6;j++)b(X+(j-2.5)*l/6,H/2,Z-.027,l/6-.006,H-.23,.036,marin?teintes[(j+i)%4]:lames[(j+i)%7])
   for(const a of [-1,1]){
    b(X,H/2+a*(H/2-.177),Z-.003,l,.055,.05,sombre)
    if(a===1||!i)b(X+a*l/2,H/2,Z,.102,H-.196,.073,sombre)
    b(X+a*(l/2-.029),H/2,Z+.04,.018,H-.282,.011,miel)
    for(const s of [-1,1])clou(X+a*(l/2-.022),H/2+s*(H/2-.19),Z+.048,.015)
   }
  }
 }
 // Le comptoir possède une plinthe en retrait, une lisse d'appui et une rose des vents.
 caisson(4.65,.676,.982,3,true)
 for(const s of [-1,1]){
  for(const a of [-1,1])for(const t of [-1,1]){
   const X=s*1.47+a*.554
   const q=b(X,.493+t*.19,.361,.336,.039,.037,or);q.rotation.z=a*t*.753
   for(let v of [-1,1])clou(X+a*v*.104,.493+t*(.19+v*.097),.384,.017,bronze)
  }
  coin(s*1.47,.493,.351,.246,sombre)
  coin(s*1.47,.493,.372,.191,or)
  coin(s*1.47,.493,.393,.123,bleu)
  clou(s*1.47,.493,.411,.037,clair)
 }
 etoile(0,.492,.354,.244)
 for(const X of [-2.18,-.73,.73,2.18])trait([X,.106,.346],[X,.188,.407],.028,bronze)
 trait([-2.24,.188,.406],[2.24,.188,.406],.027,or,10)
 prisme(0,.962,0,4.74,.083,.814,brun,.057)
 prisme(0,.994,0,4.766,.019,.83,or,.058)
 planches(0,1.10,0,4.8,.88,.097,4)
 objet('comptoir','Comptoir de la rose des vents')

 caisson(4.29,.468,.699,3,false)
 b(0,1.67,-.208,4.27,1.965,.083,sombre)
 for(let i=0;i<30;i++)b((i-14.5)*.14,1.67,-.16,.135,1.93,.035,i%3?ombre:0x1a4947)
 for(const x of [-2.11,-.73,.73,2.11]){
  prisme(x,1.66,0,.12,1.927,.449,brun)
  b(x,1.654,.224,.056,1.82,.021,bois)
  for(const y of [.83,2.52]){
   prisme(x,y,0,.157,.102,.473,sombre)
   prisme(x,y+.012,0,.164,.022,.48,or)
  }
  coin(x,2.35,.233,.056,miel)
 }
 for(const y of [.76,1.23,1.70,2.17]){
  prisme(0,y-.03,0,4.36,.06,.5,bois)
  b(0,y-.015,.248,4.29,.015,.004,miel)
 }
 prisme(0,2.643,0,4.4,.114,.5,brun)
 b(0,2.66,.25,4.34,.023,.009,miel)
 for(const x of [-1.42,0,1.42])for(const s of [-1,1]){
  b(x+s*.556,2.486,.17,.293,.074,.09,bois).rotation.z=-s*.69
  clou(x+s*.55,2.501,.217,.022)
 }
 objet('arriere-bar','Grand vaisselier des quais')

 function treteaux(L,P,H){
  const px=L*.353,z=P*.365
  for(const s of [-1,1]){
   const x=s*px
   prisme(x,.055,0,.177,.11,P*.96,brun)
   for(const t of [-1,1]){
    b(x,H*.48,t*z*.73,.126,H*.88,.123,bois).rotation.x=-t*.248
    b(x,.045,t*z,.183,.09,.147,sombre)
    for(const y of [.04,H-.072])clou(x,y,t*(z+.074),.018)
   }
   prisme(x,H-.07,0,.162,.126,P*.92,brun)
   b(x,H*.35,0,.13,.132,P*.61,bois)
   b(x+s*.124,H*.35,0,.026,.172,.051,miel).rotation.x=.075
  }
  b(0,H*.35,0,px*2+.31,.097,.097,brun)
  for(const t of [-1,1])b(0,H-.075,t*P*.345,L-.19,.122,.066,sombre)
 }
 treteaux(2.4,1.05,.709)
 planches(0,.8,0,2.4,1.05,.092,6)
 objet('table-longue','Grande table de la compagnie')
 for(const dossier of [false,true]){
  treteaux(2,.439,.392)
  planches(0,.467,0,2,.439,.076,3)
  if(dossier){
   for(const x of [-.78,.78])b(x,.608,-.219,.085,.846,.09,brun).rotation.x=-.089
   for(let i=0;i<3;i++){
    const y=.652+i*.147,z=-.188-i*.013
    prisme(0,y,z,2,.14,.075,teintes[i]).rotation.x=-.089
    for(const x of [-.78,.78])clou(x,y,z+.035,.018,or)
   }
   coin(0,.8,-.143,.131,or);coin(0,.8,-.13,.089,ombre)
  }
  objet(dossier?'banquette':'banc',dossier?'Banc à dossier peint':'Banc des matelots')
 }
 function pieds(L,P,H){
  for(const a of [-1,1])for(const s of [-1,1]){
   const x=a*(L/2-.068),z=s*(P/2-.068)
   prisme(x,H/2,z,.085,H,.085,bois,.012)
   for(const y of [.049,H-.089])prisme(x,y,z,.097,.071,.097,brun,.012)
   prisme(x,H-.137,z,.099,.022,.099,miel,.011)
  }
  for(const a of [-1,1]){
   b(a*(L/2-.068),H-.048,0,.061,.092,P-.121,brun)
   b(0,H-.048,a*(P/2-.068),L-.122,.092,.057,brun)
  }
 }
 pieds(1.05,1.05,.714);planches(0,.8,0,1.05,1.05,.087,5)
 objet('table-carree','Table du coin')
 pieds(.486,.486,.402)
 for(const s of [-1,1]){
  b(s*.172,.694,-.203,.077,.624,.08,brun).rotation.x=-.078
  b(s*.172,.162,0,.04,.056,.354,brun)
  cyl(s*.172,1.01,-.227,.047,.049,miel,8)
 }
 b(0,.162,0,.359,.05,.056,bois)
 planches(0,.469,0,.512,.51,.069,3)
 for(const x of [-.08,0,.08])b(x,.704,-.207,.058,.355,.042,bleu).rotation.x=-.078
 for(const y of [.615,.913]){
  const z=-.212-(y-.705)*.078
  b(0,y,z,.435,.103,.08,bois)
  for(const x of [-.171,.171])clou(x,y,z+.041,.016)
 }
 coin(0,.914,-.175,.088,or)
 objet('chaise','Chaise à barreaux peints')

 // Les lames suivent exactement le cercle du plateau.
 function planRond(r,H,e,n){
  cyl(0,H-e+.013,0,r-.015,.021,brun,28)
  for(let i=0;i<n;i++){
   const A=Math.asin(-1+2*i/n+.004),B=Math.asin(-1+2*(i+1)/n-.004),p=[]
   for(let j=0;j<=4;j++){const a=A+(B-A)*j/4;p.push([r*Math.cos(a),r*Math.sin(a)])}
   for(let j=4;j>=0;j--){const a=A+(B-A)*j/4;p.push([-r*Math.cos(a),r*Math.sin(a)])}
   lame(0,H-e/2,0,p,e,lames[i%7])
   const z=(i+.5-n/2)*r*2/n
   for(const s of [-1,1])cyl(s*Math.sqrt(r*r-z*z)*.855,H-.002,z,.017*r,.006,brun,6)
  }
 }
 for(let i=0;i<4;i++){
  const a=i*PI/2,X=Math.sin(a),Z=Math.cos(a)
  prisme(X*.261,.061,Z*.261,.131,.122,.503,brun).rotation.y=a
  trait([X*.428,.063,Z*.428],[X*.078,.375,Z*.078],.052,bois,5,.071)
 }
 cyl(0,.373,0,.117,.658,brun,10,.151)
 for(const h of [.14,.575,.667]){cyl(0,h,0,.174,.071,bois);cyl(0,h+.021,0,.181,.019,or)}
 cyl(0,.694,0,.566,.049,sombre,24)
 planRond(.75,.8,.087,7)
 objet('table-ronde','Guéridon des capitaines')
 for(const haut of [true,false]){
  const H=haut?.784:.473
  for(let i=0;i<4;i++){
   const a=(i+.5)*PI/2,X=Math.sin(a),Z=Math.cos(a)
   trait([X*.236,.017,Z*.236],[X*.15,H-.06,Z*.15],.046,brun,6,.04)
   cyl(X*.236,.022,Z*.236,.048,.044,fer,8)
   cyl(X*.164,H-.127,Z*.164,.049,.026,miel,8)
  }
  const repose=m(new T.TorusGeometry(.221,.022,5,16),haut?or:brun,0,H*.34,0);repose.rotation.x=PI/2
  cyl(0,H-.095,0,.219,.061,sombre,16)
  if(haut){
   cyl(0,H-.066,0,.251,.045,or,16)
   cyl(0,H-.031,0,.218,.062,rouge,16,.255)
   for(let i=0;i<12;i++){
    const a=PI*i/6
    trait([Math.sin(a)*.23,H-.04,Math.cos(a)*.23],[Math.sin(a)*.25,H-.037,Math.cos(a)*.25],.012,clair)
   }
  }else planRond(.252,H,.081,3)
  objet(haut?'tabouret':'tabouret-bas',haut?'Tabouret haut en cuir':'Tabouret des joueurs')
 }
 // Douelles jointives sur un fond sombre. Les quatre cercles suivent le galbe.
 function fut(){
  const N=16
  const rayon=t=>.319+.075*(1-(2*t-1)**2)
  for(let i=0;i<4;i++){
   const y=i/4,r0=rayon(y),r1=rayon(y+.25)
   cyl(0,(y+.125)*1.06+(i===0?.002:i===3?-.002:0),0,r1-.006,.261,sombre,N,r0-.006)
   for(let j=0;j<N;j++){
    const a=2*PI*j/N+.009
    // Un seul pan par douelle, normal constant aux plis du bois.
    const pos=[]
    for(const [angle,r,Y] of [[a,r0,-.1325],[a+2*PI/N-.018,r0,-.1325],[a,r1,.1325],[a+2*PI/N-.018,r1,.1325]])pos.push(Math.sin(angle)*r,Y,Math.cos(angle)*r)
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex([0,1,2,2,1,3]);geo.computeVertexNormals()
    m(geo,lames[j%7],0,(y+.125)*1.06,0)
   }
  }
  for(const [Y,R] of [[.06,.342],[.299,.392],[.761,.392],[1,.342]]){
   const sens=Y<.5?1:-1
   cyl(0,Y,0,R+.006*sens,.063,fer,N,R-.006*sens)
   cyl(0,Y+.024*sens,0,R+.007,.012,acier,N)
   for(let j=0;j<N;j+=2){
    const a=2*PI*(j+.5)/N
    trait([Math.sin(a)*(R-.011),Y,Math.cos(a)*(R-.011)],[Math.sin(a)*R,Y,Math.cos(a)*R],.013,bronze,6)
   }
  }
  for(let s of [-1,1])cyl(0,.53+s*.513,0,.305,.034,bois,16)
  for(let i=-2;i<=2;i++){const z=i*.107;b(0,1.0605,z,2*Math.sqrt(.303**2-z*z),.003,.008,brun)}
 }
 fut()
 objet('tonneau','Fût de chêne cerclé')
 fut()
 const futCouche=new T.Group()
 futCouche.add(...g.children.slice());g.add(futCouche)
 futCouche.rotation.x=PI/2;futCouche.position.set(0,.532,-.452);futCouche.scale.setScalar(.79)
 for(let s of [-1,1]){
  for(let t of [-1,1])b(s*.232,.1826,t*.266,.106,.36,.124,brun).rotation.z=s*.054
  b(0,.142,s*.266,.628,.088,.141,bois)
  for(let t of [-1,1])clou(t*.236,.141,s*.338,.019)
 }
 rond(0,.426,.392,.074,.032,fer)
 rond(0,.426,.456,.034,.146,or)
 cyl(0,.427,.527,.039,.127,or)
 cyl(0,.484,.527,.02,.09,bronze)
 b(0,.533,.527,.125,.036,.042,rouge)
 objet('tonnelet','Tonnelet à robinet sur chevalet')
 // Colonne à trois becs. Pastilles en émail et lèchefrite à grille.
 prisme(0,.019,.016,.659,.038,.373,bronze)
 prisme(0,.038,.016,.636,.012,.35,or)
 b(0,.046,.09,.562,.008,.159,fer)
 for(let i=-10;i<=10;i++)b(i*.026,.052,.09,.012,.009,.15,acier)
 cyl(0,.226,-.064,.078,.361,0xc3723b,12,.092)
 for(const y of [.071,.115,.297])cyl(0,y,-.064,.102,.033,or,14)
 trait([-.306,.372,-.064],[.306,.372,-.064],.073,0xc3723b,12)
 for(const s of [-1,1])trait([s*.262,.372,-.064],[s*.288,.372,-.064],.086,or,12)
 for(let i=-1;i<=1;i++){
  const x=i*.19,c=[bleu,rouge,brun][i+1]
  rond(x,.372,.03,.046,.145,or)
  cyl(x,.328,.096,.035,.15,bronze,10,.023)
  cyl(x,.265,.096,.031,.023,or)
  cyl(x,.441,.093,.014,.134,fer)
  cyl(x,.537,.093,.032,.117,c,8,.016)
  cyl(x,.585,.093,.034,.012,or)
  rond(x,.382,.102,.058,.032,clair)
  rond(x,.382,.117,.048,.019,c)
  coin(x,.382,.122,.037,creme)
 }
 objet('tireuse','Tireuse en cuivre à trois becs')
 caisson(1.58,.548,.871,2,true)
 planches(0,.943,0,1.68,.64,.073,3)
 for(let s of [-1,1]){
  for(const y of [.305,.559])b(s*.62,y,.287,.174,.054,.035,fer)
  clou(s*.133,.438,.294,.046,bronze);clou(s*.133,.438,.31,.033,or)
 }
 objet('buffet','Buffet des trois marées')
 // Coffre au toit cintré, charnières et moraillon.
 b(0,.223,0,1.054,.41,.552,sombre)
 for(let i=0;i<4;i++)b(0,.055+i*.105,0,1.081,.099,.568,lames[i])
 for(const x of [-.429,.429]){
  b(x,.217,0,.093,.434,.586,fer)
  for(const y of [.089,.356])clou(x,y,.295,.018)
 }
 for(let i=0;i<8;i++){
  const a=(i-3.5)*PI/8
  b(0,.427+.252*Math.cos(a),.252*Math.sin(a),1.073,.056,.105,lames[(i+2)%7]).rotation.x=a
  for(const x of [-.429,.429])b(x,.427+.284*Math.cos(a),.284*Math.sin(a),.092,.028,.115,fer).rotation.x=a
 }
 trait([-.526,.414,0],[.526,.414,0],.25,brun,16)
 b(0,.404,.284,.141,.227,.034,bronze)
 coin(0,.356,.309,.116,or)
 clou(0,.36,.325,.025,sombre)
 objet('coffre','Coffre du patron')
 for(const casier of [false,true]){
  const H=casier?.26:.644,L=casier?.594:.823,D=casier?.414:.657
  b(0,.032,0,L,.064,D,brun)
  for(let s of [-1,1]){
   for(let t of [-1,1])b(s*(L/2-.063),H/2,t*(D/2-.06),.068,H,.064,sombre)
   for(let i=0;i<4;i++){
    b(0,(i+.5)*H/4,s*(D/2-.016),L,H/4-.013,.032,lames[i])
    b(s*(L/2-.016),(i+.5)*H/4,0,.032,H/4-.013,D-.066,lames[3-i])
    for(let t of [-1,1])clou(t*(L/2-.064),(i+.5)*H/4,s*D/2,.01,fer)
   }
   if(!casier)b(0,H/2,s*(D/2+.022),.921,.089,.045,bois).rotation.z=s*.669
  }
  if(!casier)planches(0,H,0,L-.069,D-.067,.039,5)
  if(casier){
   for(let j=-1;j<2;j++)b(j*.129,.102,0,.017,.167,.346,brun)
   for(let j of [-1,1])b(0,.102,j*.056,.525,.167,.014,brun)
  }
  objet(casier?'casier':'caisse',casier?'Casier de douze bouteilles':'Caisse de ravitaillement')
 }
 prisme(0,.067,0,.69,.134,.563,brun)
 prisme(0,.098,0,.713,.025,.572,miel)
 prisme(0,.512,0,.418,.836,.34,bois)
 prisme(0,.87,0,.54,.11,.41,brun)
 b(0,.49,.171,.335,.64,.034,ombre)
 etoile(0,.617,.195,.134)
 const lect=m(new T.BoxGeometry(.8,.089,.56),bois,0,.987,0);lect.rotation.x=.279
 b(0,.982,.254,.79,.147,.044,brun).rotation.x=.279
 objet('pupitre','Pupitre du registre')
 pieds(1.11,.562,.765)
 for(const y of [.22,.821]){
  planches(0,y,0,1.161,.61,.062,3)
  for(const s of [-1,1])b(0,y+.024,s*.29,1.154,.074,.032,brun)
 }
 for(const s of [-1,1]){
  for(let t of [-1,1])trait([s*.47,.814,t*.212],[s*.626,.943,t*.212],.024,bronze)
  trait([s*.626,.943,-.241],[s*.626,.943,.241],.032,or,8)
 }
 objet('desserte','Desserte à poignées de cuivre')
}

// Le 48, les accessoires du port et le gros œuvre. Unité en mètres. Avant vers +Z.
globalThis.lotMaison=function(T,ajout){
let seed=4801
const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(R()*a.length)]
const P=Math.PI,tau=2*P,{sin,cos}=Math
const encre=0x291e28,ebene=0x422329,chene=0x753827,miel=0xbc6835,cuir=0x98442b,o=0xeaa340,or=0xffce65,bronze=0x9b5430,ivoire=0xffedb5,lait=0xfff5cc,bleu=0x15434b,vert=0x227570,fer=0x414052,rouge=0xb52930,creme=0xebbb80,plomb=0x2d2936,pierre=[0x915c50,0x966555,0xa36c5a,0x824e42,0xba8369],bois=[0x693121,0x763825,0x974930,0x84402b],verre=0xffb330
let g=new T.Group()
function fin(id,n,cat='Décor'){ajout(id,n,g,cat);g=new T.Group()}
function pose(geo,x,y,z,c,e=0){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,emissive:e?c:0,emissiveIntensity:e,roughness:.82}))
 m.position.set(x,y,z);g.add(m);return m
}
function b(x,y,z,w,h,d,c,e){return pose(new T.BoxGeometry(w,h,d),x,y,z,c,e)}
function r(x,y,z,a,h,c,u=a,n=12,e){return pose(new T.CylinderGeometry(a,u,h,n),x,y,z,c,e)}
function sph(x,y,z,a,h,d,c,e,n=1){let m=pose(new T.IcosahedronGeometry(1,n),x,y,z,c,e);m.scale.set(a,h,d);return m}
function anneau(x,y,z,a,d,c,n=24){return pose(new T.TorusGeometry(a,d,6,n),x,y,z,c)}
function fil(a,d,w,c,n=7,u=w){
 const p=new T.Vector3(...a),q=new T.Vector3(...d),l=q.clone().sub(p),v=p.lerp(q,.5)
 const m=r(...v,u,l.length(),c,w,n);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),l.normalize());return m
}
function planche(a,d,w,h,c){
 const m=fil(a,d,1,c,4);m.geometry=new T.BoxGeometry(w,m.geometry.parameters.height,h);return m
}
function forme(pts,z,d,c,e=0){
 const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 return pose(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),0,0,z,c,e)
}
function arc(x,y,ray,a0,a1,w,z,d,c,n=24){
 const pts=[];for(let i=0;i<=n;i++){let a=a0+(a1-a0)*i/n;pts.push([x+ray*cos(a),y+ray*sin(a)])}
 for(let i=n;i>=0;i--){let a=a0+(a1-a0)*i/n;pts.push([x+(ray-w)*cos(a),y+(ray-w)*sin(a)])}
 return forme(pts,z,d,c)
}
function clou(x,y,z,size=.035){sph(x,y,z,size,size,size*.54,o,0,0)}
function bougie(x,y,z,s=1){
 r(x,y+.101*s,z,.046*s,.202*s,ivoire,.057*s,10)
 for(let i=0;i<5;i++){const a=i*tau/5;sph(x+.043*s*sin(a),y+.156*s,z+.043*s*cos(a),.012*s,(.03+R()*.05)*s,.014*s,lait,0,0)}
 r(x,y+.216*s,z,.006*s,.044*s,encre,.006*s,6)
 flamme(x,y+.221*s,z,.112*s)
}
function flamme(x,y,z,s){
 sph(x,y+.39*s,z,.29*s,.43*s,.24*s,0xff920d,1.3,0)
 fil([x,y+.42*s,z],[x+.11*s,y+1.23*s,z],.26*s,0xffab22,6,.007*s).material.emissive.setHex(0xff8415)
 sph(x,y+.37*s,z+.098*s,.16*s,.32*s,.14*s,0xffec94,1.1,0)
}
function lanterne(x,y,z,s=1){
 const a=.157*s
 r(x,y+.04*s,z,a*.92,.081*s,bronze,1.11*a,8)
 r(x,y+.231*s,z,a,.326*s,0xffce51,a*.83,8,1)
 for(let i=0;i<8;i++){const A=(i+.5)*tau/8;fil([x+a*.85*cos(A),y+.062*s,z+a*.85*sin(A)],[x+a*cos(A),y+.402*s,z+a*sin(A)],.014*s,fer,5)}
 for(let dy of [.081,.357,.395])r(x,y+dy*s,z,a*(dy>.2?1.09:.94),.029*s,o,a*(dy>.2?1.09:.94),8)
 r(x,y+.45*s,z,.056*s,.10*s,bleu,1.23*a,8)
 r(x,y+.51*s,z,.065*s,.043*s,bronze,.071*s,8)
 anneau(x,y+.566*s,z,.057*s,.015*s,o,12)
}
lanterne(0,0,0);fin('lanterne','Lanterne de cuivre','Lumières')
for(let i of [-1,0,1]){const x=i*.124;r(x,.024,0,.076,.048,bronze);bougie(x,.048,0,i===0?1.24:i===1?.7:.84)}
fin('bougies','Trois suifs','Lumières')
b(0,.37,-.13,.14,.74,.075,ebene);b(0,.32,.01,.09,.07,.29,bronze)
planche([0,.09,-.1],[0,.32,.13],.05,.05,o);lanterne(0,.35,.148,1.14);fin('applique','Applique du quai','Lumières')
// Lustre-roue en bois cerclé, suspendu à trois chaînes.
for(let i=0;i<12;i++){
 let a=i*tau/12,x=.865*sin(a),z=.865*cos(a)
 b(x,.135,z,.486,.166,.14,pick(bois)).rotation.y=a
 for(let y of [.074,.196])b(x*1.082,y,z*1.082,.511,.03,.021,o).rotation.y=a
 if(i%2===0){fil([0,.135,0],[x,.135,z],.044,miel);r(x,.228,z,.132,.065,bronze,.073,10);bougie(x,.257,z,1.41)}
 if(i%4===1){for(let j=0;j<12;j++){let t=j/12;const l=anneau(x*(1-t),.22+1.11*t,z*(1-t),.07,.014,bronze,9);l.scale.x=.64;l.rotation.y=a+P/2+(j%2)*P/2}}
}
r(0,.134,0,.16,.245,o);r(0,.025,0,.107,.05,bronze)
anneau(0,1.36,0,.13,.027,o);r(0,1.88,0,.028,.96,plomb)
fin('lustre','Lustre de la barre','Lumières')
// Roue de gouvernail murale
for(let i=0;i<8;i++){
 const a=tau*i/8,x=cos(a),y=sin(a)
 fil([0,.63,0],[.6*x,.63+.6*y,0],.024,miel,8,.032)
 for(let d of [.14,.39,.49])fil([d*x,.63+d*y,0],[(d+.038)*x,.63+(d+.038)*y,0],.05,o)
 sph(.61*x,.63+.61*y,0,.04,.04,.04,cuir)
}
arc(0,.63,.495,0,tau,.083,-.045,.09,chene,32)
anneau(0,.63,.045,.477,.014,o,32)
r(0,.63,0,.123,.16,bronze,.123).rotation.x=P/2
clou(0,.63,.095,.089)
fin('barre','Barre de gouvernail')
for(let i=0;i<5;i++)anneau(0,.021+i*.038,0,.208+.032*sin(i),.022,0xd39853).rotation.x=P/2
for(let i=0;i<3;i++)anneau(0,.031+i*.043,0,.15,.022,0xc2833b).rotation.x=P/2
fil([.16,.045,0],[.32,.022,.21],.019,0xc38d47);fin('cordage','Cordage enroulé')
for(const x of [-.22,.22])r(x,.23,0,.051,.445,bronze)
b(0,.469,0,.588,.074,.129,chene);r(0,.378,0,.051,.122,or)
for(let i=0;i<5;i++)r(0,[.154,.18,.227,.28,.327][i],0,[.133,.105,.094,.084,.057][i],[.024,.043,.059,.05,.05][i],[o,or,o,o,or][i],[.141,.135,.11,.094,.084][i],14)
sph(0,.12,0,.036,.048,.036,fer);fil([0,.137,0],[.06,.021,.022],.008,bleu);fin('clochette','Clochette de service')
for(let y of [.04,.17,.3])b(0,y,0,.76,.127,.067,pick(bois))
for(let s of [-1,1]){b(s*.33,.17,.05,.051,.35,.041,bronze);for(let y of [.046,.286])clou(s*.33,y,.071,.019)}
forme([[-.24,.19],[-.16,.25],[.018,.26],[.166,.2],[.257,.265],[.24,.175],[.26,.092],[.16,.145],[.02,.08],[-.17,.102]],.044,.053,0x489e99)
forme([[-.23,.175],[-.12,.14],[.16,.17],[.026,.091],[-.15,.095]],.098,.009,ivoire)
sph(-.138,.213,.106,.022,.022,.016,encre);fin('poisson-mural','Hareng de la criée')
for(let i=0;i<7;i++)b(0,.081+i*.158,0,1.13,.154,.086,i%2?bleu:0x133743)
for(let s of [-1,1]){b(s*.525,.55,.051,.06,1.09,.053,o);for(let y of [.07,1.034])clou(s*.52,y,.09,.028)}
for(let y of [.048,1.052])b(0,y,.054,1.08,.06,.053,o)
for(const [x,segments] of [[-.212,[1,2,3,5]],[.21,[0,1,2,3,4,5,6]]]){
 for(const i of segments){const [dx,y,h]=[[0,.858,1],[-.139,.705,0],[.139,.705,0],[0,.55,1],[-.139,.394,0],[.139,.394,0],[0,.239,1]][i];b(x+dx,y,.082,h?.313:.062,h?.058:.32,.048,or)}
}
fin('enseigne','Le 48 · enseigne')
for(let i=0;i<9;i++)b(0,.108+.212*i,0,1.435,.21,.128,pick(bois))
arc(0,1.91,.714,0,P,.717,-.062,.124,chene)
for(let s of [-1,1])b(.813*s,.971,.016,.192,1.942,.255,ebene)
arc(0,1.933,.913,0,P,.20,-.111,.252,ebene)
arc(0,1.933,.863,0,P,.036,.142,.019,miel)
for(let y of [.357,1.5]){
 b(.11,y,.102,1.149,.113,.083,plomb)
 for(let i=0;i<5;i++)clou(.586-i*.238,y,.153,.025)
}
b(-.49,.914,.099,.151,.282,.088,bronze);anneau(-.49,.868,.178,.084,.019,or,14);clou(-.49,.965,.169,.049)
fin('porte','Porte de la traverse','Architecture')
for(let i=0;i<9;i++)b(0,.114+i*.228,0,1.5,.219,.12,pick(bois))
b(0,1.005,.074,1.24,1.71,.045,0x18272a)
for(let j=0;j<5;j++){
 const y=1.617-j*.256
 b(-.131,y,.103,.63*([1,.8,.68,.88,.6][j]),.013,.007,ivoire).rotation.z=.023
 for(let i=0;i<=j%3;i++)b(.453-i*.068,y,.112,.027,.063,.008,o).rotation.z=-.12
}
b(0,.259,.133,1.18,.065,.167,miel);b(.23,.303,.163,.167,.022,.022,ivoire)
fin('ardoise','Ardoise du jour')

// L'âtre de pierre et sa marmite.
b(0,.068,.07,2.52,.136,1.22,0x68423a)
b(0,1.72,-.39,2.06,3.33,.265,0x4a2a27)
b(0,3.15,-.095,1.91,2.94,.671,0xd3986b)
for(let s of [-1,1]){
 for(let i=0;i<6;i++)b(s*1.012,.253+.258*i,.004,.442+R()*.072,.25,.927+R()*.084,pick(pierre)).rotation.z=R()*.045-.022
 for(let i=0;i<11;i++)b(s*.887,2.25+i*.224,-.06,.228+R()*.16,.212,.719,pick(pierre))
}
for(let i=0;i<11;i++)arc(0,.998,1.24,.39+i*.215,.39+(i+1)*.215-.012,i===5?.529:.466,-.352,.9+R()*.048,pick(pierre),2)
for(let i=0;i<3;i++)b(0,1.914+i*.105,0,1.864,.13,.913,pierre[i+1])
b(0,2.271,0,2.64,.202,1.214,ebene);b(0,2.365,0,2.7,.063,1.24,miel)
for(let i=0;i<7;i++)fil([-.624,.221,.1+i*.047],[.625,.201,.251-i*.051],.085,i%2?ebene:chene,7)
// Flammes du foyer. Couches emboîtées, couleur dégradée du bord vers le centre.
function langue(x,z,h,w,a,t){
 const rings=[[0,.56],[.124,.935],[.303,1],[.47,.72],[.64,.49],[.804,.285],[.94,.127],[1,.013]],N=10
 for(let j=0;j<3;j++){
  const pts=[],ix=[]
  for(const [k,[u,d]] of rings.entries())for(let i=0;i<N;i++){
   let l=tau*i/N,v=u*(1-.23*j),q=w*(1-.32*j)
   pts.push(x+q*d*sin(l)+a*v*sin(t+v*5.3),.279+h*v,z+q*d*.64*cos(l)+j*.034)
   if(k){let m=k*N+i,n=k*N+(i+1)%N;ix.push(m-N,n-N,m,n-N,n,m)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(ix);geo.computeVertexNormals()
  pose(geo,0,0,0,[0xf3460d,0xff920d,0xffe953][j],.96)
 }
}
for(let i=0;i<15;i++){
 const x=(i-7)*.091
 const h=Math.abs(x)<.441?.191+R()*.087:.316+R()*.276
 langue(x,.219+R()*.101,h,.084+.039*R(),.054,4*R())
}
for(let i=0;i<9;i++)langue((i-4)*.141,.387,.083+R()*.105,.086,.036,i)
for(let j=0;j<7;j++)anneau(0,1.873-j*.126,.253,.076,.017,plomb,9).rotation.y=j%2*P/2
anneau(0,.982,.253,.281,.022,plomb,14)
r(0,.814,.253,.342,.266,plomb,.295,16);r(0,.648,.253,.295,.073,encre,.20,16);r(0,.96,.253,.357,.076,fer,.34,16)
r(0,.999,.253,.314,.016,0xb64c18,.312,16)
for(let i=0;i<8;i++)r(0,.237,.551,.015,.297,plomb,.021,7).position.x=-.678+i*.192
b(0,.378,.55,1.486,.047,.048,fer)
fin('cheminee','Foyer et chaudron','Architecture')
// Mezzanine en bois, amarrages en chanvre.
b(0,.087,0,5.63,.174,1.29,chene)
b(0,.126,.653,5.73,.234,.111,ebene)
for(let i=0;i<8;i++)b(0,.218,-.566+i*.165,5.67,.048,.161,pick(bois))
for(let i=0;i<5;i++){
 let x=i*1.354-2.707
 b(x,.672,.501,.152,.964,.152,chene);b(x,1.128,.501,.186,.076,.186,miel)
 for(let y of [.265,.976])b(x,y,.501,.166,.081,.166,o)
 if(i===4)continue
 for(let j=0;j<2;j++)for(let k=0;k<12;k++){
  const p=t=>[x+t*1.354,.96-j*.284-sin(P*t)*.245,.502]
  fil(p(k/12),p((k+1)/12),.028,j?0xc38a44:0xf2bc68,6)
 }
}
fin('galerie','Coursive et cordages','Architecture')
// Fenêtres, vitrage bleu nuit et laiton.
for(let x of [-.704,0,.704])b(x,1.161,0,.096,2.322,.12,ebene)
for(let j=0;j<5;j++)b(0,.066+.547*j,0,1.428,.084,.144,cuir)
for(let i=0;i<2;i++)for(let j=0;j<4;j++){
 const x=(i-.5)*.696,y=.339+j*.549
 b(x,y,0,.643,.479,.032,[0x39c6d5,0x278eaa,0x4267a4,0x244080][j],.58)
 for(let s of [-1,1])planche([x-.314,y-.24*s,.02],[x+.314,y+.24*s,.02],.023,.022,bronze)
}
b(0,.039,.037,1.74,.078,.387,miel);fin('vitrail','Fenêtre à losanges','Architecture')
for(let i=0;i<6;i++)b(0,i*.407+.209,0,1.12,.408,.135,i%2?vert:bleu)
for(let x of [-.52,.52])b(x,1.22,.046,.088,2.45,.142,bleu)
for(let y of [.273,1.971]){
 b(0,y,.145,1.22,.125,.105,ebene)
 for(let x of [-.47,.47])clou(x,y,.209)
}
anneau(.379,1.059,.145,.086,.02,o);fin('volet','Volet de la baie','Architecture')
// La coque intérieure mesure 11,6 sur 10,6, faîtage à 6,5 m.
b(0,-.157,0,11.86,.228,10.75,ebene)
for(let i=0;i<36;i++){
 const z=(i+.5)*10.6/36-5.3
 let x=-5.87
 while(x<5.865){
  const u=Math.min(5.87-x,2.1+R()*2.9),w=x+u*.5
  b(w,-.043,z,u-.009,.086,.29,pick([0x9b5231,0x914625,0xb25e34,0x9d5030,0x984128,0x8e4829]))
  for(let k=0;k<Math.floor(u*1.35);k++)b(w+(R()-.5)*u*.6,.0005,z+(R()-.5)*.213,.14+u*R()*.274,.001,.005+R()*.007,k%3?0x703423:0xc87845).rotation.y=(R()-.5)*.028
  if(u>.3)for(let t of [-1,1])r(x+.073,.001,z+t*.074,.011,.003,plomb,.011,6)
  x+=u
 }
}
fin('parquet','Plancher à lames chevillées','Architecture')
for(let s of [-1,1]){
 b(4.549*s,2.163,-5.411,2.887,4.387,.22,creme)
 forme([[3.077*s,4.297],[5.611*s,4.297],[3.077*s,5.318]],-5.421,.19,creme)
 b(5.911*s,2.07,0,.222,4.14,10.8,creme)
 for(let i=0;i<28;i++)b(s*5.758, .63,-5.15+i*.382,.089,1.267,.373,pick(bois))
 for(let i=0;i<7;i++)b(s*(3.28+i*.38),.63,-5.25,.373,1.264,.095,pick(bois))
 for(let y of [.131,1.159,1.257,3.89]){
  b(5.68*s,y,0,.222,.121,10.62,ebene);b(4.57*s,y,-5.179,2.694,.121,.212,ebene)
 }
 for(let z of [-5.13,-2.889,.47,3.515,5.134]){
  b(5.594*s,2.04,z,.328,4.079,.315,chene)
  for(let y of [.224,1.23,3.63]){b(5.594*s,y,z,.369,.258,.349,ebene);b(5.594*s,y+.094,z,.385,.042,.369,o)}
  planche([s*5.54,2.627,z],[4.104*s,4.674,z],.234,.263,ebene)
  planche([s*5.8,3.773,z],[0,6.53,z],.312,.349,ebene)
  planche([s*5.76,3.614,z],[0,6.368,z],.078,.351,miel)
 }
 for(let i=0;i<16;i++){
  const u=(i+.5)/16
  b(5.934*s*u,6.756-2.801*u,0,.417,.168,11,pick(bois)).rotation.z=-s*.441
 }
 b(3.21*s,1.446,-5.268,.252,2.892,.323,ebene)
 b(3.213*s,1.441,-5.096,.076,2.882,.021,miel)
 for(let j=0;j<6;j++){let i=s>0?j:5-j,a=.22+i*(P-.44)/6
 b(s*(3.24+.185*j),4.161,-5.335,.375,.686,.181,creme)}
}
b(0,2.112,5.41,11.91,4.224,.221,creme);forme([[-5.916,4.16],[0,6.79],[5.916,4.16]],5.309,.145,creme)
for(let x of [-5.61,-3.22,0,3.22,5.61])b(x,2.062,5.22,.202,4.124,.197,ebene)
for(let y of [.137,1.155,3.945])b(0,y,5.202,11.731,.179,.172,chene)
b(0,6.373,0,.369,.436,10.86,ebene)
// Ouverture cintrée, impostes de couleur.
for(let i=0;i<32;i++){
 const a=i/32*P,beta=(i+1)/32*P,X=v=>3.118*cos(v),Y=v=>2.399+2.473*sin(v),H=v=>6.706-.468*Math.abs(X(v))
 forme([[X(a),Y(a)],[X(beta),Y(beta)],[X(beta),H(beta)],[X(a),H(a)]],-5.41,.181,creme)
 if(i%2===0)planche([X(a),Y(a),-5.122],[X(a)*1.084,2.399+(Y(a)-2.399)*1.084,-5.122],.052,.246,o)
}
for(const [rad,w,z,d,c] of [[3.31,.27,-5.38,.354,ebene],[3.092,.047,-5.026,.026,o],[3.267,.043,-5.026,.026,miel]]){
 let m=arc(0,0,rad,0,P,w,z,d,c,32);m.scale.y=.791;m.position.y=2.399
}
b(0,.287,-5.376,6.198,.574,.19,chene)
b(0,.617,-5.213,6.452,.138,.416,miel)
for(let x of [-2.982,-1.47,0,1.47,2.982])b(x,.281,-5.159,.12,.566,.111,ebene)
for(let i=0;i<3;i++){planche([-5.72,3.78,1.255+i*.197],[-.037,6.462,1.255+i*.197],.143,.156,chene)}
fin('charpente','Salle et charpente cintrée','Architecture')
// Tapis tissé.
b(0,.007,0,2.357,.014,3.15,0x8b2431)
for(let s of [-1,1]){
 for(let j=0;j<3;j++){b(s*(1.105-j*.057),.015,0,.03,.004,3.11-j*.093,j===1?bleu:o)
 b(0,.016,s*(1.535-j*.055),2.231-j*.108,.004,.027,j===1?bleu:o)}
 for(let i=0;i<37;i++)b(i*.062-1.11,.007,s*1.605,.032,.01,.101,0xeeba79)
}
for(let i=0;i<7;i++)b(0,.02+.001*i,0,1.335-i*.172,.001,1.335-i*.172,[o,rouge,bleu,vert,bleu,o,rouge][i]).rotation.y=P/4
fin('tapis','Tapis du fanal')
}

// Vue depuis la salle. Le décor extérieur est détachable d'un bloc.
globalThis.lotPort=function(T,ajout){
let g=new T.Group(),s=1307
const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),P=Math.PI
const m=(geo,x,y,z,c,l=.75)=>{let o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:l}));g.add(o);o.position.set(x,y,z);return o}
const b=(x,y,z,w,h,d,c,l)=>m(new T.BoxGeometry(w,h,d),x,y,z,c,l)
const r=(x,y,z,a,h,u,c,l,n=10)=>m(new T.CylinderGeometry(a,u,h,n),x,y,z,c,l)
const sph=(x,y,z,w,h,d,c,l)=>{const a=m(new T.IcosahedronGeometry(1,1),x,y,z,c,l);a.scale.set(w,h,d);return a}
const sky=0x143965,light=0xffdb72
for(let i=0;i<160;i++){
 let c=new T.Color(0x2aafc4).lerp(new T.Color(0x0b1946),Math.min(1,i*.0215))
 b(0,-2+i*.34,-36,96,.342,.08,c,.98)
}
b(0,-.335,-20,85,.28,30,0x12698c,.8)
for(let i=0;i<430;i++){
 let x=rand()*32-16,z=-6-rand()*19
 b(x,-.187+rand()*.035,z,.17+rand()*1.04,.01,.042+rand()*.11,Math.abs(x-1.6)<rand()*1.24?0x9ff9f3:rand()<.44?0x1b8fa6:0x155176,1)
}
m(new T.SphereGeometry(1.48,30,20),4.6,8.35,-31,0xc0fff8,1)
for(let i=0;i<116;i++){const a=.01+rand()*.03;sph(rand()*44-22,3.8+rand()*10,-32,a,a,a,0xaeffff,1)}
for(let i=0;i<12;i++){
 let x=rand()*44-22,y=2.96+rand()*4.7
 for(let j=0;j<5;j++)sph(x+j*.72,y,-33.5+j*.125,1.36,rand()*.46+.138,.48,0x3875a0,.69)
}
for(let j=0;j<2;j++)for(let i=0;i<23;i++){
 let x=(i-11)*1.346,z=-25+j*5.2+rand(),h=1.89+Math.cos(i*.63)*.71+rand()*.9-j*.86
 b(x,h*.5-.2,z,1.32,h,1.412,j?0x1a4657:0x205477)
 r(x,h+.231,z,.055,1.086,1.067,j?0x182940:0x1e3854,.75,4).rotation.y=P/4
 for(let l of [-1,0,1])b(x+l*.398,h-.631,z+.72,.162,.277,.035,rand()<.7?light:0x188497,1)
}
for(let j=-1;j<=1;j+=2){
 sph(7*j,-.31,-13.7,4.52,1.36,3.166,0x153648,.84)
 for(let i=0;i<5;i++){let x=j*(4.4+i*1.14),y=.32+rand()*.71,z=-13.6+rand()*1.35
 b(x,y,z,1.06,1.3,1.05,0x277080)
 r(x,y+.996,z,.027,.79,.944,0x25325c,.7,4).rotation.y=P/4
 for(let d of [-1,1])b(x+d*.199,y+.188,z+.54,.171,.296,.022,light,1)}
}
const x=-3.48,z=-13.5
sph(x,-.35,z,1.7,.99,1.3,0x152846)
for(let i=0;i<5;i++)r(x,.905+.655*i,z,.626-.057*i,.658,.683-.057*i,i%2?0xbf4042:0xb8ded9,.94)
for(let h of [3.867,4.54])r(x,h,z,.617,.131,.625,0x25294a,.86)
r(x,4.216,z,.413,.596,.417,0xffcb53,1.25)
r(x,4.837,z,.061,.55,.72,0xaf3640)
for(let i=0;i<8;i++){let a=P*i/4;b(x+.414*Math.cos(a),4.19,z+.414*Math.sin(a),.047,.62,.045,0x27375b)}
for(let i=0;i<2;i++){
 let x=1.94+i*2.52,z=-9-i*4.28
 r(x,.052,z,.54,.39,.295,0x312232,.66,9).scale.z=.45
 b(x,.863,z,.046,1.775,.047,0x2c2641)
 const sh=new T.Shape([new T.Vector2(.03,.38),new T.Vector2(.063,1.642),new T.Vector2(.743,.43)])
 m(new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:false}),x,0,z,0xfac189)
 b(x+.126,1.699,z,.316,.122,.042,0xd92d3b)
}
ajout('rade','Le port au clair de lune',g,'Horizon')
}

// Plan de montage en mètres. Angle autour de Y en radians.
globalThis.monter48=function(add){
const A=Math.PI/2,place=(id,x=0,z=0,a=0,y=0,k=1)=>add(id,x,y,z,a,k)
place('charpente');place('parquet');place('rade')
place('galerie',-4.996,-.441,A,3.075)
place('lustre',-1.47,-.19,0,3.596)
place('lustre',1.68,-2.523,0,3.665,.65)
place('comptoir',-3.211,-.315,A);place('arriere-bar',-5.31,-.347,A)
const verres=['bouteille-verte','bouteille-rouge','bouteille-bleue','bouteille-rhum','fiole','flacon']
for(let j=0;j<4;j++)for(let l=0;l<3;l++)for(let i=0;i<6;i++){
 let z=-.347+(l-1)*1.42+(i-2.5)*.177
 if((j+2*l+3*i)%9===4)continue
 place(verres[(j*3+l*2+i+Math.floor(i*.5))%6],-5.244,z,A,[.76,1.23,1.70,2.17][j],.92)
}
place('tonnelet',-3.253,1.608,A,1.1)
place('tireuse',-3.397,-.344,A,1.1)
place('lanterne',-3.234,-2.434,0,1.10)
place('plateau',-3.112,-1.936,A,1.10)
for(let i of [-1,1])place(i===1?'chope-blonde':'chope-brune',-3.109,-1.936+i*.123,-.1,1.112)
for(let [id,x,z,a=0] of [['chope-blonde',-2.957,.924,.835],['chope-brune',-3.09,.49,.864],['chope-etain',-3.381,.581,.689],['bouteille-verte',-3.48,.926],['pieces',-2.999,.201],['chope-vide',-2.973,-.375],['pichet',-3.357,-1.21],['corne',-3.04,-1.259],['clochette',-3.451,-.86,A],['bouteille-rouge',-3.49,-1.614]])place(id,x,z,a,1.10)
for(let i=0;i<5;i++)place('tabouret',-2.247+(i%2?.1:-.035),1.515-.923*i,A)
place('tonneau',-4.293,2.583);place('casier',-4.293,2.583,0,1.061);place('tonneau',-5.038,3.169)
place('tonneau',-4.734,-4.331);place('caisse',-4.033,-3.671,.23);place('cordage',-4.012,-3.694,0,.644)
place('enseigne',-4.366,-4.981,0,1.625,1.12)
for(let s of [-1,1]){
 place('volet',s*3.069,-4.626,-s*1.526,.669,1.426)
 place('applique',s*3.521,-4.996,0,2.095)
 place('vitrail',s*4.165,5.064,Math.PI,1.253)
 place('applique',s*5.36,3.515,-s*A,2.383)
 place('applique',s*5.34,-2.889,-s*A,2.267)
}
place('porte',5.612,1.984,-A)
place('cheminee',5.056,-1.331,-A)
place('poisson-mural',4.717,-1.331,-A,2.982,1.834)
place('bougies',4.699,-2.117,0,2.397)
place('cruche',4.748,-.657,-A,2.397)
place('barre',.068,5.092,Math.PI,1.466,1.36)
place('ardoise',4.304,-5.074,0,1.235,.89)
place('table-longue',2.815,.418,-A)
place('banc',1.885,.417,-A);place('banquette',3.755,.418,-A)
place('tapis',2.825,.412)
const tabl=(x,z,a,items)=>{for(const [id,X,Z,yaw=0,k=1] of items)place(id,x+Math.cos(a)*X+Math.sin(a)*Z,z-Math.sin(a)*X+Math.cos(a)*Z,a+yaw,.8,k)}
tabl(2.815,.418,-A,[['plat-poisson',.195,.021],['poulet',-.427,-.024],['pichet',-.883,-.265],['soupe',.866,.259],['bougeoir-table',.887,-.168],['chope-blonde',.461,.365,.171],['chope-brune',-.319,.356,2.844],['chope-couvercle',-.4,-.326],['miche',-.899,.233],['couteau',.039,-.299],['fourchette',.074,.304],['saliere',.493,-.364],['poivrier',.611,-.36]])
place('table-ronde',1.777,-3.43)
place('chaise',2.768,-3.521,-A);place('chaise',1.651,-4.442,-.111);place('tabouret-bas',.949,-3.873)
tabl(1.777,-3.43,0,[['cartes',.288,.081,.4],['des',-.08,.21],['bourse',-.377,-.088],['pieces',.032,-.05],['bougies',.14,-.399],['rhum-citron',.481,-.164],['chope-blonde',-.37,.311],['bouteille-rhum',-.298,-.377]])
place('buffet',3.979,4.817,Math.PI);place('fruits',3.546,4.81,0,.943);place('panier-pain',4.313,4.829,0,.943)
place('table-carree',-2.617,4.001);place('chaise',-3.451,4,A);place('chaise',-2.589,4.789,Math.PI)
tabl(-2.617,4.001,0,[['jeu-du-moulin',.011,0],['gobelet',.339,.264],['verre',-.343,-.291],['tarte',-.309,.272],['bouteille-bleue',.379,-.377]])
place('desserte',-1.853,-4.416);place('huitres',-1.625,-4.387,0,.821);place('lanterne',-2.232,-4.386,0,.821)
place('coffre',-.688,4.783,Math.PI)
place('pupitre',4.792,3.141,-.81)
}

// Fusion des couleurs par sommet, conservation des normales et des seules faces visibles.
globalThis.fabrique48=function(T){
 const objets={},poses=[],v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 function objet(id,nom,g,cat){
  if(objets[id])throw Error(id+' en double')
  const pos=[],nrm=[],couleurs=[],indices=[],emiss=[],boite=new T.Box3()
  g.updateMatrixWorld(true)
  g.traverse(o=>{
   if(!o.isMesh)return
   const ge=o.geometry,p=ge.attributes.position,n=ge.attributes.normal,ix=ge.index,m=o.matrixWorld,h=new T.Matrix3().getNormalMatrix(m)
   const base=pos.length/3,mt=o.material
   if(!mt.color||!n)throw Error(id+' matériau / normales')
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(m);boite.expandByPoint(v);pos.push(v.x,v.y,v.z)
    v.fromBufferAttribute(n,i).applyNormalMatrix(h);nrm.push(v.x,v.y,v.z)
    couleurs.push(...mt.color.toArray())
    emiss.push(mt.emissive?.getHex()?Math.min(1,mt.emissiveIntensity):0)
   }
   for(let i=0,l=ix?.count||p.count;i<l;i+=3){
    const j=base+(ix?ix.getX(i):i),k=base+(ix?ix.getX(i+1):i+1),u=base+(ix?ix.getX(i+2):i+2)
    a.fromArray(pos,j*3);b.fromArray(pos,k*3);c.fromArray(pos,u*3)
    if(b.sub(a).cross(c.sub(a)).lengthSq()<1e-22)continue
    if(m.determinant()<0)indices.push(j,u,k);else indices.push(j,k,u)
   }
  })
  let ge=new T.BufferGeometry()
  for(let [k,u,n] of [['position',pos,3],['normal',nrm,3],['color',couleurs,3],['feu',emiss,1]])ge.setAttribute(k,new T.Float32BufferAttribute(u,n))
  ge.setIndex(indices);ge.computeBoundingSphere()
  objets[id]={id,nom,cat,ge,boite,taille:boite.getSize(new T.Vector3()).toArray(),triangles:indices.length/3}
 }
 for(const [nom,cat] of [['Boissons','Boissons'],['Cuisine','Table & jeux'],['Mobilier','Mobilier'],['Maison','Décor'],['Port','Horizon']])globalThis['lot'+nom](T,(id,n,g,f)=>objet(id,n,g,f||cat))
 monter48((id,x,y,z,angle,k)=>{if(!objets[id])throw Error('Absent '+id);poses.push({id,x,y,z,angle,k})})
 return {objets,poses}
}

// Seconde scène dans le même contexte WebGL. Aucun moteur, modèle ou contrôle de la visite autonome en double.
function decorDu48(T,r){
const {objets,poses}=fabrique48(T),V=T.Vector3
const S=new T.Scene(),salle3=new T.Group(),C=new T.PerspectiveCamera(60,1,.038,104)
S.add(salle3);S.background=new T.Color(0x102e4c)
const jour=new T.DirectionalLight(0xffdfae,1.66),lune=new T.DirectionalLight(0x7cc7ff,.66)
jour.position.set(1,5,3);lune.position.set(-2,3,-4)
S.add(new T.HemisphereLight(0xffeddb,0xd78d6a,1.43),jour,lune)
const lampes=[[-1.47,3.98,-.19,1.95],[1.68,4.0,-2.523,1.27],[4.13,.91,-1.28,1.82],[-3.13,1.45,-2.43,.42],[2.634,1.05,1.305,.57],[-2.25,1.25,-4.41,.4],[1.93,1.09,-3.84,.5],[-5.02,2.93,3.51,.85],[5.06,2.93,3.51,.82],[-5.01,2.85,-2.889,.7],[5.065,2.85,-2.889,.7],[-3.47,2.69,-4.622,.4],[3.47,2.69,-4.622,.4]]
const uniforms={temps:{value:0},lampes:{value:lampes.map(l=>new T.Vector4(...l))},isole:{value:0},proche:{value:1}}
const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
attribute vec3 color;attribute float feu;uniform float temps,isole;
varying vec3 p,n,albedo;varying float e;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;
 n=normalize(mat3(modelMatrix)*normal);albedo=color;e=feu;
 if(isole<.5 && feu>.8 && p.x>4. && p.y<1. && p.z<0. && p.z> -2.25){
   float t=temps*5.+p.z*18.+p.y*6., l=max(0.,p.y-.302);
   w.z+=l*.085*sin(t);w.y+=l*.092*sin(1.7*t);
 }
 gl_Position=projectionMatrix*viewMatrix*w;
}`,fragmentShader:`
uniform vec4 lampes[13];uniform float isole;
varying vec3 p,n,albedo;varying float e;
float rng(vec2 p){return fract(sin(dot(mod(p,163.),vec2(16.249,92.191)))*4825.287);}
float ombre(vec2 d,vec2 size){vec2 t=d/size;return 1.-smoothstep(.42,1.18,dot(t,t));}
void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-p);
 if(dot(N,V)<0.)N=-N;
 float h=max(0.,N.y);
 float brillance=0.;
 vec3 L=vec3(.134,.119,.201)+vec3(.17,.135,.18)*h;
 float ao=1.;
 if(isole>.5){
   L=vec3(.52,.51,.56)+vec3(.91,.816,.65)*max(0.,dot(N,normalize(vec3(-.48,.78,.62))))+vec3(.24,.44,.55)*max(0.,dot(N,normalize(vec3(.8,.41,-.67))));
   brillance=.12*pow(1.-abs(dot(N,V)),3.);
 }else{
   for(int i=0;i<13;i++){
    vec3 d=lampes[i].xyz-p,dir=normalize(d);
    float s=lampes[i].w/(.513+dot(d,d));
    L+=vec3(1.,.462,.107)*(max(0.,dot(N,dir))+.14)*s*2.35;
    brillance+=.32*pow(max(0.,dot(N,normalize(dir+V))),28.)*s;
   }
   vec3 baie=vec3(.21,3.24,-5.84)-p;
   L+=vec3(.108,.479,.913)*clamp(1.09-length(baie)*.127,0.,1.)*(.25+max(0.,dot(N,normalize(baie))))*1.52;
   if(p.y<.031){
     vec2 q=p.xz;
     ao*=1.-.62*ombre(q-vec2(-3.23,-.33),vec2(.98,3.1));
     ao*=1.-.59*ombre(q-vec2(2.824,.42),vec2(1.39,1.51));
     ao*=1.-.65*ombre(q-vec2(1.777,-3.43),vec2(.97,.88));
     ao*=1.-.45*ombre(q-vec2(-2.61,4.),vec2(.86,.81));
     for(int i=0;i<5;i++)ao*=1.-.59*ombre(q-vec2(-2.24,1.515-.923*float(i)),vec2(.345,.34));
     ao*=.63+.37*smoothstep(0.,.86,min(5.72-abs(p.x),5.25-abs(p.z)));
     float refl=pow(max(0.,dot(N,normalize(V+normalize(vec3(-1.47,4.,.76)-p)))),24.);
     brillance+=.15*refl;
   }else if(p.y<.32)ao*=.59+.41*smoothstep(0.,.32,p.y);
 }
 vec3 rgb=albedo*L*ao+vec3(1.,.712,.38)*brillance;
 float contour=pow(1.-abs(dot(N,V)),4.);
 rgb=mix(rgb*(1.-.27*contour),albedo*1.34,e);
 float grain=rng(gl_FragCoord.xy)-.5;
 rgb*=1.+grain*.052;
 rgb=rgb/(vec3(.89)+.342*rgb);
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
}`})
for(const p of poses){
 let m=new T.Mesh(objets[p.id].ge,mat);m.name=p.id;m.position.set(p.x,p.y,p.z);m.rotation.y=p.angle;m.scale.setScalar(p.k)
 salle3.add(m)
}
const toile=document.createElement('canvas');toile.width=toile.height=128;const ctx=toile.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
for(const [x,a] of [[0,.89],[.17,.54],[.43,.165],[1,0]])gr.addColorStop(x,'rgba(255,255,255,'+a+')')
ctx.fillStyle=gr;ctx.fillRect(0,0,128,128)
const tx=new T.CanvasTexture(toile)
// Ombre de contact sur les plateaux, étagères et sièges.
const solOmbre=new T.PlaneGeometry(1,1),matOmbre=new T.MeshBasicMaterial({map:tx,color:0x230f18,transparent:true,opacity:.81,depthWrite:false})
for(const q of poses){
 let {taille:[w,h,d],cat}=objets[q.id]
 if(!['Boissons','Table & jeux','Mobilier','Lumières'].includes(cat)||q.id==='applique'||q.id==='lustre'||q.id==='arriere-bar')continue
 let m=new T.Mesh(solOmbre,matOmbre);m.scale.set(w*1.82*q.k,d*1.76*q.k,1);m.position.set(q.x+.013,q.y+.003,q.z+.004)
 m.rotation.set(-Math.PI/2,q.angle,0,'YXZ');salle3.add(m)
}
function halo(x,y,z,k,c=0xff8a1b,a=.27){
 const s=new T.Sprite(new T.SpriteMaterial({map:tx,color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending}))
 s.scale.set(k,k,k);s.position.set(x,y,z);salle3.add(s);return s
}
const halos=lampes.map(([x,y,z,k])=>halo(x,y,z,k*1.44))
// V37.7 : Bernard marche sous la salle. Les deux lustres pendent au plafond et balancent, leur lumière avec eux. x, z : de combien ils penchent, en radians
const lustres=salle3.children.filter(o=>o.name==='lustre').map((m,i)=>({m,i,repos:m.position.clone(),haut:2.34*m.scale.x}))
function balancer(x,z){
 for(const l of lustres){
  const bas=l.repos.y+l.haut-lampes[l.i][1],X=Math.sin(x),Z=Math.sin(z)
  l.m.position.set(l.repos.x+l.haut*X,l.repos.y+l.haut*(1-Math.cos(Math.hypot(x,z))),l.repos.z+l.haut*Z);l.m.rotation.set(-z,0,x)
  uniforms.lampes.value[l.i].set(lampes[l.i][0]+bas*X,lampes[l.i][1],lampes[l.i][2]+bas*Z,lampes[l.i][3]);halos[l.i].position.set(lampes[l.i][0]+bas*X,lampes[l.i][1],lampes[l.i][2]+bas*Z)
 }
}
halo(4.6,8.35,-29,9,0x52e6ff,.63);halo(-3.48,4.22,-12.97,2.17,0xffdb71,.86)
// Liseré fin et ombrage de proximité intégrés à la visite. La profondeur reste celle des vrais objets.
const mobile=matchMedia('(pointer:coarse)')
const buffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:matchMedia("(pointer:coarse)").matches?0:Math.min(4,r.capabilities.maxSamples)})
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const uni={image:{value:buffer.texture},profondeur:{value:buffer.depthTexture},coef:{value:new T.Vector2()},pas:{value:new T.Vector2()},trace:{value:1}}
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:uni,defines:mobile.matches?{}:{LISSE:1},depthTest:false,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D image,profondeur;uniform vec2 coef,pas;uniform float trace;varying vec2 v;
 float z(vec2 uv){return coef.x/(1.-texture2D(profondeur,uv).x*coef.y);}
 float amt(float dz,float dist){return smoothstep(.0008,.004+dist*.0017,dz)*(1.-smoothstep(.032,.21,dz));}
 // Le trait noir vient de la profondeur, qui n'est pas lissée : quatre mesures décalées d'un quart de pixel l'adoucissent
 float contour(vec2 v){
  float a=z(v),e=0.;vec2 rot=vec2(.913,.408);
  for(int j=0;j<3;j++){
   vec2 d=rot*(1.1+.2*float(j*j))*trace*pas;
   e=max(e,smoothstep(.021,.079,1.-min(z(v+d),z(v-d))/a));
   rot=vec2(-.737*rot.x-.676*rot.y,.676*rot.x-.737*rot.y);
  }
  return e;
 }
 void main(){
  vec3 col=texture2D(image,v).rgb;
  float a=z(v),sum=0.,edge=0.;
  vec2 rot=vec2(.913,.408);
  for(int j=0;j<12;j++){
   float rad=1.1+.2*float(j*j);
   vec2 d=rot*rad*trace*pas;
   float t1=1.-z(v+d)/a,t2=1.-z(v-d)/a;
   sum+=amt(t1,rad)+amt(t2,rad)-min(amt(t1,rad),amt(-t2,rad))-min(amt(-t1,rad),amt(t2,rad));
   if(j<3)edge=max(edge,smoothstep(.021,.079,max(t1,t2)));
   rot=vec2(-.737*rot.x-.676*rot.y,.676*rot.x-.737*rot.y);
  }
  #ifdef LISSE
  edge=.25*(contour(v+pas*vec2(.375,.125))+contour(v+pas*vec2(-.125,.375))+contour(v+pas*vec2(-.375,-.125))+contour(v+pas*vec2(.125,-.375)));
  #endif
  float occ=min(.7,max(0.,sum*.074));
  col*=vec3(1.)-vec3(.95,1.,.98)*occ;
  col=mix(col,col*.405+vec3(.007,.003,.006),edge*.89);
  vec2 q=v-.5;col*=1.-.56*dot(q,q);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
})))

const taille=new T.Vector2()
// Pleine définition tant que l'image tient 60 par seconde. Sinon, le plafond d'avant, pour de bon
let large=true,vu=0,somme=0,images=0
function cadence(ici){
 const d=ici-vu;vu=ici
 if(!large||d>200)return
 somme+=d;if(++images<90)return
 if(somme/images>17.5)large=false
 somme=images=0
}
function rendu(t){
 uniforms.temps.value=t*.001
 uniforms.lampes.value[2].w=1.896+.094*Math.sin(t*.013)+.08*Math.sin(t*.021)
 r.getDrawingBufferSize(taille)
 cadence(performance.now())
 const facteur=Math.min(1,Math.sqrt((mobile.matches?1050000:large?5200000:2500000)/(taille.x*taille.y)))
 const w=Math.max(1,Math.round(taille.x*facteur)),h=Math.max(1,Math.round(taille.y*facteur))
 if(buffer.width!==w||buffer.height!==h)buffer.setSize(w,h)
 uni.pas.value.set(1/w,1/h);uni.trace.value=Math.max(1,h/1080);uni.coef.value.set(C.near,1.-C.near/C.far)
 const avant=r.getRenderTarget()
 try{
  r.setRenderTarget(buffer);r.render(S,C);r.setRenderTarget(avant);r.render(post,ortho)
 }finally{if(r.getRenderTarget()!==avant)r.setRenderTarget(avant)}
}
const gros=new Set(['comptoir','arriere-bar','tonneau','tonnelet','tireuse','table-ronde','table-longue','table-carree','banquette','banc','chaise','tabouret','tabouret-bas','buffet','coffre','cheminee','desserte','caisse','pupitre','galerie','lustre'])
const obstacles=salle3.children.filter(o=>gros.has(o.name)).map(m=>({nom:m.name,volume:new T.Box3().setFromObject(m,true)}))
return {scene:S,camera:C,rendu,balancer,obstacles,relacher(){buffer.dispose()}}
}

const {monter48,fabrique48}=globalThis
window.atelierDu48=decorDu48
})()
