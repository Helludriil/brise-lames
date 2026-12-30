// Brise-Lames • Victor. Le Fanal vu depuis la place. Toutes les cotes sont en mètres.
window.facadePort=function(T,id){
 const g=new T.Group(),mats=new Map(),boite=new T.BoxGeometry(),roc=new T.IcosahedronGeometry(1,0),V=T.Vector3
 const pi=Math.PI,creme=0xffefcb,ble=0xeed6aa,miel=0xd5994b,or=0xf5bd4b,bois=0x875032,roux=0xae683a,brun=0x492c27,trait=0x281f24,bleu=0x233d61,azur=0x437a9f,sombre=0x132937,verre=0x346170,pierre=0xb79974,bas=0x796052,vert=0x206963,rouge=0xbb3830,violet=0x703985
 let seed=id*3331+263
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},pick=arr=>arr[Math.floor(rand()*arr.length)]
 const pierres=[0xc3a17b,0xcdab83,0xd7b98e,0xd5b18a,0xdcbf9b,0xd2b78f]
 const tuiles=[0x275383,0x244878,0x245284,0x315e8b,0x365985,0x284772,0x285078]
 function m(geo,c,x,y,z){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.88,side:T.DoubleSide,flatShading:true}))
 const o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
 function b(x,y,z,w,h,d,c){const o=m(boite,c,x,y,z);o.scale.set(w,h,d);return o}
 function rond(x,y,z,r,h,c,r2=r,n=10){return m(new T.CylinderGeometry(r2,r,h,n),c,x,y,z)}
 function boule(x,y,z,w,h,d,c){const o=m(roc,c,x,y,z);o.scale.set(w,h,d);o.rotation.y=rand()*pi;return o}
 function barre(x,y,z,X,Y,Z,l,c,d=l){let v=new V(X-x,Y-y,Z-z),o=b((x+X)/2,(y+Y)/2,(z+Z)/2,l,v.length(),d,c);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o}
 function profil(arr,z,ep,c){
 const f=new T.Shape(arr.map(([x,y])=>new T.Vector2(x,y)))
 return m(new T.ExtrudeGeometry(f,{depth:ep,bevelEnabled:false}),c,0,0,z)
 }
 function arche(x,y,z,l,h,ep,c){let r=l/2,k=y+h-r,t=[[x-r,y],[x+r,y]]
 for(let i=0;i<=12;i++)t.push([x+r*Math.cos(i*pi/12),k+r*Math.sin(i*pi/12)])
 return profil(t,z,ep,c)}
 const sills=(x,y,z,w,c)=>{b(x,y,z,w,.16,.29,brun);b(x,y+.084,z+.022,w+.075,.087,.33,c)}
 function parement(x,y,z,w,h,d=1){
 const n=Math.max(1,Math.round(h/.37)),a=h/n
 for(let j=0;j<n;j++){let i=x-w/2;while(i<x+w/2-.018){let l=Math.min(.55+rand()*.65,x+w/2-i);if(x+w/2-i-l<.28)l=x+w/2-i
 b(i+l/2,y+(j+.5)*a,z,l-.016,a-.014,d*.11+rand()*.045,pick(pierres));i+=l}}
 }
 function fond(w,d,deep){b(0,-deep/2,0,w,deep,d,bas);parement(0,-deep,d/2,w,deep)
 for(const s of [-1,1]){for(let k=0;k<6;k++)b(s*(w/2+.028),-.28-.53*k,0,.1,.51,d-.04,pick(pierres))}}
 function tuilage(x,y,z,w,rise,d){
  const u=w/2,l=Math.hypot(u,rise),a=Math.atan2(rise,u)
  for(const s of [-1,1]){
   b(x+s*u/2,y+rise/2,z,l+.13,.23,d,bleu).rotation.z=-s*a
   const nr=Math.ceil(l/.45)
   for(let j=0;j<nr;j++){
    const L=(j+.5)*l/nr
    let pos=-d/2
    for(let i=0;pos<d/2-.001;i++){
     let D=Math.min(j%2&&i===0?.285:.57,d/2-pos)
     const t=b(x+s*(L*Math.cos(a)+.127*Math.sin(a)),y+rise-L*Math.sin(a)+.127*Math.cos(a),pos+z+D/2,l/nr+.015,.079,D-.012,pick(tuiles))
     t.rotation.z=-s*(a+.066);pos+=D
    }
   }
   for(let e of [-1,1]){
    const f=z+e*(d/2+.045)
    barre(x,y+rise+.08,f,x+s*(u+.04),y+.015,f,.345,trait,.18)
    barre(x,y+rise+.072,f+e*.07,x+s*u,y+.01,f+e*.07,.211,bois,.108)
    barre(x,y+rise+.09,f+e*.136,x+s*u,y+.02,f+e*.136,.044,roux,.028)
   }
   b(x+s*u,y-.066,z,.21,.23,d+.15,brun)
  }
  rond(x,y+rise+.13,z,.154,d+.39,bleu,.154,8).rotation.x=pi/2
 }
 function lanterne(x,y,z){
  b(x,y+.42,z-.13,.094,.084,.55,brun);b(x,y+.28,z+.074,.076,.25,.076,trait)
  b(x,y-.07,z+.075,.262,.43,.258,0xffcb55)
  for(const s of [-1,1])b(x+s*.134,y-.07,z+.21,.039,.47,.054,trait)
  rond(x,y+.19,z+.077,.28,.16,sombre,.078,4).rotation.y=pi/4
  rond(x,y-.325,z+.077,.12,.1,brun,.211,6);boule(x,y-.423,z+.07,.056,.073,.056,or)
 }
 function baie(x,y,z,w,h,haut=false){
  if(haut)arche(x,y-.06,z,w+.23,h+.15,.125,brun);else b(x,y+h/2,z+.053,w+.22,h+.23,.165,brun)
  if(haut)arche(x,y,z+.13,w,h,.067,verre);else b(x,y+h/2,z+.145,w,h,.1,verre)
  const hh=haut?h-w*.5:h
  for(const s of [-1,1]){
    b(x+s*(w/2+.024),y+hh/2,z+.21,.082,hh,.116,bois)
    b(x+s*w/4,y+hh*.335,z+.202,w/2-.09,hh*.55,.03,s===1?0xf9bd5c:0xed963a)
  }
  for(const a of [.04,.655,.96])b(x,y+a*hh,z+.24,w,.076,.097,brun)
  b(x,y+h/2,z+.243,.078,h,.095,brun)
  sills(x,y-.075,z+.222,w+.41,pierre)
 }
 function porte(x,z,l,h){
  const y=.08,r=l/2,u=y+h-r
  arche(x,y-.1,z,l+.56,h+.52,.135,brun);arche(x,y,z+.145,l+.09,h+.04,.135,trait)
  arche(x,y,z+.264,l,h,.022,bois)
  for(let i=0;i<8;i++){const X=((i+.5)/8-.5)*l,H=h-r+Math.sqrt(r*r-(Math.abs(X)+l/16)**2+1e-8)
   b(x+X,y+H/2,z+.288,l/8-.017,H,.065,pick([bois,roux,0x975731,0x824829]))}
  for(let i=0;i<11;i++){const a=i*pi/11+.012,A=(i+1)*pi/11-.012,R=r+(i===5?.47:.36)
   profil([[x+(r+.07)*Math.cos(a),u+(r+.07)*Math.sin(a)],[x+R*Math.cos(a),u+R*Math.sin(a)],[x+R*Math.cos(A),u+R*Math.sin(A)],[x+(r+.07)*Math.cos(A),u+(r+.07)*Math.sin(A)]],z+.15,i===5?.29:.23,pick(pierres))}
  for(const s of [-1,1])for(let i=0;i<6;i++)b(x+s*(r+.205),u*(i+.5)/6,z+.23,.284,u/6-.017,.293,pick(pierres))
  for(let k of [.48,u-.15]){b(x-.086,k,z+.353,l-.18,.138,.101,trait);for(let dx of [-.64,.43])boule(x+dx,k,z+.425,.048,.048,.04,or)}
  b(x+r*.68,y+1.04,z+.386,.15,.365,.13,trait);boule(x+r*.68,y+1.04,z+.485,.09,.09,.086,or)
  b(x,.056,z+.35,l+.57,.105,.69,pierre)
 }
 function bac(x,y,z,w){
   b(x,y,z,w,.42,.49,bois);for(const d of [-.18,.18])b(x,y+d,z+.005,w+.05,.064,.53,brun)
   for(let j=0;j<w*4;j++){
    const X=x-w/2+.13+j*.25
    boule(X,y+.27,z,.27,.15+rand()*.16,.28,pick([0x4c772e,0x38734a,0x80a431]))
    if(j%2===0)boule(X,y+.48,z+.115,.102,.105,.097,pick([0xe4443c,0xffcc66,0xe88479]))
   }
 }
 function toile(x,y,z,w,d,c,n){
  const h=d*.235,L=w/n
  for(let i=0;i<n;i++){
   const X=x-w/2+(i+.5)*L,C=i%2?creme:c
   b(X,y-h*.5,z+d*.5,L+.005,.095,Math.hypot(h,d),C).rotation.x=Math.atan2(h,d)
   const Y=y-h
   profil([[X-L*.5,Y+.02],[X+L*.5,Y+.02],[X+L*.5,Y-.186],[X+L*.33,Y-.284],[X,Y-.337],[X-L*.33,Y-.284],[X-L*.5,Y-.186]],z+d-.035,.066,C)
  }
  b(x,y+.043,z,w+.27,.14,.16,brun)
  for(let s of [-1,1])barre(x+s*(w*.5-.09),y-h-1.08,z,x+s*(w*.5-.09),y-h-.041,z+d-.095,.103,bois)
 }
 function tonneau(x,y,z,r=.46){
 const h=r*2.7
 rond(x,y+h*.25,z,r*.84,h*.5,roux,r,12);rond(x,y+h*.75,z,r,h*.5,bois,r*.84,12)
 for(let i of [.055,.265,.757,.945])rond(x,y+h*i,z,r*(1.055-.32*Math.abs(i-.5)),.077,sombre,undefined,12)
 rond(x,y+h,z,r*.74,.043,miel)
 for(let j=0;j<12;j++){const a=j*pi/6,X=Math.cos(a)*r,Z=Math.sin(a)*r
 for(const s of [-1,1])barre(x+X,y+h/2,z+Z,x+X*.84,y+h/2+s*h*.49,z+Z*.84,.021,brun)}
 }
 function garde(x,y,z,w){
 b(x,y+.83,z,w+.2,.132,.179,bois);b(x,y+.19,z,w,.133,.154,brun)
 for(let i of [-1,1]){b(x+i*w*.5,y+.51,z,.178,1,.178,brun);b(x+i*w*.5,y+1,z,.23,.095,.23,miel)}
 const n=Math.ceil(w/1.49)
 for(let j=0;j<n;j++){
 let q=x-w*.5+j*w/n;for(let s of [-1,1])barre(q,y+.5+s*.292,z,q+w/n,y+.5-s*.292,z,.085,bois)
 }}

 if(id===2){
  // La taverne. Pignon à ferme apparente et salle en encorbellement au-dessus du comptoir.
  fond(8,6,3.8)
  b(0,2.1,0,8,4.2,6,creme);b(0,4.34,0,8.35,.31,6.42,brun)
  b(0,4.51,0,8.46,.136,6.46,roux)
  profil([[-4.09,4.57],[-4.09,6.67],[0,9.96],[4.09,6.67],[4.09,4.57]],-3.1,6.2,creme)
  tuilage(0,6.17,0,4.79*2,3.84,7.46)
  b(-2.87,7.86,-1.7,.88,3.81,.94,pierre);b(-2.87,9.78,-1.7,1.05,.34,1.11,bas);b(-2.87,10,-1.7,1,.17,1.06,ble)
  for(const s of [-1,1]){
    for(const j of [-3,-1.53,.1,1.53,3])b(s*4.014,2.29,j,.21,4.19,.224,brun)
    for(let n of [-1,1])barre(s*4.04,1.01,0,s*4.04,3.97,n*2.88,.18,bois,.16)
    b(s*4.04,5.91,0,.15,.23,6.2,brun)
    b(s*4.12,.42,0,.14,.83,6.1,pierre)
    for(let j of [-2.26,.84,2.25]){b(s*4.143,2.21,j,.14,1.64,.95,brun);b(s*4.232,2.21,j,.075,1.43,.78,verre);b(s*4.29,2.21,j,.07,1.42,.09,bois);b(s*4.29,2.46,j,.08,.105,.87,bois)}
    for(let i=0;i<6;i++)b(s*4.12,4.05,-2.62+i*1.04,.59,.22,.21,bois)
    for(let j of [3.15,-3.15]){
     b(s*3.97,5.41,j,.234,1.89,.2,brun)
     barre(0,9.64,j,s*4.15,6.23,j,.205,brun,.212)
     barre(s*1.13,6.05,j,s*2.46,7.55,j,.175,bois,.216)
     b(s*1.15,6.93,j,.185,4.78,.197,brun);b(s*2.93,5.46,j,.17,1.88,.17,brun)
     for(let r of [-1,1])barre(s*2.065-.75,5.34-r*.66,j,s*2.065+.75,5.34+r*.66,j,.116,bois,.16)
    }
  }
  for(const j of [-3.16,3.16]){
   b(0,6.14,j,8.59,.23,.26,brun);b(0,7.84,j,.17,3.27,.2,bois)
   b(0,8.3,j,3.54,.18,.2,brun)
  }
  for(const X of [-3.86,-3.28,-.43,.12,3.91]){b(X,2.11,3.074,.211,4.25,.214,brun);b(X,2.09,3.194,.076,4.12,.025,bois)}
  porte(-1.88,3,1.84,3.22)
  baie(0,6.44,3.15,1.59,1.41)
  for(let X of [-2.15,2.15])baie(X,4.82,3.27,1.04,1.07)
  b(1.95,1.99,3.106,3.45,2.17,.145,brun)
  b(1.95,2,3.19,3.24,1.95,.11,verre)
  for(let i of [.66,1.34,2,2.66,3.31])b(i,2.02,3.288,.085,1.99,.117,bois)
  for(let k=0;k<4;k++){const a=.747+k*.666;for(let j of [0,.16])barre(a+j,1.56,3.257,a+j+.244,2.18,3.257,.038,0x729495,.024)}
  b(1.95,2.54,3.28,3.3,.102,.136,bois)
  b(1.95,1.04,3.46,3.95,.174,.89,roux);b(1.95,.89,3.28,3.64,.15,.45,brun)
  parement(2,.03,3.05,3.84,.76)
  toile(1.97,3.69,3.22,4.38,1.93,rouge,9)
  lanterne(-.39,2.25,3.4);lanterne(-3.52,2.25,3.43)
  // Plaque 48, chiffres en relief.
  b(-1.86,3.94,3.42,1.67,.88,.18,trait);b(-1.86,3.94,3.517,1.58,.8,.046,or);b(-1.86,3.94,3.549,1.46,.698,.05,vert)
  for(const i of [-1,1]){b(-1.72,3.94+.14*i,3.59,.085,.315,.07,creme);b(-1.28,3.94+.14*i,3.59,.085,.315,.07,creme)}
  for(const k of [-.26,0,.26])b(-1.5,3.94+k,3.59,.44,.078,.07,creme)
  b(-2.037,3.94,3.59,.087,.59,.07,creme);b(-2.21,3.889,3.59,.51,.084,.07,creme);barre(-2.41,3.89,3.59,-2.21,4.23,3.59,.083,creme)
  b(0,-1.88,4.33,8,3.34,2.69,bas);parement(0,-3.26,5.672,8,3.07)
  b(0,-.139,4.35,8.27,.25,2.7,brun);b(1.75,-.18,8.43,3.15,.29,5.57,brun)
  for(let i=0;i<11;i++)b(0,-.052,3.13+.243*i,8.22,.096,.233,pick([0xc68a53,0xcd945d,0xc38b58,0xd39860]))
  for(let i=0;i<22;i++)b(1.75,-.053,5.82+.25*i,3.12,.094,.24,pick([0xc9925e,0xd39b69,0xca8951]))
  for(let s of [-1,1]){
    for(let Z of [5.67,8.28,10.43]){b(1.75+s*1.45,-1.01,Z,.175,3.93,.19,brun);b(1.75+s*1.45,.98,Z,.238,.126,.22,or)}
    for(let H of [.35,.815])b(1.75+s*1.45,H,8.1,.118,.128,4.87,bois)
  }
  garde(-1.92,0,5.49,4.05);bac(-1.92,.88,5.55,2.93);tonneau(-3.64,0,3.925,.369);tonneau(-3.345,0,4.711,.295);tonneau(3.59,0,4.16,.386)
  bac(0,6.31,3.65,2.09)
  // Une chope sculptée sur un médaillon de laiton, suspendue à la potence côté mer.
  const ex=-3.48,ey=3.294,ez=4.03
  b(ex,3.8,3.255,.148,.87,.146,trait)
  b(ex,4.105,3.682,.096,.105,1.12,trait)
  barre(ex,3.53,3.302,ex,4.104,3.89,.072,trait)
  boule(ex,4.103,4.26,.092,.092,.108,or)
  for(const s of [-1,1])b(ex+.229*s,3.91,ez,.044,.39,.066,or)
  for(const [d,r,c] of [[0,.596,trait],[.048,.566,or],[.083,.511,vert],[.11,.458,sombre]])
   rond(ex,ey,ez+d,r,.069,c,r,24).rotation.x=pi/2
  // Anse, côtes ambrées et mousse en relief.
  for(const [x,y,w,h] of [[.224,.111,.216,.064],[.305,-.011,.064,.292],[.216,-.153,.208,.066]])
   b(ex+x,ey+y,ez+.176,w,h,.064,or)
  b(ex-.06,ey-.033,ez+.173,.417,.533,.092,0xc06b22)
  for(let i=0;i<3;i++)b(ex-.19+i*.134,ey-.048,ez+.226,.117,.417,.038,[0xffd25b,0xffb52b,0xe68c1a][i])
  for(const y of [-.283,.156])b(ex-.06,ey+y,ez+.247,.475,.062,.047,creme)
  for(const [x,y,r] of [[-.236,.198,.096],[-.118,.25,.12],[.015,.221,.104],[.131,.193,.078],[-.187,.129,.058]])
    boule(ex+x,ey+y,ez+.266,r,r,.06,0xfff8d7)
 }
 if(id===6){
  // Mairie. Porte à gauche de l'étal. Charpente bleue et drapeaux violets.
  fond(8.35,6,4.5);b(0,3.65,0,8.35,7.3,6,0xfff2d6)
  for(let s of [-1,1]){
   b(s*4.18,.59,0,.19,1.18,6,pierre)
   for(let j=0;j<15;j++)for(let Z of [-2.91,2.96])b(s*4.035,j*.47+.241,Z,.43+j%2*.18,.443,.39,pick(pierres))
   for(let Z of [-1.52,.62])for(let H of [2.28,5.69]){
    b(s*4.232,H,Z,.19,1.84,1.25,bas);b(s*4.34,H,Z,.145,1.64,1.04,verre)
    b(s*4.41,H,Z,.08,1.64,.091,bois);b(s*4.41,H+.28,Z,.089,.092,1.08,bois);b(s*4.38,H-.91,Z,.34,.15,1.41,pierre)
   }
  }
  b(0,7.17,0,8.81,.27,6.47,brun);b(0,7.01,0,8.59,.18,6.36,pierre)
  b(0,3.98,0,8.76,.29,6.29,pierre);b(0,4.16,0,8.85,.106,6.38,ble)
  // Un faîtage parallèle à la façade principale.
  const ref=g.children.length
  profil([[-3,7.26],[0,10.09],[3,7.26]],-4.18,8.36,creme)
  tuilage(0,7.15,0,7.18,3.38,9.13)
  const toit=new T.Group();for(let o of g.children.slice(ref))toit.add(o);g.add(toit);toit.rotation.y=pi/2
  b(2.94,9.4,-1.38,.67,2.5,.75,pierre);b(2.94,10.63,-1.38,.84,.21,.9,bas);b(2.94,10.83,-1.38,.79,.19,.86,ble)
  porte(-2.39,3,1.66,3.03)
  for(const x of [-2.64,2.66])baie(x,4.64,3,1.28,1.95,true)
  arche(0,4.28,3.05,1.88,2.48,.152,brun)
  arche(0,4.28,3.21,1.66,2.36,.1,verre)
  b(0,5.37,3.34,.097,2.39,.093,bois);b(0,5.88,3.34,1.74,.095,.086,bois)
  for(let x of [-1.36,1.36]){b(x,5.61,3.145,.34,2.88,.42,ble);b(x,6.86,3.19,.54,.24,.49,pierre)}
  profil([[-1.88,7],[0,8.45],[1.88,7]],2.34,1.12,ble)
  for(let s of [-1,1]){barre(0,8.51,3.48,s*2.02,7,3.48,.254,bleu,.81);barre(0,8.55,3.89,s*2.02,7.04,3.89,.078,or,.048)}
  rond(0,7.47,3.51,.476,.16,or,undefined,16).rotation.x=pi/2
  rond(0,7.47,3.616,.377,.107,violet,undefined,16).rotation.x=pi/2
  b(0,7.47,3.69,.303,.303,.066,or).rotation.z=pi/4
  b(-.56,4.193,3.98,5.84,.27,2.27,brun);b(-.56,4.36,3.98,5.96,.14,2.32,roux)
  for(let x of [-3.18,-.56,2.02])barre(x,3.86,3.12,x,4.14,4.99,.205,bois)
  garde(-.56,4.42,5.05,5.66)
  for(let s of [-1,1]){
   const X=-.56+s*2.83
   for(let y of [4.67,5.22])b(X,y,4.18,.132,.133,1.86,bois)
   b(X,6.34,5.015,.083,4.09,.084,brun);boule(X,8.4,5.015,.137,.17,.137,or)
   for(let k=0;k<8;k++){let x=X+s*(.094+k*.184),y=8.21-.88-.22*Math.sin(k*.56),z=5.015+.197*Math.sin(k*.84)
    b(x,y,z,.218,1.61,.086,violet).rotation.y=-s*.55*Math.cos(k*.84)
    b(x,y-.761,z,.221,.095,.118,or).rotation.y=-s*.55*Math.cos(k*.84)
    if(k===3||k===4)b(x,y,z+.072,.19,.48,.055,or)
   }
  }
  lanterne(-3.75,2.52,3.34);lanterne(-1.07,2.52,3.33)
  b(-2.64,-2.074,5.65,3.06,3.86,5.41,bas);parement(-2.63,-3.79,8.34,3.05,3.67)
  b(-2.64,-.125,5.65,3.09,.158,5.42,pierre)
  for(let i=0;i<19;i++)b(-2.64,-.055,3.155+i*.28,3.06,.09,.268,pick([0xc68a53,0xc99361,0xb98252]))
  garde(-2.66,0,8.26,2.77);bac(-2.67,.88,8.3,2.45)
 }

 if(id===7){
  // La poissonnerie sous l'ancienne tribune. Comptoir ouvert vers le 48.
  b(.47,-1.85,.625,6.05,3.35,5.28,bas);parement(.47,-3.47,3.23,6.05,3.31)
  b(.47,-.12,.625,6.08,.21,5.29,brun)
  for(let i=0;i<19;i++)b(.47,-.055,-1.845+i*.28,6.11,.09,.268,pick([0xc68a53,0xc99361,0xb98252]))
  b(-.76,-.218,6.17,3.06,.312,6.16,bas)
  for(let i=0;i<21;i++)b(-.76,-.061,3.38+i*.29,3.1,.099,.279,pick(pierres))
  for(let s of [-1,1]){
    let X=-.76+s*1.49
    for(let Z of [3.26,5.57,7.8]){b(X,-.96,Z,.197,3.99,.19,brun);b(X,1.02,Z,.241,.15,.233,miel)}
    for(let H of [.35,.815])b(X,H,5.54,.11,.14,4.63,bois)
  }
  const departEtal=g.children.length
  for(const X of [-2.31,2.52]){b(X,1.55,1.89,.212,3.24,.197,bois);b(X,.24,1.89,.336,.48,.34,brun)
   barre(X,2.05,1.89,X,2.93,1.07,.126,brun);barre(X,2.32,1.89,X*.71,3.04,1.89,.118,brun)}
  toile(.114,3.85,-1.83,5.41,4.06,0x236e94,11)
  b(.1,3.025,1.87,5.21,.175,.2,brun);b(.1,1.47,-1.88,5.12,2.84,.186,vert)
  for(let i=0;i<15;i++)b(-2.31+i*.342,1.44,-1.77,.318,2.87,.17,pick([0x256358,0x276765,0x1d4e54]))
  for(const y of [.24,1.85,2.73])b(.085,y,-1.62,5.11,.095,.15,brun)
  b(.11,.5,.92,4.43,.97,1.65,brun)
  for(let j=0;j<14;j++)b(-1.955+j*.317,.52,1.76,.309,.88,.087,pick([vert,0x225d5e,0x226968]))
  for(let y of [.16,.96])b(.1,y,1.832,4.5,.146,.139,bois)
  for(let i=0;i<3;i++){const X=-1.38+1.48*i
   b(X,1.13,1.12,1.395,.128,1.44,pierre).rotation.x=.17
   b(X,1.06,1.84,1.42,.206,.11,roux)
   for(let s of [-1,1])b(X+s*.7,1.244,1.14,.074,.193,1.52,roux).rotation.x=.17
   for(let k=0;k<3;k++){
    const x=X-.416+.409*k,z=1.09+rand()*.082
    boule(x,1.305,z,.179,.146,.53,i===1?0xe88262:0x82c4c5).rotation.set(.16,.18,0)
    boule(x-.077,1.44,z-.46,.19,.076,.24,i===1?rouge:bleu).rotation.set(.16,.24,0)
    boule(x+.048,1.324,z+.27,.04,.043,.041,trait)
   }
  }
  // Poisson découpé de l'enseigne.
  const marque=g.children.length
  for(let x of [-.57,.74])b(x,2.54,2.31,.04,.65,.057,brun)
  profil([[-1.11,2.06],[-.65,2.42],[.22,2.51],[.86,2.21],[1.35,2.54],[1.35,1.72],[.86,2.03],[.18,1.77],[-.65,1.84]],2.25,.126,or)
  boule(-.63,2.15,2.41,.096,.097,.046,sombre)
  const poisson=new T.Group();for(let o of g.children.slice(marque))poisson.add(o);g.add(poisson);poisson.scale.x=.77;poisson.position.x=.55
  bac(1.86,.31,2.68,1.8)
  // Garder le ponton dans l’axe du 48 et dégager le portail de la mairie.
  const etal=new T.Group();for(const o of g.children.slice(departEtal))etal.add(o);g.add(etal);etal.scale.x=.8;etal.position.x=1.09
 }
 if(id===4){
  rond(0,-1.92,0,2.03,3.77,bas,2.12,16)
  rond(0,-.104,0,2.18,.18,ble,2.18,16)
  b(.4,-.17,3.02,2.4,.289,3.85,pierre)
  rond(0,.52,0,1.17,1.06,bas,1.17,16)
  for(let k=0;k<4;k++)for(let j=0;j<16;j++){
   const a=(j+k*.5)*pi/8
   b(1.085*Math.sin(a),.16+k*.275,1.085*Math.cos(a),.408,.254,.33,pick(pierres)).rotation.y=a
  }
  for(let j=0;j<16;j++){const a=j*pi/8;b(1.11*Math.sin(a),1.171,1.11*Math.cos(a),.435,.18,.395,ble).rotation.y=a}
  rond(0,1.069,0,.933,.018,sombre,.933,24)
  for(let s of [-1,1]){b(s*1.27,1.66,0,.214,3.29,.253,brun);b(s*1.27,2.79,0,.296,.26,.33,miel)}
  rond(0,2.78,0,.145,3.21,roux,.145,12).rotation.z=pi/2
  for(let i=0;i<7;i++)rond(-.213+i*.071,2.78,0,.188,.064,miel).rotation.z=pi/2
  b(0,1.95,.128,.054,1.57,.06,bois);b(1.62,2.51,0,.09,.64,.105,brun)
  tuilage(0,3.13,0,3.51,1.08,1.81)
 }
 return g
}
