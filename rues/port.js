window.ouvrirPort=async function(T){
function atelier(T){
 const V=(...a)=>new T.Vector3(...a), pi=Math.PI, y=V(0,1,0),b=new T.BoxGeometry(),c=new T.CylinderGeometry(1,1,1,8),o=new T.DodecahedronGeometry(1,0),m=new Map()
 const groupe=(parent,x=0,h=0,z=0,a=0)=>{let g=new T.Group();g.position.set(x,h,z);g.rotation.y=a;if(parent)parent.add(g);return g}
 function forme(parent,geo,col,x,h,z,l=1,t=1,d=1){
  if(!m.has(col))m.set(col,new T.MeshStandardMaterial({color:col,side:T.DoubleSide}))
  let q=new T.Mesh(geo,m.get(col));q.position.set(x,h,z);q.scale.set(l,t,d);parent.add(q);return q
 }
 const box=(g,x,h,z,l,t,d,col,r=0)=>{let a=forme(g,b,col,x,h,z,l,t,d);a.rotation.y=r;return a}
 const cyl=(g,x,h,z,r,t,col)=>forme(g,c,col,x,h,z,r,t,r)
 const boule=(g,x,h,z,r,t,d,col)=>forme(g,o,col,x,h,z,r,t,d)
 function barre(g,A,B,r,col){const D=B.clone().sub(A),C=A.clone().lerp(B,.5),a=forme(g,c,col,C.x,C.y,C.z,r,D.length(),r);a.quaternion.setFromUnitVectors(y,D.normalize());return a}
 function faces(g,l,col){let f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(l.flat(),3));f.computeVertexNormals();return forme(g,f,col,0,0,0)}
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82})
 function fusion(g,nom,conserver=[]){
  const final=new T.Group(),mobile=[],base=new Map()
  final.name=nom;g.updateWorldMatrix(true,true)
  const inverse=g.matrixWorld.clone().invert()
  function visite(o,n=0,couche=0){
   couche=o.userData.couche||couche
   if(conserver.includes(o.name)&&o!==g){mobile.push(o);return}
   if(o.name==='proche')n=1
   if(o.isMesh){
    const cle=couche*2+n
    if(!base.has(cle))base.set(cle,[])
    base.get(cle).push(o)
   }
   for(let a of o.children)visite(a,n,couche)
  }
  visite(g)
  for(const [cle,l] of base.entries()){
   const k=cle%2,couche=cle>>1,etiquette=['','Bernard','Sol','Voirie','Bâtiments','Décor'][couche]
   if(!l.length)continue
   let size=0,count=0
   for(let a of l){let f=a.geometry;size+=f.attributes.position.count;count+=f.index?.count||f.attributes.position.count}
   const pos=new Float32Array(size*3),nor=new Float32Array(size*3),couleur=new Uint8Array(size*3),ix=new (size<65535?Uint16Array:Uint32Array)(count)
   let off=0,j=0,u=V(),M=new T.Matrix4(),N=new T.Matrix3()
   for(let a of l){
    M.multiplyMatrices(inverse,a.matrixWorld);N.getNormalMatrix(M)
    let f=a.geometry;if(!f.attributes.normal)f.computeVertexNormals()
    const {position:p,normal:n,color:ct}=f.attributes,q=a.material.color
    for(let i=0;i<p.count;i++){
      let k=(off+i)*3
      u.fromBufferAttribute(p,i).applyMatrix4(M).toArray(pos,k)
      u.fromBufferAttribute(n,i).applyNormalMatrix(N).toArray(nor,k)
      couleur[k]=Math.round(q.r*255*(ct?ct.getX(i):1));couleur[k+1]=Math.round(q.g*255*(ct?ct.getY(i):1));couleur[k+2]=Math.round(q.b*255*(ct?ct.getZ(i):1))
    }
    let flip=M.determinant()<0
    for(let i=0;i<(f.index?.count||p.count);i++){let a=flip&&i%3?i%3===2?i-1:i+1:i;ix[j++]=off+(f.index?f.index.getX(a):a)}
    off+=p.count
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('color',new T.BufferAttribute(couleur,3,true));geo.setIndex(new T.BufferAttribute(ix,1));geo.computeBoundingSphere()
   let a=new T.Mesh(geo,mat);a.name=nom+(couche?' • '+etiquette:'')+(k?' • détails':'');if(couche)a.userData.couche=couche;a.castShadow=!k;a.receiveShadow=true;a.userData.fin=!!k;final.add(a)
  }
  for(const a of mobile){
   const b=fusion(a,a.name)
   b.applyMatrix4(inverse.clone().multiply(a.matrixWorld));final.add(b)
  }
  final.position.copy(g.position);final.quaternion.copy(g.quaternion);final.scale.copy(g.scale)
  // Les pivots mobiles sont déjà exprimés dans le repère du groupe.
  for(let i=0;i<mobile.length;i++){
    let obj=final.children[final.children.length-mobile.length+i]
    inverse.clone().multiply(mobile[i].matrixWorld).decompose(obj.position,obj.quaternion,obj.scale)
  }
  return final
 }
 return {V,groupe,box,cyl,boule,barre,faces,forme,fusion}
}

// Port-à-Faux, version gravée. Origine au centre du plancher, Y vertical.
// Les deux niveaux sont complémentaires. Masquer "proche" conserve la maison entière.

function figurine(T,type,i=0){
  const racine=new T.Group()
  racine.name=type
  const k=Math.abs(Math.trunc(i)),varie=a=>a[k%a.length],V=T.Vector3
  const deux=[-1,1],or=0xffbb39,ambre=0xdc7720,acier=0x9ebcc4,fer=0x38435a
  const nuit=0x172840,encre=0x221726,lait=0xfff0cc,sel=0xfffcf1,cuir=0x6a3427
  const brun=0x40232a,tabac=0xa95529,rouge=0xd42533,vin=0x842137,bleu=0x14648b
  const cache=figurine.mats||(figurine.mats=new Map())
  let base=racine
  function pivot(nom,x,y,z){
    base=new T.Group()
    base.name=nom
    base.position.set(x,y,z)
    racine.add(base)
  }
  function poser(c,g,x=0,y=0,z=0){
    if(!cache.has(c)){
      const metal=c===or||c===acier||c===fer||c===ambre
      cache.set(c,new T.MeshStandardMaterial({color:c,roughness:metal?.39:.79,metalness:metal?.38:0}))
    }
    if(g.attributes.uv)g.deleteAttribute('uv')
    const o=new T.Mesh(g,cache.get(c))
    o.position.set(x,y,z).sub(base.position)
    o.castShadow=o.receiveShadow=true
    base.add(o)
    return o
  }
  function boule(c,x,y,z,rx,ry,rz,n=7,m=4,angle=0){
    const o=poser(c,new T.SphereGeometry(1,n,m),x,y,z)
    o.scale.set(rx,ry,rz)
    o.rotation.z=angle
    return o
  }
  function tige(c,a,b,r,s=r,n=6){
    const u=new V(...a),d=new V(...b).sub(u)
    const o=poser(c,new T.CylinderGeometry(s,r,d.length(),n),...u.addScaledVector(d,.5).toArray())
    o.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize())
    return o
  }
  function rond(c,x,y,z,r,e,n=10){
    return poser(c,new T.TorusGeometry(r,e,4,n),x,y,z)
  }
  // Peau d'une suite de sections. Sur le vêtement, les sommets communs
  // arrondissent les plis. Les deux bouchons sont intégrés dans le même lot.
  function peau(c,p,n,ferme=true){
    const tri=[],g=new T.BufferGeometry(),fin=p.length/3-n
    for(let j=0;j<fin;j+=n)for(let a=0;a<n;a++){
      const b=j+(a+1)%n
      tri.push(j+a,b,j+a+n,b,b+n,j+a+n)
    }
    if(ferme)for(let j=1;j<n-1;j++)tri.push(0,j+1,j,fin,fin+j,fin+j+1)
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(tri)
    g.computeVertexNormals()
    return poser(c,g)
  }
  // Rangée = altitude, demi-largeur, profondeur, décalage Z puis X.
  function forme(c,rangs,n=10){
    const p=[]
    for(const [y,x,z=x,d=0,b=0] of rangs)for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n
      p.push(b+x*Math.sin(a),y,d+z*Math.cos(a))
    }
    return peau(c,p,n)
  }
  // Nervures, plumes, moustaches et tresses. La largeur et la profondeur
  // peuvent varier indépendamment le long de la courbe.
  function trait(c,path,r=.01,n=5,axe=[0,0,1]){
    const p=[],t=path.map(q=>new V(...q)),ref=new V(...axe)
    for(let j=0;j<t.length;j++){
      const d=t[Math.min(j+1,t.length-1)].clone().sub(t[Math.max(j-1,0)]).normalize()
      if(Math.abs(ref.dot(d))>.97)ref.set(0,1,0)
      const u=d.clone().cross(ref).normalize(),v=u.clone().cross(d)
      const l=path[j][3]??r,e=path[j][4]??l
      for(let m=0;m<n;m++){
        const a=m*2*Math.PI/n
        p.push(...t[j].clone().addScaledVector(v,e*Math.cos(a)).addScaledVector(u,l*Math.sin(a)).toArray())
      }
    }
    return peau(c,p,n)
  }
  function taille(h){
    const s=h/new T.Box3().setFromObject(racine,true).max.y
    for(const o of racine.children){o.position.multiplyScalar(s);o.scale.multiplyScalar(s)}
    return racine
  }
  function ancre(x,y,z,s,c){
    const tr=(path,r)=>trait(c,path.map(([u,v])=>[x+u*s,y+v*s,z-.012*Math.abs(u)]),r*s,5)
    rond(c,x,y+.095*s,z,.029*s,.013*s,8)
    tr([[0,.067],[0,-.113]],.017)
    tr([[-.055,.042],[.055,.042]],.015)
    tr([[-.118,-.024],[-.086,-.077],[0,-.115],[.086,-.077],[.118,-.024]],.019)
    for(const f of deux)tige(c,[x+f*.102*s,y-.055*s,z],[x+f*.112*s,y-.006*s,z],.033*s,.003*s,4)
  }

  if(type==='mouette'||type==='mouetteRoyale'){
    const reine=type==='mouetteRoyale',gris=0xb9d2dc
    boule(sel,0,.191,-.025,.126,.114,.217,10,6).rotation.x=-.19
    boule(sel,0,.311,.111,.118,.112,.119,10,6)
    trait(gris,[[0,.211,-.151,.06,.044],[0,.218,-.235,.073,.027],[0,.254,-.347,.043,.005]],.01,6,[0,1,0])
    trait(ambre,[[0,.286,.19,.05,.021],[0,.286,.256,.043,.024],[0,.296,.341,.009,.006]],.01,6,[0,1,0])
    trait(or,[[0,.316,.19,.051,.035],[0,.323,.269,.047,.027],[0,.313,.337,.026,.018],[0,.288,.363,.004,.004]],.01,6,[0,1,0])
    for(const f of deux){
      boule(encre,f*.075,.334,.194,.019,.023,.013)
      boule(sel,f*.079,.342,.205,.006,.007,.006,5,3)
      trait(nuit,[[f*.103,.357,.161,.004],[f*.084,.369,.19,.012],[f*.046,.354,.209,.006]],.01,4)
      pivot('Jambe '+(f>0?'G':'D'),f*.048,.137,.004)
      tige(ambre,[f*.048,.146,.004],[f*.053,.024,.021],.013,.009)
      forme(or,[[0,.037,.053,.05,f*.056],[.012,.045,.057,.055,f*.056],[.028,.012,.017,.024,f*.053]],7)
      pivot('Aile '+(f>0?'G':'D'),f*.097,.231,.015)
      trait(gris,[[f*.069,.208,.023,.073,.034],[f*.19,.28,.009,.104,.041],
        [f*.303,.329,-.034,.092,.032],[f*.439,.369,-.137,.041,.013],[f*.503,.378,-.19,.004,.003]],.01,8,[0,1,0])
      for(let j=0;j<4;j++){
        const x=.25-.03*j,z=.031-.049*j
        trait(j>1?gris:nuit,[[f*x,.295,z,.023,.015],[f*(x+.12),.331-.013*j,z-.061,.036,.023],
          [f*(x+.231),.379-.029*j,z-.156,.024,.015],[f*(x+.269),.39-.03*j,z-.196,.002,.003]],.01,6,[0,1,0])
      }
      trait(sel,[[f*.134,.28,.059,.012],[f*.233,.319,.047,.016],[f*.33,.354,-.015,.002]],.01,4)
      base=racine
    }
    if(reine){
      boule(rouge,0,.439,.104,.094,.069,.094,9)
      forme(or,[[.393,.082,.08,.105],[.409,.102,.101,.105],[.433,.1,.098,.105]],12)
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,u=Math.sin(a),v=Math.cos(a)
        trait(or,[[u*.093,.414,.105+v*.093,.018],[u*.107,.466,.105+v*.107,.012],[u*.063,.503,.105+v*.063,.012],[0,.518,.105,.009]],.01,5)
        boule(j%2?bleu:vin,u*.101,.417,.105+v*.101,.011,.014,.011,5,3)
      }
      boule(or,0,.518,.105,.026,.023,.026)
      tige(or,[0,.536,.105],[0,.59,.105],.01)
      tige(or,[-.024,.57,.105],[.024,.57,.105],.009)
    }else{
      trait(sel,[[0,.38,.108,.022],[.013,.427,.068,.018],[.035,.446,.016,.002]])
    }
    return taille(reine?.725:varie([.414,.435,.399]))
  }

  const pirate=type==='corsaire',vert=type==='gobelin',soldat=type==='garde'
  const biere=type==='brasseuse',marche=type==='marchande',femme=biere||marche
  const marin=!pirate&&!vert&&!soldat&&!femme
  const peauC=vert?0xb7d73d:pirate?0xc7774e:varie([0xf19b66,0xb85e3f,0xe68c5b,0x985032])
  const nez=vert?0xff9621:pirate?0xe07a50:varie([0xe2764a,0xb84d34,0xd66a46,0x99392a])
  const poil=pirate?0x663425:vert?0x354118:biere?0xa73a1b:varie([0x512732,0x30202a,0x9c4622,0x271f2c])
  const casaque=pirate?rouge:vert?lait:soldat?0x144570:marche?varie([0x884389,0x187470,0x92395f]):biere?0x107575:bleu
  const bord=pirate?vin:soldat?nuit:biere?0x10425a:marche?0x492656:brun
  const pantalon=vert?brun:pirate?0x885532:fer
  const bottes=vert?tabac:pirate?0x653625:cuir
  for(const f of deux){
    const x=f*.145
    pivot('Jambe '+(f>0?'G':'D'),x,.585,0)
    forme(pantalon,[[.24,.088,.09,0,x],[.425,.127,.123,.01,x],[.628,.134,.139,0,x]],7)
    forme(brun,[[0,.116,.169,.049,x],[.045,.121,.181,.052,x]],8)
    forme(bottes,[[.041,.121,.176,.052,x],[.096,.125,.179,.052,x],
      [.15,.099,.108,-.009,x],[.293,.108,.11,-.012,x]],8)
    forme(vert?ambre:pirate?tabac:brun,[[.232,.119,.122,-.015,x],[.317,.14,.133,-.015,x],[.34,.113,.108,-.014,x]],7)
    if(pirate||soldat){
      tige(brun,[x,.14,-.006],[x,.181,-.006],.107,.11,8)
      boule(or,x,.16,.108,.042,.024,.011,6,3)
    }
    base=racine
  }
  if(femme){
    forme(casaque,[[.258,.377,.305],[.307,.396,.303],[.57,.344,.258],[.783,.239,.181]],12)
    forme(or,[[.297,.398,.307],[.325,.395,.305]],12)
    forme(bord,[[.358,.39,.306],[.387,.383,.3]],12)
  }else{
    forme(bord,[[.498,.307,.236],[.697,.273,.223]],10)
  }
  const torse=marin||femme?lait:pirate?rouge:casaque
  forme(torse,[[.562,.316,.226],[.736,.265,.213],[.938,.315,.24],[1.04,.331,.218],[1.126,.196,.163]],12)
  forme(peauC,[[1.024,.144,.146],[1.311,.156,.155]],8)
  if(pirate||soldat){
    // Parements de l'habit, chemise ouverte et deux longs pans au dos.
    trait(pirate?lait:bleu,[[0,.705,.214,.079,.023],[0,.936,.233,.103,.025],[0,1.099,.19,.142,.025]],.01,6)
    for(const f of deux){
      const a=[[f*.07,.734,.227,.023],[f*.129,.937,.226,.041],[f*.206,.999,.19,.052],[f*.17,1.126,.134,.069]]
      trait(bord,a,.01,6)
      trait(or,a.map(([x,y,z,w])=>[x-f*.022,y,z+w*.9,.014]),.01,5)
      trait(casaque,[[f*.157,.359,-.197,.141,.064],[f*.159,.569,-.147,.156,.1],[f*.114,.739,-.127,.135,.071]],.01,7)
      trait(ambre,[[f*.048,.37,-.222],[f*.044,.527,-.217],[f*.048,.707,-.187]],.012,4)
      for(let j=0;j<3;j++)boule(or,f*(.133+j*.039),.771+j*.089,.203-j*.015,.022,.023,.014,5,3)
    }
  }
  if(marin){
    for(const [y,rx,rz] of [[.779,.29,.225],[.88,.313,.241],[.978,.334,.239]]){
      forme(bleu,[[y,rx,rz],[y+.048,rx+.009,rz+.004]],12)
    }
    forme(rouge,[[1.027,.307,.21],[1.096,.242,.206],[1.149,.202,.191]],10)
    trait(rouge,[[0,1.077,.219,.069,.04],[.053,.998,.263,.034,.023],[.023,.861,.254,.017,.01]],.01,6)
    trait(vin,[[.019,1.021,-.228,.143,.024],[.072,.954,-.264,.078,.031],[.105,.89,-.248,.009,.01]],.01,6)
  }
  if(femme)forme(bord,[[.686,.281,.223],[.751,.282,.227],[.922,.324,.251],[.969,.329,.248]],12)
  if(vert||biere){
    const toile=vert?0xa36025:0x874329
    forme(toile,[[.418,.346,.285,.054],[.49,.348,.283,.052],[.754,.285,.235,.034],[.96,.313,.232,.038]],12)
    forme(ambre,[[.43,.354,.289,.055],[.462,.354,.29,.055]],12)
    for(const f of deux){
      trait(cuir,[[f*.149,.91,.243],[f*.214,1.058,.175],[f*.185,1.119,.053],[f*.185,1.103,-.113],[f*.138,.914,-.192]],.033,5)
      boule(or,f*.152,.935,.248,.028,.027,.014,6,3)
    }
    ancre(0,.762,.287,1.02,or)
  }else{
    forme(brun,[[.599,.321,.251],[.713,.306,.246],[.739,.292,.239]],12)
    forme(cuir,[[.63,.32,.256],[.717,.315,.252]],12)
    trait(or,[[-.079,.631,.263],[-.079,.719,.263],[.079,.719,.263],[.079,.631,.263],[-.086,.631,.263]],.016,5)
    tige(or,[.085,.675,.268],[.012,.675,.268],.011)
    boule(tabac,-.275,.623,.132,.093,.112,.087)
    boule(ambre,-.284,.657,.214,.019,.022,.012,5,3)
  }

  // Les accessoires sont orientés dans la paume et restent solidaires du buste.
  function chope(x,y,z){
    tige(tabac,[x,y,z],[x,y+.225,z],.101,.098,9)
    for(const h of [.014,.175])tige(or,[x,y+h,z],[x,y+h+.038,z],.111,.11,9)
    rond(ambre,x-.107,y+.107,z,.065,.019,8)
    boule(lait,x,y+.23,z,.117,.052,.11)
    for(const f of deux)boule(sel,x+f*.054,y+.235,z+.047,.054,.056,.054,6,3)
    boule(lait,x+.039,y+.19,z+.096,.024,.068,.023,6,3)
  }
  for(const f of deux){
    const actif=f>0&&(vert||biere),hache=f<0&&soldat
    const ep=[f*.288,1.015,0],coude=[f*(actif?.49:.424),actif?.842:.797,actif?.062:.033]
    const poing=actif?[.467,vert?1.066:1.015,.293]:
      hache?[-.478,.868,.271]:marche&&f<0?[-.456,.8,.263]:
      soldat?[.412,.749,.207]:[f*.409,.606,.127]
    const tissu=femme||vert||marin?lait:casaque
    tige(tissu,ep,coude,.134,.109,7)
    boule(tissu,...ep,.14,.117,.128)
    const milieu=(u,v,a)=>u.map((x,j)=>x*(1-a)+v[j]*a)
    tige(pirate||soldat?cuir:peauC,coude,poing,.108,.069,7)
    tige(marin?bleu:pirate?tabac:soldat?acier:lait,milieu(ep,coude,.819),milieu(coude,poing,.197),.136,.122,8)
    if(soldat||pirate){
      boule(fer,f*.328,1.069,0,.158,.095,.15)
      tige(or,[f*.325,1.032,0],[f*.325,1.065,0],.16,.155,9)
      if(pirate)for(let j=-1;j<2;j++)tige(ambre,[f*.408,.95,.077*j],[f*.408,1.044,.077*j],.021,.028,5)
    }
    if(pirate&&f>0){
      boule(fer,...poing,.115,.118,.115,9,5)
      tige(acier,[.41,.63,.123],[.41,.668,.106],.117,.12,10)
      trait(acier,[[.414,.56,.14,.026],[.43,.469,.165,.025],[.498,.405,.206,.025],[.57,.427,.235,.022],[.59,.48,.246,.014],[.574,.53,.249,.003]],.01,6)
    }else{
      const gant=pirate||soldat?cuir:peauC
      boule(gant,...poing,.094,.105,.092)
      boule(gant,poing[0]-.06*f,poing[1]+.029,poing[2]+.057,.043,.058,.042,6,3)
    }
    if(actif)chope(.584,poing[1]-.103,.312)
  }
  if(soldat){
    tige(tabac,[-.485,.031,.279],[-.485,1.806,.279],.029,.025)
    tige(or,[-.485,1.702,.279],[-.485,1.801,.279],.046)
    trait(acier,[[-.485,1.789,.279,.03],[-.485,1.873,.279,.092,.036],[-.485,2.097,.279,.002]],.01,6)
    tige(or,[.421,.745,.253],[.421,.745,.347],.309,.309,14)
    tige(bleu,[.421,.745,.347],[.421,.745,.37],.276,.267,14)
    ancre(.421,.745,.389,1.46,lait)
  }
  if(marche){
    forme(tabac,[[.379,.163,.136,.285,-.449],[.612,.219,.17,.285,-.449]],10)
    forme(ambre,[[.558,.219,.175,.285,-.449],[.614,.227,.178,.285,-.449]],10)
    rond(cuir,-.449,.625,.285,.192,.019,10)
    for(let j=0;j<6;j++){
      const a=j*1.257
      boule([rouge,or,0x91b539][j%3],-.449+(j===5?0:Math.sin(a)*.128),j===5?.698:.635,.285+(j===5?0:Math.cos(a)*.094),.073,.066,.07,6,3)
    }
  }

  // Têtes, profils de nez exagérés, oreilles, mèches et expressions.
  boule(poil,0,1.391,-.063,.292,.293,.255,10,5)
  forme(peauC,[[1.116,.122,.129,.067],[1.171,.214,.187,.055],[1.285,.273,.239,.03],
    [1.451,.282,.241,.021],[1.589,.242,.213],[1.673,.125,.126]],12)
  for(const f of deux){
    if(vert){
      trait(peauC,[[f*.218,1.349,.001,.108,.091],[f*.357,1.37,-.024,.103,.067],
        [f*.473,1.42,-.071,.061,.041],[f*.606,1.495,-.171,.002]],.01,7)
      trait(0x788627,[[f*.261,1.355,.079,.028,.013],[f*.347,1.387,.046,.054,.017],[f*.494,1.443,-.039,.002]],.01,5)
    }else{
      boule(peauC,f*.27,1.335,.02,.062,.083,.045)
      boule(nez,f*.283,1.334,.056,.026,.042,.011,6,3)
    }
    if((pirate||vert||femme)&&f<0)rond(or,vert?-.336:-.293,1.251,.044,vert?.073:.043,.014)
    const oeil=vert?.098:.104
    if(pirate&&f<0){
      boule(encre,-.109,1.399,.255,.094,.082,.047,9,5)
      trait(encre,[[-.271,1.473,.094],[-.116,1.413,.268],[.112,1.528,.239],[.269,1.583,.106]],.017,5)
    }else{
      const x=f*oeil
      boule(sel,x,1.4,.242,vert?.081:.064,vert?.094:.063,.044,8,5)
      boule(encre,x-f*.006,1.397,.279,.033,vert?.054:.044,.02)
      boule(sel,x-.008,1.416,.298,.011,.013,.006,5,3)
    }
    if(!pirate||f>0){
      const y=vert?1.493:1.471
      trait(poil,[[f*.034,y+(femme?.002:-.023),.268,.014],
        [f*.128,y+(f>0?.019:.005),.241,femme?.021:.033],
        [f*.219,y+(femme?-.024:.013),.182,.005]],.01,6)
    }
    if(femme){
      boule(nez,f*.172,1.322,.222,.049,.023,.019,7,3)
      trait(poil,[[f*.061,1.599,.169,.05],[f*.209,1.544,.157,.068],[f*.26,1.41,.128,.047],[f*.245,1.323,.156,.003]],.01,6)
    }
  }
  const barbe=pirate||marin
  if(barbe){
    forme(poil,[[.994,.067,.067,.185],[1.071,.175,.164,.142],[1.208,.26,.23,.085],[1.308,.268,.181,.039]],10)
    for(let j=-2;j<=2;j++){
      const a=Math.abs(j)
      trait(poil,[[j*.083,1.242,.234-.022*a,.063],[j*.087,1.129+.03*a,.273-.031*a,.077],
        [j*.101,.968+.066*a,.222-.04*a,.006]],.01,6)
    }
    boule(nez,0,1.199,.316,.059,.025,.02,6,3)
    for(const f of deux){
      trait(poil,[[f*.012,1.265,.307,.043],[f*.087,1.268,.317,.057],[f*.175,1.233,.271,.049],
        [f*.238,1.255,.217,.024],[f*.258,1.29,.204,.004]],.01,6)
    }
  }else if(vert){
    boule(encre,0,1.226,.255,.135,.075,.033,10,5)
    boule(rouge,0,1.193,.28,.068,.032,.011,7,3)
    for(const f of deux)tige(sel,[f*.089,1.218,.278],[f*.086,1.267,.278],.006,.023,5)
  }else{
    trait(femme?vin:encre,[[-.091,1.243,.248,.005],[0,1.213,.266,.014],[.083,1.245,.252,.005]],.01,5)
  }
  if(vert){
    trait(nez,[[0,1.373,.234,.054],[0,1.338,.306,.071],[0,1.344,.394,.055],[0,1.315,.443,.021]],.01,7,[0,1,0])
  }else boule(nez,0,1.33,.293,barbe?.091:.056,barbe?.079:.049,barbe?.095:.054,8,5)

  if(vert||pirate){
    forme(vin,[[1.48,.296,.258],[1.538,.309,.276]],12)
    forme(rouge,[[1.504,.309,.274],[1.556,.326,.277],[1.657,.27,.249,-.024,-.041],[1.714,.123,.133,-.076,-.086]],12)
    boule(vin,-.242,1.514,-.194,.09,.078,.084)
    trait(rouge,[[-.224,1.517,-.203,.049],[-.356,1.493,-.202,.078,.032],[-.492,1.568,-.246,.009]],.01,6)
    trait(rouge,[[-.241,1.533,-.205,.045],[-.305,1.397,-.239,.075,.031],[-.405,1.23,-.261,.006]],.01,6)
    if(pirate){
      forme(nuit,[[1.558,.318,.288],[1.716,.301,.277],[1.788,.224,.19]],14)
      // Tricorne à trois coins relevés. Le galon suit le bord plissé.
      const p=[],galon=[],n=36
      for(let j=0;j<3;j++)for(let m=0;m<n;m++){
        const a=m*2*Math.PI/n,l=Math.sin(a),h=Math.cos(a)
        const coin=(.5-.5*Math.cos(a*3))**1.8
        const rx=[.305,.379+.148*coin,.355+.209*coin][j]
        const rz=[.269,.321+.067*coin,.303+.104*coin][j]
        const y=[1.58,1.545+.055*coin,1.684+.162*Math.cos(a*3)**4+.037*coin][j]+.041*l
        p.push(rx*l,y,rz*h)
        if(j===2)galon.push([rx*l,y,rz*h])
      }
      // Revers et doublure visibles y compris vus du dessus.
      const rabat=peau(nuit,p,n,false)
      rabat.material=rabat.material.clone()
      rabat.material.side=T.DoubleSide
      trait(or,[...galon,galon[0]],.017,6,[0,1,0])
      boule(ambre,0,1.69,.314,.072,.077,.022,10,4)
      boule(lait,0,1.69,.338,.046,.048,.014,8,4)
      for(const f of deux)boule(encre,f*.018,1.691,.352,.012,.014,.007,6,3)
      trait(lait,[[.283,1.68,-.026,.028],[.359,1.863,-.049,.081,.034],[.511,1.983,-.074,.095,.036],
        [.655,1.978,-.122,.05,.026],[.766,1.916,-.193,.002]],.01,7)
      trait(or,[[.28,1.681,.002],[.352,1.849,-.008],[.493,1.963,-.035],[.625,1.981,-.085,.005]],.012,5)
      for(let j=0;j<3;j++)trait(lait,[[.341+j*.065,1.804+j*.057,-.034,.018],[.44+j*.082,1.772+j*.061,-.055,.005]],.01,5)
      boule(rouge,.313,1.749,.038,.058,.065,.055)
    }
  }else if(soldat){
    forme(fer,[[1.47,.312,.273],[1.548,.323,.29],[1.696,.222,.213],[1.74,.092,.105]],12)
    forme(acier,[[1.49,.364,.326],[1.54,.352,.32],[1.574,.316,.285]],12)
    trait(or,[[0,1.516,.337,.027],[0,1.61,.276,.022],[0,1.744,.075,.026],[0,1.746,-.077,.026],[0,1.614,-.248,.02]],.01,6)
    trait(rouge,[[0,1.727,0,.051],[0,1.841,-.046,.078],[0,1.816,-.212,.079],[0,1.7,-.383,.012]],.01,6,[1,0,0])
  }else if(marin){
    forme(nuit,[[1.491,.294,.258],[1.557,.335,.283],[1.604,.349,.314],[1.682,.256,.234],[1.69,.079,.076]],12)
    forme(lait,[[1.55,.338,.295],[1.605,.355,.318]],12)
    boule(rouge,0,1.723,0,.084,.08,.083)
    boule(or,0,1.541,.299,.033,.036,.016,7,3)
  }else if(biere){
    boule(poil,.066,1.681,-.158,.187,.183,.182,9,5)
    forme(or,[[1.509,.301,.265],[1.569,.311,.273],[1.618,.287,.251]],12)
    boule(ambre,-.22,1.614,.173,.077,.059,.069)
    for(const f of deux)trait(or,[[-.225,1.616,.183,.021],[-.222+.074*f,1.68,.189,.044],[-.219+.115*f,1.719,.202,.002]])
    for(let j=0;j<5;j++)boule(poil,.215+.026*(j%2),1.253-.068*j,.128+j*.038,.071-j*.004,.067,.061,6,3)
    boule(or,.228,.915,.291,.049,.03,.046,6,3)
  }else{
    forme(casaque,[[1.477,.301,.248],[1.543,.359,.289],[1.637,.346,.303,0,.034],[1.71,.263,.226,-.011,.071],[1.736,.108,.146,-.046,.078]],12)
    trait(or,[[-.338,1.56,0,.015],[-.261,1.576,.213],[0,1.522,.297],[.269,1.6,.219],[.332,1.619,.095]],.017,5)
    boule(or,0,1.543,.302,.044,.058,.018)
    boule(bleu,0,1.55,.317,.029,.035,.012)
    trait(casaque,[[-.266,1.573,-.147,.079],[-.211,1.242,-.244,.143,.061],[-.078,.875,-.261,.071,.036],[-.166,.699,-.251,.009]],.01,7)
  }
  if(pirate)return taille(1.87)
  if(vert)return taille(1.38)
  return taille((soldat?2.16:biere?1.765:marche?1.695:1.74)*varie([1,.961,1.031,.988]))
}

// Brise-Lames • comptoirs, cultures et métiers. Mètres, façade +Z.

function paliers(e){
 if(e.id===148)return {A:0,B:3.85,L:e.L-3.85}
 if(e.id===158)return {A:3.96,B:0,L:e.L-3.96}
 if(e.id===149||e.id===151)return {A:3.37,B:2.923,L:e.L-6.293}
 if(!e.radiale||e.id<216)return null
 const r={193:2.79,194:1.41,195:1.39,196:1.68,197:1.81,198:1.59,199:1.24,200:1,
 201:2.62,202:1.53,203:1.81,204:1.42,208:2.619,209:1.496,210:2.427,211:1.812,212:1.19,
 215:1.963,216:1.21,217:2.397,218:2.04,219:1.717,220:1.29,221:.93,
 225:1.33,226:2.063,227:2.092,228:1.914,229:1.72,230:1.22}
 const A=r[e.a]||.6,B=r[e.b]||.6
 return {A,B,L:e.L-A-B}
}
function marcheLocale(e,u){
 const a=e.emmarchement
 if(a){
   const S=a.section,n=S.length-1,d=u*e.L
   if(d<=S[0])return 0
   if(d>=S[n])return 1
   let i=0,k=n
   while(k-i>1){let j=(i+k)>>1;if(d<S[j])k=j;else i=j}
   return (i+(d-S[i])/(S[i+1]-S[i]))/n
 }
 const p=paliers(e)
 return p?Math.max(0,Math.min(1,(e.L*u-p.A)/p.L)):u
}

// Loges sur consoles en dehors des 9 x 9 cases et des deux traverses.

function seuilVoirie(e,s){
 if(!e.seuil)return 0
 return .194*Math.max(0,Math.min(1,(13.1-(e.seuil>0?s:e.L-s))/2.7))
}

const rue=id=>document.getElementById('rue'+id)
const V=T.Vector3,pi=Math.PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angleCourt=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const kit=atelier(T),monde=window.tracesPort,{graph,edges,quartiers}=monde
for(const liste of [graph,monde.stands,monde.specialites,monde.plateaux,monde.monuments,monde.lots])for(const n of liste)n.p=new V(...n.p)
const origines=quartiers.map(q=>graph[q.node].p)
const mondeRue=new T.Scene(),cameraRue=new T.PerspectiveCamera(54,1,.065,480),toileRue=rue('Vue')
const peintre=new T.WebGLRenderer({canvas:toileRue,antialias:true,powerPreference:'high-performance'})
// Netteté de la ville, réglable dans « Image » : auto et moyenne gardent la valeur d'origine.
const nettetes={auto:1.35,0:1,1:1.35,2:1.8,3:2.5}
function reglerNettete(q){peintre.setPixelRatio(Math.min(window.devicePixelRatio,nettetes[q]||1.35));if(q!==undefined&&visiteActive)peintre.setSize(innerWidth,innerHeight,false)}
peintre.setPixelRatio(Math.min(window.devicePixelRatio,1.35))
peintre.shadowMap.enabled=true;peintre.shadowMap.type=T.PCFShadowMap;peintre.shadowMap.autoUpdate=false
const solPort=new T.Group(),personnes=new T.Group(),jalons=new T.Group()
mondeRue.add(solPort,personnes,jalons)
const cielAmbiant=new T.HemisphereLight(0xfff8ea,0xacb9d1,1.64),soleilVille=new T.DirectionalLight(0xffedd5,2.18),refletVille=new T.DirectionalLight(0xffde9d,.7)
refletVille.position.set(-14,12,9)
mondeRue.add(cielAmbiant,soleilVille,soleilVille.target,refletVille)
soleilVille.castShadow=true;soleilVille.shadow.mapSize.set(2048,2048)
Object.assign(soleilVille.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:155})
soleilVille.shadow.camera.updateProjectionMatrix();soleilVille.shadow.normalBias=.036;soleilVille.shadow.bias=-.00027;soleilVille.shadow.radius=1.5
const ancienSoleil=new V(900,900,900)
function soleilAu(p,force=false){
 if(!force&&ancienSoleil.distanceTo(p)<13)return
 ancienSoleil.copy(p);soleilVille.target.position.copy(p);soleilVille.position.copy(p).add(new V(35,63,-39))
 peintre.shadowMap.needsUpdate=true
}
mondeRue.fog=new T.Fog(0x9edce4,36,142)
mondeRue.background=new T.Color(0x85d4ef)
const airPort=new T.Mesh(new T.SphereGeometry(356,40,26),new T.ShaderMaterial({depthWrite:false,side:T.BackSide,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;
 float alea(vec2 p){return fract(sin(dot(mod(p,89.),vec2(34.56,48.15)))*42412.413);}
 float bruit(vec2 p){vec2 b=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(alea(b),alea(b+vec2(1,0)),a.x),mix(alea(b+vec2(0,1)),alea(b+1.),a.x),a.y);}
 void main(){vec3 v=normalize(d);float h=max(0.,v.y);
 vec3 c=mix(vec3(.64,.89,1.),vec3(.025,.40,.86),smoothstep(.0,.48,h));c=mix(c,vec3(.012,.19,.54),smoothstep(.37,1.,h));
 vec2 p=v.xz/(h+.026)*1.61;float a=bruit(p)*.65+bruit(p*2.7)*.25+bruit(p*8.)*.1;
 c=mix(c,mix(vec3(.72,.88,.98),vec3(1.,.992,.94),smoothstep(.60,.73,a)),smoothstep(.59,.62,a)*smoothstep(.0,.125,h));
 if(v.y<0.){float r=-v.y;vec2 q=v.xz/(r+.005)*4.;float k=bruit(q)*.6+bruit(q*3.1)*.4;c=mix(vec3(.12,.48,.66),vec3(.018,.28,.40),smoothstep(0.,.39,r));c+=vec3(.35,.47,.51)*smoothstep(.69,.75,k);c=mix(vec3(.53,.82,.92),c,smoothstep(0.,.031,r));}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
mondeRue.add(airPort)
const vuePort={value:new V()},masqueVille={value:1},centreCoupe={value:new V()},coeffCoupe={value:new V()}
// Ajoure seulement les fragments de premier plan qui passeraient devant le groupe.
function materiauVille(cote){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:cote,roughness:.89})
 m.onBeforeCompile=code=>{
  Object.assign(code.uniforms,{vuePort,masqueVille,centreCoupe,coeffCoupe})
  code.vertexShader='varying vec3 vPort;\n'+code.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vPort=(modelMatrix*vec4(transformed,1.)).xyz;')
  code.fragmentShader='varying vec3 vPort; uniform vec3 vuePort;uniform float masqueVille;uniform vec3 centreCoupe, coeffCoupe;\n'+code.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   if(masqueVille<.5){
     vec2 e=abs(vPort.xz-vec2(4.));
     if(max(e.x,e.y)<4.497)discard;
     // Au premier plan ne retirer que les volumes entre l'objectif et le terrain.
     vec3 axe=cameraPosition-vec3(4.,.30,4.);
     float dist=max(.01,length(axe.xz));
     float avant=dot(vPort.xz-4.,axe.xz/dist);
     float hauteur=vPort.y;
     if(hauteur>.32 && avant>max(4.85,dist*.765))discard;
     if(hauteur>.64 && avant>2.9){
       vec2 proj=vPort.xz+(vPort.xz-cameraPosition.xz)*max(0.,hauteur+.01)/max(.01,cameraPosition.y-hauteur);
       float bord=max(abs(proj.x-4.),abs(proj.y-4.));
       float bordure=smoothstep(4.59,4.91,bord);
       float point=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
       if(hauteur>cameraPosition.y-.04 || bordure<point || bord<4.541)discard;
     }
   }else{
     if(coeffCoupe.z>.5){
       vec2 d=vPort.xz-centreCoupe.xz;
       vec2 l=vec2(dot(d,coeffCoupe.xy),dot(d,vec2(-coeffCoupe.y,coeffCoupe.x)));
       if(max(abs(l.x),abs(l.y))<7.15)discard;
     }
     vec3 axe=vuePort-cameraPosition, de=vPort-cameraPosition;
     float f=dot(de,axe)/max(.01,dot(axe,axe));
     float r=length(de-axe*f);
     if(f<.95&&vPort.y>vuePort.y-.77){
       float dither=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
       if(dither>smoothstep(1.45+f*.42,2.03+f*.42,r)||length(de)<1.07)discard;
     }
   }`)
  code.fragmentShader=code.fragmentShader.replace('#include <opaque_fragment>',`
   if(masqueVille<.5){
     float d=length(vPort.xz-vec2(4.));
     float lointain=smoothstep(8.,29.,d);
     outgoingLight=mix(outgoingLight*.89,vec3(.39,.61,.69),lointain*.41);
   }
   #include <opaque_fragment>`)
 }
 return m
}
const lotsPort=new Map(),matierePort=[0,1,2].map(materiauVille)
async function chargerLot(id){
 if(lotsPort.has(id))return lotsPort.get(id)
 const envoi=(async()=>{
   if(!window.chargePort[id])await librairiePort('rues/'+id+'.js')
   let [entete,chaine]=window.chargePort[id];delete window.chargePort[id]
   let b=await extrairePort(chaine).arrayBuffer()
   const lot=new T.Group()
   lot.name=id
   for(const [nom,n,i,c,ombre,cote,o] of entete){
    const g=new T.BufferGeometry(),indices=new Uint32Array(b,o+12*n,i)
    for(let j=1;j<i;j++)indices[j]+=indices[j-1]
    const p=new Float32Array(new Int16Array(b,o,3*n)),fin=new Int8Array(b,o+12*n+i*4,n)
    for(let k=0;k<n;k++)p[k*3+1]+=fin[k]*.01
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o+n*6,n*3),3,true))
    g.setAttribute('color',new T.BufferAttribute(new Uint8Array(b,o+n*9,n*3),3,true))
    g.setIndex(new T.BufferAttribute(indices,1))
    const m=new T.Mesh(g,matierePort[cote]);m.name=nom
    m.position.set(80,200,4);m.scale.setScalar(.01)
    m.receiveShadow=true;m.userData.ombreRue=!!ombre;m.castShadow=!!ombre&&masqueVille.value>0;m.userData.sansAO=false;m.matrixAutoUpdate=false;m.updateMatrix()
    lot.add(m)
   }
   solPort.add(lot);peintre.shadowMap.needsUpdate=true
   return lot
 })()
 lotsPort.set(id,envoi);return envoi
}
function tailleEcran(){
 cameraRue.aspect=innerWidth/innerHeight;cameraRue.updateProjectionMatrix()
 peintre.setSize(innerWidth,innerHeight,false)
}
tailleEcran();addEventListener('resize',tailleEcran)
const modelesPort={}
function fabriquer(type,i=0){
 const cle=type+'-'+i
 if(!modelesPort[cle]){
  const perso=figurine(T,type,i)
  const {forme,boule,cyl,box,groupe}=kit
  if(type==='marin'){
   const bleu=0x433678, or=0xffbd3f, parme=0x7960be
   const ch=groupe(perso,0,1.615,0);ch.rotation.z=.08
   cyl(ch,0,0,0,.532,.067,bleu)
   forme(ch,new T.CylinderGeometry(.104,.354,.5,12),parme,0,.273,0)
   forme(ch,new T.CylinderGeometry(.287,.321,.082,12),or,0,.137,0)
   forme(ch,new T.ConeGeometry(.124,.226,12),bleu,-.064,.568,0).rotation.z=.73
   boule(ch,-.13,.651,0,.062,.062,.062,or)
   forme(perso,new T.CylinderGeometry(.235,.4,.742,9),bleu,0,.722,-.133).scale.z=.76
   forme(perso,new T.CylinderGeometry(.4,.407,.056,9),or,0,.365,-.133).scale.z=.76
   boule(perso,0,.733,-.431,.085,.134,.033,or)
   cyl(perso,-.487,.815,.18,.039,1.577,0x793f2c)
   cyl(perso,-.487,1.549,.18,.087,.164,or)
   forme(perso,new T.OctahedronGeometry(.137),0x51e9fd,-.487,1.757,.18).scale.y=1.48
  }
  if(type==='gobelin'){
   const teinte=[0xbd3c2b,0x315e80,0x734181][i%3]
   for(const c of [-1,1])boule(perso,c*.268,.676,0,.141,.129,.19,teinte)
   const bonnet=groupe(perso,0,1.302,-.057)
   boule(bonnet,0,0,0,.282,.112,.257,teinte)
   if(i===1)forme(bonnet,new T.ConeGeometry(.072,.18,7),0xe8c06b,0,.17,0)
   else if(i===2)boule(bonnet,.102,.136,-.026,.061,.17,.082,0xff963a).rotation.z=-.49
  }
  modelesPort[cle]=kit.fusion(perso,type,['Jambe G','Jambe D'])
 }
 const obj=modelesPort[cle].clone()
 obj.traverse(o=>{o.castShadow=false})
 return obj
}
const rondPort=new T.CircleGeometry(1,28).rotateX(-pi/2)
function marcheur(type,i){
 const pivot=new T.Group(),corps=fabriquer(type,i)
 const ombre=new T.Mesh(rondPort,new T.MeshBasicMaterial({transparent:true,opacity:.32,color:0x351e11,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}))
 ombre.scale.set(.55,1,.42);ombre.position.y=.056
 pivot.add(ombre,corps)
 personnes.add(pivot)
 return {pivot,corps,ombre,jambes:['G','D'].map(k=>corps.getObjectByName('Jambe '+k)),phase:0}
}
function animerPas(a,p,cap,course,bond,dt){
 const d=a.pivot.position.distanceTo(p);a.pivot.position.copy(p)
 if(course&&d<1)a.phase+=d*2.87
 a.pivot.rotation.y+=angleCourt(a.pivot.rotation.y,cap)*(1-Math.exp(-dt*17))
 a.corps.position.y=bond+(course?.081*Math.abs(Math.sin(a.phase)):.009*Math.sin(performance.now()*.003))
 a.jambes.forEach((v,i)=>{if(v)v.rotation.x=course?Math.sin(a.phase)*(i?.51:-.51):0})
 a.corps.rotation.z=course?.035*Math.sin(a.phase):0
 a.ombre.material.opacity=.32-bond*.15
}


// Reprise des deux yeux de la Grande Place, dans leur repère en mètres.
function yeuxDuPort(T,bernard){
 const {sin,cos,PI}=Math,haut=new T.Vector3(0,1,0),V=T.Vector3
 const c=new V()
 const yeux=new T.Group();yeux.name='Bernard • le guetteur';bernard.add(yeux)
 const mat=(color,r=.64)=>new T.MeshStandardMaterial({color,roughness:r,side:T.DoubleSide})
 const encre=new T.MeshBasicMaterial({color:0x381320,side:T.BackSide}),orange=mat(0xe6420c),feu=mat(0xff7416),miel=mat(0xffad33),blanc=mat(0xffefbf),noir=mat(0x1e1323),ambre=mat(0x743112)
 blanc.emissive=new T.Color(0xffedb5);blanc.emissiveIntensity=.451
 function ajout(parent,geo,m,x=0,y=0,z=0){
  const objet=new T.Mesh(geo,m);objet.position.set(x,y,z);parent.add(objet);return objet
 }
 function boule(g,m,x,y,z,r,h,d){
  const b=ajout(g,new T.SphereGeometry(1,40,28),m,x,y,z);b.scale.set(r,h,d);return b
 }
 function oeil(s){
  const o=new T.Group();yeux.add(o);o.name='Œil '+(s===1?'côté cloche':'côté phare')
  const racine=new V(s===1?-141:-140,118,s===1?18:-29)
  const tube=new T.BufferGeometry(),nt=26,nr=24,points=new T.BufferAttribute(new Float32Array((nt+1)*nr*3),3),tri=[],teintes=[]
  for(let i=0;i<=nt;i++)for(let j=0;j<nr;j++){
   const k=i*nr+j,m=i*nr+(j+1)%nr
   if(i<nt)tri.push(k,m,k+nr,m,m+nr,k+nr)
   const teinte=new T.Color(0xf55509).lerp(new T.Color(0xff9320),.5+.43*cos(j*PI*2/nr)).multiplyScalar(i===3||i===23?.65:1)
   teintes.push(teinte.r,teinte.g,teinte.b)
  }
  tube.setIndex(tri);tube.setAttribute('position',points);tube.setAttribute('color',new T.Float32BufferAttribute(teintes,3))
  const tige=ajout(yeux,tube,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));tige.frustumCulled=false
  const tete=new T.Group();o.add(tete)
  boule(tete,encre,0,0,0,22.64,22.64,22.64)
  boule(tete,orange,0,0,0,22,22,22)
  boule(tete,blanc,0,0,5.9,20.44,20.44,20.44)
  const cerne=ajout(tete,new T.TorusGeometry(20.13,.86,9,64),ambre,0,0,9.23)
  ajout(tete,new T.TorusGeometry(20.29,.49,9,64),miel,0,0,9.23)
  const iris=new T.Group();tete.add(iris);iris.position.z=5.9
  boule(iris,noir,0,0,20.235,2.661,3.86,.951)
  boule(iris,new T.MeshBasicMaterial({color:0xfff9ce}),.71,1.214,21,.551,.67,.242)
  const lid=new T.Group();lid.position.z=5.9;tete.add(lid)
  const cap=ajout(lid,new T.SphereGeometry(21.33,48,20,0,2*PI,0,PI/2),feu)
  cap.scale.z=1.008
  ajout(lid,new T.TorusGeometry(21.09,.73,8,56),ambre).rotation.x=PI/2
  ajout(lid,new T.TorusGeometry(21.15,.465,8,56),miel,0,.794,0).rotation.x=PI/2
  for(let j=0;j<16;j++){
   let a=j*2.381,b=.32+.64*Math.abs(sin(j*2.34)),r=Math.sqrt(1-b*b)
   boule(tete,j%2?feu:miel,21.84*r*Math.cos(a),21.84*b,-21.84*r*Math.abs(Math.sin(a)),.63,.43,.58)
  }
  const pos=new V(),axe=new V(),v=new V(),w=new V()
  let prev=-1
  function courbe(t){
    const cible=o.position
    pos.copy(racine).lerp(cible,t)
    pos.x-=Math.sin(t*PI)*11.5;pos.z+=s*3*sin(t*PI)
    axe.subVectors(cible,racine);axe.x-=PI*11.5*Math.cos(t*PI);axe.z+=s*3*PI*cos(t*PI)
    axe.normalize();v.set(0,0,1).cross(axe).normalize();w.crossVectors(axe,v)
  }
  function geste(t,h,but,clignement){
   const f=Math.min(1,Math.max(0,h*(s>0?1.014:1.034)-(s>0?.014:.034)))
   o.position.set(-181+36*f, (s>0?171:177)+(s>0?121:119)*f+1.07*sin(t*1.12+s),s>0?20+11.5*f:-32+8.5*f)
   const dx=but.x-o.position.x,dz=but.z-o.position.z
   const yaw=Math.atan2(dx,dz),inclinaison=Math.atan2(o.position.y-but.y,Math.hypot(dx,dz))
   // Au début de la montée Bernard se retourne. Les deux yeux se décalent de quelques images.
   const a=Math.min(1,Math.max(0,1.86*f))
   tete.rotation.set(.26*(1-a)+inclinaison*a,-PI/2+(yaw+PI/2)*a,.052*s,'YXZ')
   iris.rotation.set(.51*(1-f)+f*(.242+.001*(but.x-80)+.055*sin(t*1.32+s*.3)),s*.043-.001*(but.z-4)*f+.022*Math.sin(.84*t+.33*s),0)
   lid.rotation.x=.38-.68*f+clignement*1.76
   if(Math.abs(prev-o.position.y)<.06)return
   prev=o.position.y
   for(let i=0;i<=nt;i++){
    const u=i/nt
    courbe(u)
    const r=5.11+5.52*Math.exp(-u*10)+10.26*Math.pow(u,6)+.39*Math.cos(u*11)
    for(let j=0;j<nr;j++){
     let angle=j*2*PI/nr
     c.copy(pos).addScaledVector(v,r*cos(angle)).addScaledVector(w,r*sin(angle))
     points.setXYZ(i*nr+j,c.x,c.y,c.z)
    }
   }
   points.needsUpdate=true;tube.computeVertexNormals()
  }
  return {o,geste}
 }
 const a=oeil(1),b=oeil(-1)
 yeux.traverse(o=>{if(o.isMesh){o.material.fog=false;o.userData.sansAO=true}})
 return {a,b,animer(t,h,but){
  const clignement=Math.pow(Math.max(0,Math.cos((t+1.8)*.986)),156)
  a.geste(t,h,but,clignement);b.geste(t,h,but,clignement)
 }}
}
const vigiePort=yeuxDuPort(T,solPort)
function guetter(t){
 const h=.614+.028*Math.sin(t*.66)+.042*Math.pow(Math.max(0,Math.sin(.36*t)),4)
 vigiePort.animer(t,h,positionRue)
}

const encombrements=(monde.stands||[]).map(o=>({
  p:o.p,u:Math.cos(o.a),v:Math.sin(o.a),w:o.w/2+.34,d:o.d/2+.34,visite:o.visite
}))
{
 const p=monde.specialites[0]
 encombrements.push({p:p.p,u:Math.cos(p.a),v:Math.sin(p.a),w:1.591,d:1.299})
}
// Réserver en dehors du plateau le volume des ateliers de bord et des bacs.
for(const t of monde.plateaux)for(const s of [-1,1]){
 const obstacle=(x,z,w,d)=>{
   const p=t.p.clone().add(new V(x,0,z).applyAxisAngle(new V(0,1,0),t.angle))
   encombrements.push({p,u:Math.cos(t.angle),v:Math.sin(t.angle),w,d})
 }
 obstacle(s*5.40,-8.60,1.774,.875)
 obstacle(s*8.75,-6.018,.57,1.011)
 for(let cote of [-1,1])obstacle(s*7.718,cote*7.73,.455,.456)
}
for(const m of monde.monuments)if(m.q===8){
 const a=m.angle,u=Math.cos(a),v=Math.sin(a)
 if(m.nom==='phare'){
    encombrements.push({p:m.p,r:5.82})
    encombrements.push({p:m.p.clone().add(new V(v*6.86,0,u*6.86)),u,v,w:1.93,d:2.33})
 }else encombrements.push({p:m.p,u,v,w:5.66,d:4.04})
}
for(let i of [15,33,45])encombrements.push({p:new V(80-16.6*Math.cos(i*pi/24),237.72,4+16.6*.9*Math.sin(i*pi/24)),r:3.1})
function occupe(x,z,X=x,Z=z){
 const vx=X-x,vz=Z-z
 for(const o of encombrements){
   const dx=x-o.p.x,dz=z-o.p.z
   if(o.r){
     const t=clamp(-(dx*vx+dz*vz)/(vx*vx+vz*vz||1),0,1)
     if((dx+t*vx)**2+(dz+t*vz)**2<o.r*o.r)return o
     continue
   }
   const a=o.u*dx-o.v*dz,b=o.v*dx+o.u*dz
   if(Math.abs(a)<=o.w&&Math.abs(b)<=o.d)return o
   if(!vx&&!vz)continue
   const u=vx*o.u-vz*o.v,v=vx*o.v+vz*o.u
   if(Math.abs(u)<1e-8&&Math.abs(a)>o.w||Math.abs(v)<1e-8&&Math.abs(b)>o.d)continue
   const m=Math.abs(u)>1e-8?(-o.w-a)/u:0,n=Math.abs(u)>1e-8?(o.w-a)/u:1
   const p=Math.abs(v)>1e-8?(-o.d-b)/v:0,q=Math.abs(v)>1e-8?(o.d-b)/v:1
   if(Math.max(0,Math.min(m,n),Math.min(p,q))<=Math.min(1,Math.max(m,n),Math.max(p,q)))return o
 }
 return null
}
function arrivee(x,z,ecart=0){
 if(occupe(x,z))return null
 let res=null,dis=Infinity
 for(let q=0;q<9;q++){
  const p=origines[q],dx=x-p.x,dz=z-p.z,a=Math.atan2(p.x-80,p.z-4),u=Math.cos(a),v=Math.sin(a)
  let d=q===8?Math.hypot(dx,dz)-18.86:Math.max(Math.abs(u*dx-v*dz),Math.abs(v*dx+u*dz))-9.07
  if(q!==8){
    const l=u*dx-v*dz,f=v*dx+u*dz
    // Les ouvertures gardent les bords, les étals et les piliers hors du passage.
    if(q===0&&f>9.032&&f<13.96&&l>-7.51&&l<-.96&&!(Math.abs(l+4.25)<1.583&&Math.abs(f-11.86)<1.29))
      return {x,z,y:p.y+.266,q,id:quartiers[q].node}
    if(q>=5&&Math.abs(l)<1.21&&f>9.022&&f<10.667)return {x,z,y:p.y+.216,q,id:quartiers[q].node}
  }
  if(d<=0){
   return {x,z,y:p.y+(q===8?.265:.223),q,id:quartiers[q].node}
  }
 }
 for(const e of edges){
   if(e.place)continue
   let a=graph[e.a],p=a.p,u=clamp(((x-p.x)*e.dx+(z-p.z)*e.dz)/(e.L*e.L),0,1),ax=p.x+u*e.dx,az=p.z+u*e.dz
   let r=Math.hypot(ax-x,az-z)
   if(r>e.w-.32+ecart||r>=dis)continue
   let b=graph[e.b],n=u>.5?b:a
   let h=p.y+e.dh*marcheLocale(e,u)+seuilVoirie(e,u*e.L)
   if(e.emmarchement){
    const nb=e.emmarchement.section.length-1,giron=marcheLocale(e,u);h=p.y+(giron===0?0:giron===1?e.dh:(Math.min(nb-1,Math.floor(giron*nb))+.5)/nb*e.dh)
   }
   res={x:r>e.w-.32?ax:x,z:r>e.w-.32?az:z,y:h+.029,q:n.q,id:n.id,e:e.id,u};dis=r
 }
 // Les bords de paliers font la jonction physique entre la rampe et la place.
 if(!res)for(let q=0;q<9;q++){
   const p=origines[q],dx=x-p.x,dz=z-p.z,a=Math.atan2(p.x-80,p.z-4),u=Math.cos(a),v=Math.sin(a)
   if((q===8?Math.hypot(dx,dz)<19.48:Math.max(Math.abs(u*dx-v*dz),Math.abs(v*dx+u*dz))<9.43))return {x,z,y:p.y+.22,q,id:quartiers[q].node}
 }
 return res
}

const groupesRue=[marcheur('corsaire',0),marcheur('garde',1),marcheur('marin',2)]
const touchesRue=new Set(),mancheRue={x:0,y:0}
const pasRue={p:new V(),az:pi/2,cap:-pi/2,haut:0,v:0,portee:7.95,inclinaison:.30,marche:0,camera:0,route:[],phase:0}
const {p:positionRue}=pasRue
let quartierRue=8,visiteActive=true,etatRue='rue',fenetreRue=false,derniereImage=0,appuiRue=null,episode=null
function sensLieu(q){const a=origines[q];return q===8?new V(-1,0,0):new V(80-a.x,0,4-a.z).normalize()}
function pointLocal(q,dist,cote=0){
 const u=sensLieu(q),a=origines[q]
 const x=a.x+u.x*dist+u.z*cote,z=a.z+u.z*dist-u.x*cote,h=arrivee(x,z)
 return h?new V(x,h.y,z):null
}
function grilleProche(p){
 const h=arrivee(p.x,p.z)
 if(h&&h.q===8)return 8
 if(h&&h.q!==undefined)return h.q
 let q=0,r=Infinity
 for(let i=0;i<9;i++){let d=p.distanceTo(origines[i]);if(d<r){q=i;r=d}}
 return q
}
function departQuartier(q){
 const p=pointLocal(q,q===8?-7:-2.3)||pointLocal(q,0)
 if(!p)throw Error('Pas de sol pour '+q)
 positionRue.copy(p)
 const u=sensLieu(q)
 const a=pasRue.az=Math.atan2(-u.x,-u.z);pasRue.cap=pi+a;pasRue.inclinaison=.30;pasRue.portee=7.95
 pasRue.v=pasRue.haut=pasRue.marche=0
 pasRue.route=[]
 for(let i=0;i<54;i++){
  const d=i*.087,t=arrivee(p.x-d*u.x,p.z-d*u.z)
  if(t)pasRue.route.push({p:new V(t.x,t.y,t.z),dist:-d,h:0,cap:pasRue.cap})
 }
 for(const a of groupesRue)a.pivot.rotation.y=pasRue.cap
 enDanger=-1;immunite=0;distanceRouge=0
 quartierRue=q;mettreLieu(q);soleilAu(p,true)
 avancerRue(0);viserRue(0,true)
}
function interrompreClavier(){touchesRue.clear();mancheRue.x=mancheRue.y=0;appuiRue=null}
function sauterPort(){if(!fenetreRue&&etatRue==='rue'&&pasRue.haut===0&&pasRue.v===0)pasRue.v=5.1}
function suivreFile(d){
 const h=pasRue.route
 if(h.length===0)return {p:positionRue,h:0,cap:pasRue.cap}
 const s=pasRue.marche-d
 for(let i=1;i<h.length;i++){
   const a=h[i-1],b=h[i]
   if(b.dist<=s){
    const t=clamp((s-b.dist)/Math.max(.0001,a.dist-b.dist),0,1)
    return {p:b.p.clone().lerp(a.p,t),h:b.h+(a.h-b.h)*t,cap:b.cap+t*angleCourt(b.cap,a.cap)}
   }
 }
 return h[h.length-1]
}
function avancerRue(dt){
 const key=(...keys)=>Number(keys.some(k=>touchesRue.has(k)))
 const dx=mancheRue.x+key('d','arrowright')-key('q','a','arrowleft'),dz=mancheRue.y+key('s','arrowdown')-key('z','w','arrowup')
 const n=Math.hypot(dx,dz),p=pasRue.p,az=pasRue.az
 let ux=dx*Math.cos(az)+dz*Math.sin(az),uz=dz*Math.cos(az)-dx*Math.sin(az)
 const allure=(key('shift')?10.3:5.95)*dt
 const precedent=p.clone()
 if(n>.01){
  const steps=Math.max(1,Math.ceil(allure/.115))
  const sx=ux*allure/(Math.max(1,n)*steps),sz=uz*allure/(Math.max(1,n)*steps)
  pasRue.cap=Math.atan2(ux,uz)
  for(let i=0;i<steps;i++){
   let ok=false
   for(const [x,z]of [[sx,sz],[sx,0],[0,sz]]){
    if(!x&&!z)continue
    const h=arrivee(p.x+x,p.z+z)
    if(!h||Math.abs(h.y-p.y)>.58)continue
    if(h.q!==quartierRue)mettreLieu(h.q)
    p.set(h.x,h.y,h.z);ok=true;break
   }
   if(!ok)break
  }
 }
 const d=Math.hypot(p.x-precedent.x,p.z-precedent.z)
 pasRue.haut=Math.max(0,pasRue.haut+pasRue.v*dt-6.55*dt*dt)
 pasRue.v=pasRue.haut?pasRue.v-13.1*dt:0
 pasRue.marche+=d
 if(d>.00001&&(pasRue.marche-(pasRue.route[0]?.dist||0)>.058)){
  pasRue.route.unshift({p:p.clone(),dist:pasRue.marche,h:pasRue.haut,cap:pasRue.cap})
  while(pasRue.route.length>2&&pasRue.marche-pasRue.route.at(-1).dist>6.2)pasRue.route.pop()
 }
 animerPas(groupesRue[0],p,pasRue.cap,d>.00001,pasRue.haut,dt)
 for(let i=1;i<3;i++){
  const v=suivreFile(i===1?1.56:2.41),a=groupesRue[i]
  const cote=(i===1?1:-1)*1.13
  const auBord=r=>arrivee(v.p.x+Math.cos(v.cap)*r,v.p.z-Math.sin(v.cap)*r)
  const bord=auBord(cote),large=bord&&Math.abs(bord.y-v.p.y)<.41
  const dec=large?cote:0
  a.ecart=dt?(a.ecart||0)+(dec-(a.ecart||0))*(1-Math.exp(-dt*7)):dec
  const h=auBord(a.ecart)
  const lieu=h&&Math.abs(h.y-v.p.y)<.48?new V(h.x,h.y,h.z):v.p
  animerPas(a,lieu,v.cap,d>.00001,v.h,dt)
 }
 if(d>.00001)risqueRue(d)
}
function viserRue(dt,instant=false){
 const p=positionRue
 const t=instant?1:1-Math.exp(-dt*13)
 const surpriseEnCours=etatRue==='alerte'
 const cible=p.clone();cible.y+=1.02+pasRue.haut*.34
 if(surpriseEnCours){
  cible.addScaledVector(new V(Math.sin(pasRue.az),0,Math.cos(pasRue.az)),-1.34)
  cible.y+=.36+clamp((hostiles[1].pivot.position.y-p.y)*.5,-1.34,1.34)
 }
 vuePort.value.lerp(cible,t)
 const az=pasRue.az,r=(surpriseEnCours?8.21:pasRue.portee)*(cameraRue.aspect<.87?1.22:1)
 // Garder le groupe dans le cadre quand le joueur descend une volée.
 const dx=Math.sin(az),dz=Math.cos(az),k=Math.min(6.6,r*.81)
 const ar=arrivee(p.x+k*dx,p.z+k*dz),av=arrivee(p.x-3.8*dx,p.z-3.8*dz)
 const pente=Math.max(0,Math.atan2((ar?.y??p.y)-p.y,k),Math.atan2(p.y-(av?.y??p.y),3.8))
 const cibleIncl=clamp((surpriseEnCours?.254:pasRue.inclinaison)+pente*.92,.058,1.31)
 pasRue.camera+=(cibleIncl-pasRue.camera)*(instant?1:1-Math.exp(-dt*11))
 const incl=pasRue.camera
 const dir=new V(Math.cos(incl)*Math.sin(az),Math.sin(incl),Math.cos(incl)*Math.cos(az))
 cameraRue.position.copy(vuePort.value).addScaledVector(dir,r)
 cameraRue.lookAt(vuePort.value)
 airPort.position.copy(cameraRue.position)
 soleilAu(p)
}
function cadreRue(t){
 if(!visiteActive)return
 const dt=clamp((t-derniereImage)*.001,0,.068);derniereImage=t
 if(filmOuvert){requestAnimationFrame(cadreRue);return}
 if(etatRue==='rue'&&!fenetreRue)avancerRue(dt)
 if(trajetPlace)travelling(t)
 else if(etatRue==='menu')viserMenu(t)
 else{
  if(etatRue==='alerte')jouerEmbuscade(t)
  viserRue(dt);glisserVersRue();radarRue(t);animerJalons(t)
 }
 suivreEquipe(dt,t*.001)
 guetter(t*.001)
 peintre.render(mondeRue,cameraRue)
 if(trajetPlace?.dernier)trajetPlace.fin()
 requestAnimationFrame(cadreRue)
}


// Motifs extraits de vignette() des Parvis. Même sens que les emplacements de la carte.
function ecussonDePlace(g,q){
 const {V,box,cyl,barre,forme,groupe,boule,faces}=kit
 const colors=[0x963c2b,0x23665f,0x20486b,0x276d75,0x903d28,0x596829,0x266447,0x69412d,0x19506a]
 const c=colors[q],l=0xffdda0,b=0xd49547
 // Une bordure modulaire et un motif en pierre incrusté, hauteur max. 15 mm.
 const pave=(x,z,w,d,col,a=0,y=.225)=>box(g,x,y,z,w,.006,d,col,a)
 const disc=(r,y,col,n=48)=>forme(g,new T.CylinderGeometry(r,r,.003,n),col,0,y,0)
 disc(2.94,.222,c);disc(2.806,.225,b);disc(2.666,.228,0xf6d391);disc(2.274,.231,c);disc(2.139,.234,0xecc688)
 for(let i=0;i<32;i++){
   let a=i*Math.PI/16
   pave(2.48*Math.sin(a),2.48*Math.cos(a),.22,.22,i%4?b:c,a+.785,.233)
 }
 const t=(x,z)=>[x*.98,.237,z*.98],shape=(p,col=c,y=.237)=>{
   let a=[]
   for(let i=1;i<p.length-1;i++)a.push(...[p[0],p[i],p[i+1]].map(([x,z])=>[x,y,z]))
   faces(g,a,col)
 }
 const line=(a,d,r=.12,col=c)=>pave((a[0]+d[0])/2,(a[1]+d[1])/2,r,Math.hypot(d[0]-a[0],d[1]-a[1])+r*.46,col,Math.atan2(d[0]-a[0],d[1]-a[1]),.239)
 function round(x,z,r,col=c,n=20,y=.239){forme(g,new T.CylinderGeometry(r,r,.003,n),col,x,y,z)}
 if(q===0){
    round(-.72,.03,.69);round(-.72,.03,.439,0xecc688,16,.242)
    pave(.26,-.1,1.41,1.98,c,0,.244)
    for(let x of [-.14,.24,.62])pave(x,-.1,.087,1.53,b,0,.249)
    for(let i=0;i<5;i++)round(-.368+i*.31,.89,.357,l,8,.254)
 }else if(q===1){
    for(let i=0;i<10;i++){
     let a=i*Math.PI/5;line([0,0],[1.61*Math.sin(a),1.61*Math.cos(a)],.155)
     pave(1.46*Math.sin(a),1.46*Math.cos(a),.62,.35,c,a+.31,.239)
    }
    round(0,0,.51);round(0,0,.25,l,12,.245)
 }else if(q===2){
    round(0,1.29,.41);round(0,1.29,.22,l,12,.244)
    line([0,-1.34],[0,1.02],.224);line([-.91,.54],[.91,.54],.181)
    for(let k of [-1,1]){line([0,-1.32],[k*.98,-.84],.23);shape([[k*.565,-.831],[k*1.41,-.14],[k*1.28,-1.01]])}
 }else if(q===3){
    shape([[-1.4,0],[-.44,.792],[.56,.441],[1.12,0],[.56,-.44],[-.44,-.792]])
    shape([[.61,0],[1.48,.751],[1.48,-.751]]);round(-.75,.113,.168,l,8,.244)
    for(let i=0;i<3;i++)pave(-.25+i*.26,0,.086,.76-i*.17,l,.166,.243)
 }else if(q===4){
    for(const i of [-1,1]){line([-.92*i,-1.097],[.73*i,.925],.213);pave(.79*i,.974,1.245,.49,c,.647*i,.239)}
 }else if(q===5){
    for(let k of [-1,1])round(.464*k,-.22,.863,c,11)
    line([0,.31],[.29,1.53],.154);shape([[.14,.95],[-.58,.86],[-1.14,1.32],[-.55,1.54]])
    round(.71,.094,.148,l,8,.245)
 }else if(q===6){
    for(let i=0;i<5;i++){
      const a=i*1.25663
      pave(.745*Math.sin(a),.745*Math.cos(a),.811,1.532,c,a,.237)
      pave(.75*Math.sin(a),.75*Math.cos(a),.107,1.226,b,a,.242)
    }round(0,0,.391,l,16,.247)
 }else if(q===8){
    // Rose du Fanal, pointe en direction des yeux.
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,d=i%2?1.29:1.88,w=i%2?.164:.321
      const pointe=(x,z)=>[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)]
      shape([[0,0],pointe(w,.512),pointe(0,d)],i===0?0xc44026:c,.241)
      shape([[0,0],pointe(-w,.512),pointe(0,d)],i===0?0xf3762d:b,.242)
    }
    round(0,0,.49,c,16,.246);round(0,0,.33,l,16,.254)
 }else{
    line([0,-1.636],[0,1.338],.105)
    for(let i=0;i<4;i++)for(let k of [-1,1])pave(.44*k,-.88+i*.51,.304,.988,c,.85*k,.239)
    pave(0,1.21,.36,.91,c,0,.239)
 }
}

// Changer seulement l'habillage des 12 cases murées. Le moteur garde leur assise,
// leur point d'impact, les règles de tir et le mouvement en cas de choc.
const accessoiresPlaces=new Map()
function petitMobilier(q,variation){
 const cle=2*q+variation
 if(accessoiresPlaces.has(cle))return accessoiresPlaces.get(cle)
 const {box,forme,boule,fusion,groupe,barre}=kit
 const a=groupe(),bois=0x9d542d,miel=0xd88842,laiton=0xf5b14c,nuit=0x26374d,acier=0x4c6070,sel=0xffedc4,rouille=0xb43e24,corde=0xd8a760
 const tour=(y,r,h,c,r2=r,n=12,x=0,z=0)=>forme(a,new T.CylinderGeometry(r2,r,h,n),c,x,y,z)
 const rond=(x,y,z,r,ep,c,plat=true)=>{
   const o=forme(a,new T.TorusGeometry(r,ep,5,16),c,x,y,z)
   if(plat)o.rotation.x=pi/2
   return o
 }
 function caisse(h){
  box(a,0,h*.48,0,.49,h*.91,.42,bois)
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    box(a,0,h*(j+.5)/3,s*.219,.516,h*.285,.029,(j+variation)%2?miel:0xb76e36)
    box(a,s*.246,h*(j+.5)/3,0,.036,h*.288,.41,j%2?miel:0xbe753b)
   }
   for(let k of [-1,1]){
    box(a,k*.235,h*.5,s*.208,.066,h+.028,.066,nuit)
    box(a,k*.235,h,s*.208,.074,.042,.076,laiton)
   }
  }
  box(a,0,h-.006,0,.44,.03,.35,0x583322)
 }
 if(q===1){
  // Robinet d'écluse et volant de réglage.
  tour(.048,.277,.096,nuit);tour(.19,.178,.26,0x208787);tour(.221,.219,.096,acier)
  tour(.332,.207,.064,laiton);tour(.406,.063,.149,nuit)
  for(const k of [-1,1])tour(.466+k*.031,.058,.056,laiton)
  rond(0,.492,0,.224,.036,variation?rouille:0xb44921)
  for(let n=0;n<3;n++)box(a,0,.49,0,.043,.039,.452,rouille,n*pi/3)
  tour(.518,.073,.064,laiton,.064,6)
 }else if(q===2){
  // Bitte d'amarrage ceinturée de cordage.
  box(a,0,.045,0,.478,.094,.502,nuit)
  for(let x of [-.19,.19])for(let z of [-.19,.19])tour(.105,.034,.033,laiton,.036,6,x,z)
  tour(.28,.164,.423,0x1b4255)
  for(let i=0;i<4;i++)rond(0,.146+i*.059,0,.196,.035,i%2?corde:0xf4cb81)
  tour(.375,.174,.064,sel)
  tour(.501,.241,.093,0x183951,.257)
  tour(.559,.212,.04,variation?laiton:0xe7982a)
 }else if(q===3){
  // Bacs de la criée.
  caisse(.389)
  box(a,0,.399,0,.439,.046,.342,0xd3eed9)
  for(let i=-1;i<=1;i++){
   const f=groupe(a,.139*i,.452+.024*(1-Math.abs(i)),0,(i+variation)*.21)
   boule(f,0,0,.026,.057,.063,.17,i?0x328cac:0x84bace)
   boule(f,0,.043,.048,.045,.031,.12,0x246079)
   for(let k of [-1,1])boule(f,k*.035,.017,-.136,.032,.027,.063,0x419db5).rotation.y=-k*.6
   boule(f,.025,.048,.111,.013,.012,.014,nuit)
  }
 }else if(q===4){
  // Enclume et billot, avec ferrures.
  tour(.124,.259,.248,bois,.234,10)
  for(const h of [.05,.204])tour(h,.262,.048,nuit,.26,10)
  box(a,0,.268,0,.404,.055,.322,acier)
  box(a,0,.36,0,.232,.199,.182,0x2a3444)
  box(a,.036,.492,0,.427,.118,.24,acier)
  box(a,.036,.55,0,.437,.035,.25,0x97a4ad)
  forme(a,new T.ConeGeometry(.091,.189,9),acier,-.239,.491,0).rotation.z=pi/2
  box(a,.071,.339,.099,.063,.063,.016,laiton).rotation.z=pi/4
 }else if(q===5){
  // Pommes de deux variétés dans un cageot.
  caisse(.348)
  for(let i=-1;i<=1;i++)for(let j of [-1,1]){
   boule(a,.139*i,.388,.086*j,.081,.082,.08,i===j?0xe8a02c:0xc9291c)
  }
  for(const k of [-1,1]){
   boule(a,.077*k,.484,0,.087,.089,.092,(k===1)!==!!variation?0xf4af2c:0xde3519)
   boule(a,.089*k,.565,0,.068,.018,.037,0x418238).rotation.z=k*.49
  }
 }else if(q===6){
  // Souche à cernes, écales et mousse.
  tour(.237,.276,.47,0x704126,.221,10)
  for(let j=0;j<7;j++){
   const t=j*2*pi/7
   box(a,.224*Math.sin(t),.189,.224*Math.cos(t),.091,.378,.078,j%2?0x9b5938:0x58321e,t)
  }
  tour(.474,.198,.021,0xe9a551)
  for(const r of [.054,.122])rond(0,.486,0,r,.009,0xb67039)
  for(const k of [-1,1]){
   boule(a,.148*k,.107,.182,.139,.121,.092,k>0?0x598d3a:0x72952f)
   tour(.21,.024,.117,sel,.019,6,.193*k,.203)
   boule(a,.193*k,.272,.203,.072,.054,.072,variation?0xd93e1a:0xe68b22)
  }
 }else if(q===7){
  // Paniers de miches striées.
  tour(.186,.202,.374,0xb45c26,.275,14)
  for(let j=0;j<6;j++)rond(0,.052+j*.06,0,.213+j*.012,.025,j%2?0xd69539:0xe2a850)
  rond(0,.36,0,.263,.029,nuit)
  for(let j=-1;j<=1;j++){
   const f=groupe(a,.133*j,.411+(1-Math.abs(j))*.04,0,j*.22)
   boule(f,0,0,0,.088,.096,.209,j?0xd57829:0xe99736)
   for(let k=-1;k<=1;k++)boule(f,0,.085-.011*Math.abs(k),k*.079,.062,.015,.017,sel).rotation.y=-.44
  }
 }else{
  // Balises rayées du Fanal.
  tour(.048,.279,.096,nuit,.267)
  tour(.212,.221,.28,0x205475,.172)
  tour(.237,.209,.092,sel,.189)
  tour(.372,.222,.068,laiton)
  tour(.448,.149,.124,0xffcf54)
  for(let i=0;i<5;i++){
   const t=i*pi*.4
   tour(.451,.021,.129,nuit,.019,6,Math.sin(t)*.149,Math.cos(t)*.149)
  }
  tour(.531,.216,.074,0x1d3d5a,.162);tour(.591,.079,.062,laiton,.041)
 }
 const modele=fusion(a,'Obstacle du quartier').children.find(o=>o.isMesh)
 accessoiresPlaces.set(cle,modele)
 return modele
}
const anciens=new WeakMap()
function habillerObstacles(q,terrain){
 for(const [p,contact] of terrain.tonneaux){
  const o=contact.o
  if(!anciens.has(o))anciens.set(o,{geo:o.geometry,mat:o.material,angle:contact.r})
  const ref=anciens.get(o)
  if(q===0){o.geometry=ref.geo;o.material=ref.mat;contact.r=ref.angle}
  else{
   const objet=petitMobilier(q,p%2)
   o.geometry=objet.geometry;o.material=objet.material
   contact.r=((p*31)%17-8)*.026
  }
  o.rotation.set(0,contact.r,0);contact.t=9;o.position.set(contact.x,contact.y,contact.z)
 }
}

const gardes=[
 ['La cour des tonneliers','Les Cul-de-fût',0x1b8c91,0xf7a537,10,7,0],
 ['Les roues de la Relève','Les Tourne-Vannes',0x2466a5,0xffd469,3,0,10],
 ['Le pont des haleurs','Les Coupe-Amarres',0x126e80,0xe14232,13,0,10],
 ['Les halles aux harengs','Les Vide-Écailles',0xbe4238,0xffd384,7,3,10],
 ['Le cœur du fourneau','Les Mâche-Braise',0x763033,0xff871a,13,7,3],
 ['Le clos du pressoir','Les Croque-Pépins',0x458548,0xffaf31,1,7,10],
 ['Le cercle des souches','Les Trompe-Mousse',0x33684c,0xeca94e,3,10,13],
 ['La terrasse des fours','Les Vole-Miches',0x724377,0xfbc45b,1,0,10],
 ['Le parvis du Fanal','Les Éteignoirs',0x1b5178,0xf04838,7,13,0]
]
const butins=['Le 48 peut rouvrir ses tonneaux.','Les meuniers ont repris la vanne.','Le treuil tourne à nouveau.','La criée aura lieu à l’heure.','Les forgerons rallument les braises.','Les pommes sont à l’abri.','Les jardiniers regagnent les sous-bois.','La fournée est sauvée.','La cloche du Fanal peut sonner.']
// Le repère +Z suit le rayon qui va du sommet à la place. Au Fanal il va vers le port.
const pasSol=1.59,axeY=new V(0,1,0)
const teintes=[0x963c2b,0x23665f,0x20486b,0x276d75,0x903d28,0x596829,0x266447,0x69412d,0x19506a]
const parvis=origines.map((origine,q)=>{
 const plan=monde.plateaux.find(l=>l.q===q)
 const angle=plan?.angle??(q===8?pi/2:Math.atan2(origine.x-80,origine.z-4))
 const point=origine.clone();point.y+=q===8?.256:.236
 const repere=new T.Group()
 repere.name=quartiers[q].nom+' · pavage'
 repere.position.copy(point);repere.rotation.y=angle
 repere.scale.setScalar(pasSol);repere.updateMatrix()
 const versVille=new T.Matrix4().multiplyMatrices(repere.matrix,new T.Matrix4().makeTranslation(-4,0,-4))
 return {q,point,angle,versVille,versCases:versVille.clone().invert()}
})
const pierreLocale={value:new T.Color()},pierreLointaine={value:new T.Color()},repereGres={value:new T.Matrix4()}
// Le matériau conserve les normales, les coups et les variations des dalles d'origine.
function gres(m){
 const trame=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'parvis-grès'
 m.onBeforeCompile=s=>{
  trame(s)
  Object.assign(s.uniforms,{pierreLocale,pierreLointaine,repereGres})
  s.vertexShader='uniform mat4 repereGres;\n'+s.vertexShader.replace('vMo=(modelMatrix*mo).xyz;', 'vMo=(repereGres*modelMatrix*mo).xyz;')
  s.fragmentShader='uniform vec3 pierreLocale,pierreLointaine;\n'+s.fragmentShader.replace('diffuseColor.rgb*=c;',`
    vec2 dalle=fract(q.xz+.5)-.5;
    float bord=max(abs(dalle.x),abs(dalle.y));
    float lisse=1.-smoothstep(.428,.492,bord);
    float h=step(.24,q.y);
    float veine=fb(q.xz*1.17+q.y*2.);
    vec3 sable=mix(vec3(.71,.445,.229),vec3(.984,.778,.479),veine);
    vec3 facades=mix(pierreLointaine,pierreLocale,smoothstep(.15,.83,veine));
    vec3 assise=mix(facades,sable,clamp(.65*lisse+.23,0.,1.));
    vec3 pav=mix(assise,mix(facades,vec3(1.,.844,.535),.80+.15*lisse),h);
    float fil=1.-smoothstep(.006,.025,abs(bord-.396));
    float angle=step(.32,min(abs(dalle.x),abs(dalle.y)));
    float corniere=smoothstep(.22,.31,min(abs(dalle.x),abs(dalle.y)));
    pav=mix(pav,pierreLocale,fil*(.10+.12*h+.52*corniere+.13*angle));
    pav=mix(pav,facades,.38*(1.-lisse));
    diffuseColor.rgb*=mix(pav,c,.053);
  `)
 }
 return m
}
function repereRue(lieu){
 const {groupe,box,forme,cyl,fusion}=kit,{q,angle,point}=lieu
 const a=groupe(null,point.x,point.y,point.z,angle),c=teintes[q],laiton=0xd6a056
 const plat=(f,x,y,z,w,d,col,r=0)=>box(f,x,y,z,w,.012,d,col,r)
 if(q===8){
  const sol=groupe(null,point.x,point.y,point.z,angle)
  // Traits incrustés dans le grand cercle, au même pas que les places basses.
  for(let i=0;i<10;i++){
   const h=(i-4.5)*pasSol
   plat(sol,h,.002,0,.026,pasSol*9,0xc79962)
   plat(sol,0,.003,h,pasSol*9,.026,0xc79962)
  }
  const b=groupe(sol,0,-.195,0);ecussonDePlace(b,8)
  lieu.calade=fusion(sol,'Fanal · gravure au repos')
  solPort.add(lieu.calade)
 }
 for(let i=0;i<4;i++){
  const e=groupe(a,0,0,0,i*pi/2)
  if(q===8||![0,3,4].includes(q)){
   plat(e,0,.006,-7.325,14.68,.176,c)
   plat(e,0,.013,-7.329,14.704,.04,laiton)
   for(let j=-4;j<=4;j++){
    plat(e,j*pasSol,.019,-7.325,.209,.209,c,pi/4)
    plat(e,j*pasSol,.027,-7.325,.115,.115,0xffdb83,pi/4)
   }
  }
  if(i%2===0)for(let k of [-1,1]){
    const x=k*pasSol
    plat(e,x,.031,-7.389,1.547,.476,0x6c4932)
    plat(e,x,.037,-7.389,1.443,.403,0x22343a)
    for(let n=-4;n<=4;n++)plat(e,x+.155*n,.057,-7.389,.056,.411,0xc28843)
    for(let n of [-1,1])plat(e,x,.06,-7.39+n*.207,1.543,.048,0xe3b564)
  }
 }
 const z=fusion(a,'Incrustations · '+quartiers[q].nom)
 z.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.sansAO=true}})
 solPort.add(z);lieu.rive=z
}
for(const lieu of parvis)repereRue(lieu)
const ornements=new Map()
function incruster(q){
 if(ornements.has(q))return ornements.get(q)
 const {box,groupe,fusion}=kit,a=groupe(),c=teintes[q]
 // Jonction en retrait sous les biseaux. La rigole s'enfonce dans quatre bouches à barreaux.
 for(let i=0;i<4;i++){
  const b=groupe(a,4,0,4,i*pi/2)
  box(b,0,-.155,-4.48,9.025,.23,.112,0x956b4b)
  if(i%2===0)for(const x of [-1,1]){
    box(b,x,-.116,-4.468,.984,.208,.102,0x182b32)
    for(let j=-4;j<=4;j++)box(b,x+j*.099,-.059,-4.41,.03,.13,.057,0x99713e)
    box(b,x,-.012,-4.438,1.019,.042,.118,c)
  }
 }
 const b=groupe()
 ecussonDePlace(b,q)
 const pierre=fusion(a,'Évacuation des deux courants'),sceau=fusion(b,'Sceau · '+quartiers[q].nom)
 sceau.scale.set(.144,.64,.144)
 pierre.add(sceau)
 pierre.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.sansAO=true}})
 const r={pierre,sceau}
 ornements.set(q,r);return r
}
function eclairerRue(actif){
 if(actif)parvis[8].calade.visible=true
 solPort.traverse(o=>{if(o.isMesh&&o.userData.ombreRue!==undefined)o.castShadow=actif&&o.userData.ombreRue})
}
// Au doigt, le combat ne garde que la ville proche : dessinee entiere, elle faisait 2,4 millions de triangles sur 2,7.
// Trois distances (en pas de la ville) : petits details, decor courant, grandes masses au loin.
const PORTEE=[17,34,78]
let decoupe=null
function rendreVille(){
 if(!decoupe)return
 decoupe.traverse(o=>o.geometry?.dispose());decoupe.removeFromParent();decoupe=null
 for(const o of solPort.children)if(lotsPort.has(o.name))o.visible=true
}
function decouperVille(centre){
 rendreVille();if(!matchMedia('(pointer: coarse)').matches)return
 decoupe=new T.Group();decoupe.name='Ville proche'
 for(const lot of solPort.children){
  if(!lotsPort.has(lot.name))continue
  lot.visible=false
  for(const m of lot.children){
   const portee=/détails|Lierre|Orpins/.test(m.name)?PORTEE[0]:/Décor|Éboulis/.test(m.name)?PORTEE[1]:PORTEE[2]
   const g=m.geometry,P=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color.array,I=g.index.array
   const cx=(centre.x-80)*100,cy=(centre.y-200)*100,cz=(centre.z-4)*100,r2=(portee*100)**2
   if(!g.boundingSphere)g.computeBoundingSphere()
   if(Math.hypot(g.boundingSphere.center.x-cx,g.boundingSphere.center.y-cy,g.boundingSphere.center.z-cz)-g.boundingSphere.radius>portee*100)continue
   const pres=new Uint8Array(P.length/3)
   for(let i=0,k=0;i<pres.length;i++,k+=3){const x=P[k]-cx,y=P[k+1]-cy,z=P[k+2]-cz;if(x*x+y*y+z*z<r2)pres[i]=1}
   const rang=new Int32Array(pres.length).fill(-1),index=[],garde=[]
   const point=i=>{if(rang[i]<0){rang[i]=garde.length;garde.push(i)}return rang[i]}
   for(let i=0;i<I.length;i+=3)if(pres[I[i]]||pres[I[i+1]]||pres[I[i+2]])index.push(point(I[i]),point(I[i+1]),point(I[i+2]))
   if(!index.length)continue
   const p=new Float32Array(garde.length*3),n=new Int8Array(garde.length*3),c=new Uint8Array(garde.length*3)
   garde.forEach((i,j)=>{for(let k=0;k<3;k++){p[j*3+k]=P[i*3+k];n[j*3+k]=N[i*3+k];c[j*3+k]=C[i*3+k]}})
   const f=new T.BufferGeometry()
   f.setAttribute('position',new T.BufferAttribute(p,3));f.setAttribute('normal',new T.BufferAttribute(n,3,true));f.setAttribute('color',new T.BufferAttribute(c,3,true));f.setIndex(index)
   const o=new T.Mesh(f,m.material);o.name=m.name;o.matrixAutoUpdate=false;o.matrix.copy(m.matrix);o.receiveShadow=true;o.castShadow=false;o.userData.sansAO=false
   decoupe.add(o)
  }
 }
 solPort.add(decoupe)
}
let installerArene=()=>{},lieuActif=null,parvisActif=null,monture=null
function angleParvis(q){
 const az=[2.89,2.12,.72,2.53,2.39,.82,2.32,.63,.534][q]
 const el=[.787,.811,.674,.869,.876,.755,.807,.755,.582][q]
 return {az,el,fov:32,zoom:q===8?.87:.897}
}
function mesurerParvis(){
 if(!lieuActif||!monture||!parvisActif)return null
 const {q,point,angle,versVille}=lieuActif
 monture.updateMatrixWorld(true)
 const centre=new V(4,0,4).applyMatrix4(monture.matrix.clone().invert())
 return {q,centre:centre.toArray(),point:point.toArray(),angle,pas:pasSol,retour:new V().copy(point).applyMatrix4(monture.matrix).toArray(),ville:solPort.parent===monture,sol:parvisActif.haut(40)}
}
function stade(T,S,g,Y0){
 const villeEnJeu=new T.Group(),finition=new T.Group()
 villeEnJeu.name='Place d’origine';villeEnJeu.matrixAutoUpdate=false
 g.add(villeEnJeu,finition)
 let motif=null
 installerArene=q=>{
  const site=lieuActif=parvis[q]
  monture=villeEnJeu
  parvisActif=window.JEU3D.lieu().terrain
  villeEnJeu.matrix.copy(site.versCases)
  villeEnJeu.matrixWorldNeedsUpdate=true
  if(site.calade)site.calade.visible=false
  villeEnJeu.add(solPort)
  masqueVille.value=0;eclairerRue(false)
  pierreLocale.value.setHex(teintes[q])
  pierreLointaine.value.setHex(gardes[q][2])
  motif=incruster(q);finition.clear();finition.add(motif.pierre)
  motif.sceau.position.set(4,parvisActif.haut(40)-.126,4)
  habillerObstacles(q,parvisActif)
  rue('Arene').textContent=gardes[q][0]
  decouperVille(site.point)
 }
 return {battre(t,cam){
  guetter(t)
  if(motif)motif.sceau.position.y=parvisActif.haut(40)-.126
 }}
}

function costume(a,u){
 // Le squelette de combat reste propriétaire des contacts et des armes.
 // Le maillage vert et les bottes suivent la pose et les appuis du même acteur.
 const b=fabriquer('gobelin',u.id%3)
 b.scale.setScalar(.68)
 a.g.traverse(o=>{if(o.isMesh)o.visible=false})
 a.g.add(b)
 const p=b.getObjectByName('Jambe G'),q=b.getObjectByName('Jambe D')
 const der=a.tic.bind(a);let phase=0,x=0,z=0
 a.tic=(dt,t)=>{
  der(dt,t)
  const d=Math.min(.14,Math.hypot(a.g.position.x-x,a.g.position.z-z))
  x=a.g.position.x;z=a.g.position.z;phase+=d*5
  if(p&&q){p.rotation.x=d>.002?.58*Math.sin(phase):0;q.rotation.x=-p.rotation.x}
  b.rotation.x=.038*Math.sin(t*3+u.id)+Math.min(.24,d*3)
  b.rotation.z=.044*Math.cos(2*t+u.id)
 }
}


// Une seule grille. Pendant la montée de caméra, ses dalles quittent le moteur
// tactique pour être vues à leur position sur la carte, puis retrouvent leur parent.
let trajetPlace=null
const calqueRue=document.getElementById('ronde')
const dureeFondu=190
// Conserver la dernière image 3D de la rue pendant l’apparition du jeu tactique.
// Aucun readPixels ni chargement de capture. Même méthode à rebours au retour.
function fondreVersJeu(){
 const debut=performance.now()
 calqueRue.classList.add('raccord')
 function image(t){
  if(visiteActive)return
  const k=clamp((t-debut)/dureeFondu,0,1)
  if(k===1){calqueRue.classList.remove('raccord');calqueRue.style.opacity='';return}
  calqueRue.style.opacity=String(1-doux(k))
  requestAnimationFrame(image)
 }
 requestAnimationFrame(image)
}
const doux=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
function rejoindrePlace(j,but,retour=false){
 const site=parvis[defi],terrain=j.lieu().terrain
 if(retour){
  document.documentElement.classList.add('miseEnPlace')
  calqueRue.style.opacity='0'
  calqueRue.classList.remove('raccord')
 }
 const support=new T.Group(),relief=new T.Group()
 support.matrix.copy(site.versVille);support.matrixAutoUpdate=false
 support.add(relief);mondeRue.add(support)
 const plateau=terrain.plateau.g,parent=plateau.parent
 repereGres.value.copy(site.versCases)
 const motif=incruster(defi)
 motif.sceau.position.set(4,terrain.haut(40)-.126,4)
 habillerObstacles(defi,terrain)
 pierreLocale.value.setHex(teintes[defi]);pierreLointaine.value.setHex(gardes[defi][2])
 relief.add(plateau,motif.pierre);relief.visible=false
 const visee=vuePort.value.clone(),axe=cameraRue.position.clone().sub(visee)
 const arrivee=new V(but.x,but.y,but.z).applyMatrix4(site.versVille)
 const az=Math.atan2(axe.x,axe.z),arc=angleCourt(az,site.angle+but.az)
 const marcheurs=s.units.map(u=>{
   const a=(u.team?hostiles:groupesRue)[u.id>>1]
   const b=terrain.lieu(u.p).applyMatrix4(site.versVille)
   return {a,depart:a.pivot.position.clone(),orientation:a.pivot.rotation.y,face:site.angle+(u.team?-pi/2:pi/2),cible:b}
 })
 rue('Annonce').hidden=true
 jalons.visible=false
 const ouvrir=()=>{
  parent.add(plateau);mondeRue.remove(support);repereGres.value.identity()
  if(retour){
   document.documentElement.classList.remove('miseEnPlace')
   calqueRue.style.opacity=''
   if(site.calade)site.calade.visible=true
  }else fondreVersJeu()
  for(const m of marcheurs){m.a.pivot.position.copy(m.depart);m.a.pivot.rotation.y=m.orientation;m.a.corps.position.y=0;m.a.jambes.forEach(g=>{if(g)g.rotation.x=0})}
  jalons.visible=true
  cameraRue.fov=54;cameraRue.updateProjectionMatrix();coeffCoupe.value.z=0
  vuePort.value.copy(visee)
 }
 return new Promise(ok=>{
  trajetPlace={debut:null,retour,site,relief,marcheurs,visee,arrivee,az,arc,el:Math.asin(axe.y/axe.length()),d:axe.length(),but,
   fin(){trajetPlace=null;ouvrir();ok()}}
 })
}
function travelling(t){
 const m=trajetPlace
 if(m.debut===null)m.debut=t
 const ecoule=t-m.debut
 if(m.retour)calqueRue.style.opacity=String(doux(ecoule/dureeFondu))
 const progression=clamp(m.retour?(ecoule-dureeFondu)/840:ecoule/1180,0,1)
 const u=m.retour?1-progression:progression,e=doux(u)
 const {site,relief,marcheurs,az,arc,el,d,but}=m
 const levage=doux((u-.34)/.52)
 if(!relief.visible&&u>=.34){
  relief.visible=true
  if(site.calade)site.calade.visible=false
  centreCoupe.value.copy(site.point)
  coeffCoupe.value.set(Math.cos(site.angle),-Math.sin(site.angle),1)
 }
 if(relief.visible&&u<.34){
  relief.visible=false;coeffCoupe.value.z=0
  if(site.calade)site.calade.visible=true
 }
 relief.scale.y=.035+.965*levage
 const avance=doux((u-.327)/.593)
 for(const [i,p]of marcheurs.entries()){
  const a=p.a
  a.pivot.position.lerpVectors(p.depart,p.cible,avance)
  // Les six figurines passent par deux files avant de rejoindre leurs cases.
  const courant=Math.sin(pi*avance)
  a.pivot.position.y+=courant*.51
  a.pivot.rotation.y=p.orientation+angleCourt(p.orientation,p.face)*avance
  a.corps.position.y=.077*Math.abs(Math.sin(u*24+i))*courant
  a.jambes.forEach((g,k)=>{if(g)g.rotation.x=Math.sin(u*36+i)*(k?1:-1)*.52*courant})
 }
 vuePort.value.lerpVectors(m.visee,m.arrivee,e)
 const angle=az+arc*e
 const elevation=el+(but.el-el)*e+.245*Math.sin(pi*e)
 const distance=d+(but.d*pasSol-d)*doux(Math.min(1,u*1.14))
 cameraRue.fov=54+(but.fov-54)*e;cameraRue.updateProjectionMatrix()
 cameraRue.position.set(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation)).multiplyScalar(distance).add(vuePort.value)
 cameraRue.lookAt(vuePort.value);airPort.position.copy(cameraRue.position)
 if(progression>=1)m.dernier=true
}

const refuges=new Set(),zonesRouges=[],hostiles=[0,1,2].map(n=>marcheur('gobelin',n))
for(const a of hostiles)a.pivot.visible=false
let enDanger=-1,distanceRouge=0,seuilRouge=0,immunite=0,defi=8,probleme=null,combatPret=false,sortieArmee=0,retourDiffere=0
let autoriserJeu
const jeuDispo=new Promise(ok=>autoriserJeu=ok)
function marquerDanger(q){
 const {groupe,box,forme,boule,cyl,barre,fusion}=kit
 const u=sensLieu(q),dist=q===8?12.5:15.1
 const p=pointLocal(q,dist)||pointLocal(q,dist-1)||pointLocal(q,11.8)||pointLocal(q,6)
 const r=q===8?6.24:5.7
 const f=groupe(),angle=Math.atan2(-u.x,-u.z)
 const rouge=0xbd2424,os=0xffedbd,fer=0x392937,noix=0x6a3721
 for(const sign of [-1,1]){
  const v=pointLocal(q,dist-r,sign*(q===8?2.45:1.55))||pointLocal(q,dist-r)
  if(!v)continue
  const a=groupe(f,v.x,v.y,v.z,angle)
  cyl(a,0,1.42,0,.068,2.84,noix)
  cyl(a,0,.242,0,.166,.484,fer)
  cyl(a,0,2.86,0,.123,.16,0xffbc41)
  box(a,sign*.388,2.64,0,1.035,.069,.083,noix)
  const dr=groupe(a,.41*sign,2.04,0)
  box(dr,0,0,0,.766,1.09,.064,rouge)
  box(dr,0,-.52,0,.53,.53,.043,rouge).rotation.z=pi/4
  boule(dr,0,.119,.039,.248,.232,.088,os)
  box(dr,0,-.072,.075,.29,.145,.081,os)
  for(const s of [-1,1]){
   boule(dr,s*.091,.123,.122,.066,.079,.03,fer)
   box(dr,0,-.294,.066,.527,.044,.046,os).rotation.z=.39*s
  }
  for(const k of [0,1,2])box(a,0,.43+.196*k,0,.212,.12,.19,k%2?rouge:os)
 }
 for(let i=0;i<5;i++){
  const h=pointLocal(q,dist-r+.07,(i-2)*.49);if(!h)continue
  const f0=groupe(f,h.x,h.y+.068,h.z,angle)
  box(f0,0,0,0,.255,.039,.255,0xd64624).rotation.y=pi/4
 }
 const seuil=fusion(f,'Risque · '+quartiers[q].nom)
 jalons.add(seuil)
 zonesRouges.push({q,p,r,seuil})
}
for(let q=0;q<9;q++)marquerDanger(q)
function risqueRue(delta){
 immunite=Math.max(0,immunite-delta)
 let zone=zonesRouges.find(z=>Math.hypot(z.p.x-positionRue.x,z.p.z-positionRue.z)<z.r&&Math.abs(z.p.y-positionRue.y)<6.5)
 const q=zone?.q??-1
 if(enDanger!==q){
  enDanger=q;distanceRouge=0;seuilRouge=1.6+Math.random()*5.6
 }
 if(q>=0&&immunite<=0&&!refuges.has(q)){
   distanceRouge+=delta
   if(distanceRouge>=seuilRouge&&pasRue.haut<.1)surprise(q)
 }
 constaterRisque()
}
function animerJalons(t){
 for(const z of zonesRouges)z.seuil.visible=!refuges.has(z.q)&&!(immunite>0&&z.q===defi)&&z.p.distanceTo(positionRue)<112
}
// Trois positions de départ par quartier. Le camp adverse est en rotation de 180°.
// Les hauteurs, le franchissement et la marée appartiennent au moteur du Gué.
const placements=[
 [27,38,64],[10,37,64],[18,36,54],[2,38,72],[28,37,46],
 [9,38,65],[1,36,73],[9,28,64],[27,38,63]
]
function groupeInitial(q){
 const adversaires=gardes[q].slice(4)
 const bande=equiperBande(adversaires,q),ordre=[0,1,2].flatMap(i=>[equipage[i],bande[i]])
 const partie=Combat.start(0,ordre.map(h=>h.role),ordre.map(h=>structuredClone(h.kit)))
 for(const u of partie.units){
   const caseDepart=placements[q][u.id>>1]
   u.p=u.team===0?caseDepart:80-caseDepart
 }
 return partie
}
function amorcer(q){
 clearTimeout(timer);Accueil.combat();planned=null;level=forceBande().jeu;bots=[0,1];replay=null;paused=false
 s=groupeInitial(q);Reparties.reset(s)
 mode='move';hover=-1;busy=false;render()
}
function surprise(q){
 if(etatRue!=='rue'||fenetreRue||probleme)return
 interrompreClavier()
 defi=q;etatRue='alerte';episode={t:performance.now(),p:positionRue.clone(),demarrage:false,az:pasRue.az}
 rue('Attente').hidden=combatPret
 rue('Surtitre').textContent='Embuscade · '+quartiers[q].nom
 rue('TitreCombat').textContent=gardes[q][1];rue('Detail').textContent=gardes[q][0]+' · '+forceBande().nom
 clearTimeout(tMessage);rue('Avis').hidden=true
 rue('HUD').hidden=true;rue('Annonce').hidden=false
 for(const a of hostiles)a.pivot.visible=true
}
function jouerEmbuscade(t){
 const ep=episode,sec=(t-ep.t)/1000,a=ep.az
 for(const [i,h] of hostiles.entries()){
  const b=a+pi+(i-1)*.473,l=2.84+Math.max(0,.78-sec+i*.065)*1.58
  const v=ep.p.clone().add(new V(Math.sin(b)*l,0,Math.cos(b)*l))
  const sol=arrivee(v.x,v.z);if(sol)v.y=sol.y
  h.pivot.position.copy(v);h.pivot.rotation.y=b+pi
  h.corps.position.y=Math.max(0,.82*Math.sin(clamp((sec-i*.076)*1.6,0,1)*pi))+.07*Math.abs(Math.sin(sec*8))
 }
 if(sec>1.21&&!ep.demarrage){ep.demarrage=true;lancerCombat().catch(souci)}
}
async function lancerCombat(){
 await jeuDispo
 if(probleme||etatRue!=='alerte')return
 const j=window.JEU3D
 amorcer(defi)
 await j.montage
 if(!j.pret||j.monte!==s||!j.lieu()?.terrain.alentours.passage)throw Error('Le damier ne s’est pas installé')
 document.documentElement.classList.add('miseEnPlace')
 j.monde.retaille=true
 j.cam.recadrer()
 j.pas(.001)
 const vue=j.cam.viserPlace()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await rejoindrePlace(j,vue)
 installerArene(defi)
 document.documentElement.classList.remove('miseEnPlace')
 j.monde.retaille=true
 j.cam.recadrer()
 etatRue='partie';visiteActive=false
 document.documentElement.classList.remove('promenade')
 document.querySelector('main').inert=false
 rue('Annonce').hidden=true;rue('Pause').hidden=false
 j.pas(.016)
 j.cam.viserPlace()
 render()
}
function fin(resultat){
 if(etatRue!=='partie')return
 etatRue='bilan';clearTimeout(timer);planned=null
 const gagne=resultat===0
 if(gagne){refuges.add(defi);garderRefuges()}
 rue('Pause').hidden=true
 rue('Issue').textContent=gagne?'Victoire':resultat===2?'Match nul':'Défaite'
 rue('Texte').textContent=gardes[defi][1]
 rue('Bilan').textContent=gagne?butins[defi]:'Ton équipage se regroupe. Tu peux reprendre la route à l’abri des gobelins.'
 rue('Resultat').hidden=false
 retourDiffere=setTimeout(()=>retourRue(gagne),4400)
}
async function retourRue(gagne=false){
 if(etatRue!=='bilan'&&etatRue!=='partie')return
 if(busy||window.JEU3D?.enCours){clearTimeout(retourDiffere);retourDiffere=setTimeout(()=>retourRue(gagne),150);return}
 clearTimeout(retourDiffere);clearTimeout(timer);planned=null;paused=true
 calqueRue.classList.remove('raccord');calqueRue.style.opacity=''
 for(const modal of document.querySelectorAll('dialog[open]'))modal.close()
 rue('Resultat').hidden=rue('Pause').hidden=true
 document.documentElement.classList.add('promenade');document.querySelector('main').inert=true
 rendreVille();mondeRue.add(solPort);masqueVille.value=1;eclairerRue(true);soleilAu(positionRue,true)
 for(const a of hostiles)a.pivot.visible=false
 positionRue.copy(episode.p);pasRue.az=episode.az;pasRue.v=pasRue.haut=0
 rue('Annonce').hidden=true;rue('HUD').hidden=true
 etatRue='retour';visiteActive=true;immunite=18;distanceRouge=0;enDanger=-1;rue('Attente').hidden=true;derniereImage=performance.now();sortieArmee=0
 rue('Sortie').textContent='Se replier'
 interrompreClavier();mettreLieu(quartierRue);constaterRisque();tailleEcran()
 viserRue(0,true)
 const j=window.JEU3D,v=j.monde.vue
 let finVoyage
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  finVoyage=rejoindrePlace(j,{x:v.c.x,y:v.c.y,z:v.c.z,az:v.az,el:v.el,d:v.d,fov:v.fov},true)
 }
 requestAnimationFrame(cadreRue)
 if(finVoyage)await finVoyage
 etatRue='rue';rue('HUD').hidden=false;derniereImage=performance.now()
 messageRue(gagne?(refuges.size===9?'Les neuf quartiers sont libres !':butins[defi]):'Retour dans la rue · 18 m de répit')
}
rue('Sortie').onclick=()=>{
 if(sortieArmee>performance.now()){retourRue();return}
 sortieArmee=performance.now()+3600;rue('Sortie').textContent='Confirmer le repli ?'
 setTimeout(()=>{if(sortieArmee<=performance.now())rue('Sortie').textContent='Se replier'},3700)
}
rue('Retour').onclick=()=>retourRue(refuges.has(defi))
function souci(e){
 document.documentElement.classList.remove('miseEnPlace')
 probleme=String(e?.message||e);console.error(e);autoriserJeu()
 if(etatRue==='alerte'){
  rue('Annonce').hidden=true;rue('HUD').hidden=false;etatRue='rue'
  hostiles.forEach(a=>a.pivot.visible=false)
 }
 messageRue('Combat indisponible · '+probleme,12000)
}


let tMessage=0,prochainRadar=0
function messageRue(phrase,duree=2950){
 clearTimeout(tMessage);rue('Avis').textContent=phrase;rue('Avis').hidden=false
 tMessage=setTimeout(()=>rue('Avis').hidden=true,duree)
}
function mettreLieu(q){
 quartierRue=q
 rue('Nom').textContent=quartiers[q].nom
 rue('Score').textContent=refuges.size+' / 9'
 constaterRisque()
}
function constaterRisque(){
 const alerte=enDanger>=0&&!refuges.has(enDanger)&&!immunite
 const texte=immunite?'Répit · '+Math.ceil(immunite)+' m':alerte?'Risque d’embuscade':refuges.has(quartierRue)?'Quartier libéré':'Rue tranquille'
 const v=rue('Danger');v.classList.toggle('risque',!!alerte)
 if(v.lastElementChild.textContent!==texte)v.lastElementChild.textContent=texte
}
function portraits(){
 const c=new T.OrthographicCamera(-.595,.595,.595,-.595,.03,10)
 const s0=new T.Scene(),l=new T.DirectionalLight(0xffe6c6,2.1)
 l.position.set(-3,4,5);s0.add(l,new T.HemisphereLight(0xfffdfa,0xcacffe,1.9))
 peintre.setSize(124,124,false)
 window.visagesVerts=[]
 for(let i=0;i<6;i++){
  const m=(i>=3?hostiles[i-3]:groupesRue[i]).corps.clone()
  s0.add(m);m.rotation.y=.27
  const h=new T.Box3().setFromObject(m).max.y
  const vis=i===2?1.477:h-.51
  c.zoom=i===2?.71:1;c.updateProjectionMatrix()
  c.position.set(0,vis,4);c.lookAt(0,vis,0)
  s0.background=new T.Color([0x187883,0x236092,0x775189,0x8e3439,0x8e3439,0x8e3439][i]);peintre.render(s0,c)
  const im=document.createElement('img');im.alt=im.title=['Corsaire','Chevalier','Mage'][i];im.src=toileRue.toDataURL()
  if(i<3)rue('Portraits').appendChild(im)
  else window.visagesVerts.push(im.src)
  s0.remove(m)
 }
 tailleEcran()
}
const crayon=rue('Radar').getContext('2d')
function radarRue(t){
 if(t<prochainRadar)return
 prochainRadar=t+65
 const c=crayon,a=pasRue.az,k=3.31,p=positionRue
 const pt=b=>[(Math.cos(a)*(b.x-p.x)-Math.sin(a)*(b.z-p.z))*k,(Math.sin(a)*(b.x-p.x)+Math.cos(a)*(b.z-p.z))*k]
 c.save();c.setTransform(1,0,0,1,168,168)
 c.fillStyle='#135066';c.fillRect(-168,-168,336,336)
 c.lineCap=c.lineJoin='round'
 for(let i=0;i<3;i++){
  c.strokeStyle=['#7b9b70','#907954','#ebce93'][i]
  for(const e of edges){
   if(Math.hypot(graph[e.a].p.x-p.x,graph[e.a].p.z-p.z)>83)continue
   c.lineWidth=i===0?e.w*7+46:i===1?e.w*7+6:e.w*6.45
   c.beginPath();c.moveTo(...pt(graph[e.a].p));c.lineTo(...pt(graph[e.b].p));c.stroke()
  }
 }
 for(const v of origines){
  c.fillStyle='#e7c58c';c.beginPath();c.arc(...pt(v),v===origines[8]?58:28,0,pi*2);c.fill()
 }
 c.save();c.rotate(a)
 for(const o of monde.lots){
   if(Math.abs(o.p.x-p.x)>64||Math.abs(o.p.z-p.z)>64)continue
   c.save();c.translate((o.p.x-p.x)*k,(o.p.z-p.z)*k);c.rotate(-o.a)
   c.fillStyle='#414f54';c.fillRect(-o.w*k/2,-o.d*k/2,o.w*k,o.d*k)
   c.fillStyle='#8a8170';c.fillRect(-o.w*k/2+2,-o.d*k/2+2,o.w*k-4,o.d*k-4)
   c.restore()
 }
 c.restore()
 for(const z of zonesRouges){
  const [x,y]=pt(z.p)
  if(refuges.has(z.q))continue
  c.beginPath();c.arc(x,y,z.r*k,0,pi*2);c.fillStyle='#dc4224aa';c.fill();c.strokeStyle='#912911';c.lineWidth=2;c.stroke()
  c.font='900 30px Segoe UI';c.fillStyle='#fff9db';c.textAlign='center';c.fillText('!',x,y+10)
 }
 for(let i=2;i>=1;i--){
  c.beginPath();c.arc(...pt(groupesRue[i].pivot.position),5,0,pi*2);c.fillStyle='#13666e';c.fill()
 }
 c.fillStyle='#0c3544';c.strokeStyle='#fff8c4';c.lineWidth=4
 c.beginPath();c.moveTo(0,-17);c.lineTo(13,13);c.lineTo(0,8);c.lineTo(-13,13);c.closePath();c.fill();c.stroke()
 c.save();c.rotate(a);c.translate(0,-141);c.rotate(-a);c.fillStyle='#102e39';c.beginPath();c.arc(0,0,18,0,2*pi);c.fill();c.fillStyle='#ffdfa0';c.font='bold 23px Georgia';c.textAlign='center';c.fillText('N',0,8);c.restore()
 c.restore()
}
function fermerPanneau(){rue('Masque').hidden=true;fenetreRue=false;interrompreClavier();toileRue.focus({preventScroll:true})}
async function voyage(q){
 fermerPanneau();etatRue='trajet'
 if(q!==8){
  try{await chargerLot('rue'+q)}
  catch(e){etatRue='rue';messageRue('Quartier inaccessible · '+e.message);return}
 }
 departQuartier(q);etatRue='rue'
 messageRue(quartiers[q].lieu+' · '+(refuges.has(q)?'Quartier libéré':gardes[q][1]),1950)
}
function ouvrirPanneau(aide=false){
 if(etatRue!=='rue')return
 fenetreRue=true;interrompreClavier()
 rue('Masque').hidden=false;rue('Titre').textContent=aide?'Chasse aux gobelins':'Les neuf quartiers'
 rue('Liste').hidden=aide;rue('Instructions').hidden=!aide
 if(aide)return
 const l=rue('Liste');l.replaceChildren()
 const p=document.createElement('p');p.textContent='Choisis une place pour y rejoindre ton équipage.';l.append(p)
 for(const q of [8,0,1,2,3,4,5,6,7]){
  const b=document.createElement('button');b.type='button'
  b.innerHTML='<i style="background:#'+gardes[q][2].toString(16).padStart(6,'0')+'">'+(q===8?'✦':q+1)+'</i><span><b>'+quartiers[q].nom+'</b><small>'+gardes[q][0]+'</small></span><em>'+(refuges.has(q)?'Libéré':q===quartierRue?'Ici':'›')+'</em>'
  b.onclick=()=>voyage(q);l.append(b)
 }
}
rue('Plan').onclick=()=>ouvrirPanneau()
rue('Aide').onclick=()=>ouvrirPanneau(true)
rue('Fermer').onclick=fermerPanneau
rue('Masque').onclick=e=>{if(e.target===rue('Masque'))fermerPanneau()}
document.addEventListener('keydown',e=>{
 if(!visiteActive||e.ctrlKey||e.altKey||e.metaKey)return
 e.stopImmediatePropagation()
 if(document.getElementById('modal').open)return
 const k=e.key.toLowerCase()
 if(k==='tab')return
 if(e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return
 e.preventDefault()
 if(etatRue==='menu'){if(k==='escape'&&!menuPort.classList.contains('racine'))menuRacine();return}
 if(k==='escape'){if(!e.repeat){if(fenetreRue)fermerPanneau();else ouvrirMenu()}return}
 if(k==='m'&&!e.repeat){if(fenetreRue)fermerPanneau();else ouvrirPanneau();return}
 if(fenetreRue||etatRue!=='rue')return
 if(k==='e'&&!e.repeat){choisirEquipe();return}
 if(k==='r'){pasRue.az=pasRue.cap+pi;pasRue.inclinaison=.30;pasRue.portee=7.95}
 if(k===' '&&!e.repeat)sauterPort()
 touchesRue.add(k)
},true)
document.addEventListener('keyup',e=>{touchesRue.delete(e.key.toLowerCase());if(visiteActive)e.stopImmediatePropagation()},true)
addEventListener('blur',interrompreClavier)
toileRue.oncontextmenu=e=>e.preventDefault()
toileRue.onpointerdown=e=>{
 if(!e.isPrimary||fenetreRue||etatRue!=='rue')return
 toileRue.setPointerCapture(e.pointerId);appuiRue=[e.clientX,e.clientY,e.pointerId]
}
toileRue.onpointermove=e=>{
 if(!appuiRue||appuiRue[2]!==e.pointerId)return
 pasRue.az-=(e.clientX-appuiRue[0])*.0059
 pasRue.inclinaison=clamp(pasRue.inclinaison+(e.clientY-appuiRue[1])*.0044,.069,1.22)
 appuiRue=[e.clientX,e.clientY,e.pointerId]
}
toileRue.onlostpointercapture=()=>appuiRue=null
toileRue.onwheel=e=>{e.preventDefault();pasRue.portee=clamp(pasRue.portee*Math.exp(e.deltaY*.00069),4.3,15)}
const pad=rue('Stick')
function manette(e){
 const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,k=Math.max(32,Math.hypot(dx,dy))
 mancheRue.x=dx/k;mancheRue.y=dy/k
 pad.firstElementChild.style.transform='translate('+dx/k*31+'px,'+dy/k*31+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);manette(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))manette(e)}
pad.onlostpointercapture=()=>{mancheRue.x=mancheRue.y=0;pad.firstElementChild.style.transform='none'}
rue('Bond').onpointerdown=sauterPort


// V36 : nos heros en relief marchent dans la rue, et le joueur choisit son equipe de trois.
// Les figurines d'origine restent la, invisibles : elles portent la position, l'ombre et le trajet vers le plateau.
const CLASSES=[[0,'Archer'],[1,'Chevalier'],[2,'Druide'],[3,'Mage'],[4,'Assassin'],[5,'Invocateur'],[7,'Bastion'],[8,'Horloger'],[9,'Flambeur'],[10,'Corsaire'],[11,'Alchimiste'],[12,'Barde'],[13,'Berserker'],[14,'Artilleur'],[15,'Oracle']]
const nomClasse=r=>CLASSES.find(c=>c[0]===r)[1],CLE_EQUIPE='brise-lames.v36.equipe',CLE_EQUIPAGE='brise-lames.v36.equipage'
// Un hasard rejouable : la meme bande porte le meme equipement tant qu'elle n'est pas battue.
const hasardFixe=n=>()=>{n=n+0x6D2B79F5|0;let v=Math.imul(n^n>>>15,1|n);v=v+Math.imul(v^v>>>7,61|v)^v;return((v^v>>>14)>>>0)/4294967296}
const equipageValide=l=>{try{if(l.length!==3)return false;Combat.duel(0,[l,l]);return !l.some(h=>h.role===5&&h.kit.spells[2]&&!Combat.hasSummon(h.kit))}catch{return false}}
let equipage=null,equipe=[10,1,3],acteursRue=[],commandeEquipe=0,luisance=null
try{
 const l=JSON.parse(localStorage.getItem(CLE_EQUIPAGE)||'null')
 if(l&&equipageValide(l))equipage=l
 else{ // Choix fait avant l'arrivee des sorts et des objets : on garde les heros.
  const r=JSON.parse(localStorage.getItem(CLE_EQUIPE)||'null')
  if(Array.isArray(r)&&r.length===3&&r.every(r=>CLASSES.some(c=>c[0]===r)))equipe=r
 }
}catch{}
equipage??=autoParty(hasardFixe(36),equipe)
equipe=equipage.map(h=>h.role)
// Les bandes se renforcent avec le nombre de quartiers liberes. Mesure : voir LISEZ-MOI.md.
const forcesBandes=[{prix:3600,jeu:1,nom:'Bande légère'},{prix:4200,jeu:2,nom:'Bande aguerrie'},{prix:5400,jeu:2,nom:'Bande redoutable'}]
const forceBande=()=>forcesBandes[Math.min(2,Math.floor(refuges.size/3))]
function equiperBande(roles,q){
 const plafond=forceBande().prix,complet=autoParty(hasardFixe(100+q),roles)
 const groupe=complet.map(h=>({role:h.role,kit:{...Combat.blank(),spells:h.kit.spells.map((_,n)=>n===0)}}))
 const ajouts=[]
 complet.forEach(({kit},i)=>{
  let rang=0
  const ajouter=(champ,n,v)=>ajouts.push({rang:rang++,i,champ,n,v})
  kit.spells.forEach((on,n)=>{if(on&&n)ajouter('spells',n,true)})
  kit.items.forEach((g,n)=>{if(g)ajouter('items',n,g)})
  if(kit.rune)ajouter('rune',null,kit.rune)
 })
 for(const {i,champ,n,v} of ajouts.sort((a,b)=>a.rang-b.rang||a.i-b.i)){
  const k=groupe[i].kit,avant=structuredClone(k)
  if(n===null)k[champ]=v;else k[champ][n]=v
  if(groupe.reduce((s,h)=>s+Combat.price(h.role,h.kit),0)>plafond)groupe[i].kit=avant
 }
 return groupe
}
const visageClasse=(r,w)=>{const d=document.createElement('div');d.className='visage';d.title=nomClasse(r);d.innerHTML=face({role:r,team:0,id:0},w);return d}
function montrerPortraits(){rue('Portraits').replaceChildren(...equipe.map(r=>visageClasse(r,57)))}
// Un reflet doux pour le metal, propre a la rue : celui du plateau appartient a l'autre moteur d'image.
function refletRue(o){
 if(!luisance){
  const sc=new T.Scene();sc.background=new T.Color(0xcfe0ee)
  const sol=new T.Mesh(new T.CircleGeometry(40,24).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xc9a877}));sol.position.y=-2;sc.add(sol)
  const p=new T.PMREMGenerator(peintre);luisance=p.fromScene(sc,.04).texture;p.dispose()
 }
 o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=false;for(const k of [].concat(m.material))if(k.isMeshStandardMaterial){k.envMap=luisance;k.envMapIntensity=.35;k.color.multiplyScalar(.80);k.needsUpdate=true}})
}
async function habillerEquipe(){
 const n=++commandeEquipe,{Acteur}=await import('m49-acteurs')
 const nouveaux=await Promise.all(equipe.map(async(r,i)=>{
  const a=await Acteur.creer(nomClasse(r),{S:personnes,reflet:refletRue,camp:0,sol:(p,b)=>b.y,grand:1.18})
  a.role=r;a.sol0.visible=false;return a
 }))
 if(n!==commandeEquipe){nouveaux.forEach(a=>a.retire());return}
 acteursRue.forEach(a=>a.retire());acteursRue=nouveaux
 acteursRue.forEach((a,i)=>{const g=groupesRue[i];g.corps.visible=false;a.vu=g.pivot.position.clone();a.place(a.vu,g.pivot.rotation.y);a.allure=0})
 montrerPortraits();suivreEquipe(.016,0)
}
function suivreEquipe(dt,t){
 acteursRue.forEach((a,i)=>{
  const g=groupesRue[i],p=g.pivot.position,d=p.distanceTo(a.vu)
  if(d>4){a.place(p,g.pivot.rotation.y);a.allure=0}
  else if(dt>0)a.allure+=(d/dt-a.allure)*(1-Math.exp(-dt*14))
  a.vu.copy(p);a.base.copy(p);a.cap=g.pivot.rotation.y;a.capV=null
  a.saut=etatRue==='rue'?Math.max(0,g.corps.position.y-.081):0
  const marche=a.allure>.6
  if(marche&&a.geste!=='marche')a.joue('marche',{fondu:.12})
  if(!marche&&a.geste==='marche')a.repos()
  if(marche)a.vit=clamp(a.allure/4.6,.8,1.9)
  a.tic(dt||.001,t)
 })
}
function choisirEquipe(){
 if(etatRue!=='rue'||fenetreRue||!combatPret)return
 fenetreRue=true;interrompreClavier()
 window.atelier(false,0,{equipe:equipage,rendre(l){
  const memes=l.map(h=>h.role).join()===equipe.join()
  equipage=structuredClone(l);equipe=equipage.map(h=>h.role)
  try{localStorage.setItem(CLE_EQUIPAGE,JSON.stringify(equipage))}catch{}
  messageRue('Équipe prête · '+equipe.map(nomClasse).join(', '))
  if(!memes)habillerEquipe().catch(e=>{console.error(e);messageRue('Cette équipe ne se charge pas · '+e.message)})
 }})
 document.getElementById('modal').addEventListener('close',()=>{fenetreRue=false;interrompreClavier();toileRue.focus({preventScroll:true})},{once:true})
}
rue('Equipe').onclick=choisirEquipe

// V36 : la bulle « Ton objectif », toujours a l'ecran en ville, avec une fleche vers les gobelins les plus proches.
let objectifVu='',objectifReplie=false
const bulleObjectif=rue('Objectif'),auDoigt=matchMedia('(pointer:coarse)')
function plierObjectif(oui){objectifReplie=oui;bulleObjectif.classList.toggle('replie',oui);rue('ObjectifPlier').textContent=oui?'Objectif':'×';rue('ObjectifPlier').setAttribute('aria-label',oui?'Afficher ton objectif':'Réduire ton objectif')}
function suivreObjectif(){
 if(etatRue!=='rue')return
 const q=quartierRue,n=refuges.size,libre=refuges.has(q)
 let zone=null,loin=1e9
 if(!libre)for(const z of zonesRouges)if(z.q===q){const d=Math.max(0,Math.hypot(z.p.x-positionRue.x,z.p.z-positionRue.z)-z.r);if(d<loin){loin=d;zone=z}}
 const etat=[q,n,libre,loin<1,auDoigt.matches].join()
 if(etat!==objectifVu){
  if(objectifVu&&objectifVu.split(',')[1]!==String(n))plierObjectif(false)
  objectifVu=etat
  const tout=n===9
  rue('ObjectifTitre').textContent=tout?'Toute la ville est libre !':libre?'Quartier libéré !':'Chasse les gobelins'
  rue('ObjectifTexte').textContent=tout?'Bravo, les neuf bandes sont parties.':libre?'Choisis le quartier suivant sur la carte.':loin<1?'Ils sont tout près. Avance encore, ils vont surgir !':'Suis la flèche jusqu’aux fanions rouges et gagne le combat.'+(auDoigt.matches&&!n?' Marche avec le rond en bas à gauche.':'')
  rue('ObjectifCarte').hidden=!libre||tout
  rue('ObjectifFleche').hidden=!zone||loin<1
  rue('ObjectifCompte').textContent=n+' / 9 quartiers libres'
 }
 if(zone&&loin>=1){
  const v=new V();cameraRue.getWorldDirection(v);const x=zone.p.x-positionRue.x,z=zone.p.z-positionRue.z
  rue('ObjectifPointe').style.transform='rotate('+Math.atan2(-x*v.z+z*v.x,x*v.x+z*v.z)+'rad)'
  rue('ObjectifDistance').textContent=Math.max(1,Math.round(loin))+' m'
 }
}
setInterval(suivreObjectif,150)
rue('ObjectifPlier').onclick=()=>plierObjectif(!objectifReplie)
rue('ObjectifCarte').onclick=()=>ouvrirPanneau()

// V36 : le menu principal, en panneaux de bois plantes devant la ville, et le film au premier lancement.
const CLE_REFUGES='brise-lames.v36.refuges'
const menuPort=document.getElementById('menuPort'),filmPort=document.getElementById('filmPort')
const lireCle=k=>{try{return localStorage.getItem(k)}catch{return null}},garderCle=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
try{for(const q of JSON.parse(lireCle(CLE_REFUGES)||'[]'))if(Number.isInteger(q)&&q>=0&&q<9)refuges.add(q)}catch{}
const garderRefuges=()=>garderCle(CLE_REFUGES,JSON.stringify([...refuges]))
// Le point de vue du menu : la ville au premier plan, les deux yeux de Bernard derriere.
const cadreMenu={cible:[-20,197,0],r:332,az:1.47,el:.235,fov:46}
let accueilli=false,filmOuvert=false,filmSuite=null,retourVue=null,sonLance=false
function lancerSon(){sonLance=true;Son.start()}
for(const n of ['pointerdown','keydown'])addEventListener(n,()=>{if(!sonLance&&accueilli&&!filmOuvert)lancerSon()},true)
function viserMenu(t){
 const c=cadreMenu,calme=matchMedia('(prefers-reduced-motion: reduce)').matches,k=calme?0:t*.001
 const etroit=cameraRue.aspect<1,az=c.az+.11*Math.sin(k*.09),el=c.el+.025*Math.sin(k*.13),r=c.r*(etroit?1.45:1)
 const v=new V(...c.cible)
 cameraRue.position.set(v.x+r*Math.cos(el)*Math.sin(az),v.y+r*Math.sin(el),v.z+r*Math.cos(el)*Math.cos(az))
 cameraRue.fov=c.fov;cameraRue.updateProjectionMatrix();cameraRue.lookAt(v)
 // Les panneaux occupent la gauche : on decale la ville vers la droite.
 if(!etroit){const L=toileRue.clientWidth,A=toileRue.clientHeight;cameraRue.setViewOffset(L,A,-L*.13,0,L,A)}
 airPort.position.copy(cameraRue.position)
}
function brumeMenu(oui){mondeRue.fog.near=oui?170:36;mondeRue.fog.far=oui?520:142}
// Du menu a la rue, la camera descend au lieu de sauter.
function glisserVersRue(){
 if(!retourVue)return
 retourVue.t0??=performance.now()
 const k=clamp((performance.now()-retourVue.t0)/1700,0,1),e=k*k*(3-2*k)
 const p=cameraRue.position.clone(),q=cameraRue.quaternion.clone()
 cameraRue.position.lerpVectors(retourVue.p,p,e);cameraRue.quaternion.slerpQuaternions(retourVue.q,q,e)
 cameraRue.fov=retourVue.fov+(54-retourVue.fov)*e;cameraRue.updateProjectionMatrix()
 airPort.position.copy(cameraRue.position)
 mondeRue.fog.near=170+(36-170)*e;mondeRue.fog.far=520+(142-520)*e
 if(k===1)retourVue=null
}

// ---------- les panneaux
const DESSINS={
 solo:'<path d="M8 40 30 18l4 4-22 22zM31 11l10 10 4-14zM12 34l6 6M40 40 18 18M8 8l4 14 10-10z"/>',
 multi:'<circle cx="16" cy="16" r="7"/><circle cx="33" cy="16" r="7"/><path d="M4 41c0-10 5-15 12-15 4 0 7 2 8 4 2-2 5-4 9-4 7 0 12 5 12 15z"/>',
 options:'<circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="4"/><path d="M24 3v42M3 24h42M9 9l30 30M39 9 9 39"/>',
 bug:'<path d="M12 24a12 9 0 0 1 24 0v4a12 9 0 0 1-24 0zM18 16V9M30 16V9M12 22 5 17l-1-8M36 22l7-5 1-8M13 31l-7 5M16 35l-4 7M35 31l7 5M32 35l4 7"/>',
 ville:'<path d="M6 42V22l9-8 9 8v20M24 42V12l8-7 9 7v30M4 42h40M12 42v-9h6v9M30 20h5M30 28h5"/>',
 duel:'<path d="M9 39 35 7l6-1-1 6L14 38M8 30l10 10M39 39 27 25M40 30 30 40"/>',
 livre:'<path d="M24 12C18 7 10 7 5 9v29c6-2 13-2 19 3 6-5 13-5 19-3V9c-5-2-13-2-19 3zM24 12v29"/>',
 deux:'<path d="M5 9h38v25H5zM17 42h14M24 34v8M24 9v25"/>',
 loin:'<path d="M5 34h38l-6 9H11zM24 34V5M24 7l14 20H24M24 12 12 27h12"/>',
 son:'<path d="M6 18h8l12-10v32L14 30H6zM33 17q6 7 0 14M38 11q11 13 0 26"/>',
 image:'<path d="M5 9h38v30H5zM5 32l11-11 9 9 6-6 12 11"/><circle cx="32" cy="17" r="3"/>',
 film:'<path d="M5 9h38v30H5zM13 9v30M35 9v30M5 19h8M5 29h8M35 19h8M35 29h8M21 18l8 6-8 6z"/>',
 ecran:'<path d="M6 17V7h10M32 7h10v10M42 31v10H32M16 41H6V31"/>',
 retour:'<path d="M20 9 6 24l14 15M7 24h35"/>',
 refaire:'<path d="M40 20A17 17 0 1 0 41 29M41 8v13H28"/>'
}
const icone=n=>'<svg class="embleme" viewBox="0 0 48 48" aria-hidden="true">'+DESSINS[n]+'</svg>'
// Une planche dessinee au trait : bord entaille, veines, deux clous. Chaque planche a sa forme.
function planche(i,pointe=true){
 const d=n=>Math.sin(i*12.9+n*7.7)*2.4,b=pointe
  ?`M${6+d(1)} ${7+d(2)} L120 ${5+d(3)} 262 ${7+d(4)} 356 ${6+d(5)} L394 ${43+d(6)} 357 ${80+d(7)} 210 ${82+d(8)} 96 ${80+d(9)} ${7+d(10)} ${81+d(11)} L${13+d(12)} 60 ${5+d(13)} 41 ${12+d(14)} 24Z`
  :`M${7+d(1)} ${8+d(2)} L130 ${5+d(3)} 270 ${7+d(4)} ${392+d(5)} ${6+d(6)} L${387+d(7)} 30 ${394+d(8)} 52 ${391+d(9)} ${81+d(10)} L230 ${82+d(11)} 90 ${80+d(12)} ${8+d(13)} ${82+d(14)} L${13+d(15)} 55 ${6+d(16)} 34Z`
 return `<svg class="bois" viewBox="0 0 400 88" preserveAspectRatio="none" aria-hidden="true"><path class="fond" d="${b}"/><path class="veine" d="M18 ${23+d(3)}q90 ${7+d(2)} 178 0t168 ${d(5)}M20 ${43+d(6)}q60 -8 130 ${d(7)}t214 2M22 ${64+d(8)}q100 7 180 ${d(9)}t140 -2M250 ${32+d(4)}q22 -9 40 0t-40 4"/><path class="jour" d="M14 12 L352 11"/><circle class="clou" cx="26" cy="22" r="3.6"/><circle class="clou" cx="26" cy="67" r="3.6"/></svg>`
}
function panneaux(titre,liste,retour){
 const nav=document.getElementById('menuPanneaux');nav.replaceChildren()
 document.getElementById('menuRubrique').textContent=titre||'';document.getElementById('menuRubrique').hidden=!titre
 menuPort.classList.toggle('racine',!titre)
 const tout=retour?[...liste,{nom:'Retour',dessin:'retour',faire:retour,petit:true}]:liste
 tout.forEach((p,i)=>{
  const b=document.createElement('button');b.type='button';b.className='panneau'+(p.petit?' petit':'')+(p.or?' or':'')
  b.style.setProperty('--biais',[-1.3,.9,-.7,1.2,-1][i%5]+'deg');b.style.setProperty('--rang',i)
  b.innerHTML=planche(i+(titre||'').length,!p.petit)+icone(p.dessin)+'<span class="mots"><b></b><small></small></span>'
  b.querySelector('b').textContent=p.nom;const s=b.querySelector('small');if(p.detail)s.textContent=p.detail;else s.remove()
  b.onclick=()=>p.faire(b);nav.append(b)
 })
 nav.querySelector('button').focus({preventScroll:true})
}
const versDuel=mode=>{garderRefuges();location.href='duel.html#'+mode}
function menuRacine(){
 panneaux('',[
  {nom:'Jeu solo',dessin:'solo',faire:menuSolo,or:true},
  {nom:'Multijoueur',dessin:'multi',faire:menuMulti},
  {nom:'Options',dessin:'options',faire:menuOptions},
  {nom:'Signaler un bug',dessin:'bug',faire:signalerBug}
 ])
}
function menuSolo(){
 const n=refuges.size,l=[
  {nom:n&&n<9?'Continuer':'Chasse aux gobelins',detail:n===9?'Tous les quartiers sont libres':n?n+(n>1?' quartiers libérés':' quartier libéré')+' sur 9':'Libère les neuf quartiers de la ville',dessin:'ville',faire:partirEnVille,or:true},
  {nom:'Duel',detail:'Contre l’ordinateur, trois cartes',dessin:'duel',faire:()=>versDuel('solo')},
  {nom:'Apprendre à jouer',detail:'Quelques minutes, pas à pas',dessin:'livre',faire:()=>versDuel('tuto')}]
 if(n)l.push({nom:'Recommencer',detail:'Les gobelins reviennent partout',dessin:'refaire',faire(b){
  const s=b.querySelector('small');if(!b.classList.contains('sur')){b.classList.add('sur');s.textContent='Clique encore pour confirmer';return}
  refuges.clear();garderRefuges();mettreLieu(8);departQuartier(8);menuSolo()}})
 panneaux('Jeu solo',l,menuRacine)
}
function menuMulti(){
 panneaux('Multijoueur',[
  {nom:'Même écran',detail:'À deux ici, chacun son tour',dessin:'deux',faire:()=>versDuel('ami')},
  {nom:'À distance',detail:'Chacun chez soi, avec un code',dessin:'loin',faire:()=>versDuel('distance')}
 ],menuRacine)
}
function menuOptions(){
 panneaux('Options',[
  {nom:'Son',detail:'Musique, bruitages, répliques',dessin:'son',faire:()=>Son.panel()},
  {nom:'Image',detail:'Qualité et caméra',dessin:'image',faire:reglerImage},
  {nom:'Plein écran',dessin:'ecran',faire:()=>PleinEcran.basculer()},
  {nom:'Revoir le film',detail:'Bernard, avant la ville',dessin:'film',faire:()=>jouerFilm(()=>{menuPort.hidden=false})}
 ],menuRacine)
}
function signalerBug(){
 Accueil.avis()
 const m=document.getElementById('modal');m.querySelector('h2').textContent='Signaler un bug'
 m.querySelector('p').textContent='Dis ce qui s’est passé, et ce que tu faisais juste avant.'
 document.getElementById('avisPlus').textContent='Version : '+Accueil.version+', menu\nÉcran : '+innerWidth+' × '+innerHeight+'\nQuartiers libérés : '+refuges.size+' / 9\nÉquipe : '+equipe.map(nomClasse).join(', ')+(probleme?'\nProblème relevé : '+probleme:'')
}

// ---------- ouvrir, fermer
function ouvrirMenu(suite=menuRacine){
 if(etatRue!=='rue'&&etatRue!=='menu')return
 etatRue='menu';retourVue=null;interrompreClavier();brumeMenu(true)
 rue('HUD').hidden=true;rue('Avis').hidden=true;jalons.visible=false;menuPort.hidden=false
 suite()
}
function partirEnVille(){
 retourVue={p:cameraRue.position.clone(),q:cameraRue.quaternion.clone(),fov:cameraRue.fov}
 cameraRue.clearViewOffset()
 menuPort.hidden=true;etatRue='rue';jalons.visible=true;rue('HUD').hidden=false
 viserRue(0,true);constaterRisque();mettreLieu(quartierRue)
 toileRue.focus({preventScroll:true})
 plierObjectif(false);suivreObjectif()
}
function jouerFilm(suite,mode='jeu'){
 filmSuite=suite;filmOuvert=true;menuPort.hidden=true;Son.finish()
 const f=document.createElement('iframe');f.allow='autoplay; fullscreen';f.title='Bernard, avant la ville';f.src='film/film.html?'+mode
 filmPort.replaceChildren(f);filmPort.hidden=false;f.onload=()=>f.focus()
}
addEventListener('message',e=>{
 if(!filmOuvert||e.data!=='film-fini'||e.source!==filmPort.firstChild?.contentWindow)return
 filmOuvert=false;filmPort.hidden=true;filmPort.replaceChildren()
 const f=filmSuite;filmSuite=null;lancerSon();f?.()
 if(!menuPort.hidden)menuPort.querySelector('button')?.focus({preventScroll:true})
})
// La barre de chargement est finie : le film a chaque lancement ou F5 (demande de Origine, pour l'instant).
// Seul le retour d'un duel (#menu) va droit au menu ; l'adresse est nettoyee pour que F5 relance tout.
function accueillir(){
 if(accueilli)return
 accueilli=true;ouvrirMenu()
 const c=rue('Chargement'),retour=['#menu','#ville'].includes(location.hash),enVille=location.hash==='#ville'
 if(retour){try{history.replaceState(null,'',location.pathname)}catch{}c.hidden=true;if(enVille)partirEnVille();return}
 // Nouveau joueur : le didacticiel suit le film. Il ne revient pas une fois fini ou quitte.
 const neuf=!lireCle('brise-lames.tutoriel.v1')
 jouerFilm(()=>{
  if(!neuf){menuPort.hidden=false;return}
  rue('Message').textContent='On prépare ta première leçon…';rue('Progres').removeAttribute('value');c.hidden=false
  versDuel('tuto')
 },'debut')
 filmPort.firstChild.addEventListener('load',()=>{c.hidden=true})
}
document.getElementById('menuEnseigne').insertAdjacentHTML('afterbegin',planche(3,false))
rue('Menu').onclick=()=>ouvrirMenu()
// Quelques mouettes passent dans le ciel du menu
for(const [haut,duree,retard,taille] of [[9,34,-6,44],[17,47,-29,30],[6,41,-20,24],[26,55,-48,36]]){
 const m=document.createElement('i');m.className='mouette';m.style.cssText=`top:${haut}%;--d:${duree}s;--r:${retard}s;width:${taille}px`
 m.innerHTML='<svg viewBox="0 0 60 30"><path d="M30 19Q20 3 3 9q14 0 22 13 5 5 10 0Q43 9 57 9 40 3 30 19z"/></svg>';menuPort.prepend(m)
}
// Le meme reglage sert au menu, en ville et en combat.
function reglerImage(){const b=document.getElementById('reglages3d');if(!b)return;interrompreClavier();b.click();const f=document.getElementById('close');if(f)f.textContent='Retour'}
rue('Image').onclick=reglerImage
try{const q=JSON.parse(lireCle('brise-lames.v36.vue3d')||'{}').finesse;if(q!==undefined)reglerNettete(q)}catch{}

let villePrete=false
window.patrouille={
 pret:false,
 get quartierNom(){return quartiers[defi].nom},
 get enRue(){return visiteActive},
 get enCombat(){return etatRue==='partie'},
 get etat(){return {phase:etatRue,quartier:quartierRue,arene:defi,position:positionRue.toArray(),cap:pasRue.cap,bond:pasRue.haut,allies:groupesRue.map(a=>a.pivot.position.toArray()),zone:enDanger,immunite,libres:[...refuges],lots:lotsPort.size,villePrete,combatPret,probleme}},
 get vue(){return {azimut:pasRue.az,inclinaison:pasRue.inclinaison,portee:pasRue.portee}},
 get zones(){return zonesRouges.map(z=>[z.q,...z.p.toArray(),z.r])},
 armer(){combatPret=true;habillerEquipe().catch(e=>console.error(e)).finally(accueillir);rue('Attente').hidden=true;autoriserJeu()},
 get champ(){return angleParvis(defi)},
 get ancrage(){return mesurerParvis()},
 stade,costume,fin,souci,gres,qualite:reglerNettete,
 get reperes(){solPort.updateMatrixWorld(true);const b=new T.Box3().setFromObject(solPort),y=new T.Box3().setFromObject(solPort.getObjectByName('Bernard • le guetteur'));return {ville:[b.min.toArray(),b.max.toArray()],yeux:[y.min.toArray(),y.max.toArray()],places:quartiers.map((q,i)=>[q.nom,parvis[i].point.toArray().map(Math.round)])}},
 cadreMenu
}
rue('Progres').value=3
await Promise.all([chargerLot('sommet'),chargerLot('pierre')])
portraits();departQuartier(8);guetter(0)
amorcer(8)
document.querySelector('main').inert=true
peintre.render(mondeRue,cameraRue)
rue('Progres').value=4
setTimeout(accueillir,15000)
etatRue='menu'
rue('HUD').hidden=true;brumeMenu(true)
patrouille.pret=true
requestAnimationFrame(cadreRue)
const tours=[0,7,1,6,2,5,3,4]
async function alentours(){
 for(const n of tours){
  await new Promise(ok=>setTimeout(ok,35))
  await chargerLot('rue'+n)
 }
 villePrete=true
}
alentours().catch(souci)

}
