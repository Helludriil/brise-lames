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
const sceneCommune=new T.Scene(),mondeRue=new T.Group(),cameraRue=new T.PerspectiveCamera(54,1,.065,1000),toileRue=rue('Vue')
const peintre=new T.WebGLRenderer({canvas:toileRue,stencil:true,antialias:true,powerPreference:'high-performance'})
peintre.setPixelRatio(Math.min(window.devicePixelRatio,1.35))
peintre.shadowMap.enabled=true;peintre.shadowMap.type=T.PCFShadowMap;peintre.shadowMap.autoUpdate=false
const solPort=new T.Group(),personnes=new T.Group(),jalons=new T.Group()
sceneCommune.add(mondeRue);mondeRue.add(solPort,personnes,jalons)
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
mondeRue.fog=null
mondeRue.background=new T.Color(0x85d4ef)
const aubeVille={value:0}
const airPort=new T.Mesh(new T.SphereGeometry(356,40,26),new T.ShaderMaterial({depthWrite:false,side:T.BackSide,uniforms:{calme:{value:0},nu:{value:0},aube:aubeVille},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float calme,nu,aube;
 float alea(vec2 p){return fract(sin(dot(mod(p,89.),vec2(34.56,48.15)))*42412.413);}
 float bruit(vec2 p){vec2 b=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(alea(b),alea(b+vec2(1,0)),a.x),mix(alea(b+vec2(0,1)),alea(b+1.),a.x),a.y);}
 void main(){vec3 v=normalize(d);float h=max(0.,v.y);
 vec3 c=mix(vec3(.64,.89,1.),vec3(.025,.40,.86),smoothstep(.0,.48,h));c=mix(c,vec3(.012,.19,.54),smoothstep(.37,1.,h));
 vec2 p=v.xz/(h+.026)*1.61;float a=bruit(p)*.65+bruit(p*2.7)*.25+bruit(p*8.)*.1;
 c=mix(c,mix(vec3(.72,.88,.98),vec3(1.,.992,.94),smoothstep(.60,.73,a)),smoothstep(.59,.62,a)*smoothstep(.0,.125,h)*(1.-nu));
 // L'aube : un ciel de pêche et de lilas, un soleil plat et ses deux couronnes, là où la mer a son reflet d'or
 if(aube>.001){vec3 a1=mix(vec3(1.,.50,.27),vec3(.72,.26,.42),smoothstep(.02,.20,h));a1=mix(a1,vec3(.13,.13,.42),smoothstep(.16,.62,h));
  float s=distance(v,normalize(vec3(.542,.135,-.8404))),b=fwidth(s);
  a1=mix(a1,vec3(1.,.62,.33),.35*(1.-smoothstep(.205,.205+b,s)));a1=mix(a1,vec3(1.,.72,.40),.45*(1.-smoothstep(.135,.135+b,s)));a1=mix(a1,vec3(1.,.93,.66),1.-smoothstep(.078,.078+b,s));
  c=mix(c,a1,aube);}
 if(v.y<0.){float r=-v.y;vec2 q=v.xz/(r+.005)*4.;float k=bruit(q)*.6+bruit(q*3.1)*.4;c=mix(vec3(.12,.48,.66),vec3(.018,.28,.40),smoothstep(0.,.39,r));c+=vec3(.35,.47,.51)*smoothstep(.69,.75,k)*(1.-calme);c=mix(vec3(.53,.82,.92),c,smoothstep(0.,.031,r));c=mix(c,mix(vec3(.95,.52,.36),c*vec3(1.2,.72,1.05),smoothstep(0.,.10,r)),aube);}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
airPort.onBeforeRender=()=>{airPort.material.uniforms.calme.value=grandLarge.visible&&colosse.mer?.groupe.visible?1:0}
mondeRue.add(airPort)
const vuePort={value:new V()},masqueVille={value:1},centreCoupe={value:new V()},coeffCoupe={value:new V()}
// etatObjets : l'état de chaque objet de la ville (degager.js). niveauVille : passe d'une hauteur du dessin à une hauteur de la ville
// loupeVille : le rayon du cercle ouvert dans la pierre autour du héros, en mètres
// soucheObjets : la hauteur du pied de chaque objet, et sa souplesse (degager.js). pinceVille : ce que la pince levée de Bernard fait à l'arbre posé dessus
const soucheObjets={value:null},pinceVille={value:new T.Matrix4()}
// eauVille : hauteur de l'eau dans la ville, force du ruissellement (0 en jeu), temps. Elle ne sert qu'à l'introduction
const eauVille={value:new V()},RUISSELER=`uniform vec3 eauVille;
float grainEau(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
vec3 ruisseler(vec3 c,vec3 p){
 if(eauVille.y<.004)return c;
 float h=p.y-eauVille.x;if(h<-3.)return c;
 float recent=1.-smoothstep(6.,95.,h);
 float n=grainEau(vec2(p.x*.62+p.z*.54,p.y*.045+eauVille.z*1.5))*.6+grainEau(vec2(p.z*1.2-p.x*.7,p.y*.09+eauVille.z*2.6))*.4;
 float filet=smoothstep(.55,.66,n)*recent,frange=1.-smoothstep(.5,6.,h+7.*(n-.5));
 return mix(c*mix(1.,.70,recent*eauVille.y),vec3(.74,.93,1.),eauVille.y*clamp(max(filet,frange),0.,1.));
}
`
const etatObjets={value:null},niveauVille={value:new T.Vector2(1,0)},loupeVille={value:0}
function materiauVille(cote,entailles=true){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:cote,roughness:.89})
 m.onBeforeCompile=code=>{
  Object.assign(code.uniforms,{vuePort,loupeVille,masqueVille,centreCoupe,coeffCoupe,repereGres,etatObjets,soucheObjets,elanVille,pinceVille,eauVille,niveauVille,entailles:{value:entailles}})
  code.vertexShader='attribute float objet;uniform highp sampler2D etatObjets,soucheObjets;uniform vec4 elanVille;uniform vec2 niveauVille;uniform mat4 pinceVille;varying vec3 vPort;flat varying vec2 vEtat;\n'+code.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vPort=(modelMatrix*vec4(transformed,1.)).xyz;
   int numero=int(objet+.5);vEtat=texelFetch(etatObjets,ivec2(numero&63,numero>>6),0).rg;
   // Bernard marche dessous : ce qui est souple plie, ce qui est posé sautille
   vec2 souche=texelFetch(soucheObjets,ivec2(numero&63,numero>>6),0).rg;
   if(souche.y!=0.){
     vec3 dep=vec3(0.);
     if(souche.y>0.){
       float q=clamp(vPort.y*niveauVille.x+niveauVille.y-souche.x,0.,9.);
       dep.xz=souche.y*(elanVille.xy*q*q*.12+step(.5,souche.y)*q*.011*sin(elanVille.w*vec2(1.3,1.7)+float(numero)+vPort.zx*niveauVille.x*.7));
     }else if(souche.y>-1.5)dep.y=elanVille.z*(.3+.7*fract(float(numero)*.618));
     else dep=((pinceVille*vec4(vPort,1.)).xyz-vPort)*niveauVille.x;
     dep/=niveauVille.x;
     vPort+=dep;mvPosition+=viewMatrix*vec4(dep,0.);gl_Position=projectionMatrix*mvPosition;
   }`)
  code.fragmentShader=RUISSELER+'varying vec3 vPort;flat varying vec2 vEtat;uniform vec3 vuePort;uniform float loupeVille;uniform vec2 niveauVille;uniform bool entailles;uniform float masqueVille;uniform vec3 centreCoupe, coeffCoupe;uniform mat4 repereGres;\n'+code.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   // Un objet qui gêne la vue se range d'un bloc, ou se dissout d'un bloc
   if(vPort.y*niveauVille.x+niveauVille.y>vEtat.x)discard;
   if(vEtat.y>.002 && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vEtat.y*1.002)discard;
   if(entailles && masqueVille>.5 && vPort.x>208.73){
     // Ouverture du garde-corps et des deux portes taillées dans la falaise.
     vec3 p=vPort;
     if(p.x<211.22 && p.y>203.20 && p.y<206.14 && p.z>-7.24 && p.z<-4.43)discard;
     if(p.y>190.51 && p.y<196.92 && p.x>212.45 && p.z>5.67 && p.z<12.07)discard;
     if(p.y>190.46 && p.y<194.03 && p.x>230.48 && p.z>-2.62 && p.z<12.57)discard;
   }
   if(masqueVille<.5 || coeffCoupe.z>.5){
     // Le damier prend la place des pavés, avant, pendant et après le saut
     vec3 pt=masqueVille<.5?vPort:(repereGres*vec4(vPort,1.)).xyz;
     vec2 e=abs(pt.xz-vec2(4.));
     if(max(e.x,e.y)<4.497)discard;
   }
   // La loupe : un cercle à l'écran, au bord encré comme les personnages. Le sol sous ses pieds reste
   float encreLoupe=0.;
   if(loupeVille>.02 && masqueVille>.5){
     vec3 axe=vuePort-cameraPosition,de=vPort-cameraPosition;
     float l2=dot(axe,axe),f=dot(de,axe)/l2;
     if(f<1.-.24/sqrt(l2) && vPort.y>vuePort.y-.93){
       float r=length(de-axe*f)/max(f,.02);
       if(r<loupeVille)discard;
       encreLoupe=1.-step(loupeVille+.055,r);
     }
   }`).replace('#include <opaque_fragment>','outgoingLight=ruisseler(mix(outgoingLight,vec3(.028,.014,.024),encreLoupe),vPort);\n#include <opaque_fragment>')

 }
 return m
}
const lotsPort=new Map(),matierePort=[0,1,2].map(k=>materiauVille(k))
async function chargerLot(id){
 if(lotsPort.has(id))return lotsPort.get(id)
 const envoi=(async()=>{
   if(!window.chargePort[id])await librairiePort('rues/'+id+'.js')
   await reliefPret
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
    if(id==='sommet'&&o===0){
      // La bordure de la place porte déjà les repères de marée. Omettre
      // les triangles des anciennes flèches du Fanal à la lecture du lot.
      const rgb=g.attributes.color.array
      let k=0
      for(let j=0;j<i;j+=3){
        const a=indices[j]*3
        if(rgb[a]===9&&rgb[a+1]===22&&rgb[a+2]===32&&p[a+1]>3772&&p[a+1]<3782&&Math.hypot(p[a],p[a+2])<1250)continue
        indices[k++]=indices[j];indices[k++]=indices[j+1];indices[k++]=indices[j+2]
      }
      g.setIndex(new T.BufferAttribute(indices.subarray(0,k),1))
    }else if(id==='sommet'&&nom.endsWith('Décor')){
      // Deux anciens figurants statiques intégrés au maillage à l'export.
      // Seul le tampon des triangles affichés est filtré, sans toucher au lot.
      let j=0
      for(let t=0;t<i;t+=3){
        const a=indices[t]*3,b=indices[t+1]*3,d=indices[t+2]*3
        const x=(p[a]+p[b]+p[d])/3,y=(p[a+1]+p[b+1]+p[d+1])/3,z=(p[a+2]+p[b+2]+p[d+2])/3
        if(y>3768&&y<4020&&((Math.abs(x-251)<130&&Math.abs(z-1280)<137)||(Math.abs(x-930)<137&&Math.abs(z-1000)<139)))continue
        indices[j++]=indices[t];indices[j++]=indices[t+1];indices[j++]=indices[t+2]
      }
      g.setIndex(new T.BufferAttribute(indices.subarray(0,j),1))
    }else if((id==='rue3'||id==='rue4')&&nom.endsWith('Décor')){
      // Végétation dans l'emprise du socle commun. Unités du lot en centimètres.
      let j=0
      for(let t=0;t<i;t+=3){
       const a=indices[t]*3,b=indices[t+1]*3,d=indices[t+2]*3
       const x=(p[a]+p[b]+p[d])/3,y=(p[a+1]+p[b+1]+p[d+1])/3,z=(p[a+2]+p[b+2]+p[d+2])/3
       if(x>2040&&x<3270&&y>3440&&z>500&&z<1420)continue
       indices[j++]=indices[t];indices[j++]=indices[t+1];indices[j++]=indices[t+2]
      }
      g.setIndex(new T.BufferAttribute(indices.subarray(0,j),1))
    }else g.setIndex(new T.BufferAttribute(indices,1))
    const m=new T.Mesh(g,matierePort[cote]);m.name=nom;numeroter(m,id+'|'+nom)
    m.position.set(80,200,4);m.scale.setScalar(.01)
    m.receiveShadow=true;m.userData.ombreRue=!!ombre;m.castShadow=!!ombre&&masqueVille.value>0;m.userData.sansAO=false;m.matrixAutoUpdate=false;m.updateMatrix()
    lot.add(m)
   }
   solPort.add(lot);peintre.shadowMap.needsUpdate=true
   return lot
 })()
 // Un échec ne reste pas en mémoire : la prochaine demande recommence
 lotsPort.set(id,envoi);envoi.catch(()=>{if(lotsPort.get(id)===envoi)lotsPort.delete(id)});return envoi
}
let plafondPixels=1.35
function reglerNettete(q){plafondPixels=({auto:1.35,0:.78,1:1,2:1.16,3:1.35})[q]||1.35;tailleEcran()}
function tailleEcran(){
 cameraRue.aspect=innerWidth/innerHeight;cameraRue.updateProjectionMatrix()
 if(mondeRue.visible&&toileRue.parentElement===document.getElementById('ronde')){
  peintre.setPixelRatio(Math.min(window.devicePixelRatio,plafondPixels));peintre.setSize(innerWidth,innerHeight,false)
 }
}
tailleEcran();addEventListener('resize',tailleEcran)
const rondPort=new T.CircleGeometry(1,28).rotateX(-pi/2)
function animerPas(a,p,cap,course,bond,dt){
 animerMarin(a,p,cap,course,bond,dt)

}


// Le relief : ce qui est plein dans la ville, colonne par colonne, et la liste de ses objets.
// jeu/rues/relief.js est fabriqué par sources/relief/fabriquer.mjs sur la ville elle-même. Trois choses s'en servent : la caméra, les pas hors des rues et le vol.
const TERRAIN=1,MAISONS=2,OBJETS=4,TOUT=7
const relief={w:0,d:0,pas:.25,x:0,z:0,debut:null,haut:null,bas:null,classe:null,objets:[],perches:[],troncs:[],suites:new Map()}
const reliefPret=(async()=>{
 if(!window.reliefPort)await librairiePort('rues/relief.js')
 const [e,texte]=window.reliefPort;delete window.reliefPort
 lireRelief(relief,e,new Uint8Array(await extrairePort(texte).arrayBuffer()))
 numeroterAjouts(e.ajouts);planterObjets()
})()
function lireRelief(R,e,b){
 const {w,d,n,libres}=e,N=w*d,debut=new Uint32Array(N+1),haut=new Uint16Array(n),bas=new Uint16Array(n),classe=new Uint8Array(n)
 // Les deux octets d'une hauteur sont rangés à part, le signe dans le premier bit
 const lire=(o,m)=>{const r=new Int16Array(m);for(let k=0;k<m;k++){const v=b[o+k]|b[o+m+k]<<8;r[k]=(v>>>1)^-(v&1)}return r}
 const eh=lire(N+n,n),el=lire(N+n+2*n,libres),avant=new Int32Array(64)
 let s=0,l=0,pb=0
 for(let j=0;j<d;j++){
  let q0=0
  for(let i=0;i<w;i++){
   const k=j*w+i,q=b[k];debut[k]=s
   for(let t=0;t<q;t++,s++){
    const v=b[N+s],h=eh[s]+(t<q0?avant[t]:q0||t?avant[Math.max(0,(t<q0?t:Math.max(q0,t))-1)]:10000)
    haut[s]=h;classe[s]=1<<(v&3)-1
    if(v&4)bas[s]=t?haut[s-1]:0;else{pb+=el[l++];bas[s]=pb}
    avant[t]=h
   }
   if(q)q0=q
  }
 }
 debut[N]=s
 Object.assign(R,{w,d,pas:e.pas,fin:e.fin,x:e.x,z:e.z,debut,haut,bas,classe})
 R.objets=[null,...e.objets.map(([t,x,z,hx,hz,a,y0,y1,sol,p=0,col=0])=>({col,t,x,z,hx,hz,p,c:Math.cos(a),s:Math.sin(a),y0,y1,sol,r:Math.hypot(hx,hz),coupe:0,garde:0,entier:true}))]
 // Un réverbère, c'est un poteau mince et une lanterne en haut : on voit à côté du poteau
 R.objets.forEach((o,i)=>{if(!o)return;o.i=i;if(o.col>0){o.fut={...o,hx:.11,hz:.11,y1:o.col};o.tete={...o,y0:o.col}}})
 // Ce qui est perché sur un autre objet : une guirlande sur ses deux mâts (l'un des deux suffit), un feuillage sur son tronc. Les supports viennent toujours avant
 R.perches=(e.tient||[]).map(([i,un,...s])=>Object.assign(R.objets[i],{perche:true,un:!!un,tient:s.map(j=>R.objets[j])}))
 // Et un tronc ne reste pas nu : quand toutes ses boules de feuilles sont parties, il part aussi
 const troncs=new Map();for(const o of R.perches)if(o.t===2)for(const s of o.tient)if(s.t!==1&&s.t!==5&&!s.perche)troncs.set(s,[...troncs.get(s)||[],o])
 R.troncs=[...troncs].filter(([s,l])=>l.reduce((a,o)=>a+o.hx*o.hz,0)>s.hx*s.hz*.5).map(([s,l])=>Object.assign(s,{porte:l}))
 R.suites=new Map(e.suites)
}
const colonne=(x,z)=>{const R=relief,i=Math.floor((x-R.x)/R.pas),j=Math.floor((z-R.z)/R.pas);return i<0||j<0||i>=R.w||j>=R.d?-1:j*R.w+i}
// Y a-t-il quelque chose de plein entre ces deux hauteurs ?
function plein(x,z,y0,y1,quoi=TOUT){
 const R=relief,k=colonne(x,z);if(k<0)return false
 const a=y0/R.fin,b=y1/R.fin
 for(let s=R.debut[k],f=R.debut[k+1];s<f;s++)if(R.classe[s]&quoi&&R.haut[s]>a&&R.bas[s]<b)return true
 return false
}
// Le dessus le plus haut qui ne dépasse pas y. -1e9 s'il n'y a rien
function dessus(x,z,y,quoi=TOUT){
 const R=relief,k=colonne(x,z);if(k<0)return -1e9
 const m=y/R.fin;let h=-1e9
 for(let s=R.debut[k],f=R.debut[k+1];s<f;s++)if(R.classe[s]&quoi&&R.haut[s]<=m&&R.haut[s]>h)h=R.haut[s]
 return h>-1e9?h*R.fin:-1e9
}
// Jusqu'où une boule de ce rayon avance-t-elle depuis o dans la direction d avant de toucher quelque chose ?
const DEUX=[-1,1]
function libreJusque(o,d,l,rayon=.3,quoi=TERRAIN|MAISONS,debut=0){
 const pas=.2,x=-d.z,z=d.x,n=Math.hypot(x,z)||1,rx=x/n*rayon,rz=z/n*rayon
 for(let t=debut;t<=l;t+=pas){
  const X=o.x+d.x*t,Y=o.y+d.y*t,Z=o.z+d.z*t
  if(plein(X,Z,Y-rayon,Y+rayon,quoi)||plein(X+rx,Z+rz,Y-rayon*.5,Y+rayon*.5,quoi)||plein(X-rx,Z-rz,Y-rayon*.5,Y+rayon*.5,quoi))return Math.max(0,t-pas)
 }
 return l
}

// Dégager la vue. Une maison, un arbre ou un étal qui cache l'action se range en entier, puis revient. Plus de trous dans les murs.
// Chaque sommet de la ville porte le numéro de son objet (relief.js). Une petite image donne au dessin l'état de chaque objet :
// R, la hauteur au-dessus de laquelle il n'est plus dessiné ; V, la part de ses points déjà effacée.
const ENTIER=1e6,SOCLE=.34
const etats=new Float32Array(64*64*2);for(let i=0;i<etats.length;i+=2)etats[i]=ENTIER
etatObjets.value=new T.DataTexture(etats,64,64,T.RGFormat,T.FloatType)
etatObjets.value.needsUpdate=true
// Ce qui bouge quand Bernard marche : un arbre plie en entier, un réverbère à peine, une caisse posée au sol sautille
const souches=new Float32Array(64*64*2)
soucheObjets.value=new T.DataTexture(souches,64,64,T.RGFormat,T.FloatType);soucheObjets.value.needsUpdate=true
function planterObjets(){
 const mats=new Set(relief.perches.filter(o=>o.un).flatMap(o=>o.tient))
 for(const o of relief.objets){
  if(!o)continue
  const h=o.y1-o.y0,mince=Math.min(o.hx,o.hz),pose=o.y0-o.sol<.35&&!o.perche&&!mats.has(o)
  souches[o.i*2]=o.y0
  souches[o.i*2+1]=o.x<-105&&o.z<-105?-2:o.t===2?(h>2.5&&mince<.55?0:h>1.2?1:.6):(o.t===0||o.t===3)&&pose?(h>2.2&&o.r<1.1?.22:h<1.8&&o.r<1.3?-1:0):0
 }
 soucheObjets.value.needsUpdate=true
}
let proches=[],centreProche=null
// Le numéro d'objet de chaque sommet d'un maillage de la ville
function numeroter(m,cle){
 const n=m.geometry.attributes.position.count,a=new Uint16Array(n),s=relief.suites.get(cle)
 if(s){let k=0;for(let i=0;i<s.length;i+=2){a.fill(s[i+1],k,k+s[i]);k+=s[i]}relief.suites.delete(cle)}
 m.geometry.setAttribute('objet',new T.BufferAttribute(a,1))
}
// Les décors posés au chargement (façades du Fanal, postes des guetteurs) : leurs sommets se rangent dans la boîte la plus petite
function numeroterAjouts(ajouts){
 const p=new V()
 for(const g of solPort.children){
  const cles=Object.keys(ajouts).filter(k=>k.startsWith(g.name));if(!cles.length)continue
  const boites=cles.flatMap(k=>ajouts[k]).sort((a,b)=>(a[4]-a[1])*(a[5]-a[2])*(a[6]-a[3])-(b[4]-b[1])*(b[5]-b[2])*(b[6]-b[3]))
  g.updateMatrixWorld(true)
  // Pendant un combat la ville est dans le repère du plateau : ici elle est encore dans la rue
  g.traverse(m=>{
   if(!m.isMesh)return
   const P=m.geometry.attributes.position,a=new Uint16Array(P.count)
   for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);const b=boites.find(b=>p.x>=b[1]&&p.x<=b[4]&&p.y>=b[2]&&p.y<=b[5]&&p.z>=b[3]&&p.z<=b[6]);a[i]=b?b[0]:0}
   m.geometry.setAttribute('objet',new T.BufferAttribute(a,1))
  })
 }
}
// Le trait qui va de a à b traverse-t-il la boîte de l'objet, élargie de m ? Une rambarde d'escalier a une boîte penchée : p, sa montée par mètre
let entree=0,sortie=1
function traverse(o,a,b,m=0){
 const dx=a.x-o.x,dz=a.z-o.z,ex=b.x-a.x,ez=b.z-a.z
 let t0=0,t1=1
 for(let k=0;k<3;k++){
  const p=k===0?o.c*dx-o.s*dz:k===1?o.s*dx+o.c*dz:a.y-(o.y0+o.y1)*.5-o.p*(o.c*dx-o.s*dz),d=k===0?o.c*ex-o.s*ez:k===1?o.s*ex+o.c*ez:b.y-a.y-o.p*(o.c*ex-o.s*ez),h=(k===0?o.hx:k===1?o.hz:(o.y1-o.y0)*.5)+m
  if(Math.abs(d)<1e-9){if(Math.abs(p)>h)return false;continue}
  let u=(-h-p)/d,v=(h-p)/d;if(u>v){const w=u;u=v;v=w}
  if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return false
 }
 entree=t0;sortie=t1
 return true
}
// Un treuil, un étal, une charrette : leur boîte est bien plus grosse qu'eux. On suit le regard dans la boîte, et on regarde s'il touche vraiment quelque chose
function touche(a,b,quoi){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=Math.hypot(x,y,z),pas=.2/l
 for(let t=entree+pas*.5;t<sortie;t+=pas){const h=a.y+y*t;if(plein(a.x+x*t,a.z+z*t,h-.14,h+.14,quoi))return true}
 return false
}
// Cet objet cache-t-il b à l'œil ? Une halle dont la boîte touche la place ne compte que si on regarde à travers elle, pas si on la voit derrière
function cache(o,oeil,b){
 const m=o.garde>0?.26:.12
 if(o.fut)return traverse(o.fut,oeil,b,m-.07)||traverse(o.tete,oeil,b,m)
 if((o.t===0||o.t===3)&&o.col>=0)return traverse(o,oeil,b,m)&&touche(oeil,b,OBJETS)
 if(o.t===1||o.t===4)return traverse(o,oeil,b,m)&&(horsDe(o,b)>.02||(1-entree)*oeil.distanceTo(b)>1.6)&&(o.col<0||touche(oeil,b,MAISONS|OBJETS))
 return traverse(o,oeil,b,m)
}
const horsDe=(o,p)=>{const dx=p.x-o.x,dz=p.z-o.z,u=o.c*dx-o.s*dz,y=p.y-o.p*u;return Math.hypot(Math.max(0,Math.abs(u)-o.hx),Math.max(0,Math.abs(o.s*dx+o.c*dz)-o.hz),Math.max(0,o.y0-y,y-o.y1))}
// Une maison rangée garde son socle, sauf s'il gêne à son tour : la caméra est posée derrière lui, au ras de la pente
const socle={}
function socleGene(o,oeil,buts){
 const haut=Math.min(o.sol+SOCLE,o.y1)
 if(horsDe(o,oeil)<1.6&&oeil.y<haut+.9)return true
 socle.x=o.x;socle.z=o.z;socle.hx=o.hx;socle.hz=o.hz;socle.c=o.c;socle.s=o.s;socle.p=o.p;socle.y0=o.y0;socle.y1=haut
 for(const b of buts)if(traverse(socle,oeil,b,.06)&&horsDe(socle,b)>.02)return true
 return false
}
// Les objets assez près pour gêner. Relu quand on a bougé de quelques mètres
function chercherProches(p,r){
 if(centreProche&&centreProche.r===r&&centreProche.distanceToSquared(p)<16)return
 for(const o of proches)o.bouche=o.colle=false
 vueLue=false
 centreProche=new V().copy(p);centreProche.r=r
 proches=relief.objets.filter(o=>o&&(o.coupe>0||Math.hypot(o.x-p.x,o.z-p.z)-o.r<r+4&&o.y1+Math.abs(o.p)*o.hx>p.y-14&&o.y0-Math.abs(o.p)*o.hx<p.y+r))
}
// oeil : la caméra. buts : ce qu'on veut voir. gene(o) : cet objet a-t-il le droit de s'effacer ? entier : il se range jusqu'au socle, sinon il se dissout ; sans précision, seules les maisons se rangent
function degagerVue(oeil,buts,dt,gene,entier,contre=0,meme=false){
 let change=false;if(!meme)viserLot(oeil,buts)
 for(const o of proches){
  let bouche=!!o.bouche,vif=bouche&&o.colle?2.6:1
  // meme : ni l'oeil ni les objets n'ont bougé depuis la dernière image, la réponse non plus
  if(!meme){bouche=o.colle=false;vif=1
   if(gene(o)){const loin=o.loin??=Math.hypot(o.r,(o.y1-o.y0)*.5+Math.abs(o.p)*o.hx),d=contre&&versLot(o)<loin+contre+.8?horsDe(o,oeil):9e9
    if(d<contre+(contre&&o.garde>0?.8:0)){bouche=true;if(d<contre*.55){o.colle=true;vif=2.6}}else if(dansLot(o,loin))for(const b of buts)if(cache(o,oeil,b)){bouche=true;break}}
   o.bouche=bouche}
  // Contre l'objectif, il s'efface plus vite
  if(bouche){o.garde=.38;if(!o.coupe)o.entier=entier??(o.t===1||o.t===4)}else o.garde=Math.max(0,o.garde-dt)
  o.vif=vif
  if(contre&&(o.t===1||o.t===4)){
   if(!meme)o.pied=bouche&&socleGene(o,oeil,buts)
   o.tientRas=o.pied?.38:Math.max(0,(o.tientRas||0)-dt)
   const r=o.ras||0,veut=o.tientRas>0?1:0
   if(r!==veut){o.ras=o.coupe&&dt>0?clamp(r+Math.sign(veut-r)*dt/.22,0,1):veut;if(o.coupe){etatDe(o);change=true}}
  }
 }
 // Un tronc sans ses feuilles part aussi. Et rien ne reste en l'air : ce qui a perdu son support part avec lui
 for(const o of relief.troncs)suivre(o,o.porte.every(p=>p.garde>0),o.porte[0])
 for(const o of relief.perches)if(o.tient.length)suivre(o,o.un?o.tient.some(rangee):o.tient.every(rangee),o.tient[0])
 for(const o of proches){
  const vif=o.vif||1,vise=rangee(o)?1:0
  if(o.coupe===vise)continue
  o.vif=0;o.coupe=dt>0?clamp(o.coupe+Math.sign(vise-o.coupe)*dt/(vise?.30/vif:.42),0,1):vise
  etatDe(o);change=true
 }
 if(change)etatObjets.value.needsUpdate=true
}
// Tous les regards à la fois : un cône qui part de l'oeil et contient tout ce qu'on veut voir. Un objet hors du cône ne cache rien, inutile de l'essayer point par point
const lot={oeil:new V(),axe:new V(),milieu:new V(),l:1,r:0,u:0}
function viserLot(oeil,buts){
 const L=lot;L.oeil.copy(oeil);L.milieu.set(0,0,0);for(const b of buts)L.milieu.add(b);L.milieu.divideScalar(buts.length||1)
 L.r=0;for(const b of buts)L.r=Math.max(L.r,L.milieu.distanceTo(b));L.axe.copy(L.milieu).sub(oeil);L.l=L.axe.length()||1;L.axe.divideScalar(L.l)
}
const versLot=o=>Math.hypot(o.x-lot.oeil.x,(o.y0+o.y1)*.5-lot.oeil.y,o.z-lot.oeil.z)
function dansLot(o,loin){
 const L=lot,x=o.x-L.oeil.x,y=(o.y0+o.y1)*.5-L.oeil.y,z=o.z-L.oeil.z,u=x*L.axe.x+y*L.axe.y+z*L.axe.z
 if(u<-loin-.3||u>L.l+L.r+loin+.3)return false
 return Math.sqrt(Math.max(0,x*x+y*y+z*z-u*u))<L.r*(L.l>L.r+.5?Math.min(1,Math.max(0,u+loin)/(L.l-L.r)):1)+loin+.3
}
const rangee=o=>o.garde>0||!!o.suit
function suivre(o,oui,chef){
 o.suit=oui
 if(oui&&!o.coupe){o.entier=chef.entier;if(!proches.includes(o))proches.push(o)}
}
function etatDe(o){
 // Une rambarde d'escalier monte : son bas et son haut sont à ses deux bouts
 const k=o.coupe,i=o.i*2,e=k*k*(3-2*k),m=Math.abs(o.p)*o.hx,haut=o.y1+m+.1,tout=o.y0-m-.1-haut,socle=o.t===1||o.t===4?Math.min(o.sol+SOCLE,o.y1)-haut:tout
 // Les petits objets disparaissent tout à fait, une maison garde son socle
 etats[i]=k===0||!o.entier?ENTIER:haut+(socle+(tout-socle)*(o.ras||0))*e
 etats[i+1]=o.entier?0:e
}
function toutRemettre(){
 for(const o of relief.objets)if(o&&(o.coupe||o.garde||o.suit)){o.coupe=o.garde=o.ras=o.tientRas=0;o.suit=false;etatDe(o)}
 for(const o of proches)o.bouche=o.colle=false
 etatObjets.value.needsUpdate=true;centreProche=null;vueLue=false
}
// Le plateau : 49 points, aux pieds et à hauteur de tête
const butsPlateau=[]
for(const x of [-.42,1.05,2.53,4,5.47,6.95,8.42])for(const z of [-.42,1.05,2.53,4,5.47,6.95,8.42])butsPlateau.push([x,.12,z],[x,1.15,z])
let vueLue=false,contreLu=0
const milieuPlateau=new V(4,0,4),oeilVille=new V(),oeilVrai=new V(),butsVille=butsPlateau.map(()=>new V())
function degagerCombat(site,cam,dt){
 if(!relief.debut)return
 // Bernard marche : la caméra respire de quelques centimètres. Sans cette tolérance, un arbre à la limite irait et viendrait à chaque pas
 oeilVrai.copy(cam.position).applyMatrix4(site.versVille)
 const contre=Math.min(9,cam.position.distanceTo(milieuPlateau)*pasSol*.28)
 if(oeilVrai.distanceToSquared(oeilVille)>.09||Math.abs(contre-contreLu)>.1){oeilVille.copy(oeilVrai);contreLu=contre;vueLue=false}
 chercherProches(site.point,78)
 if(!vueLue)butsPlateau.forEach((b,i)=>butsVille[i].set(...b).applyMatrix4(site.versVille))
 // Contre l'objectif, une maison ou un arbre bouche un tiers de l'image même si le plateau reste visible
 degagerVue(oeilVille,butsVille,dt,o=>o.y1>site.point.y+.5,true,contreLu,vueLue);vueLue=true
}

// ---------- la hauteur de vue. Le terrain ne s'efface pas : c'est la caméra qui passe au-dessus
const oeilLeve=new V(),dirLeve=new V(),AUTOUR=[[0,0],[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]]
// L'inclinaison à partir de laquelle la roche et les terrasses ne cachent plus ces points. centre, pts : dans la ville ; d : en mètres
function hauteurLibre(centre,az,d,pts,decale=0){
 const pas=.24
 const libre=el=>{
  dirLeve.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));oeilLeve.copy(centre).addScaledVector(dirLeve,d)
  if(decale){oeilLeve.x-=Math.sin(el)*Math.sin(az)*decale;oeilLeve.y+=Math.cos(el)*decale;oeilLeve.z-=Math.sin(el)*Math.cos(az)*decale}
  // Ni dans la roche, ni sous un pont ou dans le creux d'un escalier
  for(const [x,z] of AUTOUR)if(plein(oeilLeve.x+x,oeilLeve.z+z,oeilLeve.y-1.6,oeilLeve.y+12,TERRAIN))return false
  for(const p of pts){
   const x=oeilLeve.x-p.x,y=oeilLeve.y-p.y,z=oeilLeve.z-p.z,l=Math.hypot(x,y,z)
   for(let t=1.1;t<l;t+=pas)if(plein(p.x+x*t/l,p.z+z*t/l,p.y+y*t/l-.14,p.y+y*t/l+.14,TERRAIN))return false
  }
  return true
 }
 let bas=.1
 if(libre(bas))return 0
 for(let el=bas+.06;el<1.38;el+=.06){
  if(!libre(el)){bas=el;continue}
  let haut=el;for(let i=0;i<4;i++){const m=(bas+haut)/2;if(libre(m))haut=m;else bas=m}
  return haut
 }
 return 1.36
}
// En combat : la plus petite inclinaison sans terrain devant, lissée autour du plateau pour que la vue monte et redescende en pente douce
const PAS_AZ=pi/120,LARGE=36,levees=new Map(),VOISINS=[0];for(let i=1;i<=LARGE;i++)VOISINS.push(i,-i)
const COINS=[[-.4,-.4],[4,-.4],[8.4,-.4],[-.4,4],[4,4],[8.4,4],[-.4,8.4],[4,8.4],[8.4,8.4]],ptsPlateau=COINS.map(()=>new V())
let lieuLevee=-1
function leverCombat(az,d,px=0,pz=0,visages=null,decale=0){
 if(!relief.debut||defi<0)return 0
 const site=parvis[defi],centre=new V(4+px,.45,4+pz).applyMatrix4(site.versVille),A=az+site.angle
 if(visages)return hauteurLibre(centre,A,d*pasSol,visages.map(p=>new V(p.x,p.y+.7,p.z).applyMatrix4(site.versVille)))
 const cle=[defi,Math.round(d*1.5),Math.round(px*2),Math.round(pz*2),Math.round(decale*2)].join()
 if(lieuLevee!==defi){lieuLevee=defi;levees.clear();COINS.forEach(([x,z],i)=>ptsPlateau[i].set(x,.5,z).applyMatrix4(site.versVille))}
 // Pendant un zoom ou un glissé tout serait à refaire à chaque image : les angles les plus proches d'abord, quelques-uns à la fois. Les autres gardent leur valeur d'avant
 let reste=9
 const brut=k=>{k=((k%240)+240)%240;let v=levees.get(k);if(!v||v.cle!==cle&&reste-->0)levees.set(k,v={cle,h:hauteurLibre(centre,k*PAS_AZ,d*pasSol,ptsPlateau,decale*pasSol)});return v.h}
 // Le sommet de la montée est arrondi, ses deux pentes aussi
 const lisse=k=>{let h=0;for(const i of VOISINS)h=Math.max(h,brut(k+i)-.64*(Math.hypot(i*PAS_AZ,.13)-.13));return h+.02}
 const u=A/PAS_AZ,k=Math.floor(u),f=u-k
 return lisse(k)*(1-f)+lisse(k+1)*f
}

// V37.8 : les deux yeux de Bernard. Leur peau vient de ses yeux sculptés, ceux du dessin de Origine (rues/yeux.js, fait par sources/bernard/mouler-yeux.mjs) ;
// les formes sont ici, pour que tout bouge : tiges souples, deux paupières par œil, regard, pupille. Repère de la ville, en mètres : Bernard regarde vers -x.
// Ce que sa peau et ses yeux partagent : le trait sombre au bord, comme à l'encre, et un reflet chaud. colosse.js s'en sert aussi pour le corps
const TRAIT_BERNARD=`
  float bord=max(0.,dot(normal,normalize(vViewPosition)));
  float brill=pow(max(0.,dot(normal,normalize(vec3(-.25,.78,.62)))),18.);
  outgoingLight+=brill*vec3(.30,.19,.10)*smoothstep(.20,.64,diffuseColor.r);
  outgoingLight=mix(vec3(.015,.006,.014),outgoingLight,smoothstep(.018,.28,bord));
  outgoingLight=ruisseler(outgoingLight,vPort);
`
const DEG=Math.PI/180
// Comment il tient ses paupières selon l'humeur. haut, bas : où s'arrête chaque paupière, en degrés autour de l'œil (0 : le milieu). pente : coin extérieur vers le bas. pupille : 1 au repos
const HUMEURS={dort:{haut:-20,bas:-50,pente:3,pupille:1},repos:{haut:0,bas:-51,pente:7,pupille:1.08},marche:{haut:7,bas:-61,pente:4,pupille:1},presse:{haut:29,bas:-62,pente:-7,pupille:.88},tempete:{haut:13,bas:-41,pente:-13,pupille:.82}}
function yeuxDuPort(T,bernard){
 const {sin,cos,exp,PI}=Math,V=T.Vector3,yeux=new T.Group();yeux.name='Bernard • le guetteur';yeux.matrixAutoUpdate=false;bernard.add(yeux)
 // ---------- la peau : une seule image pour la calotte, les paupières et les tiges
 const peinture=new T.Texture();Object.assign(peinture,{flipY:false,colorSpace:T.SRGBColorSpace,anisotropy:4,name:'Peau des yeux'})
 {const b=Uint8Array.from(atob(window.yeuxBernard),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([b],{type:'image/webp'})),im=new Image();window.yeuxBernard=null
  im.onload=()=>{peinture.image=im;peinture.needsUpdate=true;URL.revokeObjectURL(url)};im.src=url}
 // piece : ce qui change d'un morceau à l'autre. Tous gardent le trait et le ruissellement du corps
 function peau(piece,uniformes={}){
  const m=new T.MeshStandardMaterial({map:peinture,roughness:.8,fog:false})
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,uniformes,{eauVille})
   sh.vertexShader='varying vec3 vPort;varying float vOmbre,vRouge;\n'+(piece.entete||'')+sh.vertexShader.replace('#include <beginnormal_vertex>',piece.normale||'#include <beginnormal_vertex>')
    .replace('#include <begin_vertex>',(piece.place||'#include <begin_vertex>')+'\nvOmbre=1.;vRouge=0.;'+(piece.ombre||'')).replace('#include <project_vertex>','#include <project_vertex>\nvPort=(modelMatrix*vec4(transformed,1.)).xyz;')
   sh.fragmentShader='varying vec3 vPort;varying float vOmbre,vRouge;\n'+RUISSELER+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(.34,.17,.15),vec3(1.),vOmbre)*(vRouge<0.?vec3(1.13,.98,.76):mix(vec3(1.),vec3(.74,.38,.30),vRouge));').replace('#include <opaque_fragment>',TRAIT_BERNARD+'#include <opaque_fragment>')
  }
  m.customProgramCacheKey=()=>'oeil-'+piece.nom;return m
 }
 // Un quartier d'orange autour de l'axe qui joint les deux coins de l'œil : a de bas en haut en passant par devant, b d'un coin à l'autre
 function quartier(a0,a1,na,nb,rayon,carte,serre=1){
  const p=[],uv=[],ix=[]
  for(let i=0;i<=na;i++)for(let j=0;j<=nb;j++){
   const w=Math.pow(i/na,serre),a=a0+(a1-a0)*w,b=-90+180*j/nb,ouvre=Math.pow(Math.max(0,cos(b*DEG)),.6),r=rayon(a,ouvre),q=cos(b*DEG)*r
   p.push(sin(b*DEG)*r,q*sin(a*DEG),q*cos(a*DEG));uv.push(...carte(w,.012+.976*j/nb))
   if(i<na&&j<nb){const k=i*(nb+1)+j,l=k+nb+1;if(a1>a0)ix.push(k,k+1,l,k+1,l+1,l);else ix.push(k,l,k+1,k+1,l,l+1)}
  }
  const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
 }
 const bosse=(a,c,l)=>exp(-(((a-c)/l)**2)),marche=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
 // La calotte : un bourrelet au-dessus de l'œil, le crâne, la nuque, une lèvre en dessous. Ses deux bords rentrent : les paupières coulissent dessous
 const calotte=quartier(54,304,132,64,(a,o)=>{
  const fond=22.1-1.5*bosse(a,185,42),avant=1.75*bosse(a,63,5.2)+.35*bosse(a,75,4),dessous=1.25*bosse(a,296,5)
  return 21.3+(fond-21.3+avant+dessous)*o-2.9*o*(1-marche(53,58,a))-3.4*o*marche(299.5,304.5,a)
 },(u,v)=>[.003+.994*u,.5*v])
 // Les deux coins de l'œil : un petit pli de chair où les paupières se rejoignent
 {
  const p=[...calotte.attributes.position.array],uv=[...calotte.attributes.uv.array],ix=[...calotte.index.array]
  for(const s of [1,-1]){const d=p.length/3;for(let i=0;i<=8;i++)for(let j=0;j<=20;j++){const h=[0,.2,.4,.58,.74,.86,.94,.98,1][i]*17*DEG,a=j/20*2*PI,r=i>7?19.6:i>6?20.3:20.5+.95*cos(h*90/17)**1.5;p.push(s*cos(h)*r,sin(h)*sin(a)*r,sin(h)*cos(a)*r);uv.push(.03+.016*cos(a)*i/8,.625+.05*sin(a)*i/8);if(i<8&&j<20){const k=d+i*21+j,l=k+21;if(s<0)ix.push(k,l,k+1,k+1,l,l+1);else ix.push(k,k+1,l,k+1,l+1,l)}}}
  calotte.setIndex(ix);calotte.setAttribute('position',new T.Float32BufferAttribute(p,3));calotte.setAttribute('uv',new T.Float32BufferAttribute(uv,2));calotte.computeVertexNormals()
 }
 // Une paupière : le bord charnu, un pli, puis la peau tendue qui disparaît sous le bourrelet
 const forme=(a,o,gras=1)=>21.15-1.5*(1-marche(-.6,3,a))+(1.75*bosse(a,6.6,5)+.42*bosse(a,17,2.6)-.25*bosse(a,12.6,1.8))*o*gras-.55*(1-o)
 const paupiereHaut=quartier(0,96,40,64,forme,(u,v)=>[.004+.992*u,.5+.25*v],1.7),paupiereBas=quartier(0,-64,30,64,(a,o)=>forme(-a,o,.62)-.10*o,(u,v)=>[.004+.66*u,.5+.25*v],1.7)
 const globe=new T.SphereGeometry(20.2,72,54)
 // ---------- la tige : un tube posé sur une courbe, plié par la carte graphique. position.x : de la tête (0) au globe (1) ; position.y : tour
 const tube=(()=>{
  const n=64,m=30,p=[],uv=[],ix=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){p.push(i/n,j/m*2*PI,0);uv.push(i/n,.75+(8+240*j/m)/1024);if(i<n&&j<m){const k=i*(m+1)+j,l=k+m+1;ix.push(k,k+1,l,k+1,l+1,l)}}
  const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
 })()
 const TIGE={nom:'tige',entete:`uniform vec3 pied,sortie,arrivee,bout;uniform float mince;
  vec3 tigeEn(float t){float s=1.-t;return s*s*s*pied+3.*s*s*t*sortie+3.*s*t*t*arrivee+t*t*t*bout;}
  vec3 tigeVers(float t){float s=1.-t;return normalize(s*s*(sortie-pied)+2.*s*t*(arrivee-sortie)+t*t*(bout-arrivee)+vec3(0.,1e-5,0.));}
  float verrue(float t,float h,float a,float b,float l){float d=abs(h-b);d=min(d,6.2832-d);return exp(-((t-a)*(t-a)*l*l+d*d*34.)/5.2);}
  // Large au pied, fine au milieu, évasée sous le globe avec deux ou trois plis ; quelques bosses de crustacé
  float tigeRayon(float t,float h){vec3 p=tigeEn(t);float d=distance(p,bout),e=distance(p,pied),l=distance(pied,bout);
   float r=5.75*mince+1.25*exp(-e/6.)+11.4*exp(-max(d-13.,0.)/8.6)-.9*max(0.,13.-d);
   r+=.40*exp(-(d-23.)*(d-23.)/42.)*cos(d*1.55);
   r+=1.25*verrue(t,h,.34,2.6,l)+.95*verrue(t,h,.40,3.5,l)+1.15*verrue(t,h,.55,.6,l)+.8*verrue(t,h,.61,1.4,l)+.9*verrue(t,h,.22,5.2,l)+.7*verrue(t,h,.70,4.3,l);
   // Sous le globe, elle reste à l'intérieur : elle ne ressort qu'une fois passée la nuque
   return min(r,mix(sqrt(max(1.,384.-d*d)),99.,smoothstep(13.5,16.5,d)));}\n`,
  normale:`float tt=position.x*(1.-9.5/distance(pied,bout)),tour=position.y;vec3 tp=tigeEn(tt),td=tigeVers(tt),tv=normalize(cross(vec3(0.,0.,1.),td)),tw=cross(td,tv);
   float tr=tigeRayon(tt,tour),pas=.006,l2=distance(tigeEn(tt+pas),tigeEn(tt-pas));
   vec3 radial=tv*cos(tour)+tw*sin(tour),autour=tw*cos(tour)-tv*sin(tour);
   float dl=(tigeRayon(tt+pas,tour)-tigeRayon(tt-pas,tour))/max(.05,l2),da=(tigeRayon(tt,tour+.05)-tigeRayon(tt,tour-.05))/(.1*tr);
   vec3 objectNormal=normalize(radial-td*dl-autour*da);`,
  place:`vec3 transformed=tp+radial*tr;
   // La peinture suit la longueur : le pied et l'encolure gardent leur taille, le milieu s'étire
   {float lg=distance(pied,bout);vMapUv.x=clamp(tt/(1.-19./lg),.004,.996);}`,
  ombre:`{float d=distance(tp,bout),e=distance(tp,pied);vOmbre=(1.-.62*exp(-max(0.,e-2.)/3.4))*(.50+.50*smoothstep(12.8,17.,d));vRouge=1.-smoothstep(14.,27.,d);}`}
 // ---------- le globe : ivoire, chaud sur les bords, l'ombre des paupières dessus, une pupille d'encre dans un brun presque noir
 function blancDesYeux(u){
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.42,fog:false})
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,u,{eauVille})
   sh.vertexShader='varying vec3 vPort,vTete;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvTete=position;vPort=(modelMatrix*vec4(transformed,1.)).xyz;')
   sh.fragmentShader='varying vec3 vPort,vTete;uniform vec3 regard;uniform vec4 paupieres;uniform float pupille;vec3 eclat;\n'+RUISSELER+sh.fragmentShader.replace('#include <map_fragment>',`{
     vec3 d=normalize(vTete);float n=grainEau(d.xy*9.+d.z*5.);
     vec3 c=mix(vec3(.99,.925,.735),vec3(.93,.80,.52),.22*n);
     c=mix(c,vec3(.74,.40,.17),.62*(1.-smoothstep(-.12,.62,d.z))+.16*(1.-smoothstep(-.9,.05,d.y)));
     // De fines veines près des coins
     float coin=smoothstep(.60,.92,abs(d.x)),veine=1.-smoothstep(0.,.055,abs(grainEau(vec2(d.x*7.,d.y*17.+d.x*4.))-.5));c=mix(c,vec3(.72,.20,.10),.38*coin*veine);
     // L'iris, posé là où il regarde
     vec3 g=normalize(regard),dr=normalize(cross(vec3(0.,1.,0.),g)),ha=cross(g,dr);
     // Chez Origine, une petite pupille noire, plus large que haute. Il reste un croissant brun en bas, qui se voit de près
     vec2 p=vec2(dot(d,dr),dot(d,ha));float devant=step(0.,dot(d,g)),r=length(p*vec2(.94,1.08)),aa=max(.002,fwidth(r));
     float strie=grainEau(p*34.),ri=.245,rp=.196*pupille;
     vec3 brun=mix(vec3(.022,.007,.007),vec3(.20,.058,.018),(1.-smoothstep(-.20,.02,p.y))*(.55+.6*strie));
     brun=mix(vec3(.006,.003,.005),brun,smoothstep(rp-aa,rp+aa+.012,r));brun*=1.-.9*smoothstep(ri-.035,ri+aa,r);
     c=mix(c,brun,devant*(1.-smoothstep(ri-aa,ri+aa,r)));
     // L'ombre des paupières, un peu en avance sur leur bord
     float co=cos(paupieres.z),si=sin(paupieres.z);float qy=d.y*co-d.x*si,a=abs(qy)+abs(d.z)<1e-4?0.:atan(qy,d.z);
     float om=.50*smoothstep(paupieres.x-.34,paupieres.x-.02,a)+.28*(1.-smoothstep(paupieres.y,paupieres.y+.22,a));
     c*=mix(vec3(1.),vec3(.42,.25,.22),om);
     diffuseColor.rgb=c;
     // Deux reflets : ils tiennent à la lumière, pas à l'iris
     vec2 h=p-vec2(-.088,.088);float e=1.-smoothstep(.062-aa,.070+aa,length(h*vec2(.90,1.)));e+=.55*(1.-smoothstep(.022-aa,.028+aa,length(p-vec2(.088,-.092))));
     eclat=vec3(1.,.97,.88)*e*devant*(1.-smoothstep(paupieres.x-.05,paupieres.x,a));
    }`).replace('#include <opaque_fragment>',`
     outgoingLight+=diffuseColor.rgb*.24;outgoingLight=max(outgoingLight,eclat);
     float bord=max(0.,dot(normal,normalize(vViewPosition)));outgoingLight=mix(vec3(.05,.018,.014),outgoingLight,smoothstep(.02,.24,bord));
     outgoingLight=ruisseler(outgoingLight,vPort);
     #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>'oeil-globe';return m
 }
 const mCalotte=peau({nom:'calotte',ombre:`{float b=abs(position.y)+abs(position.z)<1e-4?90.:atan(position.y,position.z)*57.29578;if(b<0.)b+=360.;vOmbre=1.-.75*(1.-smoothstep(54.,59.,b))-.75*smoothstep(298.,303.,b)-.38*smoothstep(205.,232.,b)*(1.-smoothstep(262.,284.,b))*(1.-smoothstep(9.,17.,abs(position.x)));vOmbre=mix(vOmbre,.92,smoothstep(18.8,19.8,abs(position.x)));}`})
 const mPaupiere=()=>{const u={glisse:{value:0},sens:{value:1}};return Object.assign(peau({nom:'paupiere',entete:'uniform float glisse,sens;\n',ombre:`{float a=(abs(position.y)+abs(position.z)<1e-4?0.:atan(position.y,position.z))+glisse;vOmbre=sens>0.?1.-.72*smoothstep(.66,1.02,a):.38+.62*smoothstep(-1.12,-.88,a);vRouge=-1.;}`},u),{u})}
 // Les ressorts : une tige est lourde et souple, elle arrive en retard et dépasse un peu
 const ressort=(o,k,but,w,z,dt)=>{const v=k+'V';o[v]=(o[v]||0)+dt*(w*w*(but-o[k])-2*z*w*(o[v]||0));o[k]+=dt*o[v]}
 function oeil(s){
  const o={s,tete:new T.Group(),p:new V(),v:new V(),neuf:true,f:.6,lacet:-PI/2,pique:0,vise:new V(0,0,1),regard:{value:new V(0,0,1)},paupieres:{value:new T.Vector4(.2,-1,0,0)},pupille:{value:1},haut:10,bas:-58,pente:4,clin:9,duree:.5,force:1,dx:0,dy:0,tremble:0}
  o.tete.name='Œil '+(s===1?'côté cloche':'côté phare');yeux.add(o.tete)
  const mh=mPaupiere(),mb=mPaupiere();mb.u.sens.value=-1;o.mh=mh.u;o.mb=mb.u
  const mesh=(g,m,p=o.tete)=>{const q=new T.Mesh(g,m);q.userData.sansAO=true;p.add(q);return q}
  o.globe=mesh(globe,blancDesYeux({regard:o.regard,paupieres:o.paupieres,pupille:o.pupille}));o.calotte=mesh(calotte,mCalotte);o.sup=mesh(paupiereHaut,mh);o.inf=mesh(paupiereBas,mb)
  for(const q of [o.sup,o.inf])q.rotation.order='ZXY'
  o.c={pied:{value:s>0?new V(-133.7,112.3,18):new V(-134.3,112.7,-31.3)},sortie:{value:new V()},arrivee:{value:new V()},bout:{value:new V()},mince:{value:1}}
  o.axe=s>0?new V(-.566,.824,.02):new V(-.545,.838,-.031);o.c.pied.value.addScaledVector(o.axe,-3)
  o.tige=mesh(tube,peau(TIGE,o.c),yeux);o.tige.boundingSphere=new T.Sphere();o.tige.name='Tige '+(s===1?'côté cloche':'côté phare');return o
 }
 const a=oeil(1),b=oeil(-1),inverse=new T.Matrix4(),but=new V(),dir=new V(),q=new T.Quaternion(),e=new T.Euler(),u=new V()
 // Un clignement : la paupière tombe vite, tient à peine, remonte doucement
 const fermeture=x=>x<0||x>1?0:x<.24?marche(0,.24,x):x<.36?1:1-marche(.36,1,x)
 function cligner(force=1,duree=.46){a.clin=0;b.clin=-.055-.05*Math.random();a.duree=b.duree=duree;a.force=b.force=force}
 // d : ce qu'il vit. h : hauteur des tiges. but : le point regardé, dans la ville. clos : 0 à 1. humeur : HUMEURS. bx, bz : le balancement de la ville. vif : suit de près (introduction)
 function vivre(o,t,dt,d){
  // neuf : première image, ou retour d'ailleurs. Tout se pose d'un coup, sans ressort
  const neuf=o.neuf,s=o.s,H=d.humeur,f=o.f=Math.min(1,Math.max(0,d.h*(s>0?1.014:1.034)-(s>0?.014:.034))),calme=d.calme
  // ---------- où va le globe
  but.set(-181+36*f+d.bx*(.4+f),(s>0?171:177)+(s>0?121:119)*f+1.07*sin(t*1.12+s)*calme,(s>0?20+11.5*f:-32+8.5*f)+d.bz*(.4+f))
  but.x+=(1.7*sin(t*.31+s*1.3)+.5*sin(t*.83+s))*calme*f;but.z+=(1.5*sin(t*.27+s*2.1)+.5*sin(t*.71-s))*calme*f
  u.subVectors(d.but,but).setY(0);const loin=u.length();if(loin>1)but.addScaledVector(u,d.penche*5*f/loin)
  but.y+=d.leve*(s>0?1:.86)
  // Le ressort se compte dans la ville, pas dans la tête : quand elle bouge, le globe traîne derrière
  but.applyMatrix4(yeux.matrix)
  if(neuf){o.p.copy(but);o.v.set(0,0,0);o.neuf=false}
  else for(let r=dt;r>1e-5;r-=1/90){const k=Math.min(r,1/90),w=d.vif?7.5:2.9+.5*s*.4,z=d.vif?.5:.30;o.v.addScaledVector(u.subVectors(but,o.p),k*w*w).multiplyScalar(exp(-2*z*w*k));o.p.addScaledVector(o.v,k)}
  u.subVectors(o.p,but);const ecart=u.length();if(ecart>15){o.p.copy(but).addScaledVector(u,15/ecart);o.v.multiplyScalar(.8)}
  o.tete.position.copy(o.p).applyMatrix4(inverse)
  // ---------- la tête suit le regard, avec un temps de retard et un léger dépassement
  const P=o.tete.position;dir.subVectors(d.but,P)
  const lacet=Math.atan2(dir.x,dir.z),pique=Math.atan2(P.y-d.but.y,Math.hypot(dir.x,dir.z)),k=Math.min(1,1.86*f)
  const vl=-PI/2+(lacet+PI/2)*k,vp=.26*(1-k)+pique*k*.86
  if(neuf||Math.abs(vl-o.lacet)>2.8){o.lacet=vl;o.pique=vp;o.lacetV=o.piqueV=0}
  else for(let r=dt;r>1e-5;r-=1/90){const j=Math.min(r,1/90);ressort(o,'lacet',vl,d.vif?9:4.6,.72,j);ressort(o,'pique',vp,d.vif?9:4.6,.72,j)}
  // La tête roule un peu avec le mouvement de la tige
  const roule=.052*s+clamp(o.v.z*(vl>0?.006:-.006),-.16,.16)+d.roulis*s
  o.tete.quaternion.setFromEuler(e.set(o.pique+clamp(-o.v.x*.004,-.1,.1),o.lacet,roule,'YXZ'))
  // ---------- l'iris part le premier, d'un coup ; il s'arrête au bord de ce que l'œil permet
  if((o.tremble-=dt)<0){o.tremble=.35+1.3*Math.random();o.dx=(Math.random()-.5)*.045*calme;o.dy=(Math.random()-.5)*.03*calme}
  dir.normalize();q.copy(o.tete.quaternion).invert();dir.applyQuaternion(q)
  let x=Math.atan2(dir.x,dir.z)+o.dx+d.louche*s*(vl>0?.56:-.56),y=Math.asin(clamp(dir.y,-1,1))+o.dy
  // Chacun de son côté, comme un vrai crustacé
  x+=d.cherche*.55*sin(t*2.1+(s>0?0:2.4));y+=d.cherche*.30*cos(t*1.6+s*1.7)
  const large=.60,hautBas=y>0?.36:.44,trop=Math.hypot(x/large,y/hautBas);if(trop>1){x/=trop;y/=trop}
  u.set(sin(x)*cos(y),sin(y),cos(x)*cos(y));const saut=u.angleTo(o.vise);o.vise.lerp(u,neuf?1:1-exp(-dt*(saut>.10?17:9))).normalize();o.regard.value.copy(o.vise)
  // ---------- les paupières : l'humeur, la direction du regard, puis le clignement
  const yy=Math.asin(clamp(o.vise.y,-1,1))/DEG,vers=(k,v,r)=>{o[k]+=(v-o[k])*(neuf?1:1-exp(-dt*r))}
  vers('haut',H.haut+yy*.55+18*(f-.62)+d.ecarquille*32,d.ecarquille>.1?14:3.4);vers('bas',H.bas+yy*.18-d.ecarquille*3+d.plisse*22,5);vers('pente',H.pente*(1-d.ecarquille),3)
  o.pupille.value+=(H.pupille*(1-.30*d.ecarquille)-o.pupille.value)*(neuf?1:1-exp(-dt*3))
  if(o.clin<1.2)o.clin+=dt/o.duree
  const clos=clamp(Math.max(d.clos,s>0?d.clin:0,fermeture(o.clin)*o.force),0,1),joint=-29
  const haut=o.haut+(joint-1.2-o.haut)*clos,bas=Math.min(o.bas+(joint-o.bas)*Math.pow(clos,1.6),haut-1.5)
  // De profil ou de face, la pente reste la même pour qui regarde : les deux yeux tombent vers l'extérieur
  const pente=o.pente*DEG*s*(o.lacet>0?1:-1)*(1-.8*clos)
  o.sup.rotation.set(-Math.min(haut,51)*DEG,0,pente);o.inf.rotation.set(-bas*DEG,0,pente*.5)
  // Tout en bas, elle rentre dans l'orbite : sinon elle dépasse par endroits de la lèvre qui la couvre
  o.inf.scale.setScalar(1-.09*(1-marche(-61,-56,bas)))
  o.mh.glisse.value=Math.min(haut,51)*DEG;o.mb.glisse.value=bas*DEG;o.paupieres.value.set(Math.min(haut,51)*DEG,bas*DEG,pente,0)
  // Le globe s'écrase un peu quand il ferme, s'étire quand il file
  const sy=1-.045*clos+clamp(o.v.y*.0035,-.06,.06)+.03*d.ecarquille,sx=1/Math.sqrt(sy);o.tete.scale.set(sx,sy,sx)
  // ---------- la tige rejoint la nuque : par-dessous, et un peu par-derrière
  const c=o.c,A=c.pied.value,B=c.bout.value.copy(P),l=A.distanceTo(B)
  c.sortie.value.copy(A).addScaledVector(o.axe,l*.40);u.set(sin(o.lacet)*.30,1,cos(o.lacet)*.30).normalize();c.arrivee.value.copy(B).addScaledVector(u,-l*.36);c.arrivee.value.addScaledVector(dir.copy(o.v).applyQuaternion(q.identity()),-.10)
  // Sa vraie place, pour ne pas la dessiner quand personne ne la voit : sa forme, elle, n'existe que dans la carte graphique
  o.tige.boundingSphere.center.lerpVectors(A,B,.5);o.tige.boundingSphere.radius=l*.62+24
  c.mince.value=clamp(Math.pow(128/l,.34),.84,1.14)
 }
 return {a,b,yeux,cligner,animer(t,dt,d){inverse.copy(yeux.matrix).invert();vivre(a,t,dt,d);vivre(b,t,dt,d)},oublier(){a.neuf=b.neuf=true}}
}
const vigiePort=yeuxDuPort(T,solPort)
// ---------- ce qu'il regarde. D'habitude le héros ; de temps en temps autre chose, comme quelqu'un qui pense
const regardBernard=new V(),curiosite={t:0,prochain:5,reste:0,p:new V(),clin:3,pas:9,vu:0,ecarquille:0,plisse:0,louche:0,cherche:0,leve:0,penche:0},etatYeux={but:regardBernard}
function guetter(){
 // Rue et plateau n'ont pas la même horloge de simulation. Le clignement,
 // lui, continue pendant toute la durée de la partie.
 const t=performance.now()*.001,C=curiosite,dt=clamp(t-C.t,0,.05);C.t=t
 const E=emergence,A=allure,G=A.geste,h=E?E.h:clamp(A.yeux+.028*Math.sin(t*.66)+.042*Math.pow(Math.max(0,Math.sin(.36*t)),4),0,1)
 const progression=trajetPlace?doux(trajetPlace.u??0):visiteActive?0:1,cameraVue=!!vueColosse
 regardBernard.copy(cameraVue?cameraRue.position:E?E.regard:positionRue)
 if(progression>0){
  const u=s.units[s.i],sol=parvis[defi]
  const p=JEU3D.lieu().terrain.plateau.lieu(u.p).applyMatrix4(sol.versVille)
  regardBernard.lerp(p,progression)
 }
 // Au menu, il regarde ce que montre la souris, sinon nous
 const auTitre=etatRue==='menu'&&toileLarge.visible;if(auTitre)regardBernard.copy(viserTitre.regard||cameraRue.position)
 const calme=mouvementReduit.matches?.25:1,k=G?G.k:0,geste=n=>G?.nom===n?k:0
 // ---------- la curiosité
 const libre=!E&&!G&&A.clos<.4&&progression<=0&&!(auTitre&&viserTitre.regard)
 if(libre){
  if((C.reste-=dt)>0)regardBernard.copy(C.p)
  else if((C.prochain-=dt)<0){
   const r=Math.random();C.prochain=3.5+6*Math.random();C.reste=.7+1.1*Math.random()
   if(r<.34)C.p.copy(regardBernard).add(_v.set((Math.random()-.5)*70,(Math.random()-.3)*24,(Math.random()-.5)*110))
   else if(r<.58)C.p.set(-150+240*Math.random(),20,(Math.random()<.5?-1:1)*(420+500*Math.random()))
   else if(r<.74)C.p.set(-214,40,Math.random()<.5?116:-102)
   else if(r<.86)C.p.copy(CLOCHE)
   else C.reste=0
  }
  if(ondes<2.2){C.p.copy(CLOCHE);C.reste=.3}
 }else C.reste=0
 // ---------- l'étonnement : un héros qui passe en volant tout près, un éternuement, un geste demandé
 const pres=!E&&!cameraVue&&vol?clamp(1.4-Math.min(vigiePort.a.p.distanceTo(positionRue),vigiePort.b.p.distanceTo(positionRue))/75,0,1):0
 const eternue=G?.nom==='eternue'?G.t/G.d:0,vers=(n,v,r)=>{C[n]+=(v-C[n])*(1-Math.exp(-dt*r))}
 vers('ecarquille',Math.max(pres,geste('etonne'),E?.surprise||0,eternue>.54&&eternue<.9?1:0),14);vers('plisse',Math.max(eternue>.2&&eternue<.52?1:0,.7*geste('gratte'),.45*geste('appuie'),.5*geste('salue')),9)
 vers('louche',geste('louche'),7);vers('cherche',geste('cherche'),4);vers('leve',13*geste('etonne')-9*geste('soupir')+7*pres,6);vers('penche',libre||cameraVue?.5+.5*pres:0,1.2)
 // ---------- cligner : au hasard, parfois deux fois, et souvent quand le regard saute
 if(!E&&A.clos<.5&&k<.2&&(C.clin-=dt)<0){vigiePort.cligner(1,.42+.16*Math.random());C.clin=Math.random()<.16?.62:2.4+5.2*Math.random()}
 // Chaque pas remonte dans les tiges
 if(A.chocT<C.pas&&A.choc>.15&&dt>0){const c=Math.min(2,A.choc)*A.force*calme;for(const o of [vigiePort.a,vigiePort.b]){o.v.y-=5.5*c;o.v.x+=(Math.random()-.5)*7*c;o.v.z+=(Math.random()-.5)*7*c}if(A.choc>1.4&&!E)vigiePort.cligner(.75,.5)}
 C.pas=A.chocT
 const H=HUMEURS[A.forcee||vieBernard.allure]||HUMEURS.marche
 const e=etatYeux;e.h=h;e.clos=E?E.paupieres:A.clos||0;e.clin=E?E.clin:G?.oeil||0;e.humeur=E?HUMEURS.repos:H;e.bx=(A.tangage-A.tangageLent)*150;e.bz=-(A.roulis-A.roulisLent)*150;e.calme=calme;e.vif=!!E
 e.penche=C.penche;e.leve=C.leve;e.ecarquille=C.ecarquille;e.plisse=C.plisse;e.louche=C.louche;e.cherche=C.cherche;e.roulis=-.10*geste('soupir')+.12*geste('etonne');vigiePort.animer(t,dt,e)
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
// Dessus à 62 cm de la place. coeur : tronc, socle ou kiosque, qu'on contourne. bas : ne cache rien aux guetteurs, comme avant
const jardinieres=[[3,.65,-.1,1.02],[15,0,0,.55],[21,0,0,.38],[27,0,0,.38],[33,0,0,1.5],[45,0,0,.55]].map(([i,dx=0,dz=0,coeur=0])=>{
 const p=new V(80-16.6*Math.cos(i*pi/24),237.72,4+16.6*.9*Math.sin(i*pi/24))
 encombrements.push({p,r:3.1,jardiniere:true,bas:i<15||i===21||i===27})
 return {p,x:p.x+dx,z:p.z+dz,coeur}
})
// Octogone dont les pointes suivent les axes
function jardiniereSous(x,z){
 for(const j of jardinieres){
  const a=Math.abs(x-j.p.x),b=Math.abs(z-j.p.z)
  if(a*.9239+b*.3827<2.85&&a*.3827+b*.9239<2.85)return j
 }
}
function occupe(x,z,X=x,Z=z,regard=false){
 const vx=X-x,vz=Z-z
 for(const o of encombrements){
   if(regard?o.bas:o.jardiniere)continue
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
// Le débouché du quartier est à 203,205 m, le quai à 190,625 m.
// Même pas et mêmes paliers que les trois volées de construirePonton.
function solMoufle(x,z){
 const t=(a,b,n,u)=>a+(b-a)*Math.ceil(n*clamp(u,0,1))/n
 if(x>208.99&&x<210.94&&z>=-11.98&&z<=-4.11)return 203.205
 if(z>=-12.021&&z<=-10.393&&x>=209.28&&x<=233.37){
   if(x<219.923)return t(198.976,203.205,24,(219.923-x)/8.608)
   return t(194.723,198.976,24,(231.3-x)/8.987)
 }
 if(x>231.76&&x<233.36&&z>=-11.63&&z<=.82)
   return t(190.625,194.723,23,(-2.144-z)/7.714)
 if(x>=230.98&&x<=235.19&&z>=.72&&z<=5.24)return 190.625
 return null
}
function arrivee(x,z,ecart=0){
 if(x>208.98&&z<5.25){
   const h=solMoufle(x,z)
   if(h!==null)return {x,z,y:h+.018,q:4,id:quartiers[4].node,port:true}
 }
 if(occupe(x,z))return null
 const j=jardiniereSous(x,z);if(j)return Math.hypot(x-j.x,z-j.z)<j.coeur?null:{x,z,y:238.39,q:8,id:quartiers[8].node}
 const tFanal=solFanal(x,z);if(tFanal)return tFanal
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

// Les petits objets des huit places : tonneaux, bacs, bancs, bornes. On marchait au travers.
// Relevé par sources/mouvement/essais/bornes.mjs sur le décor lui-même : relancer l'outil plutôt que retoucher à la main.
// [quartier, x, z, rayon] ou [quartier, x, z, demi-largeur, demi-profondeur, angle]. bas : les guetteurs voient par-dessus, comme avant
const petitsObjets=[
 [0,-50.43,-5.42,1.77,0.02,0],[0,-37.12,-5.33,2.55,0.1,0],[0,-34.7,-4.2,0.13,1.03,0],[0,-53.38,-4.47,0.05,0.63,0],[0,-35.59,-4.17,0.16],[0,-35.49,-4.55,0.16],[0,-34.7,0.47,0.12],[0,-33.88,4.43,0.15,2.23,0],[0,-53.38,3.85,0.05,0.55,0],[0,-52.85,6.1,0.44],[0,-52.93,7.12,0.51],[0,-52.21,7.74,0.3],[0,-52.13,8.14,0.3],[0,-34.7,7.53,0.12],[0,-34.7,12.2,0.13,1.03,0],[0,-37.12,13.33,2.55,0.1,0],[0,-52.57,12.09,0.55],[0,-51.69,12.55,0.55],
 [1,-7.61,71.23,0.64],[1,-7.21,70.63,0.64],[1,-7.08,72.32,0.21],[1,-0.32,75.71,0.19,2.24,0.73],[1,-18.28,82.4,0.21],[1,2.9,83.43,0.22],[1,-16.98,84.8,0.45],[1,-16.49,85.73,0.52],[1,-16.46,87.24,0.03,0.71,0.73],[1,-14.86,87.07,0.32],[1,-14.86,87.33,0.32],[1,-12.93,91.15,0.03,0.71,0.73],[1,-6.17,94.21,1.77,0.04,0.73],[1,-8.28,93.5,0.21],[1,-8.54,94.51,0.7],[1,-8.34,95.13,0.7],
 [2,80.43,105.45,2.23,0.15,0],[2,71.18,107.02,0.63],[2,71.34,107.78,0.63],[2,72.52,108.08,0.22],[2,87.48,108.08,0.22],[2,89.42,122.03,0.02,1.77,0],[2,88.18,123.89,0.76],[2,88.54,123.63,0.76],[2,72.52,123.12,0.22],[2,87.48,123.12,0.22],[2,75.7,123.9,1.33,0.73,0],[2,77.98,123.63,0.36],[2,78.6,123.87,0.36],
 [3,166.27,70.6,1.05,0.16,0.84],[3,168.59,71.17,0.11,2.26,0.84],[3,159.8,75.83,2.67,0.24,0.84],[3,163.12,74.07,0.13],[3,158.41,79.31,0.12],[3,179.52,82.56,0.6],[3,179.94,81.96,0.6],[3,155.23,82.88,1.15,0.2,0.87],[3,156.17,85.14,0.09,1.99,0.84],[3,155.65,83.86,0.14,0.34,0.24],[3,178.38,84.95,1.18,0.13,0.84],[3,172.69,90.59,0.34],[3,173.07,90.21,0.34],[3,170.97,91.66,1.35,0.74,0.84],[3,166.17,94.21,0.04,1.77,0.84],
 [4,197.12,-5.33,2.55,0.1,0],[4,194.7,-4.2,0.13,1.03,0],[4,211.93,-4.71,0.59],[4,212.37,-4.07,0.59],[4,194.7,0.47,0.12],[4,193.95,4.43,0.15,2.23,0],[4,213.35,7.67,0.08,0.8,0],[4,194.7,7.53,0.12],[4,213.05,9.48,0.38,0.98,0],[4,194.7,12.2,0.13,1.03,0],[4,197.12,13.33,2.55,0.1,0],[4,195.13,12.36,0.15],[4,195.17,12.48,0.15],[4,195.51,12.5,0.13],[4,195.57,12.64,0.13],
 [5,167.76,-86.64,0.59],[5,168.22,-87.38,0.59],[5,168.28,-85.5,0.21],[5,174.68,-79.5,0.32],[5,175.02,-79.12,0.32],[5,176.73,-77.27,0.73,1.35,0.73],[5,157.1,-75.43,0.22],[5,178.28,-74.4,0.21],[5,178.76,-72.23,1.76,0.04,0.73],[5,159.73,-67.76,0.25,2.67,0.73],[5,167.08,-64.32,0.21],[5,166.86,-63.23,0.59],[5,167.4,-62.73,0.59],
 [6,70.71,-115.66,0.58,0.19,1.08],[6,70.93,-115.4,1.02,0.16,1.08],[6,70.58,-113.33,0.02,1.1,0],[6,71.66,-115.34,0.55],[6,72,-115.96,0.55],[6,83.23,-116.3,0.12],[6,83.93,-116.32,0.12],[6,84.67,-116.32,0.12],[6,85.37,-116.3,0.12],[6,81.44,-115.91,0.32],[6,82,-115.67,0.32],[6,83.1,-115.53,0.19],[6,83.4,-115.45,0.19],[6,83.78,-115.5,0.19],[6,84.1,-115.52,0.19],[6,84.51,-115.42,0.19],[6,84.79,-115.56,0.19],[6,85.42,-115.47,0.23],[6,72.52,-115.12,0.22],[6,87.48,-115.12,0.22],[6,72.52,-100.08,0.22],[6,87.48,-100.08,0.22],[6,88.65,-98.83,0.58],[6,88.79,-99.67,0.58],[6,80.43,-97.33,2.23,0.17,0],
 [7,-6.17,-86.21,0.04,1.77,0.84],[7,-8.28,-85.5,0.21],[7,-10.54,-83.97,0.44],[7,-11.41,-83.38,0.53],[7,-12.9,-81.57,0.3],[7,-12.34,-81.79,0.3],[7,3.79,-75.63,0.65],[7,4.47,-75.91,0.65],[7,2.9,-75.43,0.22],[7,-20.07,-74.13,0.61],[7,-19.45,-73.65,0.61],[7,-18.28,-74.4,0.21],[7,0.12,-67.88,2.67,0.23,0.84],[7,-7.08,-64.32,0.21]
]
for(const [,x,z,a,b,c] of petitsObjets){
 const p=new V(x,0,z)
 encombrements.push(b===undefined?{p,r:a+.22,bas:true}:{p,u:Math.cos(c),v:Math.sin(c),w:a+.22,d:b+.22,bas:true})
}

// En mètres, façades du 48 et de la mairie face à face. Les obstacles portent
// sur le bâti, jamais sur la terrasse, le store ou la tribune en hauteur.
const implantationsFanal=[
 [2,54,15,Math.PI/2,4,3],[6,109,13.5,-Math.PI/2,4.19,3.41],[7,104,15.17,-Math.PI/2,2.01,1.97],[4,76.32,-17.35,0,1.34,1.34]]
function placerFanal(){
 const h=237.80
 for(const [id,x,z,a,w,d] of implantationsFanal){
  const forme=window.facadePort(T,id)
  forme.position.set(x,h,id===7?14:z);forme.rotation.y=a
  const o=kit.fusion(forme,'Étude du Fanal · '+id)
  o.traverse(m=>{if(m.isMesh){m.material=encreFanal||matierePort[T.DoubleSide];if(encreFanal)tracerAretes(m);m.userData.ombreRue=true;m.castShadow=masqueVille.value>0}})
  solPort.add(o)
  const p=new V(x,h,z)
  if(id===4)encombrements.push({p,r:1.55})
  else encombrements.push({p,u:Math.cos(a),v:Math.sin(a),w:w+.24,d:d+.24})
 }
}
function solFanal(x,z){
 const ouest=x>=57.98&&x<=59.05&&z>=12.17&&z<=17.01||x>=59.0&&x<=65.1&&z>=12.13&&z<=14.37
 const est=x>95&&x<=101.75&&z>=12.09&&z<=14.39||x>=101.23&&x<=102.25&&z>=10.08&&z<=11.13||x>=101.05&&x<=101.75&&z>=11.09&&z<=15.02||x>=101.25&&x<105.3&&z>=9.97&&z<12.45
 const puits=(Math.hypot(x-76.32,z+17.35)<1.86||x>=75.8&&x<77.72&&z>=-15.91&&z<=-12.53)
 if(ouest||est||puits)return {x,z,y:237.82,q:8,id:quartiers[8].node}
}
const encreFanal=typeof materiauVille==='function'?dessinFanal():null
placerFanal()

// Encrage sur les arêtes, en coordonnées d'écran. On écarte les diagonales
// communes aux triangles coplanaires avant de dessiner le filet.
function tracerAretes(m){
 const geo=m.geometry,f=geo.toNonIndexed(),i=geo.index.array,co=new Float32Array(i.length*3)
 const mp=new Map(),l=new V(),a=new V(),b=new V(),p=geo.attributes.position
 const idx=new Uint32Array(p.count),coord=new Map()
 for(let k=0;k<p.count;k++){const a=[p.getX(k),p.getY(k),p.getZ(k)].map(t=>Math.round(t*10000)).join(',');if(!coord.has(a))coord.set(a,k);idx[k]=coord.get(a)}
 for(let k=0;k<i.length;k+=3){
  l.fromBufferAttribute(p,i[k]);a.fromBufferAttribute(p,i[k+1]);b.fromBufferAttribute(p,i[k+2])
  a.sub(l).cross(b.sub(l)).normalize()
  for(let n=0;n<3;n++){
   co[(k+n)*3+n]=1
   const c=idx[i[k+(n+1)%3]],d=idx[i[k+(n+2)%3]],key=Math.min(c,d)*p.count+Math.max(c,d)
   const prev=mp.get(key)
   if(!prev)mp.set(key,[k,n,a.clone()])
   else if(prev[2].dot(a)>.994)for(let j=0;j<3;j++){
    co[(prev[0]+j)*3+prev[1]]=1
    co[(k+j)*3+n]=1
   }
  }
 }
 f.setAttribute('aretes',new T.BufferAttribute(co,3));m.geometry=f;geo.dispose()
}
function dessinFanal(){
 const m=materiauVille(T.DoubleSide,false),origine=m.onBeforeCompile
 m.customProgramCacheKey=()=> 'fanal-volumes-v2'
 m.onBeforeCompile=code=>{
  origine(code)
  code.vertexShader='attribute vec3 aretes; varying vec3 vTrait;\n'+code.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vTrait=aretes;')
  code.fragmentShader='varying vec3 vTrait;\n'+code.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 pixel=max(fwidth(vTrait),vec3(.000001));
  vec3 t=vTrait/pixel;
  float largeur=min(t.x,min(t.y,t.z));
  float distanceP=length(vPort-cameraPosition);
  float masque=1.-smoothstep(19.,48.,distanceP);
  float trait=(1.-smoothstep(.06,.89,largeur))*.66*masque;
  float papier=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5;
  float fil=sin(vPort.y*76.+sin(vPort.x*4.+vPort.z*7.)*1.12+sin(vPort.y*8.)*3.);
  // Les deux lanternes de porte teintent la maçonnerie, sans nouvelle lampe de scène.
  vec3 ecart=vPort-vec3(57.495,239.98,16.955);
  ecart.z=abs(ecart.z)-1.565;
  float halo=1.-smoothstep(.05,1.04,length(ecart));
  outgoingLight+=masque*halo*halo*vec3(.93,.367,.064);
  outgoingLight*=1.+masque*(papier*.063+fil*.034);
  outgoingLight=mix(outgoingLight,outgoingLight*.055+vec3(.011,.006,.007),trait);
  #include <opaque_fragment>`)
 }
 return m
}

// Chaque entrée dans refuges représente une première victoire. La collection
// est déduite de ce même ensemble, y compris au rechargement et à la remise à zéro.
const tropheesPort=[
 ['Chope des tonneliers','M5 6h12v15H5z M17 9h3q4 5 0 8h-3 M9 10v7m4-7v7 M5 6Q3 2 9 4T17 6'],
 ['Roue du moulin','M12 2v20M2 12h20M5 5l14 14m0-14L5 19 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0'],
 ['Ancre des haleurs','M12 8v14M6 11h12M3 15q9 14 18 0M3 18v-3h3m12 0h3v3 M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
 ['Hareng argenté','M2 12Q10 1 17 10l5-4v12l-5-4Q10 23 2 12M8 11v1m4-5-2-3'],
 ['Enclume de poche','M2 6h20l-5 6h-3q-1 5 5 6v2H5v-2q6-1 5-6H7z M3 9h16'],
 ['Pomme du pressoir','M12 8C1 1 1 22 9 21l3-1 3 1c8 1 8-20-3-13M12 8q0-6 6-6-1 5-6 6L9 3'],
 ['Feuille des souches','M3 21 17 7M7 17Q1 3 21 3q0 18-14 14M11 13V9m0 4h4'],
 ['Miche des fours','M2 16C2 1 22 1 22 16q0 4-5 4H7q-5 0-5-4M7 8l2 4m3-6 2 4m3-3 2 4'],
 ['Clochette du Fanal','M4 17q2-3 2-7a6 6 0 0 1 12 0q0 4 2 7zM10 20q2 3 4 0M12 4V2']
]
function afficherTrophee(q){
 const [nom,d]=tropheesPort[q]
 return '<svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24"><path d="'+d+'" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg> '+nom
}
function butinDeVille(gagne,q){
 const b=rue('Butin');b.hidden=!gagne
 if(gagne)b.innerHTML=afficherTrophee(q)+'<small>Ajouté à la collection de la ville</small>'
}
// La fête : neuf pastilles, celle du quartier gagné se remplit, et des confettis aux couleurs du port
function feter(gagne,q,nouveau){
 const n=rue('Neuf'),f=rue('Fete');f.replaceChildren();n.hidden=!gagne
 rue('Resultat').classList.toggle('gagne',gagne);rue('Butin').classList.toggle('neuf',nouveau)
 if(!gagne)return
 n.innerHTML='<div>'+[8,0,1,2,3,4,5,6,7].map(k=>'<i class="'+(refuges.has(k)?'libre':'')+(nouveau&&k===q?' neuf':'')+'"></i>').join('')+'</div>'+refuges.size+' / 9 quartiers libres'
 if(!nouveau||mouvementReduit.matches)return
 const teintes=['#ffc956','#2a8d97','#e8573c','#fff1cf','#5fd3c0']
 for(let i=0;i<54;i++){
  const c=document.createElement('i'),h=Math.random
  c.style.cssText=`left:${h()*100}%;--d:${2.3+h()*1.9}s;--r:${h()*.7}s;--x:${(h()-.5)*22}vw;--t:${(h()<.5?-1:1)*(360+h()*720)}deg;background:${teintes[i%5]};width:${7+h()*7}px;height:${10+h()*10}px`
  f.append(c)
 }
}
function presenterCollection(){
 rue('CompteTrophees').textContent='Collection de la ville · '+refuges.size+' / 9'
 const u=rue('Objets');u.replaceChildren()
 for(const q of [8,0,1,2,3,4,5,6,7]){
  const n=document.createElement('div')
  n.innerHTML=(refuges.has(q)?afficherTrophee(q):'<span aria-hidden="true">◇</span> À gagner')+'<small>'+quartiers[q].nom+'</small>'
  if(!refuges.has(q))n.className='manquant'
  u.append(n)
 }
}

const groupesRue=[],hostiles=[]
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
 const p=pointLocal(q,q===8?-3.2:-2.3)||pointLocal(q,0)
 if(!p)throw Error('Pas de sol pour '+q)
 vol=null;positionRue.copy(p)
 const u=sensLieu(q)
 const a=pasRue.az=Math.atan2(-u.x,-u.z);pasRue.cap=pi+a;pasRue.inclinaison=.30;pasRue.portee=7.95
 pasRue.v=pasRue.haut=pasRue.marche=0
 pasRue.route=[]
 for(let i=0;i<54;i++){
  const d=i*.087,t=arrivee(p.x-d*u.x,p.z-d*u.z)
  if(t)pasRue.route.push({p:new V(t.x,t.y,t.z),dist:-d,h:0,cap:pasRue.cap})
 }
 for(const a of groupesRue)a.pivot.rotation.y=pasRue.cap
 enDanger=-1;immunite=0
 quartierRue=q;mettreLieu(q);soleilAu(p,true)
 avancerRue(0);viserRue(0,true)
}
function interrompreClavier(){touchesRue.clear();mancheRue.x=mancheRue.y=0;mancheRue.fond=elan.doigt=false;elan.memo=elan.fond=0;appuiRue=null;const stick=rue('Stick')
 if(stick.actif!=null&&stick.hasPointerCapture(stick.actif))stick.releasePointerCapture(stick.actif)
 stick.firstElementChild.style.transform='none'
}
// La pente de la rue, lue par la caméra : un ressort la suit, une marche ne la fait plus basculer d'un coup
const penteCamera={p:0,vp:0}
function viserRue(dt,instant=false){
 const p=positionRue
 const t=instant?1:1-Math.exp(-dt*13)
 const surpriseEnCours=etatRue==='alerte'&&!!hostiles.length
 const cible=viseeElan(p)
 if(surpriseEnCours){
  cible.addScaledVector(new V(Math.sin(pasRue.az),0,Math.cos(pasRue.az)),-1.34)
  cible.y+=.36+clamp((hostiles[0].pivot.position.y-p.y)*.5,-1.34,1.34)
 }
 // En portrait, conserver l’enseigne et les deux équipiers dans le cadre à la porte du 48.
 const aspect=cameraRue.aspect
 const largeur48=aspect<.68&&quartierRue===8&&!surpriseEnCours?
  1+clamp(.68/aspect-1,0,.61)*(1-T.MathUtils.smoothstep(Math.hypot(p.x-seuil48.x,p.z-seuil48.z),.98,4.2)):1
 cible.z-=(largeur48-1)*.84
 suivreCible(cible,dt,instant)
 const az=pasRue.az,r=(surpriseEnCours?8.21:pasRue.portee)*(aspect<.87?clamp(.65/aspect,1.22,1.65):1)*largeur48
 // Garder le groupe dans le cadre quand le joueur descend une volée.
 const dx=Math.sin(az),dz=Math.cos(az),k=Math.min(6.6,r*.81)
 // Du haut d'un toit, la rue d'en bas n'est pas une pente
 const niveau=(d)=>{const h=arrivee(p.x+d*dx,p.z+d*dz);return h&&Math.abs(h.y-p.y)<Math.abs(d)*.95+.4?h.y-p.y:0}
 versBut(penteCamera,'p',vol?0:Math.max(0,Math.atan2(niveau(k),k),Math.atan2(-niveau(-3.8),3.8)),instant?1e3:5.2,instant?1:dt)
 // En montant elle se couche un peu et regarde vers le haut. Dans une grande chute, elle montre où il va tomber
 const doux=mouvementReduit.matches,cote=doux?0:-.15*Math.max(0,elan.cote),chute=!doux&&elan.air&&elan.y-elan.ligne>2.4?.46*clamp((-elan.vy-8)/18,0,1):0
 // En vol, elle ne lit plus le sol : elle regarde un peu plus bas quand il plonge, un peu plus haut quand il monte
 const vole=vol&&!doux?clamp(-vol.v.y*.011,-.20,.30):0
 const cibleIncl=clamp((surpriseEnCours?.254:pasRue.inclinaison)+penteCamera.p*.92+cote+chute+vole,.058,1.31)
 pasRue.camera+=(cibleIncl-pasRue.camera)*(instant?1:1-Math.exp(-dt*11))
 poserBras(vuePort.value,az,pasRue.camera,r,dt,instant)
 degagerRue(instant?0:dt)
 airPort.position.copy(cameraRue.position)
 soleilAu(p)
}
function cadreRue(t){
 try{cadreDessin(t)}catch(e){souci(e);console.error(String(e.stack))}
}
function cadreDessin(t){
 if(!visiteActive)return
 suivreSouris();gesteEnAttente()
 if(etatRue==='seuil'){derniereImage=t;requestAnimationFrame(cadreRue);return}
 if(etatRue==='taverne'){
  const dt=clamp((t-derniereImage)*.001,0,.068);derniereImage=t
  try{dessiner48(t,dt)}catch(e){echec48(e)}
  requestAnimationFrame(cadreRue);return
 }
 if(survolVille&&!filmOuvert){const dt=clamp((t-derniereImage)*.001,0,.05);derniereImage=t;dessinerSurvol(t,dt);suivreDebug(dt);requestAnimationFrame(cadreRue);return}
 if(enMontage||filmOuvert||etatRue==='indisponible'||etatRue==='reprise'){derniereImage=t;requestAnimationFrame(cadreRue);return}
 const vrai=clamp((t-derniereImage)*.001,0,.068),dt=vrai*Math.min(1,window.Debug?.vitesse||1);derniereImage=t
 vivreBernard(dt)
 // Surpris en plein saut, il finit de retomber avant le combat
 if(!fenetreRue&&(etatRue==='rue'||etatRue==='alerte'&&!episode?.demarrage))avancerRue(dt,etatRue==='rue'&&!vueColosse&&!emergence)
 if(etatRue==='rue')suiviDuPort(t)
 if(etatRue==='grue')dessinerGrue(dt,t)
 else if(etatRue==='menu')viserMenu(t,vrai)
 else if(trajetPlace)travelling(t,dt)
 else if(emergence)jouerEmergence(dt)
 else if(vueColosse)viserColosse(dt)
 else{
  if(etatRue==='alerte')jouerEmbuscade(t,dt)
  else if(etatRue==='rue')surveiller(t,dt)
  viserRue(dt);glisserVersRue();radarRue(t);animerJalons(t)
 }
 suivreDebug(vrai);baliser48()
 if(enMontage){requestAnimationFrame(cadreRue);return} // le montage vient de commencer : garder l'image précédente
 guetter(t*.001);voilerTroupe(dt);poussiere.va(dt)
 if(etatRue!=='menu'&&etatRue!=='grue'&&!drone&&!vueColosse&&!emergence)sentirCamera(cameraRue,(trajetPlace?.6:1)*(vol?.4:1))
 peintre.render(sceneCommune,cameraRue)
 if(trajetPlace?.dernier)trajetPlace.fin()
 requestAnimationFrame(cadreRue)
}


// V37.7 : toute la ville est un terrain. Dans une rue, le sol reste celui de la rue, au centimètre.
// Ailleurs (toits, murets, étals, jardins, rochers), il vient du relief. Les combats n'en savent rien : ils gardent leurs cases.
const MARCHE=.58,CORPS=.28,RONDE=Array.from({length:8},(_,k)=>[Math.sin(k*pi/4)*CORPS,Math.cos(k*pi/4)*CORPS])
// Ce qu'on peut monter à pied, en mètres sur 50 cm : la roche jusqu'à 51°, les toits jusqu'à 58°. Au-delà on glisse
const RAIDE={1:.62,2:.80,4:.80},GLISSANT={1:1.30,2:1.72,4:1.9}
// Sept mètres sous la rue la plus basse, il n'y a plus de ville : on le repêche
let fond=null
const fondVille=()=>fond??=Math.min(...edges.map(e=>Math.min(graph[e.a].p.y,graph[e.b].p.y)))-7
// Le vol du mode debug (vol.js)
let vol=null
// Le dessus du relief, adouci entre les colonnes voisines : un toit est une pente, pas un escalier de 25 cm. Un vrai bord reste net
function solRelief(x,z,haut){
 const R=relief,h0=dessus(x,z,haut);if(h0<-1e8)return h0
 const u=(x-R.x)/R.pas-.5,v=(z-R.z)/R.pas-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
 const lis=(di,dj)=>{const h=dessus(R.x+(i+di+.5)*R.pas,R.z+(j+dj+.5)*R.pas,haut);return Math.abs(h-h0)<.5?h:h0}
 return (lis(0,0)*(1-a)+lis(1,0)*a)*(1-b)+(lis(0,1)*(1-a)+lis(1,1)*a)*b
}
// De quoi est fait ce qu'il a sous les pieds : roche ou rue, maison, objet
function classeSous(x,z,y){
 const R=relief,k=colonne(x,z);if(k<0||!R.debut)return 0
 const m=y/R.fin;let c=0,e=18
 for(let s=R.debut[k],f=R.debut[k+1];s<f;s++){const d=Math.abs(R.haut[s]-m);if(d<e){e=d;c=R.classe[s]}}
 return c
}
// Le sol sous un point, pour quelqu'un dont les pieds sont à la hauteur y. Rien : null
function solLibre(x,z,y){
 const r=arrivee(x,z)
 if(!relief.debut)return r
 if(r?.port)return y>r.y-2.5?r:null
 const haut=y+MARCHE
 // Dans la rue, sauf si un étal ou un muret dépasse sous ses pieds
 if(r&&r.y<=haut+.04&&dessus(x,z,haut)<r.y+.45)return r
 const h=solRelief(x,z,haut)
 return h<-1e8?null:{x,z,y:h,q:r?.q,id:r?.id,libre:true}
}
// Combien des huit points autour du corps touchent un mur, un tronc, une rambarde ?
function gene(x,z,y){let n=0;for(const [a,b] of RONDE)if(plein(x+a,z+b,y+.62,y+1.45))n++;return n}
// Cette colonne est-elle pleine depuis ses pieds jusqu'au-dessus d'une marche ? Alors c'est un mur : ni un sol, ni un vide
function muree(x,z,y){
 const R=relief,k=colonne(x,z);if(k<0||!R.debut)return false
 const a=(y+.3)/R.fin,b=(y+MARCHE+.02)/R.fin,joint=.02/R.fin;let bas=1e9,haut=-1e9
 for(let s=R.debut[k],f=R.debut[k+1];s<f;s++){
  if(R.bas[s]>haut+joint){bas=R.bas[s];if(bas>=a)return false}
  if(R.haut[s]>haut)haut=R.haut[s]
  if(haut>b)return true
 }
 return false
}
// Une saillie rencontrée en tombant lui est entrée dans le corps : il en ressort du côté d'où il vient
function ressortir(h){
 const e=elan,p=pasRue.p,y=e.air?e.y:p.y
 if(!muree(p.x,p.z,y)){e.sainX=p.x;e.sainZ=p.z;return}
 const dx=e.sainX-p.x,dz=e.sainZ-p.z,d=Math.hypot(dx,dz)
 if(!(d>1e-4&&d<2.5))return
 const k=Math.min(1,8*h/d);p.x+=dx*k;p.z+=dz*k
 const v=(e.x*dx+e.z*dz)/d;if(v<0){e.x-=dx/d*v;e.z-=dz/d*v}
 const s=solLibre(p.x,p.z,y);if(s)p.y=s.y
}
// La pente du sol, en mètres par mètre vers x et vers z. Un vide ou un mur d'un côté ne compte pas, une marche non plus :
// une vraie pente a la même raideur de près et de loin
const penteSol=new V()
function pencheSol(x,z,y){
 const h=(a,b)=>{const v=solRelief(x+a,z+b,y+.85);return Math.abs(v-y)<.95?v:null}
 const mesure=(a,b,d)=>a!==null&&b!==null?(a-b)/(2*d):a!==null?(a-y)/d:b!==null?(y-b)/d:0
 const cote=(u,v)=>{const a=mesure(h(.42*u,.42*v),h(-.42*u,-.42*v),.42),b=mesure(h(.2*u,.2*v),h(-.2*u,-.2*v),.2);return a*b<=0?0:Math.abs(a)<Math.abs(b)?a:b}
 return penteSol.set(cote(1,0),0,cote(0,1))
}
// Le mur qu'il touche : la direction qui s'en éloigne. null s'il n'y a pas de quoi pousser
const normaleMur=new V()
function murTouche(x,z,y){
 let a=0,b=0,n=0
 for(let k=0;k<16;k++){const s=Math.sin(k*pi/8),c=Math.cos(k*pi/8);if(plein(x+s*.52,z+c*.52,y+.35,y+1.1)&&plein(x+s*.52,z+c*.52,y+1.1,y+1.35)){a-=s;b-=c;n++}}
 const l=Math.hypot(a,b);if(n<2||l<.8)return null
 return normaleMur.set(a/l,0,b/l)
}
// Un rebord à portée de mains, droit devant. Sur une rambarde trop mince pour s'y tenir, il passe de l'autre côté
function chercherRebord(ux,uz,y,mini,maxi){
 const p=pasRue.p
 for(const d of [.40,.58,.76]){
  const x=p.x+ux*d,z=p.z+uz*d,h=solRelief(x,z,y+maxi)
  if(h<y+mini||h>y+maxi||plein(x,z,h+.35,h+1.35))continue
  const g=solRelief(x+ux*.35,z+uz*.35,h+.6)
  if(g-h>.30)continue // trop raide pour s'y poser
  if(h-g<.42){const y=solRelief(x+ux*.1,z+uz*.1,h+.3);
   // On ne se hisse que là où l'on pourra marcher : un rebord hors de la ville le laissait tomber d'un coup jusqu'au sol, trente mètres plus bas
   const s=solLibre(x+ux*.1,z+uz*.1,y+.1);return y<h-.6||!s||Math.abs(s.y-y)>.7||gene(x+ux*.1,z+uz*.1,h)>3?null:{x:x+ux*.1,z:z+uz*.1,y,haut:h}}
  const X=x+ux*.44,Z=z+uz*.44,s=solLibre(X,Z,h-.3)
  if(s&&!s.port&&h-s.y<1.5&&gene(X,Z,s.y)<3)return {x:X,z:Z,y:s.y,haut:h,enjambe:true}
  return null
 }
 return null
}
// Se hisser : d'abord les bras, puis le genou, puis debout
function commencerHisser(r,ux,uz){
 const e=elan,p=pasRue.p,y=e.air?e.y:p.y
 e.hisse={t:0,d:clamp(.20+.13*(r.haut-y),.24,.46),x0:p.x,y0:y,z0:p.z,x1:r.x,y1:r.y,z1:r.z,haut:r.haut,ux,uz}
 e.y=y;e.air=Math.max(e.air,1e-4);e.envol=true;e.x=e.z=e.vy=0;e.memo=e.salto=e.roule=0;pasRue.cap=Math.atan2(ux,uz)
 bruitRue('bond',.45,.8)
}
function hisser(h,c){
 const e=elan,q=e.hisse,p=pasRue.p,x=p.x,z=p.z;q.t+=h
 const k=Math.min(1,q.t/q.d),f=a=>a*a*(3-2*a),monte=1-(1-Math.min(1,k/.66))**2,va=f(clamp((k-.38)/.62,0,1))
 e.y=q.y0+(q.haut-q.y0)*monte+(q.y1-q.haut)*f(clamp((k-.72)/.28,0,1))
 p.x=q.x0+(q.x1-q.x0)*va;p.z=q.z0+(q.z1-q.z0)*va
 const s=solLibre(p.x,p.z,e.y+.1);if(s)p.y=s.y
 e.fait+=Math.hypot(p.x-x,p.z-z);e.air+=h;e.ligne=Math.min(p.y,e.y);e.vy=0
 if(e.memo>0)q.saute=true
 e.memo=Math.max(0,e.memo-h)
 if(k<1)return
 e.hisse=null;e.air=0;e.envol=false;e.sauts=0;e.chute=0;e.duree=0;e.vs=0
 const sol=solLibre(q.x1,q.z1,q.y1+.1);if(sol&&Math.abs(sol.y-q.y1)<1.5)poserPied(sol)
 else if(e.y-p.y>1){e.air=1e-4;e.sauts=1;e.libre=null;e.ligne=p.y;return}
 e.y=e.ligne=e.libre=p.y
 if(c){const v=Math.min(c.court?7.5:4.6,7.5);e.x=c.x*v;e.z=c.z*v}
 if(q.saute)e.memo=.05
 bruitRue('foulee',.6)
}
// Poser le pied : le sol sous lui, et le quartier où il se trouve. Hors des rues, le quartier se relit de temps en temps
let relireQuartier=0
function poserPied(h){
 const p=pasRue.p,f=Math.hypot(h.x-p.x,h.z-p.z)
 p.set(h.x,h.y,h.z);elan.rue=!h.libre&&!h.vide;elan.vide=!!h.vide;elan.quai=!!h.port
 let q=h.q
 if(q===undefined){relireQuartier-=f;if(relireQuartier<0&&!h.vide){relireQuartier=1.5;q=grilleProche(p)}}
 if(q!==undefined&&q!==quartierRue)mettreLieu(q)
 return f
}

// ---------- tombé trop bas : l'image se ferme en rond sur lui, et il revient là où il était debout
let rond=null
const sur={p:new V(),cap:0,bon:false,t:0}
function retenirAppui(dt){
 const e=elan,p=pasRue.p;sur.t-=dt
 if(e.air||e.glisse||e.perdu||sur.t>0)return
 if(!e.rue){if(!relief.debut||p.y<fondVille()+3||pencheSol(p.x,p.z,p.y).length()>.35)return}
 // Pas au ras d'un bord : il retomberait aussitôt
 for(const [a,b] of RONDE){const h=solLibre(p.x+a*2.6,p.z+b*2.6,p.y);if(!h||h.y<p.y-1.2)return}
 sur.t=.3;sur.bon=true;sur.p.copy(p);sur.cap=pasRue.cap
}
function perdre(){if(!elan.perdu)elan.perdu={t:0,fait:false}}
function suivrePerte(dt){
 const e=elan
 if(!e.perdu){
  const bas=e.y<fondVille()&&(!e.air||e.air>1.1)
  if(etatRue==='rue'&&!vol&&(bas&&(e.air||(e.enBas=(e.enBas||0)+dt)>.9)||e.vide&&e.air>.75||e.air>6))perdre()
  if(!bas)e.enBas=0
  if(!e.perdu)return
 }
 const q=e.perdu;q.t+=dt
 if(!rond){rond=document.createElement('div');rond.id='rueRond';rond.append(document.createElement('i'));calqueRue.append(rond)}
 const ferme=.36,noir=.10,k=q.t<ferme?1-(q.t/ferme)**2:q.t<ferme+noir?0:Math.min(1,(q.t-ferme-noir)/.44)**1.6
 if(!q.fait&&q.t>=ferme+noir*.5){q.fait=true;reposer(sur.bon?sur.p:null,sur.cap)}
 const o=new V(pasRue.p.x,(e.air?e.y:pasRue.p.y)+.8,pasRue.p.z).project(cameraRue),i=rond.firstChild
 rond.hidden=false
 if(mouvementReduit.matches){i.style.cssText='left:50%;top:50%;width:0;height:0';rond.style.opacity=1-k}
 else{rond.style.opacity=1;const l=k*230;i.style.cssText=`left:${clamp(50+o.x*50,6,94)}%;top:${clamp(50-o.y*50,6,94)}%;width:${l}vmax;height:${l}vmax`}
 if(q.t>=ferme+noir+.44){e.perdu=null;e.enBas=0;rond.hidden=true}
}
// Le repêchage s'arrête là : sans cela, le noir resterait devant la carte, la grue ou le menu, où la marche en ville ne tourne plus
function finirPerte(ramener=true){
 const q=elan.perdu;if(!q)return
 elan.perdu=null;elan.enBas=0;if(rond)rond.hidden=true
 if(ramener&&!q.fait)reposer(sur.bon?sur.p:null,sur.cap)
}
// Avant de changer d'endroit ou d'ouvrir le menu : ni repêchage, ni vol, ni panneau ou vue de Bernard en cours, et tout le décor est revenu
function quitterRue(){
 finirPerte();if(vol)poserVol()
 fermerBernard();montrerColosse(false)
 bras.loupe=loupeVille.value=0;toutRemettre()
}
// Remettre l'équipe quelque part, chacun derrière l'autre
function reposer(p,cap,garderVue=false){
 if(!p){departQuartier(quartierRue);return}
 const h=solLibre(p.x,p.z,p.y+.3)||arrivee(p.x,p.z);if(!h){departQuartier(quartierRue);return}
 relireQuartier=0;poserPied(h);pasRue.cap=cap;pasRue.marche=pasRue.v=pasRue.haut=0
 refaireTrace();if(!garderVue)pasRue.az=cap+pi
 poserElan();avancerRue(0);viserRue(0,true);soleilAu(pasRue.p,true)
}
// Une trace droite derrière le héros, sur le sol qu'on peut suivre : ses alliés s'y rangent
function refaireTrace(){
 const p=pasRue.p,sx=Math.sin(pasRue.cap),sz=Math.cos(pasRue.cap);let y=p.y,l=null
 pasRue.route=[]
 for(let i=0;i<54;i++){
  const d=i*.087,t=solLibre(p.x-d*sx,p.z-d*sz,y)
  if(t&&!t.port&&Math.abs(t.y-y)<.5&&!(t.libre&&gene(t.x,t.z,t.y)>2)){y=t.y;l=t}
  else if(!l)l=p
  if(l!==t&&i)continue
  pasRue.route.push({p:new V(l.x,l.y,l.z),dist:pasRue.marche-d,h:0,cap:pasRue.cap})
 }
}

// ---------- les acrobaties de l'équipe : chaque envol du héros est noté, et ses alliés refont le même un instant après
const envolees=[]
let envolee=null,numeroEnvolee=0
function noterEnvolee(dt){
 const e=elan,p=pasRue.p
 if(e.air){
  if(!envolee){
   const r=pasRue.route[0];envolee={n:++numeroEnvolee,s0:pasRue.marche-e.fait,s1:0,t:0,fini:false,acro:false,sol0:e.solAvant??p.y,pts:[],x:p.x,z:p.z}
   envolees.push(envolee);if(envolees.length>8)envolees.shift()
  }
  const v=envolee;v.t+=dt
  v.pts.push({t:v.t,s:pasRue.marche,x:p.x,y:e.y,z:p.z,cap:pasRue.cap,vy:e.vy,v:Math.hypot(e.x,e.z),salto:e.salto,paroi:e.colle?1:0,hisse:e.hisse?Math.max(.001,Math.min(1,e.hisse.t/e.hisse.d)):0,bond:e.bond})
  // Un trou sous lui, un toit, un mur : à pied, on ne le suivrait pas
  if(p.y<v.sol0-.9||p.y>v.sol0+.44||e.hisse||e.colle)v.acro=true
 }else{
  e.solAvant=p.y
  if(envolee){const v=envolee;v.fini=true;v.s1=pasRue.marche;v.choc=e.choc;v.y1=p.y;if(Math.abs(p.y-v.sol0)>.44)v.acro=true;envolee=null}
 }
}
// L'envol que cet allié doit refaire à cet endroit de la trace, ou celui devant lequel il attend
function envoleeIci(e,but,vite){
 for(const v of envolees){
  if(!v.acro||v.n<=(e.fini||0))continue
  if(v.fini&&e.s>=v.s1){e.fini=v.n;continue}
  if(e.s<v.s0-.02)return null
  // Il attend au bord tant que le héros est encore sur la place d'arrivée
  return v.fini&&but>v.s1-.35||!v.fini&&vite?{v,jouer:true}:{v,jouer:false}
 }
 return null
}
function lireEnvolee(v,t){
 const l=v.pts;let i=1;while(i<l.length-1&&l[i].t<t)i++
 const a=l[Math.max(0,i-1)],b=l[Math.min(i,l.length-1)],k=b.t>a.t?clamp((t-a.t)/(b.t-a.t),0,1):1,m=n=>a[n]+(b[n]-a[n])*k
 return {s:m('s'),x:m('x'),y:m('y'),z:m('z'),cap:a.cap+angleCourt(a.cap,b.cap)*k,vy:m('vy'),v:m('v'),salto:b.salto>=a.salto?m('salto'):b.salto,paroi:b.paroi,hisse:b.hisse>=a.hisse?m('hisse'):b.hisse,fin:l.at(-1).t}
}
function tempsEnvolee(v,s){const l=v.pts;let i=0;while(i<l.length-1&&l[i+1].s<=s)i++;return l[i]?.t||0}

// La course en ville : élan, freinage, dérapage, saut tenu, double saut. Et depuis la V37.7 : montées qui pèsent, descentes qui portent,
// trois sauts enchaînés, saut contre un mur, rebords où il se hisse, roulade ou grand écrasement selon la chute.
// pasRue garde son sens pour le reste du jeu : p est le sol sous le héros, haut sa hauteur au-dessus du sol,
// v sa vitesse verticale, marche la distance parcourue, route la trace que suivent ses alliés.
const VITESSE_TROT=6.2,PESE_HAUT=24,PESE_BAS=36,PESE_COUPE=66,CHUTE_MAX=34,FILE_RUE=[0,1.56,2.41]
const CHOC_ROULE=14.6,CHOC_PLAT=29,VIDE=1.3
const mouvementReduit=matchMedia('(prefers-reduced-motion: reduce)')
const elan={x:0,z:0,contre:0,y:0,vs:0,vy:0,air:0,envol:false,tol:0,memo:0,sauts:0,salto:0,derape:0,choc:0,bond:0,saut:8.5,mur:1,doigt:false,fond:0,main:0,focale:54,pente:0,ligne:0,vm:0,lieu:new V(1e6,0,0),sautes:[],
 h:0,rue:true,quai:false,vide:false,commande:false,bord:0,fenetre:0,chaine:0,verrou:0,paroi:0,nx:0,nz:0,colle:0,roule:0,plat:0,lourd:0,glisse:0,pousse:0,decal:0,creux:0,vcreux:0,cote:0,garde:null,hisse:null,perdu:null}
const reglagesPas=()=>JEU3D.mouvement.REGLAGES
const vitesseSaut=()=>Math.sqrt(2*PESE_HAUT*reglagesPas().saut)
// Espace ou le bouton Saut : la demande reste valable un instant, on peut donc appuyer juste avant de toucher le sol
function sauterPort(){if(etatRue==='taverne')sauter48();else if(!fenetreRue&&etatRue==='rue'&&!vol){elan.memo=.13;savoir('saut',.5)}}
function lacherSaut(){elan.doigt=false}
// G : l'équipe joue le geste créé dans l'atelier, chacun un peu après l'autre
// Demandé en freinant, il attend que l'équipe soit arrêtée : sinon le dernier pas l'annule
let gesteVoulu=0
const enRoute=()=>etatRue==='taverne'?Math.hypot(visite48.elan.x,visite48.elan.z)>.3:Math.hypot(elan.x,elan.z)>.3||groupesRue.some(d=>d.a.elanVille?.v>.3)
function gesteEnAttente(){
 if(!gesteVoulu)return
 if(performance.now()>gesteVoulu)gesteVoulu=0
 else if(!enRoute())faireGeste()
}
function faireGeste(){
 if(vol||!(etatRue==='rue'&&!fenetreRue&&!elan.air||etatRue==='taverne'&&!visite48.plan&&!visite48.elan.air))return
 if(visite48)visite48.arrivee=null
 gesteVoulu=enRoute()?performance.now()+1100:0
 if(gesteVoulu)return
 const M=JEU3D.mouvement,G=M.gesteChoisi(),fini=groupesRue.some(d=>d.geste)
 groupesRue.forEach((d,i)=>{d.geste=fini?null:new M.Geste(d.a,G,-i*.13)})
}
function commandeRue(dt,az=pasRue.az){
 const key=(...keys)=>Number(keys.some(k=>touchesRue.has(k)))
 const dx=mancheRue.x+key('d','arrowright')-key('q','a','arrowleft'),dz=mancheRue.y+key('s','arrowdown')-key('z','w','arrowup')
 const n=Math.hypot(dx,dz)
 // Au doigt : le rond poussé à fond fait courir
 elan.fond=mancheRue.fond&&n>.9?elan.fond+dt:0
 if(n<.12)return null
 const x=dx*Math.cos(az)+dz*Math.sin(az),z=dz*Math.cos(az)-dx*Math.sin(az)
 return {x:x/n,z:z/n,f:Math.min(1,n),court:!!key('shift')||elan.fond>.28}
}
// La ligne du sol : elle lisse les marches, pour qu'un escalier ne secoue pas le corps à chaque degré
function ligneSol(p,cap,note){
 const sx=Math.sin(cap),sz=Math.cos(cap);let y=0,pente=0,ha=p.y,hb=p.y,aveugle=false
 // Moins de 60 cm d'un point au suivant. Au-delà, un rebord ou trois marches très raides : on regarde au milieu
 const suit=(h,avant,k)=>{
  const d=h?Math.abs(h.y-avant):9;if(d<.6||d>=.9)return d<.6
  const m=solLibre(p.x+sx*k,p.z+sz*k,p.y);return !!m&&Math.abs(m.y-avant)<.5&&Math.abs(h.y-m.y)<.5
 }
 for(const s of [.18,.54]){
  const a=solLibre(p.x+sx*s,p.z+sz*s,ha),b=solLibre(p.x-sx*s,p.z-sz*s,hb)
  const A=suit(a,ha,s*.5+.09),B=suit(b,hb,-s*.5-.09)
  if(A)ha=a.y
  if(B)hb=b.y
  if(!a||!b)aveugle=true
  if(A&&B){y+=(a.y+b.y)*.25;pente=(a.y-b.y)/(2*s)}
  else{y+=p.y*.5;pente=A?(a.y-p.y)/s:B?(p.y-b.y)/s:pente} // d'un seul côté, contre un mur : la pente quand même
 }
 if(note){note.pente=pente;note.aveugle=aveugle}
 return y
}
// La même pesanteur pour le héros et ses alliés. Rend la force du choc à l'atterrissage, 0 sinon
function tomber(e,h,ligne,tenu){
 const g=e.vy>0?(tenu||!e.envol?PESE_HAUT:PESE_COUPE):PESE_BAS
 e.y+=e.vy*h-g*h*h*.5;e.vy=Math.max(-CHUTE_MAX,e.vy-g*h);e.air+=h
 if(e.salto>0&&(e.salto+=h/.47)>=1)e.salto=0
 if(e.y>ligne)return 0
 e.y=ligne
 if(e.vy>1.5)return 0
 const choc=Math.max(.01,-e.vy);e.duree=e.air
 e.air=e.vy=e.vs=e.sauts=e.salto=0;e.envol=false
 return choc
}
function decoller(e,v,double=false){e.vy=v;e.envol=true;e.air=Math.max(e.air,1e-4);e.sauts=double?2:1;e.salto=double?1e-4:0;e.saut=e.bond=v}
// Un petit pas sur la ville. Contre un mur, on glisse le long au lieu de s'arrêter net, mais jamais en s'éloignant de la direction voulue : dans un coin, on s'arrête
function glisserRue(dx,dz,voulu=null){
 const p=pasRue.p,e=elan,y=e.air?e.y:p.y;let l=Math.hypot(dx,dz),n0=-1,vide=false,pris=null
 const essai=(x,z)=>{
  const X=p.x+x,Z=p.z+z;let h=solLibre(X,Z,y)
  if(e.quai&&!h?.port)h=arrivee(X,Z)
  // Les galeries du port sont percées dans une roche que le relief croit pleine : on y garde l'ancienne règle
  if(!relief.debut||e.quai||h?.port){
   if(!h)return null
   const d=h.y-p.y;return d>=-3.2&&(d<=MARCHE||e.air&&h.y<=e.y+.08)?h:null
  }
  if(!h)h={x:X,z:Z,y:y-30,vide:true}
  // Dans la rue, rien ne change. Ailleurs, et au-dessus des rues, les murs arrêtent le corps
  if(h.libre||h.vide||!e.rue||y-h.y>.7){
   // Plein à hauteur des pieds : un mur, même si l'épaule le touchait déjà
   if(muree(X,Z,y)&&!(pris??=muree(p.x,p.z,y)))return null
   const n=gene(X,Z,y);if(n){if(n0<0)n0=gene(p.x,p.z,y);if(n>n0)return null}}
  const d=h.y-y
  if(e.air)return d<=.5?h:null // un bord juste au-dessus des pieds : il s'y rattrape
  if(d>MARCHE)return null
  if(h.libre&&d>.03){const m=Math.hypot(x,z);if(solRelief(p.x+x/m*.5,p.z+z/m*.5,y+.92)-y>(RAIDE[classeSous(X,Z,h.y)]||.62))return null}
  if(d<-VIDE&&e.bord<.2){vide=true;return null}
  return h
 }
 // Freiné par un bord en plein saut, il retrouve son élan dès qu'il passe au-dessus
 if(e.garde){
  const g=e.garde;g.t-=e.h
  if(!e.air||g.t<=0||!e.commande)e.garde=null
  else if(essai(g.x*e.h,g.z*e.h)){e.x=g.x*.88;e.z=g.z*.88;e.garde=null;dx=e.x*e.h;dz=e.z*e.h;l=Math.hypot(dx,dz)}
 }
 if(l<1e-7)return 0
 const droit=essai(dx,dz)
 if(droit){e.bord=Math.max(0,e.bord-e.h*.6);return poserPied(droit)}
 const auBord=vide;e.contre=.05
 if(e.air&&!e.garde&&l>2*e.h)e.garde={x:e.x,z:e.z,t:.45}
 const a=Math.atan2(dx,dz),vers=k=>{const c=l*Math.cos(k);return essai(Math.sin(a+k)*c,Math.cos(a+k)*c)}
 // Le long d'un vide il ne dévie que d'un peu : au-delà, c'est qu'il veut y aller
 for(let k=1;k<(auBord?4:8);k++)for(const cote of [e.mur,-e.mur]){
  if(voulu!==null&&Math.cos(a+cote*k*.2-voulu)<.08||!vers(cote*k*.2))continue
  let bas=(k-1)*.2,haut=k*.2
  for(let i=0;i<4;i++){const m=(bas+haut)/2;if(vers(cote*m))haut=m;else bas=m}
  e.mur=cote
  const f=poserPied(vers(cote*haut)),v=Math.hypot(e.x,e.z)*Math.cos(haut)
  e.x=Math.sin(a+cote*haut)*v;e.z=Math.cos(a+cote*haut)*v
  return f
 }
 if(auBord&&e.commande){
  // En courant il se jette, en marchant il marque un temps
  e.bord=Math.hypot(e.x,e.z)>7?1:e.bord+e.h
  if(e.bord>=.2){const h=essai(dx,dz);if(h)return poserPied(h)}
 }
 if(!e.air||e.vy<=0||!e.garde)e.x=e.z=0
 return 0
}
function pasDElan(h,c){
 const e=elan,p=pasRue.p,R=reglagesPas();e.h=h
 if(e.hisse)return hisser(h,c)
 if(e.plat>0){e.plat=Math.max(0,e.plat-h);c=null}
 if(e.perdu)c=null
 e.commande=!!c
 const px=p.x,pz=p.z;let v=Math.hypot(e.x,e.z)
 e.memo=Math.max(0,e.memo-h);e.contre=Math.max(0,e.contre-h);e.tol=e.air?Math.max(0,e.tol-h):.1
 e.fenetre=Math.max(0,e.fenetre-h);e.paroi=Math.max(0,e.paroi-h);e.verrou=Math.max(0,e.verrou-h);e.lourd=Math.max(0,e.lourd-h)
 if(e.roule>0&&(e.roule+=h/.48)>=1)e.roule=0
 if(e.memo>0&&!e.plat){
  if(!e.air||e.tol>0&&!e.envol){
   // Trois sauts enchaînés en courant : chacun monte plus haut, le dernier en salto
   e.chaine=e.fenetre>0&&v>4&&e.chaine<3?e.chaine+1:1
   decoller(e,vitesseSaut()*[1,1.17,1.45][e.chaine-1]*(1+.05*clamp(v/11,0,1)))
   if(e.chaine===3)e.salto=1e-4
   if(e.glisse){const g=pencheSol(p.x,p.z,p.y),m=g.length()||1;e.x-=g.x/m*3.5;e.z-=g.z/m*3.5;e.glisse=0}
   e.memo=e.tol=e.derape=e.roule=0;annoncerSaut(1,v,e.chaine)
  }else if(e.paroi>0&&e.air>.05)sauterMur()
  else if(e.sauts<2&&e.air>.09&&!(e.vy<0&&e.y-e.ligne<-e.vy*.1)){decoller(e,vitesseSaut()*.92,true);e.memo=0;annoncerSaut(2,v)}
 }
 v=Math.hypot(e.x,e.z)
 const a=v>.02?Math.atan2(e.x,e.z):pasRue.cap
 // Une pente trop raide : il part en glissade, et ne se dirige plus qu'un peu
 if(!e.air&&!e.rue&&!e.quai&&relief.debut){
  const g=pencheSol(p.x,p.z,p.y),m=g.length(),lim=GLISSANT[classeSous(p.x,p.z,p.y)]||1.5
  e.glisse=m>lim||e.glisse&&m>lim*.6?1:0
  if(e.glisse){
   const f=24*m/Math.hypot(1,m)*h/m;e.x-=g.x*f;e.z-=g.z*f
   if(c){e.x+=c.x*8*h;e.z+=c.z*8*h}
   const w=Math.hypot(e.x,e.z),k=Math.min(1,12.5/Math.max(1e-6,w));e.x*=k;e.z*=k
   if(w>.6)pasRue.cap+=clamp(angleCourt(pasRue.cap,Math.atan2(e.x,e.z)),-10*h,10*h)
  }
 }else e.glisse=0
 if(e.glisse){}
 else if(e.derape>0){ // il glisse, bras écartés, puis repart dans l'autre sens
  e.derape-=h;v=Math.max(0,v-48*h);e.x=Math.sin(a)*v;e.z=Math.cos(a)*v
  if(e.derape<=0||v<1.1){e.derape=0;if(c){e.x=c.x*4.6;e.z=c.z*4.6;pasRue.cap=Math.atan2(c.x,c.z);poussiere.depart(p.x,e.y,p.z,pasRue.cap,.8)}}
 }else if(c){
  // Une montée se paie, une descente porte. L'élan met un instant à le sentir
  const cote=e.air?0:clamp(e.pente/.85,-1,1),plein0=(c.court?R.vitesse:VITESSE_TROT)*c.f*(e.lourd>0?.3:1),vise=plein0*(1-(cote>0?.22:.13)*cote)
  if(!e.air){
   const b=Math.atan2(c.x,c.z),ecart=angleCourt(a,b)
   if(v>7.6&&Math.abs(ecart)>2&&!e.contre&&!e.roule){e.derape=.25;bruitRue('derape')}
   else{
    const tour=(v<1.2?70:30-20.5*clamp((v-2)/9,0,1))*(e.roule>0?.45:1) // vif à l'arrêt, plus large en pleine course
    const cap=a+clamp(ecart,-tour*h,tour*h)
    // Le long d'un mur, il ne reste que la part de l'élan qui va dans le sens du mur
    const but=vise*(e.contre?Math.max(0,Math.cos(ecart)):1-.28*clamp(Math.abs(ecart)/1.4,0,1))
    if(v<.6&&c.court&&!e.contre)poussiere.depart(p.x,e.y,p.z,b,1)
    v+=clamp(but-v,-(e.contre?90:cote>.1&&v<plein0*1.02?9:34)*h,(v<VITESSE_TROT?46:v>plein0?5:24)*h)
    e.x=Math.sin(cap)*v;e.z=Math.cos(cap)*v;pasRue.cap=cap
   }
  }else{ // en l'air on infléchit sa course, on ne tourne pas sur place
   const x=c.x*vise-e.x,z=c.z*vise-e.z,k=Math.min(1,(e.verrou>0?3.5:17)*h/Math.max(1e-6,Math.hypot(x,z)))
   e.x+=x*k;e.z+=z*k
   if(v>1.5&&!e.colle)pasRue.cap+=clamp(angleCourt(pasRue.cap,Math.atan2(e.x,e.z)),-9*h,9*h)
  }
 }else{const k=Math.max(0,v-(e.air?3:36)*h)/Math.max(1e-6,v);e.x*=k;e.z*=k}
 if(!e.air&&!e.quai&&!e.perdu&&relief.debut&&(allure.glisse.x||allure.glisse.z))deriver(h)
 const voulu=e.x*h,vouluZ=e.z*h,avance=glisserRue(voulu,vouluZ,c&&!e.air&&!(e.derape>0)&&!e.glisse?Math.atan2(c.x,c.z):null);e.fait+=avance
 if(relief.debut&&!e.quai&&!e.perdu&&(e.air||!e.rue))ressortir(h)
 e.colle=0
 if(relief.debut&&!e.quai&&c&&e.contre>.049){
  if(e.air){
   const n=murTouche(p.x,p.z,e.y);if(n){e.paroi=.14;e.nx=n.x;e.nz=n.z}
   if(e.vy<4.5){const r=chercherRebord(c.x,c.z,e.y,.3,1.75);if(r)return commencerHisser(r,c.x,c.z)}
   // Contre un grand mur, il freine sa chute des mains : c'est le moment de sauter
   if(n&&e.vy<0&&c.x*n.x+c.z*n.z<-.35){
    e.colle=1;e.vy=Math.max(e.vy,-4.4);pasRue.cap+=clamp(angleCourt(pasRue.cap,Math.atan2(-n.x,-n.z)),-14*h,14*h)
   }
  }else if(avance<Math.hypot(voulu,vouluZ)*.35){
   // Un muret droit devant : on pousse un instant et il l'escalade
   e.pousse+=h;if(e.pousse>.15){e.pousse=0;const r=chercherRebord(c.x,c.z,p.y,MARCHE-.02,1.3);if(r&&!r.enjambe)return commencerHisser(r,c.x,c.z)}
  }else e.pousse=0
 }else e.pousse=0
 // Le long d'un mur, il n'avance pas droit devant lui : la pente se lit dans le sens de sa marche
 const l=e.ligne=ligneSol(p,avance>1e-4?Math.atan2(p.x-px,p.z-pz):pasRue.cap,e)
 if(e.air){
  // Sous une arche ou un vrai plafond, il se cogne. Une toile, un auvent ou le bord d'un toit le laissent passer
  if(e.vy>0&&relief.debut&&!e.quai&&(plein(p.x,p.z,e.y+1.5,e.y+1.72,TERRAIN)||plein(p.x,p.z,e.y+1.5,e.y+1.72,MAISONS|OBJETS)&&plein(p.x,p.z,e.y+1.9,e.y+1.95,MAISONS|OBJETS)&&plein(p.x,p.z,e.y+2.2,e.y+2.25,MAISONS|OBJETS)))e.vy=-.5
  const y0=e.y,choc=tomber(e,h,l,e.doigt||touchesRue.has(' '))
  if(choc){if(l-y0>.03)e.decal=clamp(e.decal-(l-y0),-.6,0);atterrir(choc,l)}
 }else{
  // Tant que le sol est au-dessus de sa chute libre, il le touche. Sinon il s'envole : haut d'un escalier pris en courant
  // Dans un escalier ou une rue qui descend, il garde le pied dessus : ses pas battent les marches et il peut toujours sauter. Il ne s'envole que d'un vrai bord
  const suivi=!e.aveugle&&(e.pente>-1.15||!!e.glisse)
  e.libre=(e.libre??l)+e.chute*h;e.chute=(e.chute??0)-(suivi?150:PESE_BAS)*h
  const pose=l>=e.libre-1e-4||Math.hypot(e.x,e.z)<4&&e.y-l<.4
  if(!pose&&e.libre-l>(e.aveugle?.5:suivi?.40:.10)){e.air=1e-4;e.vy=clamp(e.chute,-9,3);e.envol=false;e.sauts=1;e.y=Math.max(e.y,e.libre);e.chaine=0}
  else{
   // Il monte avec la pente et lisse le reste. Au-dessus d'un vide naissant, il commence sa chute
   const y0=e.y,y1=y0+e.pente*avance,y=y1+(l-y1)*(1-Math.exp(-h*55))
   e.y=pose?y:Math.max(l,Math.min(y0,e.libre))
   if(!pose)e.vs=e.chute
   if(pose){e.vs+=((e.y-y0)/h-e.vs)*(1-Math.exp(-h*18));e.libre=l;e.chute=e.vs>0?e.vs*.5:e.vs}
  }
 }
 if(e.air)e.libre=null,e.chute=0
}
// Bernard penche fort : on glisse vers le bas, un peu moins si on marche. Jamais par-dessus un bord
function deriver(h){
 const e=elan,g=allure.glisse,{x,z,bord,contre,commande}=e,k=h*(commande?.6:1)
 e.commande=false;e.fait+=glisserRue(g.x*k,g.z*k);Object.assign(e,{x,z,bord,contre,commande})
}
// Bernard éternue : tout le monde décolle du sol
function sursauter(){
 const e=elan
 if(etatRue!=='rue'||vol||drone||fenetreRue||emergence||vueColosse||e.air||e.hisse||e.plat||e.perdu||mouvementReduit.matches)return
 const k=.62+.24*Math.min(1.6,vieBernard.ressenti*vieBernard.secousse)
 decoller(e,vitesseSaut()*k);e.chaine=0;annoncerSaut(1,0);e.sautes.at(-1).k=k*.68
}
// Il pousse sur le mur et repart en arrière, en salto. Un autre mur en face, et il monte entre les deux
function sauterMur(){
 const e=elan,p=pasRue.p,l=e.z*e.nx-e.x*e.nz
 decoller(e,vitesseSaut()*1.1);e.x=e.nx*6.6-e.nz*l*.6;e.z=e.nz*6.6+e.nx*l*.6
 e.salto=1e-4;e.verrou=.2;e.paroi=e.colle=e.memo=e.tol=0;e.garde=null;pasRue.cap=Math.atan2(e.x,e.z)
 poussiere.depart(p.x+e.nx*-.3,e.y+.5,p.z+e.nz*-.3,pasRue.cap,.9);bruitRue('bond',1,1.2)
 savoir('saut',.5)
}
// Une petite chute se plie, une grande se roule si on court, une énorme l'aplatit un instant. Jamais de dégâts : c'est une promenade
function atterrir(choc,l){
 const e=elan,p=pasRue.p,v=Math.hypot(e.x,e.z)
 // Ce qui compte, c'est sa chute par rapport au sol : dans une pente qui descend avec lui, presque rien
 choc=Math.max(.01,choc+Math.min(0,e.pente*v))
 e.libre=l;e.chute=e.vs=0;e.choc=choc;e.bord=0;e.garde=null;e.fenetre=.2;e.colle=0
 if(!mouvementReduit.matches)e.vcreux-=clamp(choc*.115,0,3.4)
 if(choc>CHOC_PLAT){e.plat=.66;e.x=e.z=0;e.chaine=0;poussiere.reception(p.x,l,p.z,1.6);bruitRue('atterrit',1,.62)}
 else if(choc>CHOC_ROULE&&v>4.2){e.roule=1e-4;bruitRue('derape',.5,.9)}
 else if(choc>CHOC_ROULE)e.lourd=.26
 recevoir(p.x,l,p.z,choc,e.duree,1)
}
function bruitRue(n,vol=1,vit=1){JEU3D.son?.joue(n,{vol,vit})}
function annoncerSaut(n,v,chaine=1){
 const p=pasRue.p
 elan.sautes.push({s:pasRue.marche+elan.fait,surPlace:v<1.3,n,t:0,k:[1,1.17,1.45][chaine-1],salto:chaine===3,faits:[true,false,false]})
 if(elan.sautes.length>6)elan.sautes.shift()
 poussiere.saut(p.x,elan.y,p.z,n)
 bruitRue('bond',n===2||chaine===3?1:.8,(n===2?1.35:1)*[1,1.13,1.27][chaine-1])
}
function recevoir(x,y,z,choc,duree,part){
 if(duree<.17)return
 poussiere.reception(x,y,z,clamp(choc/14,.35,1.2)*part)
 bruitRue('atterrit',clamp(choc/16,.25,1)*part,part<1?1.15:1)
}
function poserElan(){
 const e=elan,p=pasRue.p
 Object.assign(e,{x:0,z:0,contre:0,vs:0,vy:0,air:0,envol:false,tol:0,memo:0,sauts:0,salto:0,derape:0,choc:0,bond:0,fond:0,vm:0,pente:0,libre:null,chute:0,
  bord:0,fenetre:0,chaine:0,verrou:0,paroi:0,colle:0,roule:0,plat:0,lourd:0,glisse:0,pousse:0,decal:0,creux:0,vcreux:0,cote:0,garde:null,hisse:null,solAvant:p.y})
 e.y=e.ligne=p.y;e.sautes.length=0;pasRue.haut=pasRue.v=0;envolees.length=0;envolee=null
 const h=solLibre(p.x,p.z,p.y+.05);e.rue=!h?.libre;e.quai=!!h?.port;e.vide=false
 for(const d of groupesRue)if(d.a.elanVille)d.a.elanVille.neuf=true
}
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
// tenu : le joueur a la main. Pendant une embuscade, le héros finit seulement son saut et son élan
function avancerRue(dt,tenu=true){
 const p=pasRue.p,precedent=p.clone(),e=elan,enLair=!!e.air
 if(!(dt>0)||e.lieu.distanceToSquared(p)>9)poserElan()
 if(vol){volerRue(dt,tenu);e.lieu.copy(p);return}
 e.fait=0
 if(dt>0){
  const c=tenu?commandeRue(dt):null,n=Math.max(1,Math.ceil(dt*115))
  for(let i=0;i<n;i++)pasDElan(dt/n,c)
  e.vm+=(e.fait/dt-e.vm)*(1-Math.exp(-dt*30))
  if(c){savoir('marche',dt/2);if(c.court)savoir('course',dt/1.5)}
 }
 e.lieu.copy(p)
 const d=e.fait,v=Math.hypot(e.x,e.z)
 if(dt>0){
  // Ce que la caméra sent : la montée ou la descente, et le creux d'une réception
  e.decal*=Math.exp(-dt*16)
  e.cote+=(clamp(e.air?e.cote*.6:e.pente*Math.min(1,v/6)*1.25,-1,1)-e.cote)*(1-Math.exp(-dt*3.4))
  for(let r=dt;r>1e-5;r-=1/120){const h=Math.min(r,1/120),w=14.5;e.vcreux+=h*(-w*w*e.creux-1.15*w*e.vcreux);e.creux+=h*e.vcreux}
 }
 pasRue.haut=e.air?Math.max(.011,e.y-p.y):0;pasRue.v=e.air?e.vy||-.001:0
 pasRue.marche+=d
 // Un vide qui commence ou finit laisse un point net : un allié arrêté juste là ne doit pas se retrouver au fond du trou
 const tete=pasRue.route[0],net=!!tete&&!!tete.vide!==e.vide&&dt>0
 if(net&&pasRue.marche-tete.dist<.002)pasRue.route.shift()
 if(net||d>.00001&&(pasRue.marche-(tete?.dist||0)>.058)){
  pasRue.route.unshift({p:p.clone(),dist:pasRue.marche,h:pasRue.haut,cap:pasRue.cap,vide:e.vide})
  while(pasRue.route.length>2&&pasRue.marche-pasRue.route.at(-1).dist>26)pasRue.route.pop()
 }
 if(dt>0)noterEnvolee(dt)
 const pied=new V(p.x,(e.air?e.ligne:e.y)+e.decal,p.z),glisse=e.glisse||e.derape>0
 animerMarin(groupesRue[0],pied,pasRue.cap,v>.05,e.air?Math.max(0,e.y-e.ligne):0,dt,1.38,null,{v,vy:e.vy,sol:!e.air,derape:glisse?1:0,choc:e.choc,elan:e.bond,pente:e.pente,salto:e.salto,marches:true,
  roule:e.roule,paroi:e.colle,hisse:e.hisse?Math.max(.001,Math.min(1,e.hisse.t/e.hisse.d)):0,plat:e.plat>0?1:0,lourd:e.lourd>0?1:0})
 if(glisse&&dt>0)poussiere.derapage(p.x,e.y,p.z,pasRue.cap,e.glisse?dt*.5:dt)
 if(e.colle&&dt>0)poussiere.derapage(p.x-e.nx*.35,e.y+.35,p.z-e.nz*.35,pasRue.cap+pi,dt*.35)
 e.choc=e.bond=0
 for(const s of e.sautes)s.t+=dt
 for(let i=1;i<groupesRue.length;i++)allieRue(i,dt)
 accompagner(dt,v,tenu)
 if(dt>0){retenirAppui(dt);if(relief.debut)suivrePerte(dt)}
 if(tenu&&(d>.00001||enLair&&!e.air)&&!e.perdu)risqueRue(d,precedent)
}
// De quel côté de la trace courir ? Vu de la caméra : ni devant le héros, ni l'un sur l'autre. x, z : sa place sur la trace.
// Le but reste accroché au monde : après un demi-tour, chacun garde sa place dans la rue
function ecartAllie(e,i,x,z,cap,dt){
 const p=pasRue.p,C=cameraRue.position,ax=p.x-C.x,az=p.z-C.z,m=Math.hypot(ax,az)||1,u=ax/m,w=az/m,dx=x-p.x,dz=z-p.z,c=Math.cos(cap),n=Math.sin(cap)
 if(!(dt>0)||e.tx===undefined){e.tx=c*e.cote*1.13;e.tz=-n*e.cote*1.13}
 const ici=e.tx*c-e.tz*n,lat=dx*w-dz*u,parL=c*w+n*u,loin=dx*u+dz*w,loinL=c*u-n*w,autre=groupesRue[3-i]?.a.elanVille
 const latAutre=autre&&!autre.neuf?(autre.px-p.x)*w-(autre.pz-p.z)*u:NaN,poids=i===1?.7:1.7
 const note=L=>{const l=lat+L*parL,d=Math.abs(l-latAutre);return .3*Math.abs(Math.abs(L)-1.13)+(loin+L*loinL<.25?2.6*Math.max(0,1.02-Math.abs(l)):0)+(d<.95?poids*(.95-d):0)+(L*ici<0?.42:0)+Math.max(0,Math.abs(L)-1.3)*.7}
 let mieux=0,score=1e9
 for(const L of [Math.sign(ici||1)*1.13,-Math.sign(ici||1)*1.13,(1.06-lat)/(parL||1e-3),(-1.06-lat)/(parL||1e-3)]){const l=clamp(L,-1.7,1.7),s=note(l);if(s<score){score=s;mieux=l}}
 if(dt>0){const k=1-Math.exp(-dt*4);e.tx+=(c*mieux-e.tx)*k;e.tz+=(-n*mieux-e.tz)*k}
 return e.large=e.tx*c-e.tz*n
}
// Un allié suit la trace à sa propre vitesse : il part un peu après, rattrape, s'arrête en douceur et saute à son tour.
// Là où le héros a sauté un vide ou grimpé un mur, il refait exactement le même envol
function allieRue(i,dt){
 const a=groupesRue[i],e=a.a.elanVille||(a.a.elanVille={neuf:true})
 // Dans un passage étroit la file s'allonge : le héros reste visible au-dessus de leurs têtes
 const but=pasRue.marche-FILE_RUE[i]-(e.recul||0),loin=!!(dt>0)&&!e.neuf&&Math.abs(but-e.s)>15,neuf=!(dt>0)||e.neuf||loin
 if(loin)poussiere.saut(e.px,e.y,e.pz,1,.9)
 if(neuf){
  Object.assign(e,{neuf:false,s:but,v:0,vy:0,vs:0,air:0,envol:false,sauts:0,salto:0,choc:0,bond:0,y:null,ox:0,oz:0,k:1,cote:i===1?1:-1,vol:null,fini:0,plancher:-1e9,attente:0,roule:0,plat:0,recul:0,repos:null,calme:0,revoir:0,pas:0,lache:false,chute:null,tient:null})
  // Jamais au milieu d'un vide : au bout du dernier envol, ou devant celui qui est en cours
  for(const v of envolees)if(v.acro&&but>v.s0-.1&&!(v.fini&&but>=v.s1)){e.s=v.fini?v.s1:v.s0-.12;if(v.fini){e.fini=v.n;e.plancher=v.s1}}
 }else{
  if(e.roule>0&&(e.roule+=dt/.48)>=1)e.roule=0
  e.plat=Math.max(0,e.plat-dt)
  const q=e.air?null:envoleeIci(e,but,elan.vm>5)
  if(e.vol||q&&(q.jouer||e.attente>.45+.3*i&&q.v.fini&&placeArrivee(q.v,e)))return rejouer(a,e,i,dt,e.vol?.v||q.v)
  e.attente=q?e.attente+dt:0
  const vise=e.plat>0?0:clamp(elan.vm+(but-e.s)*5.5,0,17)
  e.v+=clamp(vise-e.v,-46*dt,(40-7*i)*dt);e.s=Math.max(e.plancher,Math.min(e.s+e.v*dt,pasRue.marche-.7))
  if(q&&e.s>q.v.s0-.12){e.s=Math.max(e.plancher,q.v.s0-.12);e.v=0}
 }
 const v=suivreFile(pasRue.marche-e.s),c=Math.cos(v.cap),n=Math.sin(v.cap)
 // Après un demi-tour il garde sa place dans la rue, au lieu de faire le grand tour
 if(!neuf&&(e.ox*c-e.oz*n)*e.cote<-.15)e.cote=-e.cote
 const sol=(x,z,q=v)=>{const h=elan.quai?arrivee(q.p.x+x,q.p.z+z):solLibre(q.p.x+x,q.p.z+z,q.p.y+.05);return h&&Math.abs(h.y-q.p.y)<.46&&!(h.libre&&gene(h.x,h.z,h.y)>1)?h:null}
 const large=ecartAllie(e,i,v.p.x,v.p.z,v.cap,neuf?0:dt);let x=c*large,z=-n*large
 // Passage étroit : il se rapproche de la file, un peu avant d'y arriver
 const devant=neuf?[v]:[v,...[.11,.22].map(t=>suivreFile(Math.max(0,pasRue.marche-e.s-t*e.v)))]
 // Lâché en plein vol, il a le temps de glisser vers sa place. Au-dessus de la mer il n'y a pas de sol à chercher : il reste à côté du héros
 const tombe=e.lache&&!!e.air,mer=tombe&&elan.vide&&!sol(0,0)
 if(e.lache&&!tombe){e.lache=false;e.repos=e.tient=e.chute;e.chute=null}
 let k=1;while(!mer&&k>0&&!devant.every(q=>sol(Math.cos(q.cap)*large*k,-Math.sin(q.cap)*large*k,q)))k-=.25
 // Pas la place de se poser à côté de lui, au bord d'un toit par exemple : il choisit un autre endroit tout près
 if(tombe&&!mer){if((e.revoir-=dt)<0){e.revoir=.1;e.chute=k<1?chercherRepos(e,i,true):null}if(e.chute){x=e.chute.x-v.p.x;z=e.chute.z-v.p.z;k=1}}
 const r=neuf?1:1-Math.exp(-dt*(k<e.k?16:6));e.k=k;e.pas=0
 if(!neuf)e.recul+=((1-k)*1.15-e.recul)*(1-Math.exp(-dt*1.6))
 // À l'arrêt, celui qui cache le héros ou se tient dans l'autre va se ranger à côté
 if(!neuf&&elan.vm<.4&&!elan.air&&e.v<.4){if((e.calme+=dt)>.35&&(e.revoir-=dt)<0){e.revoir=.7;e.repos=chercherRepos(e,i)||e.repos}}
 else{e.calme=0;if(!tombe)e.revoir=0;if(!(e.tient&&elan.air))e.repos=e.tient=null}
 let h=null
 if(e.repos){
  const dx=e.repos.x-v.p.x-e.ox,dz=e.repos.z-v.p.z-e.oz,d=Math.hypot(dx,dz),m=Math.min(d,dt*Math.min(3.6,.5+d*4.5));if(d>1e-4){e.ox+=dx/d*m;e.oz+=dz/d*m}
  e.pas=m/dt;h=solLibre(v.p.x+e.ox,v.p.z+e.oz,e.y+.1);if(!h||Math.abs(h.y-e.y)>.7){h=null;e.repos=null}
 }
 if(!h){e.ox+=(x*k-e.ox)*r;e.oz+=(z*k-e.oz)*r;h=tombe?{x:v.p.x+e.ox,y:v.p.y,z:v.p.z+e.oz}:sol(e.ox,e.oz)} for(let j=0;j<9&&!h;j++){e.ox*=.72;e.oz*=.72;h=sol(e.ox,e.oz)}
 if(!h)e.ox=e.oz=0
 a.ecart=e.ox*c-e.oz*n
 const lieu=h?new V(h.x,h.y,h.z):v.p.clone(),bx=lieu.x-e.px,bz=lieu.z-e.pz,d0=Math.hypot(bx,bz)
 const l=ligneSol(lieu,!neuf&&Math.hypot(bx,bz)>.01?Math.atan2(bx,bz):v.cap,e)
 // En l'air il peut être très haut : un double saut au-dessus d'un escalier, ou un vol qu'on vient de lâcher
 if(e.y===null||Math.abs(e.y-l)>(e.air?300:4))e.y=l
 // Dans un angle serré, il coupe le coin en glissant au lieu de sauter d'un coup à sa nouvelle place
 if(!neuf&&dt>0){
  const dx=lieu.x-e.px,dz=lieu.z-e.pz,d=Math.hypot(dx,dz),plus=(e.v+6)*dt+.01
  if(d>plus){lieu.x-=dx*(1-plus/d);lieu.z-=dz*(1-plus/d)}
 }
 e.px=lieu.x;e.pz=lieu.z
 if(loin)poussiere.saut(lieu.x,l,lieu.z,1,.9)
 for(const s of elan.sautes)if(!s.faits[i]&&(s.surPlace?s.t>.05+.085*i:e.s>=s.s)){
  s.faits[i]=true
  if(s.n===1&&!e.air||s.n===2&&e.air&&e.sauts<2){decoller(e,vitesseSaut()*(s.n===2?.90:(1-.045*i)*(s.k||1)),s.n===2);if(s.salto)e.salto=1e-4;poussiere.saut(lieu.x,e.y,lieu.z,s.n,.7)}
 }
 if(dt>0){
  if(!e.air){
   // Une terrasse plus haute droit devant : il saute. Un vide sous ses pieds : il tombe
   const monte=e.v>.5?suivreFile(pasRue.marche-Math.min(pasRue.marche,e.s+.12*e.v+.25)).p.y-l:0
   if(monte>.44&&monte<9)decoller(e,Math.sqrt(2*PESE_HAUT*(monte+.42)))
   else if(e.y-l>.24){e.air=1e-4;e.vy=0;e.envol=false;e.sauts=1}
  }
  if(e.air){for(let r=dt;r>1e-5&&e.air;r-=1/90){const c=tomber(e,Math.min(r,1/90),l,true);if(c)poserAllie(e,lieu,l,c)}}
  else{e.y+=e.pente*e.v*dt;e.y+=(l-e.y)*(1-Math.exp(-dt*50))}
 }
 lieu.y=e.air?l:e.y
 const marche=e.pas>.6&&d0>1e-4
 animerMarin(a,lieu,marche?Math.atan2(bx,bz):v.cap,e.v>.05||marche,e.air?Math.max(0,e.y-l):0,dt,1.38,null,{v:Math.max(e.v,e.pas),vy:e.vy,sol:!e.air,choc:e.choc,elan:e.bond,pente:e.pente,salto:e.salto,marches:true,roule:e.roule,plat:e.plat>0?1:0})
 e.choc=e.bond=0
}
// Où attendre près du héros sans le cacher à la caméra ni se marcher dessus. null : il est bien où il est
// chute : il tombe d'un vol, il peut se poser partout où l'on va à pied depuis le héros
function chercherRepos(e,i,chute=false){
 const p=pasRue.p,C=cameraRue.position,cx=C.x-p.x,cz=C.z-p.z,m=Math.hypot(cx,cz)||1,autre=groupesRue[3-i]?.a.elanVille
 const note=(x,z)=>{
  const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz),vers=(dx*cx+dz*cz)/m,cote=Math.abs(dx*cz-dz*cx)/m;let n=l<.95?2+(.95-l)*4:0
  if(vers>.2&&cote<.8)n+=.4+2.6*(1-cote/.8)
  const a=autre&&(autre.repos||autre.chute||{x:autre.px,z:autre.pz});if(a){const d=Math.hypot(x-a.x,z-a.z);if(d<1)n+=(1-d)*3}
  return n
 }
 const ici=chute?9:note(e.px,e.pz);if(ici<.6)return null
 let mieux=null,score=ici-.35
 for(const r of [1.25,1.8])for(let k=0;k<14;k++){
  const a=k*pi/7,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,s=note(x,z)+.22*Math.hypot(x-e.px,z-e.pz)+(r-1.25)*.3
  if(s<score&&(chute?cheminLibre(p.x,p.z,p.y,x,z):cheminLibre(e.px,e.pz,e.y,x,z))){score=s;mieux={x,z}}
 }
 return mieux
}
function cheminLibre(x0,z0,y,x1,z1){
 const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.22)
 for(let k=1;k<=n;k++){const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n,h=elan.quai?arrivee(x,z):solLibre(x,z,y+.05);if(!h||Math.abs(h.y-y)>.5||h.libre&&gene(x,z,h.y))return false;y=h.y}
 return true
}
function poserAllie(e,lieu,l,c){
 e.choc=c;recevoir(lieu.x,l,lieu.z,c,e.duree,.55)
 if(c>CHOC_PLAT){e.plat=.6;e.v=0}else if(c>CHOC_ROULE&&e.v>4.2)e.roule=1e-4
}
// Y a-t-il de quoi se poser à côté du héros, au bout de cet envol ?
function placeArrivee(v,e){
 const q=v.pts.at(-1),large=e.large??e.cote*1.13,x=q.x+Math.cos(q.cap)*large,z=q.z-Math.sin(q.cap)*large,h=solLibre(x,z,v.y1+.05)
 return !!h&&Math.abs(h.y-v.y1)<.46&&!(h.libre&&gene(x,z,h.y)>1)
}
// L'envol noté du héros, refait à la même allure et un peu à côté
function rejouer(a,e,i,dt,v){
 let w=e.vol;const neuf=!w
 if(neuf){w=e.vol={v,t:tempsEnvolee(v,e.s)};const m=lireEnvolee(v,w.t);w.dx=e.px-m.x-e.ox;w.dy=e.y-m.y;w.dz=e.pz-m.z-e.oz}
 // Il presse le pas en l'air jusqu'à voler presque à côté de lui : sinon il retomberait en plein devant l'objectif
 w.t+=dt*(1+.05*i+(v.fini?.2:clamp((v.t-w.t-.11*i)*1.7,0,.7)))
 let m=lireEnvolee(v,w.t);if(!v.fini&&w.t>m.fin-.03){w.t=Math.max(0,m.fin-.03);m=lireEnvolee(v,w.t)}
 // Un peu sur le côté, s'il y a la place de voler et de se poser : derrière lui, il le cacherait
 {const large=ecartAllie(e,i,m.x,m.z,m.cap,dt),x=Math.cos(m.cap)*large,z=-Math.sin(m.cap)*large,k=gene(m.x+x,m.z+z,m.y)<2&&(!v.fini||placeArrivee(v,e))?1:0,r=1-Math.exp(-dt*6);e.ox+=(x*k-e.ox)*r;e.oz+=(z*k-e.oz)*r}
 for(let j=0;j<7&&gene(m.x+e.ox,m.z+e.oz,m.y)>1;j++){e.ox*=.66;e.oz*=.66}
 const f=Math.exp(-dt*9);w.dx*=f;w.dy*=f;w.dz*=f
 const x=m.x+e.ox+w.dx,z=m.z+e.oz+w.dz,fin=v.fini&&w.t>=m.fin
 let y=m.y+w.dy;const s=solLibre(x,z,y+.1),l=s?Math.min(s.y,y+.5):y-9;if(y<l)y=l
 e.px=x;e.pz=z;e.y=y;e.s=m.s;e.v=m.v;e.vy=m.vy;e.air=Math.max(1e-4,w.t);e.attente=0
 if(neuf&&v.pts[0].vy>3){e.bond=v.pts[0].vy;poussiere.saut(x,y,z,1,.7)}
 for(const q of elan.sautes)if(q.s>=v.s0-.05&&(!v.fini||q.s<=v.s1+.05))q.faits[i]=true // déjà compris dans l'envol
 const lieu=new V(x,l,z)
 if(fin){e.vol=null;e.fini=v.n;e.s=e.plancher=v.s1;e.air=0;e.vy=0;e.sauts=0;e.salto=0;e.duree=v.t;const y1=v.y1;lieu.y=Math.abs(l-y1)<.5?l:y1;e.y=lieu.y;poserAllie(e,lieu,lieu.y,v.choc||1)}
 animerMarin(a,lieu,m.cap,true,fin?0:Math.max(0,y-l),dt,1.38,null,{v:m.v,vy:m.vy,sol:fin,choc:e.choc,elan:e.bond,pente:0,salto:fin?0:m.salto,paroi:fin?0:m.paroi,hisse:fin?0:m.hisse,roule:e.roule,plat:e.plat>0?1:0})
 e.choc=e.bond=0
}
// La caméra se replace doucement derrière le héros quand il court de côté, sauf si le joueur vient de la tourner
function accompagner(dt,v,tenu){
 if(!(dt>0)||mouvementReduit.matches)return
 elan.main=appuiRue?1.5:Math.max(0,elan.main-dt)
 if(!tenu||elan.main>0||v<2||Bureau.prise())return
 pasRue.az+=Math.sin(angleCourt(pasRue.az,pasRue.cap+pi))*clamp(v/11.4,0,1.2)*.95*dt
}
// Le regard : la hauteur suit moins vite que le reste, un saut ne secoue donc pas l'image. En course, le champ s'ouvre un peu
function viseeElan(p){
 const e=elan,haut=e.air&&!vol?Math.max(0,e.y-e.ligne):0
 return new V(p.x,(e.y||p.y)+e.decal+e.creux+1.02-.58*Math.min(haut,1.9),p.z)
}
function suivreCible(cible,dt,instant){
 const v=vuePort.value,e=elan,tombe=e.air?Math.max(0,Math.abs(e.vy)-9):0
 if(instant||v.distanceToSquared(cible)>90){v.copy(cible);elan.focale=54}
 else{
  // Dans une grande chute la caméra tombe avec lui. Dans une côte, elle le laisse un peu devant
  const k=1-Math.exp(-dt*13),ky=1-Math.exp(-dt*(vol?9:e.air?7+tombe*.75:10-2.4*Math.abs(e.cote)))
  v.x+=(cible.x-v.x)*k;v.z+=(cible.z-v.z)*k;v.y+=(cible.y-v.y)*ky
  // Il vole à 40 m/s : jamais plus d'un pas de retard, sinon il sort du cadre
  if(vol){const large=.14*bras.l+.3,d=v.distanceTo(cible);if(d>large)v.lerp(cible,1-large/d)}
 }
 const doux=mouvementReduit.matches,relief=doux?0:(e.cote<0?-3.4:-2.2)*e.cote+9*clamp((tombe-4)/16,0,1)
 const vise=etatRue!=='rue'||doux?54:54+7*clamp((Math.hypot(elan.x,elan.z)-7)/4.4,0,1.2)+relief+12*bras.serre+(vol?9*clamp((elan.vm-14)/26,0,1):0)
 if(!instant)elan.focale+=(vise-elan.focale)*(1-Math.exp(-dt*(etatRue==='rue'?vise>elan.focale?3.2:5:14)))
 if(Math.abs(cameraRue.fov-elan.focale)>.005){cameraRue.fov=elan.focale;cameraRue.updateProjectionMatrix()}
}

// La caméra de ville est au bout d'un bras de longueur presque constante. Dans l'ordre :
// 1. un mur un peu loin : le bras se raccourcit, jusqu'à 5,2 m ;
// 2. une maison plus proche : elle se range jusqu'à son socle, comme en combat, et le bras garde sa longueur ;
// 3. de la roche, une terrasse, le flanc d'un escalier : le bras se relève et regarde par-dessus ;
// 4. rien de tout cela ne suffit : la pierre s'ouvre par un cercle net autour du héros. C'est rare.
// Elle ne vient donc plus jamais se coller aux visages. Les arbres et les étals s'effacent (degager.js).
const BRAS_COURT=5.2,MURS=TERRAIN|MAISONS
const bras={l:7.95,but:7.95,vl:0,leve:0,vleve:0,attente:0,passe:false,loupe:0,serre:0,az:0,vaz:0,ancien:new V(),vite:new V()},dirBras=new V(),posBras=new V(),futur=new V()
// Dans la falaise du port, les galeries sont percées au dessin : le relief n'en sait rien
const auPort=p=>p.x>208.6&&p.y<204.4&&!vol
// En vol : un bras souple et rien d'autre. Il s'allonge avec la vitesse et se relève avant la roche et les toits, sans jamais se plier
function brasVol(o,az,incl,r,dt){
 const b=bras,v=Math.hypot(b.vite.x,b.vite.z);let up=0
 for(const t of [0,.3,.6,.95]){
  const c=Math.cos(incl),x=o.x+b.vite.x*t+c*Math.sin(az)*b.l,y=o.y+b.vite.y*t+Math.sin(incl)*b.l,z=o.z+b.vite.z*t+c*Math.cos(az)*b.l
  const d=passageVol(x,z,y-.8,1.6)-y+.8;if(d>.02)up=Math.max(up,Math.min(.95,d/b.l))
 }
 versBut(b,'leve',Math.min(up,1.24-incl),up>b.leve?4.2:1.5,dt);versBut(b,'l',r*(1+.24*clamp((v-14)/30,0,1)),2.6,dt)
 b.but=b.l;b.attente=0;return incl+b.leve
}
// La longueur libre dans cette direction. Fin au départ, le rayon s'élargit : un mur contre l'épaule ne compte pas
function rayonLibre(o,az,el,r,quoi=MURS){
 const c=Math.cos(el),dx=c*Math.sin(az),dy=Math.sin(el),dz=c*Math.cos(az),cx=Math.cos(az),cz=-Math.sin(az)
 for(let t=.35;t<=r+.3;t+=.16){
  const x=o.x+dx*t,y=o.y+dy*t,z=o.z+dz*t,k=Math.min(.17,.03+t*.05)
  if(plein(x,z,y-k,y+k,quoi)||plein(x+cx*k,z+cz*k,y-.05,y+.05,quoi)||plein(x-cx*k,z-cz*k,y-.05,y+.05,quoi))return Math.max(.3,t-.46)
 }
 return r
}
// Le bord d'une rue ou d'un quai cache-t-il ses pieds à une caméra placée là ?
function piedsCaches(o,az,el,l){
 const c=Math.cos(el),x=o.x+c*Math.sin(az)*l,y=o.y+Math.sin(el)*l,z=o.z+c*Math.cos(az)*l,py=o.y-.62
 for(let t=.9;t<l-.3;t+=.2){const k=t/l,Y=py+(y-py)*k;if(plein(o.x+(x-o.x)*k,o.z+(z-o.z)*k,Y-.03,Y+.03,TERRAIN))return true}
 return false
}
// Au-delà du mur, la place libre la plus éloignée du héros. Dans une maison, c'est permis : elle se range. 0 s'il n'y a que de la roche
function placeDerriere(o,az,el,r){
 const c=Math.cos(el),dx=c*Math.sin(az),dy=Math.sin(el),dz=c*Math.cos(az)
 for(let t=r;t>=4.3;t-=.2){
  const x=o.x+dx*t,y=o.y+dy*t,z=o.z+dz*t
  if(!plein(x,z,y-.5,y+.4,TERRAIN)&&!plein(x+.4,z,y-.2,y+.2,TERRAIN)&&!plein(x-.4,z,y-.2,y+.2,TERRAIN)&&!plein(x,z+.4,y-.2,y+.2,TERRAIN)&&!plein(x,z-.4,y-.2,y+.2,TERRAIN))return t
 }
 return 0
}
// Un ressort sans rebond : part et s'arrête en douceur
function versBut(o,k,but,w,dt){const v='v'+k,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=o[k]-but,t=(o[v]+w*c)*dt;o[v]=(o[v]-w*t)*e;o[k]=but+(c+t)*e}
function poserBras(o,az,incl,r,dt,instant){
 const b=bras,port=auPort(positionRue);let el=incl,l=r,loupe=0
 if(relief.debut&&!port){
  if(instant||!(dt>0)||b.ancien.distanceToSquared(o)>9){b.vite.set(0,0,0);b.vaz=0}
  else{const k=1-Math.exp(-dt*10);b.vite.x+=((o.x-b.ancien.x)/dt-b.vite.x)*k;b.vite.y+=((o.y-b.ancien.y)/dt-b.vite.y)*k;b.vite.z+=((o.z-b.ancien.z)/dt-b.vite.z)*k;b.vaz+=(angleCourt(b.az,az)/dt-b.vaz)*k}
  b.ancien.copy(o);b.az=az
 }
 if(vol&&!instant&&relief.debut){
  el=brasVol(o,az,incl,r,dt);l=b.l
  // Une maison entre elle et lui se range, et reste rangée un instant. De la roche s'ouvre en cercle : c'est rare
  if(rayonLibre(o,az,el,l,MAISONS)<l-.3)b.garde=.5
  b.passe=(b.garde=(b.garde||0)-dt)>0;loupe=rayonLibre(o,az,el,l,TERRAIN)<l-.3?1:0
 }else if(relief.debut&&!port){
  const court=Math.min(BRAS_COURT,r*.72)
  let mieux=0,note=-9,passe=false
  for(let k=0;k<9;k++){
   const up=k*.115;if(incl+up>1.24)break
   const f=rayonLibre(o,az,incl+up,r),effort=up*.62+Math.abs(up-b.leve)*.10
   const pieds=piedsCaches(o,az,incl+up,Math.max(court,Math.min(f,r)))?.13:0
   const a=(f>=court?.86+.14*f/r:.86*Math.pow(f/court,1.6))-effort-pieds+(b.passe?0:.05)
   if(a>note+.015){note=a;mieux=up;passe=false}
   if(f<court){
    // Une maison s'efface sans dommage ; ouvrir la pierre est le dernier recours
    const roche=rayonLibre(o,az,incl+up,court,TERRAIN)<court
    const n=(placeDerriere(o,az,incl+up,r)?roche?.40:.74:0)-effort-(roche?0:pieds)+(b.passe?.05:0);if(n>note+.015){note=n;mieux=up;passe=true}
   }
   if(k===0&&f>=r-.01&&!pieds)break
  }
  b.passe=passe
  if(instant){b.leve=mieux;b.vleve=0}else versBut(b,'leve',mieux,mieux>b.leve?6.5:3.4,dt)
  el=incl+b.leve
  const franc=rayonLibre(o,az,el,r);let vise
  if(passe)vise=placeDerriere(o,az,el,r)||Math.max(franc,court)
  else{
   // Où sera-t-il dans un instant ? Le bras commence à se plier avant d'arriver au mur, à une allure qui ne se remarque pas
   vise=franc;if(!instant)for(const t of [.2,.4,.6]){futur.copy(o).addScaledVector(b.vite,t);vise=Math.min(vise,rayonLibre(futur,az+clamp(b.vaz,-3,3)*t,el,r)+t*5)}
   vise=Math.max(vise,Math.min(franc,court))
  }
  if(instant){b.l=b.but=vise;b.vl=0}
  else{
   // Il se plie vite, et ne se rallonge qu'après un moment sans mur : sinon il hésite à chaque façade
   if(vise<b.l-.02){b.attente=passe?0:.7;b.but=vise}
   else if((b.attente-=dt)<=0&&(vise>b.but+.35||vise>r-.05))b.but=vise
   if(b.but>r)b.but=r
   versBut(b,'l',b.but,b.but<b.l?9:passe?4.5:2.4,dt)
  }
  // Devant lui, un mur que la caméra n'a pas encore fini de contourner s'ouvre aussi
  l=b.l;loupe=l>rayonLibre(o,az,el,r,TERRAIN)+.3?1:0
 }else{
  // Dans la falaise du port, elle passe de l'un à l'autre en douceur, comme partout
  if(instant||!(dt>0)||!port){b.leve=b.vleve=b.vl=0;b.l=r}
  else{versBut(b,'leve',0,3.4,dt);versBut(b,'l',r,3.4,dt)}
  b.but=l=b.l;el=incl+b.leve;b.passe=false;loupe=port?1:0;b.ancien.copy(o);b.az=az
 }
 b.loupe=instant?loupe:clamp(b.loupe+(loupe?dt/.16:-dt/.24),0,1)
 const s=b.loupe;loupeVille.value=1.72*s*s*(3-2*s)
 const serre=clamp((4-l)/3,0,1);b.serre=instant?serre:b.serre+(serre-b.serre)*(1-Math.exp(-dt*9))
 dirBras.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az))
 cameraRue.position.copy(o).addScaledVector(dirBras,l)
 // Tout contre lui, viser la tête plutôt que les hanches
 posBras.copy(o);posBras.y+=.36*b.serre
 cameraRue.lookAt(posBras)
 for(const [i,d] of groupesRue.entries()){const p=d.pivot.position,q=cameraRue.position;d.corps.visible=Math.hypot(q.x-p.x,q.y-p.y-d.corps.position.y-.8,q.z-p.z)>(i?1.05:.85)}
}
// Entre la caméra et l'équipe : une maison se range jusqu'à son socle, un arbre, un étal ou un lampadaire se dissout
const butsRue=[0,1,2,3,4,5].map(()=>new V())
function degagerRue(dt){
 if(!relief.debut)return
 // Le toit ou l'étal où il est monté ne s'efface pas sous lui
 const perche=!vol&&!elan.rue&&!elan.quai&&classeSous(positionRue.x,positionRue.z,positionRue.y)!==TERRAIN,porte=o=>perche&&positionRue.y>o.sol+.9&&horsDe(o,positionRue)<.12
 const p=positionRue,q=cameraRue.position,y=p.y+pasRue.haut,c=Math.cos(pasRue.az)*.42,s=-Math.sin(pasRue.az)*.42
 butsRue[0].set(p.x,y+.25,p.z);butsRue[1].set(p.x,y+1.45,p.z);butsRue[2].set(p.x+c,y+.9,p.z+s);butsRue[3].set(p.x-c,y+.9,p.z-s)
 for(let i=1;i<3;i++){const a=groupesRue[i]?.pivot.position||p;butsRue[3+i].set(a.x,a.y+.9,a.z)}
 chercherProches(p,24)
 degagerVue(q,butsRue,dt,o=>porte(o)?false:o.t===1||o.t===4?(bras.passe||horsDe(o,q)<.05)&&o.y1>y+.6:o.t!==3&&(o.y1>y+.3||horsDe(o,p)>.02),null,2.1)
}

// Les petits nuages de poussière : ronds, à deux tons, cernés d'un seul trait d'encre.
// Deux passes : toutes les encres d'abord, tous les blancs ensuite. Des nuages voisins se fondent donc en un seul,
// comme sur un dessin. En vieillissant, chaque nuage se sépare en petites boules qui rétrécissent.
// Les deux objets sont créés au chargement et jamais retirés : rien à préparer en pleine course.
const poussiere=(()=>{
 const N=80,carre=new T.PlaneGeometry(2,2),g=new T.InstancedBufferGeometry()
 g.setIndex(carre.index);g.setAttribute('position',carre.attributes.position)
 const lieu=new T.InstancedBufferAttribute(new Float32Array(N*4),4),etat=new T.InstancedBufferAttribute(new Float32Array(N*4),4)
 for(const a of [lieu,etat])a.setUsage(T.DynamicDrawUsage)
 g.setAttribute('lieu',lieu);g.setAttribute('etat',etat);g.instanceCount=0
 const couleurs={clair:{value:new T.Color(0xfffaf0)},ombre:{value:new T.Color(0xe3c9a6)},encre:{value:new T.Color(0x4a2c20)}}
 const passe=trait=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:couleurs,defines:trait?{TRAIT:1}:{},
  vertexShader:`attribute vec4 lieu,etat;varying vec2 u;varying vec4 e;varying float t;
   void main(){u=position.xy*1.42;e=etat;t=lieu.w;vec4 m=modelViewMatrix*vec4(lieu.xyz,1.);m.xy+=u*t;gl_Position=projectionMatrix*m;
    // Un peu en avant : le bas du nuage ne se coupe pas dans le sol
    vec4 b=projectionMatrix*vec4(m.xy,m.z+t*.55,1.);gl_Position.z=b.z/b.w*gl_Position.w;}`,
  fragmentShader:`uniform vec3 clair,ombre,encre;varying vec2 u;varying vec4 e;varying float t;
   void main(){
    float age=e.x,s=e.y,co=cos(e.z),si=sin(e.z),px=max(fwidth(u.x),fwidth(u.y));vec2 p=mat2(co,-si,si,co)*u,cp=vec2(0.);
    #ifdef TRAIT
     float bord=max(.024/max(t,.02),px*1.7);
    #else
     float bord=0.;
    #endif
    float rp=.60*(1.-smoothstep(.38,.74,age)),d=length(p)-rp-bord*min(1.,rp*7.);
    for(int i=0;i<4;i++){
     float f=float(i),k=fract(s*7.3+f*.37),a=1.5708*f+s*6.28+.5*sin(s*31.+f*2.1);
     float r=max(0.,(.38+.15*k)*(1.-smoothstep(.46+.16*k,.84+.14*k,age))-.05),q=.47+.08*k+.36*smoothstep(.30,1.,age);
     vec2 c=q*vec2(cos(a),sin(a));float di=length(p-c)-r-bord*min(1.,r*7.);
     if(di<d){d=di;cp=c;rp=r;}
    }
    float dedans=1.-smoothstep(-px,px,d);if(dedans<.01)discard;
    #ifdef TRAIT
     gl_FragColor=vec4(encre,dedans);
    #else
     // La lumière du port vient d'en haut : chaque boule a sa joue claire et son dessous
     vec2 n=(mat2(co,si,-si,co)*(p-cp))/max(.05,rp);float l=dot(n,vec2(-.35,.94))+.45*dot(u,vec2(-.35,.94));
     gl_FragColor=vec4(mix(ombre,clair,smoothstep(-.34-px*4.,-.34+px*4.,l)),dedans);
    #endif
    #include <colorspace_fragment>
   }`})
 const groupe=new T.Group();groupe.name='Poussière'
 for(const [i,trait] of [true,false].entries()){const o=new T.Mesh(g,passe(trait));o.name=trait?'Poussière • encre':'Poussière • blanc';o.frustumCulled=false;o.renderOrder=7+i;o.userData.sansAO=true;o.castShadow=o.receiveShadow=false;groupe.add(o)}
 mondeRue.add(groupe)
 const nuages=[],R=()=>JEU3D.mouvement.REGLAGES,hasard=(a,b)=>a+Math.random()*(b-a)
 function nuage(x,y,z,vx,vy,vz,taille,vie){
  if(nuages.length>=N)nuages.shift()
  nuages.push({x,y,z,vx,vy,vz,taille:taille*R().taille,vie,t:0,s:Math.random(),r:hasard(-.5,.5),vr:hasard(-1.4,1.4),d:0})
 }
 const combien=n=>{const k=n*R().poussiere;return Math.floor(k)+(Math.random()<k%1?1:0)}
 // Il gonfle vite avec un petit rebond, tient, puis retombe un peu
 const gonfle=x=>x<.14?1-Math.pow(1-x/.14,3)*.9:1+.12*Math.sin(Math.min(1,(x-.14)/.5)*pi)
 const anneau=(n,x,y,z,r,v0,v1,h0,h1,t0,t1,d0,d1)=>{const m=combien(n),a0=Math.random()*6.283;for(let i=0;i<m;i++){const a=a0+(i+hasard(-.18,.18))/m*6.283,v=hasard(v0,v1);nuage(x+Math.sin(a)*r,y,z+Math.cos(a)*r,Math.sin(a)*v,hasard(h0,h1),Math.cos(a)*v,hasard(t0,t1),hasard(d0,d1))}}
 return {objet:groupe,nuages,
  // Un pas de course : une bouffée derrière le pied, et parfois une petite à côté
  pas(x,y,z,cap,force){
   const c=Math.cos(cap),n=Math.sin(cap),v=hasard(1,2.1)
   if(Math.random()<R().poussiere*force)nuage(x,y+.10,z,-n*v,hasard(.45,.9),-c*v,hasard(.23,.30)*(.7+.3*force),hasard(.42,.54))
   if(Math.random()<R().poussiere*force*.55){const w=hasard(-1.3,1.3);nuage(x-n*.16,y+.08,z-c*.16,-n*v*1.5+c*w,hasard(.7,1.4),-c*v*1.5-n*w,hasard(.11,.16),hasard(.30,.40))}
  },
  // Le démarrage : une gerbe derrière
  depart(x,y,z,cap,force){for(let i=combien(4.4*force);i>0;i--){const a=cap+pi+hasard(-.8,.8),v=hasard(1.8,4.6);nuage(x-Math.sin(cap)*.25,y+.13,z-Math.cos(cap)*.25,Math.sin(a)*v,hasard(.5,2),Math.cos(a)*v,hasard(.22,.42),hasard(.46,.66))}},
  derapage(x,y,z,cap,dt){for(let i=combien(dt*38);i>0;i--){const c=hasard(-1,1);nuage(x+Math.sin(cap)*.58+Math.cos(cap)*c*.25,y+.12,z+Math.cos(cap)*.58-Math.sin(cap)*c*.25,Math.sin(cap)*hasard(1.5,3.8)+Math.cos(cap)*c*1.8,hasard(.7,2.1),Math.cos(cap)*hasard(1.5,3.8)-Math.sin(cap)*c*1.8,hasard(.22,.40),hasard(.40,.60))}},
  saut(x,y,z,n,part=1){if(n===2)anneau(6*part,x,y+.05,z,.20,2.2,2.9,-1.1,-.5,.17,.25,.34,.46);else anneau(5*part,x,y+.12,z,.20,1.7,2.6,.2,.7,.20,.29,.38,.50)},
  reception(x,y,z,force){anneau(4.5+3.5*force,x,y+.12,z,.30,2.6*(.6+.5*force),4*(.6+.5*force),.3,1.2,.21*(.75+.4*force),.33*(.75+.4*force),.46,.64)},
  vider(){nuages.length=0;g.instanceCount=0},
  va(dt){
   if(!nuages.length){g.instanceCount=0;return}
   const c=cameraRue.position,f=Math.exp(-dt*4.6)
   for(let i=nuages.length-1;i>=0;i--){const n=nuages[i];n.t+=dt;if(n.t>=n.vie){nuages.splice(i,1);continue}n.x+=n.vx*dt;n.y+=n.vy*dt;n.z+=n.vz*dt;n.vx*=f;n.vy*=f;n.vz*=f;n.r+=n.vr*dt*.5;n.d=(n.x-c.x)**2+(n.y-c.y)**2+(n.z-c.z)**2}
   nuages.sort((a,b)=>b.d-a.d)
   nuages.forEach((n,i)=>{const x=n.t/n.vie;lieu.setXYZW(i,n.x,n.y+n.taille*.42,n.z,n.taille*gonfle(x)*clamp((n.d-1.2)/7,0,1));etat.setXYZW(i,x,n.s,n.r,0)})
   g.instanceCount=nuages.length;lieu.needsUpdate=etat.needsUpdate=true
  }
 }
})()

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

// Conserver les tracés, les niveaux et les règles de Origine. Les trois
// cartes partagent désormais la ville réelle au lieu de leurs décors isolés.
const tracesCombat=[0,0,1,0,2,2,0,1,0]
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
    const x=k*pasSol*(1+tracesCombat[q])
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
  if(i%2===0)for(const x of [-1-tracesCombat[q],1+tracesCombat[q]]){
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
   const p=new Float32Array(garde.length*3),n=new Int8Array(garde.length*3),c=new Uint8Array(garde.length*3),O=g.attributes.objet.array,u=new Uint16Array(garde.length)
   garde.forEach((i,j)=>{u[j]=O[i];for(let k=0;k<3;k++){p[j*3+k]=P[i*3+k];n[j*3+k]=N[i*3+k];c[j*3+k]=C[i*3+k]}})
   const f=new T.BufferGeometry()
   f.setAttribute('position',new T.BufferAttribute(p,3));f.setAttribute('normal',new T.BufferAttribute(n,3,true));f.setAttribute('color',new T.BufferAttribute(c,3,true));f.setAttribute('objet',new T.BufferAttribute(u,1));f.setIndex(index)
   const o=new T.Mesh(f,m.material);o.name=m.name;o.matrixAutoUpdate=false;o.matrix.copy(m.matrix);o.receiveShadow=true;o.castShadow=false;o.userData.sansAO=false
   decoupe.add(o)
  }
 }
 solPort.add(decoupe)
}
let lieuActif=null,parvisActif=null,monture=null
function angleParvis(q){
 const az=[2.89,2.12,.72,2.53,2.39,.82,2.32,.63,.534][q]
 const el=[.787,.811,.674,.869,.876,.755,.888,.755,.582][q]
 return {az,el,planGroupe:q===6,planMin:q===6?.59:q===4?.54:.41,fov:32,zoom:q===8?.87:.897}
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
 const installer=q=>{
  const site=lieuActif=parvis[q]
  monture=villeEnJeu
  parvisActif=window.JEU3D.lieu().terrain
  villeEnJeu.matrix.copy(site.versCases)
  villeEnJeu.matrixWorldNeedsUpdate=true
  if(site.calade)site.calade.visible=false
  decouperVille(site.point);villeEnJeu.add(solPort,grandLarge)
  repereGres.value.identity()
  masqueVille.value=0;niveauVille.value.set(pasSol,site.point.y);eclairerRue(false)
  pierreLocale.value.setHex(teintes[q])
  pierreLointaine.value.setHex(gardes[q][2])
  motif=incruster(q);finition.clear();finition.add(motif.pierre)
  motif.sceau.position.set(4,parvisActif.haut(40)-.126,4)
  habillerObstacles(q,parvisActif)
  rue('Arene').textContent=gardes[q][0]
 }
 let avant=0
 return {installer,battre(t,cam){
  const dt=clamp(t-avant,0,.07);avant=t
  vivreBernard(dt,lieuActif)
  guetter(t)
  degagerCombat(lieuActif,cam,dt)
  if(motif)motif.sceau.position.y=parvisActif.haut(40)-.126
 }}
}

function costume(a,u){ habillerGobelin(a,u)
}


// Une seule toile WebGL, une seule scène, six corps et deux repères de caméra.
// Le Gué travaille en cases. La rue travaille en mètres. Les armes indépendantes
// sont toujours confiées au même parent que la peau du personnage.
let dernierPoste=8,quartierMonte=8,enMontage=false
const vues=new Map(),etatScene=new Map()
// Conserver la direction de la lumière par rapport aux façades, même
// lorsque les matrices du jeu passent des mètres aux cases.
function lumiereDuPort(m){
 const axe=new V(0,1,0),angle=-parvis[defi].angle
 m.soleil.color.copy(soleilVille.color);m.soleil.intensity=soleilVille.intensity
 m.soleil.position.set(35,63,-39).applyAxisAngle(axe,angle).normalize().multiplyScalar(34).add(m.soleil.target.position)
 m.hemi.color.copy(cielAmbiant.color);m.hemi.groundColor.copy(cielAmbiant.groundColor);m.hemi.intensity=cielAmbiant.intensity
 m.contre.color.copy(refletVille.color);m.contre.intensity=refletVille.intensity
 m.contre.position.copy(refletVille.position).applyAxisAngle(axe,angle)
 m.ciel.visible=false
 airPort.rotation.y=angle;sceneCommune.add(airPort)
}
function cadreCommun(rueActive){
 const j=window.JEU3D,r=peintre
 if(rueActive){
  if(!etatScene.size){
   airPort.rotation.y=0;mondeRue.add(airPort)
   for(const o of sceneCommune.children)if(o!==mondeRue){etatScene.set(o,o.visible);o.visible=false}
  }
  mondeRue.visible=true
  sceneCommune.fog=mondeRue.fog;sceneCommune.background=mondeRue.background
  r.toneMapping=T.NoToneMapping;r.toneMappingExposure=1
  r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
  toileRue.id='rueVue';calqueRue.prepend(toileRue);tailleEcran()
 }else{
  mondeRue.visible=false
  for(const [o,v] of etatScene)o.visible=v
  etatScene.clear()
  lumiereDuPort(j.monde)
  sceneCommune.fog=null;sceneCommune.background=mondeRue.background
  r.toneMapping=T.NoToneMapping;r.toneMappingExposure=1
  r.shadowMap.autoUpdate=true;r.shadowMap.needsUpdate=true
  toileRue.id='toile3d';document.querySelector('main').prepend(toileRue)
  j.monde.retaille=true
 }
}
function habillerGobelin(a,u){
 // Les six gobelins de Origine ont déjà leur corps. Le maquillage ci-dessous
 // ne sert plus qu'aux classes sans gobelin à elles.
 if(a.E.gobelin){a.gobelin=a.g;return}
 // Vraie peau articulée de la classe adverse. Les oreilles, les rivets et
 // l'anneau du guetteur sont fixés à l'os du crâne et suivent toutes ses poses.
 const tete=a.g.userData.os.Head,{groupe,forme,boule,cyl,fusion}=kit
 const vert=0x70b545,clair=0xc9dc60,cuivre=0xe68c49
 a.g.traverse(m=>{
  if(!m.isSkinnedMesh||m.material.side===T.BackSide)return
  const mat=m.material=m.material.clone()
  mat.onBeforeCompile=sh=>{
   sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 bl=diffuseColor.rgb;
    float peau=smoothstep(.43,.71,bl.r)*smoothstep(.17,.28,bl.g)*(1.-smoothstep(.70,.94,bl.g/max(bl.r,.01)))*(1.-smoothstep(.43,.61,bl.b));
    diffuseColor.rgb=mix(bl,vec3(.17,.46,.046)*(.6+bl.g),peau);`)
  }
  mat.customProgramCacheKey=()=> 'guetteur-vert-v2'
  mat.needsUpdate=true
 })
 a.g.updateMatrixWorld(true)
 const acces=groupe(),milieu=tete.getWorldPosition(new V())
 for(const c of [-1,1]){
  const o=groupe(acces,c*.217,.128,0)
  o.rotation.z=-c*1.15
  forme(o,new T.ConeGeometry(.087,.309,6),vert,0,.115,0,1,1,.54)
  forme(o,new T.ConeGeometry(.051,.225,5),0xaa702a,0,.116,.031,1,1,.35)
  boule(o,.042,.08,.034,.016,.018,.016,clair)
  if(c===1)forme(o,new T.TorusGeometry(.046,.012,6,12),0xffcf47,.094,.069,.005)
 }
 const oreille=fusion(acces,'Oreilles • '+a.nom)
 oreille.position.copy(milieu)
 a.S.add(oreille)
 tete.attach(oreille)
 a.gobelin=oreille
}
function equipement(a){return [a.g,a.cape?.m,a.arc?.g,a.outil,a.cloche?.m,a.cloche?.corde,a.tuyau,a.flamme?.g].filter(Boolean)}
// Un corps qui se met entre l'objectif et le héros devient transparent, avec la même trame que les décors.
// Chaque personnage a ses propres matières : u, la part effacée, leur est commune. Posé avant leur première préparation, il ne coûte rien de plus
const TRAME_CORPS='\n if(voileCorps>.002&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<voileCorps*1.002)discard;'
const voilees=new WeakSet()
function voilable(racine,u){
 racine.traverse(m=>{
  for(const x of m.isMesh?[].concat(m.material):[]){
   if(voilees.has(x))continue
   voilees.add(x)
   const avant=x.onBeforeCompile,cle=x.customProgramCacheKey,propre=Object.hasOwn(x,'customProgramCacheKey'),texte=avant.toString()
   x.onBeforeCompile=function(code,r){avant.call(x,code,r);code.uniforms.voileCorps=u;code.fragmentShader='uniform float voileCorps;\n'+code.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,'$&'+TRAME_CORPS)}
   x.customProgramCacheKey=()=>'voile '+(propre?cle.call(x):texte)
   x.needsUpdate=true
  }
 })
}
function voilerTroupe(dt){
 const C=cameraRue.position,p=vuePort.value,enJeu=etatRue==='rue'&&!vueColosse&&!emergence&&!drone,dx=p.x-C.x,dy=p.y-C.y,dz=p.z-C.z,l2=dx*dx+dy*dy+dz*dz||1,pas=T.MathUtils.smoothstep
 groupesRue.forEach((d,i)=>{
  const u=d.a.voile;if(!u)return
  let v=0
  if(i&&enJeu){
   const q=d.pivot.position,x=q.x-C.x,y=q.y+d.corps.position.y+.95-C.y,z=q.z-C.z,t=(x*dx+y*dy+z*dz)/l2
   // Contre l'objectif, il disparaît. Plus loin, seulement s'il cache le héros
   v=1-pas(Math.hypot(x,y*.8,z),1.7,3.2)
   if(t>0&&t<.94)v=Math.max(v,(1-pas(Math.hypot(x-dx*t,(y-dy*t)*.55,z-dz*t),.35,.85))*(.62+.28*(1-pas(t,.5,.7)))*(1-pas(t,.86,.94)))
  }
  u.value=dt>0?u.value+clamp(v-u.value,-dt*5,dt*16):v
 })
}
function emprunter(a){
 if(!a?.g?.userData.os)throw Error('Squelette de combat indisponible')
 const pivot=new T.Group(),corps=new T.Group()
 const ombre=new T.Mesh(rondPort,new T.MeshBasicMaterial({transparent:true,opacity:.31,color:0x241816,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))
 ombre.scale.set(.55,1,.41);ombre.position.y=.044
 pivot.add(ombre,corps);personnes.add(pivot)
 a.k=1;a.vivant=true;a.montre(true);a.sol0.visible=false
 a.p=-1;a.actif=false;a.regardV=null;a.saut=a.flip=a.secoue=0;a.avance.setScalar(0)
 a.place(new V(),0);a.joue(a.calme,{fondu:.001})
 corps.add(...equipement(a));voilable(corps,a.voile??={value:0});a.voile.value=0
 // Les ombres de rue sont mises en cache. Ne jamais y imprimer la silhouette
 // d'un piéton qui aura déjà changé de place à l'image suivante.
 const ombres=[]
 corps.traverse(m=>{if(m.castShadow){ombres.push(m);m.castShadow=false}})
 return {a,ombres,pivot,ombre,corps,phase:0,cap:0,etat:a.calme}
}
// etat : ce que la physique sait déjà (vitesse, choc, dérapage). Sans lui, l'allure se déduit du trajet.
function animerMarin(d,p,cap,course,bond,dt,echelle=1.38,pose=null,etat=null){
 const {a,pivot,corps,ombre}=d
 const diff=angleCourt(d.cap,cap)
 if(!a.E.gobelin&&a.g.userData.os&&(pose===null||pose==='marche'||pose==='saut'))return allerMarin(d,p,cap,diff,course,bond,dt,echelle,etat)
 a.allure=null
 d.cap=dt?d.cap+diff*(1-Math.exp(-dt*17)):cap
 // Le calcul des prises de mains du squelette s'effectue à l'origine.
 // Le repère en mètres est réappliqué après la mise à jour des armes.
 pivot.position.setScalar(0);pivot.quaternion.identity();corps.position.setScalar(0);corps.quaternion.identity();corps.scale.setScalar(1)
 pivot.updateMatrixWorld(true)
 const g=pose||(bond>.01?'saut':course?'marche':a.calme)
 if(g!==d.etat){d.etat=g;a.joue(g,{vit:g==='marche'?1.9:1,fondu:.073})}
 a.cap=d.cap;a.capV=null;a.regardV=null
 a.base.setScalar(0);a.saut=0;a.flip=0;a.avance.setScalar(0)
 if(g==='saut')a.t=clamp(d.tempsSaut??.36,.002,.89)
 a.tic(g==='saut'?.0001:Math.max(.001,dt),performance.now()*.001)
 pivot.position.copy(p);corps.scale.setScalar(echelle);corps.position.y=bond;tenirDebout(pivot)
 ombre.material.opacity=clamp(.29-.095*bond,.042,.31)
 ombre.visible=bond<1.6
}
function allerMarin(d,p,cap,diff,course,bond,dt,echelle,etat){
 const {a,pivot,corps,ombre}=d,neuf=!a.allureVille
 const al=a.allureVille||(a.allureVille=new JEU3D.mouvement.Allure(a)),t=d.trace||(d.trace={p:new V().copy(p),y:p.y+bond,air:false})
 const cap0=d.cap
 d.cap=dt?d.cap+diff*(1-Math.exp(-dt*19)):cap
 if(dt>0){
  const x=p.x-t.p.x,z=p.z-t.p.z,long=Math.hypot(x,z),y=p.y+bond,saute=long>2.4||Math.abs(y-t.y)>2.6
  const v=etat?.v??(saute||!course&&bond<=.01?0:long/dt),air=etat?.sol===undefined?bond>.012:!etat.sol,vy=etat?.vy??(saute?0:(y-t.y)/dt)
  al.suit(dt,{v,vire:angleCourt(cap0,d.cap)/dt,vy,sol:!air,derape:etat?.derape||0,pente:etat?.pente||0,m:1/(echelle*a.H),
   choc:etat?etat.choc||0:t.air&&!air?Math.max(3,-t.vy||0):0,elan:etat?etat.elan||0:air&&!t.air?Math.max(4,vy):0,
   roule:etat?.roule||0,paroi:etat?.paroi||0,hisse:etat?.hisse||0,plat:etat?.plat||0,lourd:etat?.lourd||0,plane:etat?.plane||0})
  t.air=air;t.vy=vy
  if(etat?.marches)piedsSurMarches(al,p,d.cap,etat.pente,echelle*a.H,air)
 }else if(!etat?.garde)al.net()
 t.p.copy(p);t.y=p.y+bond
 // Le calcul des prises de mains du squelette s'effectue à l'origine.
 pivot.position.setScalar(0);pivot.quaternion.identity();corps.position.setScalar(0);corps.quaternion.identity();corps.scale.setScalar(1)
 pivot.updateMatrixWorld(true)
 // Un geste de l'atelier prend la place de l'allure, jusqu'au premier pas
 if(d.geste&&(d.geste.fini||al.s.v>.35||!al.s.sol))d.geste=null
 const mene=d.geste||al
 if(d.etat!=='allure'||a.allure!==mene){d.etat='allure';a.joue(a.calme,{fondu:mene===al&&a.allure===al?.09:.18})}
 a.allure=mene;a.cap=d.cap;a.capV=null;a.regardV=null
 a.base.setScalar(0);a.saut=0;a.avance.setScalar(0)
 const s=etat?.salto||0,ro=etat?.roule||0
 // Salto, roulade au sol, ou corps couché dans le vol : le corps entier bascule autour des hanches
 a.flip=s>0&&s<1?2*pi*(1-(1-s)*(1-s)*(1+.35*s)):ro>0&&ro<1?2*pi*ro*ro*(3-2*ro):etat?.couche||0
 a.tic(Math.max(.001,dt),performance.now()*.001)
 a.flip=0
 const [large,haut]=al.forme
 pivot.position.copy(p);corps.scale.set(echelle*large,echelle*haut,echelle*large);corps.position.y=bond-(ro>0&&ro<1?.24*a.H*echelle*Math.sin(pi*ro):0)
 if(etatRue!=='taverne')tenirDebout(pivot)
 // L'ombre reste au sol, plus petite quand il monte : on voit toujours où il va retomber
 const k=echelle/1.38/(1+.22*bond);ombre.scale.set(.55*k,1,.41*k);ombre.visible=true
 ombre.material.opacity=clamp(.31-.045*bond,.17,.31)
 if(dt>0&&al.pas.length&&al.s.v>1.6&&(pivot.parent===personnes||etatRue==='taverne'))bruitRue('foulee',(.42+.40*al.s.ninja)*(d===groupesRue[0]?1:.3),1+.16*al.s.ninja)
 if(dt>0&&al.pas.length&&al.s.ninja>.35&&pivot.parent===personnes)for(const cote of al.pas){
  const s=cote==='D'?-1:1,c=Math.cos(d.cap),n=Math.sin(d.cap),x=s*.19,z=-.10
  poussiere.pas(p.x+c*x+n*z,p.y,p.z-n*x+c*z,d.cap,d===groupesRue[0]?1.15:.6)
 }
}
// Sur un escalier, chaque pied se pose sur sa marche et non sur une pente imaginaire
function piedsSurMarches(al,p,cap,pente,taille,air){
 const s=al.s,c=Math.cos(cap),n=Math.sin(cap),f=al.derniere
 for(const [k,m] of [['hD','piedD'],['hG','piedG']]){
  let h=0
  if(!air&&Math.abs(pente)>.04&&f){
   const q=f[m].p,x=(m==='piedD'?-.10:.10)*taille,z=q[2]*taille,sol=solLibre(p.x+c*x+n*z,p.z-n*x+c*z,p.y)
   if(sol&&Math.abs(sol.y-p.y)<.75)h=(sol.y-p.y)/taille
  }
  s[k]=(s[k]||0)+(h-(s[k]||0))*(h>(s[k]||0)?.62:.40)
 }
}
function prendreCorps(){
 const j=JEU3D
 if(j.monte!==s||!j.pret)throw Error('La distribution du Gué est incomplète')
 for(let i=0;i<6;i++){
  const d=emprunter(j.acteurs.get(i))
  if(i%2){hostiles.push(d);d.pivot.visible=false}
  else groupesRue.push(d)
 }
}
function rendreCorps(){
 const j=JEU3D
 for(const d of [...groupesRue,...hostiles]){
  const a=d.a,u=s.units[a.id]
  for(const m of d.ombres)m.castShadow=true
  if(a.voile)a.voile.value=0
  a.S.add(...equipement(a));a.sol0.visible=true
  a.p=u.p;a.k=1;a.actif=a.id===s.i;a.vivant=!!u.hp
  a.allure=null;a.place(j.lieu().terrain.lieu(u.p),d.cap-parvis[defi].angle);a.repos();a.montre(!!u.hp)
  a.saut=a.flip=0;a.tic(.001,j.H.t)
  d.pivot.removeFromParent();d.ombre.material.dispose()
 }
 groupesRue.length=hostiles.length=0
}
async function preparerRonde(q,marche=false){
 const j=JEU3D
 if(enMontage)return
 enMontage=true
 try{
  if(groupesRue.length)rendreCorps()
  defi=quartierMonte=q;amorcer(q);await j.montage
  if(j.monte!==s)throw Error('Montage incomplet au quartier '+q)
  prendreCorps()
  preparation=facultatif(chaufferCombat(j,q,marche).then(()=>marche||chaufferRue(j)))
  if(!marche)await preparation
  portraits()
  chaufferSol(q,j)
  dernierPoste=q
 }finally{enMontage=false}
}
function portraits(){
 const c=new T.OrthographicCamera(-.63,.63,.63,-.63,.02,8)
 const fond=new T.Scene(),soleil=new T.DirectionalLight(0xffeddb,2.1)
 soleil.position.set(3,5,4);fond.add(soleil,new T.HemisphereLight(0xffffff,0xadc4d2,1.8))
 const portrait=(d,i,ennemi)=>{
  const cle=d.a.g.uuid
  if(!vues.has(cle)){
   animerMarin(d,new V(),.26,false,0,0,1)
   fond.add(d.pivot);d.pivot.visible=true
   // Les gobelins n'ont pas la taille des héros : on cadre la tête et les épaules.
   const gob=d.a.E.gobelin,large=gob?.60*d.a.H:1.26,h=gob?d.a.tete().y-.42*large:1.14
   c.zoom=1.26/large;c.updateProjectionMatrix()
   c.position.set(0,h,3);c.lookAt(0,h,0)
   fond.background=new T.Color(ennemi?0x912f23:d.a.E.coul)
   peintre.setSize(138,138,false);peintre.render(fond,c)
   vues.set(cle,toileRue.toDataURL())
   personnes.add(d.pivot);d.pivot.visible=!ennemi
  }
  return vues.get(cle)
 }
 window.portraitsPort={}
 rue('Portraits').replaceChildren()
 for(const [i,d] of groupesRue.entries()){
  const im=document.createElement('img');im.alt=im.title=d.a.nom
  im.src=window.portraitsPort[d.a.id]=portrait(d,i,false)
  rue('Portraits').appendChild(im)
 }
 for(const [i,d] of hostiles.entries())window.portraitsPort[d.a.id]=portrait(d,i,true)
 tailleEcran()
}
function idsPersonnages(){
 const j=window.JEU3D
 return Array.from({length:6},(_,i)=>{const a=j?.acteurs.get(i);if(!a)return null
  return {id:i,classe:a.nom,corps:a.g.uuid,os:a.g.userData.os?.Head?.uuid,gobelin:a.gobelin?.uuid||null}
 })
}

// Une ligne de vue transversale au débouché de chaque place. La pente 0,30
// donne 16,7 degrés de part et d'autre. Aucun jet de dés, aucune zone circulaire.
const guets=[],penteVue=.30,porteeVue=5.85
let vuAvant=false,etendard=null
function posteDeGarde(q){
 const u=sensLieu(q),droite=new V(u.z,0,-u.x),signe=[1,-1,1,-1,-1,1,-1,1,1][q]
 const d=q===8?11.2:9.78
 const auSol=(avant,cote)=>{
   const p=origines[q].clone().addScaledVector(u,avant).addScaledVector(droite,cote)
   const hit=arrivee(p.x,p.z)
   p.y=hit?.y??(origines[q].y+.222);return p
 }
 // Le côté des caisses change selon la rue. Un petit appentis protège
 // le guetteur à son arrivée et ménage une ouverture sur la chaussée.
 const centre=auSol(d,0),oeil=auSol(d,signe*2.35),dir=droite.clone().multiplyScalar(-signe)
 const axe=Math.atan2(u.x,u.z)
 const {groupe,box,cyl,boule,barre,fusion}=kit
 const decor=groupe(null,centre.x,centre.y,centre.z,axe),bois=0x87512c,brun=0x5c3928,or=0xf5c361
 const obstacle=(x,z,L,P,bas=false)=>{
  const p=auSol(d+z,x)
  encombrements.push({p,u:Math.cos(axe),v:Math.sin(axe),w:L/2+.24,d:P/2+.24,poste:q,bas})
 }
 const caisse=(x,z,y,r,c)=>{
   let g=groupe(decor,x,y,z,r)
   box(g,0,.423,0,.93,.84,.84,c)
   for(let i of [-1,1]){
    for(let k of [-1,1])box(g,k*.437,.438,i*.42,.09,.865,.068,brun)
    for(let k of [0,1])box(g,0,.082+k*.695,i*.424,.89,.118,.069,0xf0af5c)
    const b=box(g,0,.423,i*.432,1.08,.087,.054,0xf1ba71);b.rotation.z=i*.65
   }
   for(let k of [-1,0,1])box(g,k*.299,.862,0,.284,.064,.814,0xcb8342)
 }
 const x=signe*2.47
 if([1,5,6,8].includes(q)){
  for(const z of [-1.23]){
   const g=groupe(decor,x,0,z)
   cyl(g,0,.31,0,.68,.59,0x9b5531);cyl(g,0,.568,0,.734,.17,or)
   cyl(g,0,.73,0,.65,.16,0x536e31)
   cyl(g,0,1.72,0,.165,2.38,brun)
   for(let i=0;i<6;i++){
    let c=Math.sin(i*2.4),l=Math.cos(i*2.4),alt=2.58+.22*i
    barre(g,new V(0,1.53,0),new V(c*.68,alt,l*.61),.077,bois)
    boule(g,c*.661,alt,l*.607,1.07,.91,.962,[0x41733f,0x548438,0x789534,0x94b93e,0x638d37,0x9cba3a][i])
    if(q===5)boule(g,c*1.41,alt-.18,l*1.34,.154,.167,.154,0xd64428)
   }
   obstacle(x,z,1.32,1.29)
  }
 }else{
   caisse(x,-1.16,0,.06,0xbd733a);caisse(x,-1.16,.889,-.05,0xb06428)
   obstacle(x,-1.16,1.08,1.05)
 }
 caisse(-x,-1.12,0,-.075,0xb47744);obstacle(-x,-1.12,1.05,.96)
 for(const sens of [-1,1]){
   const a=sens*3.00
   for(const z of [-1.86,.87]){
    cyl(decor,a,.64,z,.099,1.3,brun);cyl(decor,a,1.22,z,.112,.105,or)
   }
   for(const h of [.46,.91])barre(decor,new V(a,h,-1.86),new V(a,h,.87),.052,0xdfa553)
   obstacle(a,-.488,.20,2.86)
 }
 // Une lisse basse devant le guetteur empêche de passer dans son dos.
 // Les yeux restent au-dessus de la lisse. Les caisses et le tronc, eux,
 // bloquent toujours le regard.
 const xG=signe*2.16
 for(const z of [-.54,.56]){
  cyl(decor,xG,.31,z,.092,.62,brun)
  cyl(decor,xG,.61,z,.113,.09,or)
 }
 barre(decor,new V(xG,.48,-.54),new V(xG,.48,.56),.077,bois)
 for(const z of [-.54,.56])barre(decor,new V(xG,.48,z),new V(signe*3,.48,z),.07,bois)
 obstacle(2.46*signe,0,.85,1.24,true)
 if(q===8){
  // Les deux parapets continus du Fanal se terminent aux têtes du grand
  // escalier. Ils séparent la descente du chemin circulaire de l'esplanade.
  for(const cote of [-1,1]){
   const x=cote*3.06,nuit=0x184159,pierre=0xb47744,creme=0xffd692
   const pilier=z=>{
    box(decor,x,.155,z,.78,.31,.76,pierre)
    box(decor,x,.55,z,.61,.59,.63,nuit)
    box(decor,x,.883,z,.76,.116,.75,creme)
    cyl(decor,x,1.005,z,.214,.15,brun)
    cyl(decor,x,1.117,z,.146,.11,or)
    boule(decor,x,1.257,z,.163,.19,.163,or)
   }
   for(let j=0;j<4;j++)pilier(.81+j*2.6)
   for(let j=0;j<3;j++){
    const z=2.11+j*2.6
    box(decor,x,.16,z,.61,.34,2.1,pierre)
    box(decor,x,.41,z,.53,.27,2.13,0xe6a45e)
    box(decor,x,.612,z,.686,.155,2.16,creme)
    box(decor,x,.699,z,.522,.04,2.055,0x714b25)
    for(let i=-3;i<=3;i++){
     const v=z+i*.282,h=.837+.052*Math.sin(1.7*i+j)
     boule(decor,x,h,v,.289,.264,.316,[0x548139,0x88aa3f,0x6a9928][(i+j+3)%3])
     if((i+j)%2===0)boule(decor,x-cote*.143,h+.2,v,.093,.092,.095,j%2?0xfd8756:0xffe994)
    }
   }
   obstacle(x,4.71,.78,8.52)
  }
 }
 for(let i=0;i<3;i++){
   const k=groupe(decor,.38-i*.38,.038,-1.56)
   box(k,0,0,0,.188,.021,.18,0xedc583,pi/4)
 }
 const niche=fusion(decor,'Passage • '+quartiers[q].nom)
 niche.traverse(o=>{if(o.isMesh)o.material=matierePort[T.DoubleSide]})
 solPort.add(niche)
 // Les deux complices sortent du pourtour de la place, jamais du dessous des pavés.
 const places=[oeil,auSol(d+.66,signe*-1.98),auSol(d+.91,signe*1.52)]
 return {q,centre,p:centre,oeil,dir,u,signe,d,places,axe}
}
for(let q=0;q<9;q++)guets.push(posteDeGarde(q))
function ligneDeVue(g,p){
 const dx=p.x-g.oeil.x,dz=p.z-g.oeil.z
 const av=dx*g.dir.x+dz*g.dir.z
 if(av<.04||av>porteeVue||Math.abs(p.y-g.oeil.y)>1.11||Math.abs(dx*g.u.x+dz*g.u.z)>av*penteVue)return false
 if(occupe(g.oeil.x,g.oeil.z,p.x,p.z,true))return false
 for(const m of monde.lots){
  const vx=m.p.x-g.oeil.x,vz=m.p.z-g.oeil.z
  if(vx*vx+vz*vz>196)continue
  const ca=Math.cos(m.a),sa=Math.sin(m.a)
  for(let f=.12;f<1;f+=.105){
   const x=dx*f-vx,z=dz*f-vz
   if(Math.abs(x*ca-z*sa)<m.w*.5&&Math.abs(z*ca+x*sa)<m.d*.5)return false
  }
 }
 return true
}
function risqueRue(delta,avant){
 immunite=Math.max(0,immunite-delta)
 if(immunite||refuges.has(quartierMonte)||enMontage)return
 const g=guets[quartierMonte],p=positionRue
 if(Math.hypot(p.x-g.centre.x,p.z-g.centre.z)>8)return
 const steps=Math.max(1,Math.ceil(delta/.061))
 for(let i=0;i<=steps;i++){
  const pt=avant.clone().lerp(p,i/steps)
  if(pasRue.haut>1.6)pt.y+=pasRue.haut // il passe par-dessus
  if(ligneDeVue(g,pt)){surprise(g.q);return}
 }
}
// À pied on garde ses alliés. Le poste se prépare hors de vue
function changerDePoste(q){
 etatRue='passage'
 const poses=groupesRue.map(d=>[d.pivot.position.clone(),d.cap,d.corps.position.y])
 preparerRonde(q,true).then(()=>{
  groupesRue.forEach((d,i)=>{d.cap=poses[i][1];animerMarin(d,poses[i][0],poses[i][1],false,poses[i][2],0,1.38,null,{garde:true})})
  etatRue='rue'
 }).catch(reprendreRue)
}
function surveiller(t,dt){
 if(enMontage||!hostiles.length)return
 if(vol){hostiles[0].pivot.visible=false;enDanger=-1;return} // en vol on ne réveille personne, et le poste suivant se prépare à l'atterrissage
 // Des quartiers viennent de changer de mains sans combat : la bande d'ici n'a plus la bonne force
 if(etatRue==='rue'&&bandeMontee!==forceBande())return changerDePoste(quartierMonte)
 // Choix stable dans les futurs quartiers plus serrés. Une différence
 // inférieure à deux mètres ne change jamais le poste déjà actif.
 const actif=guets[quartierMonte]
 let candidat=null
 let rayon=refuges.has(quartierMonte)?21:Math.min(21,actif.centre.distanceTo(positionRue)-2)
 for(const poste of guets){
  if(poste.q===quartierMonte||refuges.has(poste.q))continue
  const distance=poste.centre.distanceTo(positionRue)
  if(distance<rayon){candidat=poste;rayon=distance}
 }
 if(candidat)return changerDePoste(candidat.q)
 const g=guets[quartierMonte],d=hostiles[0],distance=g.centre.distanceTo(positionRue)
 d.pivot.visible=distance<29&&!refuges.has(g.q)
 enDanger=d.pivot.visible&&distance<7.2&&!immunite?g.q:-1
 if(d.pivot.visible){
   animerMarin(d,g.oeil,Math.atan2(g.dir.x,g.dir.z),false,0,dt,1.33)
 }
 if(etendard)etendard.visible=false
 constaterRisque()
}
function symboleAlerte(){
 if(!etendard){
  const c=document.createElement('canvas');c.width=128;c.height=160
  const g=c.getContext('2d');g.fillStyle='#ffbf4a';g.lineWidth=7;g.strokeStyle='#4b261d'
  g.beginPath();g.roundRect(16,6,96,116,22);g.fill();g.stroke()
  g.beginPath();g.moveTo(44,118);g.lineTo(64,147);g.lineTo(84,118);g.stroke();g.fill()
  g.font='900 100px Georgia';g.textAlign='center';g.fillStyle='#571e0d';g.fillText('!',64,98)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  etendard=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}))
  etendard.renderOrder=10;etendard.scale.set(.85,1.06,1);jalons.add(etendard)
 }
 etendard.position.copy(guets[defi].oeil);etendard.position.y+=2.53;etendard.visible=true
}
function animerJalons(){}

let trajetPlace=null
const prepares=new WeakMap()
function chaufferSol(q,j){
 // Une compilation seule laisse au pilote la première exécution des shaders.
 // Lancer aussi les vrais matériaux sur un carré de 8 px, sous l'écran
 // d'ouverture ou avant le premier dessin de la rue du quartier.
 const terrain=j.lieu().terrain,plateau=terrain.plateau.g
 let lampes=0;mondeRue.traverseVisible(o=>{if(o.isLight)lampes++})
 if(prepares.get(plateau)?.has(lampes))return
 const parent=plateau.parent,ville=solPort.visible
 const motif=incruster(q),ancien=motif.pierre.parent
 const vue=j.monde.cam
 const ancienTest=peintre.getScissorTest(),zone=peintre.getScissor(new T.Vector4())
 try{
  // Les personnages restent : la lampe du Mage compte dans le programme de chaque matière.
  solPort.visible=false
  habillerObstacles(q,terrain)
  mondeRue.add(plateau,motif.pierre)
  repereGres.value.identity()
  vue.position.set(13,17,14);vue.lookAt(4,0,4)
  vue.aspect=1;vue.fov=52;vue.updateProjectionMatrix()
  const t=peintre.getSize(new T.Vector2())
  peintre.setScissor(Math.max(0,t.x/2-4),Math.max(0,t.y/2-4),8,8)
  peintre.setScissorTest(true)
  peintre.render(sceneCommune,vue)
  if(!prepares.has(plateau))prepares.set(plateau,new Set())
  prepares.get(plateau).add(lampes)
 }finally{
  peintre.setScissor(zone);peintre.setScissorTest(ancienTest)
  parent.add(plateau)
  if(ancien)ancien.add(motif.pierre);else motif.pierre.removeFromParent()
  solPort.visible=ville
 }
}
// Le combat a ses propres lumières : ses matières demandent d'autres programmes que
// la rue. Les préparer d'avance, sinon la première image de la partie et le premier
// usage de chaque effet figent le jeu. À appeler après prendreCorps : la lampe du Mage
// compte. À pied (marche=true), tout se fait en arrière-plan, sans retenir l'image.
let dejaChauffes=new WeakSet(),lampesCombat=-1,tourChauffe=0,preparation=Promise.resolve()
// Une préparation manquée coûte une saccade, jamais un combat.
const facultatif=p=>p.catch(e=>console.warn('Préparation incomplète',e))
async function chaufferCombat(j,q,marche=false){
 const tour=++tourChauffe
 const reserve=j.reserve(),terrain=j.lieu().terrain,plateau=terrain.S
 habillerObstacles(q,terrain)
 // La ville rejoint le plateau pendant la partie : elle change donc de lumières, elle aussi
 const lots=[plateau,mondeRue,personnes,incruster(q).pierre,reserve]
 const commeEnCombat=f=>{
  const avant=sceneCommune.children.map(o=>[o,o.visible]),cible=peintre.getRenderTarget(),brume=sceneCommune.fog
  const parent=airPort.parent,angle=airPort.rotation.y,ombres=peintre.shadowMap.autoUpdate
  const rue=personnes.parent,corps=[personnes,...personnes.children].map(o=>[o,o.visible])
  try{
   for(const [o,v] of etatScene)o.visible=v
   mondeRue.visible=false;sceneCommune.fog=null;sceneCommune.add(airPort,personnes)
   for(const [o] of corps)o.visible=true
   peintre.setRenderTarget(null);peintre.shadowMap.autoUpdate=true
   return f()
  }finally{
   peintre.setRenderTarget(cible);peintre.shadowMap.autoUpdate=ombres;peintre.shadowMap.needsUpdate=true
   sceneCommune.fog=brume;airPort.rotation.y=angle
   if(parent)parent.add(airPort);else airPort.removeFromParent()
   rue.add(personnes);for(const [o,v] of [...avant,...corps])o.visible=v
  }
 }
 // 1. Tout lancer sans attendre : la carte graphique compile en parallèle.
 // compile() ajoute les lampes de l'objet à celles de la scène, où il est déjà : on les lui cache.
 let lampes=0
 const attentes=commeEnCombat(()=>{
  sceneCommune.traverseVisible(o=>{if(o.isLight)lampes++})
  return lots.map(g=>peintre.compileAsync({traverse:f=>g.traverse(f),traverseVisible(){}},j.monde.cam,sceneCommune))
 })
 await Promise.race([Promise.all(attentes),new Promise(ok=>setTimeout(ok,5000))])
 if(tour!==tourChauffe||marche&&(enMontage||defi!==q||trajetPlace||!etatScene.size||!['rue','alerte','menu'].includes(etatRue)))return
 // 2. Dessiner une fois chaque matière sur 8 px : la carte graphique prépare encore un
 // programme à sa première exécution, et les ombres ne se compilent qu'au dessin.
 if(lampes!==lampesCombat){dejaChauffes=new WeakSet();lampesCombat=lampes}
 const forces=[],eteintes=[],habitants=new Set(),ombres=[],nouvelles=new Set()
 personnes.traverse(o=>habitants.add(o))
 for(const g of lots)g.traverse(o=>{
  if(o.isLight&&g===mondeRue&&!habitants.has(o))eteintes.push([o,o.visible])
  const m=[o.material].flat().filter(m=>m&&!dejaChauffes.has(m)&&!nouvelles.has(m));if(!m.length)return
  m.forEach(m=>nouvelles.add(m));forces.push([o,o.frustumCulled,o.visible])
 })
 if(!forces.length)return
 for(const d of [...groupesRue,...hostiles])ombres.push(...d.ombres)
 const essai=peintre.getScissorTest(),zone=peintre.getScissor(new T.Vector4()),t=peintre.getSize(new T.Vector2())
 const groupe=new T.Group()
 try{
  peintre.setScissor(Math.max(0,t.x/2-4),Math.max(0,t.y/2-4),8,8);peintre.setScissorTest(true)
  // La première image d'un combat compte encore les lampes de la ville : on dessine donc la ville juste avant, comme dans le jeu
  peintre.render(sceneCommune,cameraRue)
  commeEnCombat(()=>{
   mondeRue.visible=true;for(const [o] of eteintes)o.visible=false
   for(const [o] of forces){o.frustumCulled=false;o.visible=true}
   for(const o of ombres)o.castShadow=true
   groupe.add(reserve);sceneCommune.add(groupe)
   // Deux images, car la première compte encore les lampes de la précédente.
   for(let i=0;i<2;i++)peintre.render(sceneCommune,j.monde.cam)
  })
  nouvelles.forEach(m=>dejaChauffes.add(m))
 }finally{
  groupe.removeFromParent();for(const [o,v] of eteintes)o.visible=v
  for(const o of ombres)o.castShadow=false
  for(const [o,c,v] of forces){o.frustumCulled=c;o.visible=v}
  peintre.setScissor(zone);peintre.setScissorTest(essai)
 }
}
// Tout ce que la rue montrera, gobelins encore cachés compris. En parallèle, donc plus vite qu'au premier dessin.
async function chaufferRue(j){
 const attentes=[mondeRue,j.reserve()].map(g=>peintre.compileAsync({traverse:f=>g.traverse(f),traverseVisible(){}},cameraRue,sceneCommune))
 await Promise.race([Promise.all(attentes),new Promise(ok=>setTimeout(ok,5000))])
}
async function chaufferInterface(){
 const page=document.documentElement.classList
 const image=()=>new Promise(ok=>{requestAnimationFrame(ok);setTimeout(ok,250)}) // un onglet caché n'a pas d'images
 page.add('chauffe')
 try{for(let i=0;i<8;i++)await image()}finally{page.remove('chauffe')}
}
const calqueRue=document.getElementById('ronde')
// Seules les translations des instances changent. Chaque bloc latéral et
// le noyau porteur montent avec leur dalle. Restaurer les matrices à la fin.
function preparerDalles(t){
 const lots=t.plateau.g.children.filter(o=>o.isInstancedMesh)
 const groupes=lots.slice(0,3).map((obj,k)=>{
  const src=obj.instanceMatrix.array.slice(),cles=[]
  for(let i=0;i<obj.count;i++){
   const j=16*i
   const x=clamp(Math.round(src[j+12]),0,8),z=clamp(Math.round(src[j+14]),0,8)
   cles.push(z*9+x)
  }
  return {obj,src,cles}
 })
 const bases=Array.from({length:81},(_,i)=>t.plateau.haut(i))
 const hist=Array.from({length:81},(_,i)=>{
  const x=i%9,z=(i/9)|0
  return {delai:.095+.18*Math.hypot(x-4,z-4)/5.7+.05*((x*3+z*2)%5)/4,paire:(x+z)%2}
 })
 const eaux=t.plateau.g.children.filter(o=>o.material?.uniforms?.sens).map(o=>[o,o.position.y])
 const correction=new Float32Array(81)
 const hh=Array(81).fill(0)
 return {hh,lever(u,motif){
  for(let p=0;p<81;p++){
   const h=bases[p],{delai,paire}=hist[p],f=clamp((u-delai)/.35,0,1)
   const bascule=(paire?-.143:.134)*Math.sin(f*pi)**2
   correction[p]=t.eau(p)?0:(.007-h)*(1-doux(f))+bascule
   hh[p]=correction[p]+h
  }
  for(const {obj,src,cles} of groupes){
   const b=obj.instanceMatrix.array
   for(let i=0;i<cles.length;i++)b[i*16+13]=src[i*16+13]+correction[cles[i]]
   obj.instanceMatrix.needsUpdate=true
  }
  for(const [p,b] of t.tonneaux){
   const k=doux((u-hist[p].delai-.057)/.29)
   b.o.position.y=b.y+correction[p]-.84*(1-k)
   b.o.visible=k>.045
  }
  for(const [e,y] of eaux)e.position.y=y*doux((u-.17)/.29)
  motif.sceau.position.y=hh[40]-.126
  motif.sceau.visible=u>.184
 },fin(){
  for(const {obj,src} of groupes){obj.instanceMatrix.array.set(src);obj.instanceMatrix.needsUpdate=true}
  for(const [p,b] of t.tonneaux){b.o.position.y=b.y;b.o.visible=true}
  for(const [e,y] of eaux)e.position.y=y
 }}
}
const doux=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// La vue tourne de la rue vers le plateau. S'il y a une terrasse sur le chemin, elle passe au-dessus : la hauteur de tout le trajet est connue avant de partir
const PAS_TRAJET=30
function survolTrajet(m){
 const leve=new Float32Array(PAS_TRAJET+1);if(!relief.debut)return leve
 const vise=new V(),tete=new V()
 for(let i=1;i<PAS_TRAJET;i++){
  const u=i/PAS_TRAJET,c=cadreTrajet(m,u);vise.lerpVectors(m.visee,m.arrivee,doux(u*1.14));tete.copy(vise);tete.y+=.3
  leve[i]=Math.max(0,hauteurLibre(vise,c.angle,c.distance,[tete])-c.elevation)
 }
 // Jamais de marche : au plus .16 par pas, et rien au départ ni à l'arrivée
 for(let i=1;i<PAS_TRAJET;i++)leve[i]=Math.min(leve[i],.16*Math.min(i,PAS_TRAJET-i))
 for(let i=1;i<=PAS_TRAJET;i++)leve[i]=Math.max(leve[i],leve[i-1]-.07)
 for(let i=PAS_TRAJET-1;i>=0;i--)leve[i]=Math.max(leve[i],leve[i+1]-.07)
 for(let i=0;i<=PAS_TRAJET;i++)leve[i]=Math.min(leve[i],.16*Math.min(i,PAS_TRAJET-i))
 return leve
}
function cadreTrajet(m,u){
 const e=doux(u)
 return {angle:m.az+m.arc*e,elevation:m.el+(m.but.el-m.el)*e+.245*Math.sin(pi*e),distance:m.d+(m.but.d*pasSol-m.d)*doux(Math.min(1,u*1.14))}
}
const butsTrajet=Array.from({length:12},()=>new V())
function degagerTrajet(m,dt){
 if(!relief.debut)return
 const p=positionRue;let i=0
 for(const x of [.3,4,7.7])for(const z of [.3,4,7.7])butsTrajet[i++].set(x,.7,z).applyMatrix4(m.site.versVille)
 for(const d of groupesRue){const q=d.pivot.position;butsTrajet[i++].set(q.x,q.y+d.corps.position.y+.9,q.z)}
 chercherProches(m.site.point,78)
 degagerVue(cameraRue.position,butsTrajet,dt,o=>o.y1>Math.min(p.y,m.site.point.y)+.5,null,2.5)
}
function rejoindrePlace(j,but,retour=false){
 const site=parvis[defi],terrain=j.lieu().terrain
 const support=new T.Group()
 support.matrix.copy(site.versVille);support.matrixAutoUpdate=false;mondeRue.add(support)
 const plateau=terrain.plateau.g,parent=plateau.parent
 repereGres.value.copy(site.versCases)
 const motif=incruster(defi)
 habillerObstacles(defi,terrain)
 pierreLocale.value.setHex(teintes[defi]);pierreLointaine.value.setHex(gardes[defi][2])
 support.add(plateau,motif.pierre);support.visible=false
 const sol=preparerDalles(terrain)
 const visee=vuePort.value.clone(),axe=cameraRue.position.clone().sub(visee)
 const arrivee=new V(but.x,but.y,but.z).applyMatrix4(site.versVille)
 const az=Math.atan2(axe.x,axe.z),arc=angleCourt(az,site.angle+but.az)
 const marcheurs=s.units.slice(0,6).map(u=>{
  const i=u.id>>1,d=(u.team?hostiles:groupesRue)[i]
  const cible=terrain.plateau.lieu(u.p).applyMatrix4(site.versVille)
  if(retour&&u.team){
    d.pivot.visible=!!u.hp&&!refuges.has(defi)
    d.pivot.position.copy(guets[defi].places[i])
  }
  const depart=d.pivot.position.clone()
  const face=site.angle+(u.team?-.5:1.04)
  const dx=cible.x-depart.x,dz=cible.z-depart.z,long=Math.hypot(dx,dz)
  return {d,depart,cible,face,cap:d.cap,p:u.p,i,id:u.id,ennemi:u.team,long,course:Math.atan2(dx,dz),seuil:.407+i*.067+(u.team?.049:0)}
 })
 return new Promise(ok=>{
  const fin=()=>{
   sol.fin();motif.sceau.visible=true;motif.sceau.position.y=terrain.plateau.haut(40)-.126
   parent.add(plateau);support.remove(motif.pierre);mondeRue.remove(support)
   coeffCoupe.value.z=0;trajetPlace=null
   if(site.calade)site.calade.visible=retour
   if(retour)for(const d of hostiles)d.pivot.visible=false
   ok()
  }
  trajetPlace={debut:null,site,retour,sol,support,marcheurs,az,arc,el:Math.asin(axe.y/axe.length()),d:axe.length(),visee,arrivee,but,fin,motif,dernier:false}
  trajetPlace.leve=survolTrajet(trajetPlace)
 })
}
function travelling(t,dt){
 const m=trajetPlace
 if(m.debut===null){m.debut=t;m.temps=0}
 // Ne pas sauter d'étape au retour d'un onglet masqué.
 m.temps+=Math.min(83,Math.max(0,t-m.debut));m.debut=t
 const progression=m.court?1:clamp(m.temps/(m.retour?1160:2220),0,1)
 const u=m.u=m.retour?1-progression:progression,e=doux(u)
 const {site,support,sol,marcheurs,but}=m
 if(!support.visible&&u>=.085){
  support.visible=true
  if(site.calade)site.calade.visible=false
  centreCoupe.value.copy(site.point)
  coeffCoupe.value.set(Math.cos(site.angle),-Math.sin(site.angle),1)
 }
 if(support.visible&&u<.085){
  support.visible=false;coeffCoupe.value.z=0
  if(site.calade)site.calade.visible=true
 }
 sol.lever(u,m.motif);m.hauteurs=sol.hh
 if(!m.retour&&u>.198&&!m.clac&&!m.court){Son.fx('fer',.24,.78);m.clac=true}
 for(const a of marcheurs){
  const {d:acteur,depart,cible,seuil,long}=a
  if(!acteur.pivot.visible)continue
  const pas=clamp((u-.038-a.i*.014)/(seuil-.038-a.i*.014),0,1)
  const angle=a.course+(m.retour?pi:0)
  const f=clamp((u-seuil)/.287,0,1),arche=4*f*(1-f)
  // Les plus éloignés courent les premiers mètres. Une détente, un arc de
  // vol, puis un contact sur le relief définitif de leur case.
  const part=clamp(4.85/Math.max(.01,long),.37,1)
  const chemin=(1-part)*pas+part*f
  const pos=depart.clone().lerp(cible,chemin)
  const cote=(a.ennemi?-1:1)*(.44+.15*a.i)*Math.sin(pi*chemin)
  pos.x+=Math.cos(a.course)*cote;pos.z-=Math.sin(a.course)*cote
  const local=pos.clone().applyMatrix4(site.versCases)
  const x=Math.round(local.x),z=Math.round(local.z)
  const sousPied=(x>=0&&x<9&&z>=0&&z<9&&support.visible)?site.point.y+sol.hh[z*9+x]*pasSol:depart.y
  let solY=depart.y+(sousPied-depart.y)*doux(pas*3)
  const hFin=site.point.y+sol.hh[a.p]*pasSol
  if(a.appui===undefined||f===0)a.appui=solY
  const vol=(1-f)*a.appui+hFin*f+arche*(1.15+.134*Math.min(6,long)+a.i*.16)
  pos.y=solY+(hFin-solY)*doux((f-.72)/.28)
  const haut=f<=0||f>=1?0:Math.max(0,vol-pos.y)
  const orient=a.cap+angleCourt(a.cap,angle)*doux(u/.22)
  const finCap=orient+angleCourt(orient,a.face)*doux((f-.48)/.52)
  const pivot=doux((u-.086)/.64)
  acteur.tempsSaut=clamp(.17+.45*(u-seuil)/.287,.01,.89)
  animerMarin(acteur,pos,finCap,pas>0&&pas<1,haut,dt,(a.ennemi?1.33:1.38)+(pasSol-(a.ennemi?1.33:1.38))*pivot,
   u>seuil-.061&&u<seuil+.362?'saut':pas>0&&pas<1?'marche':'repos')
  if(!m.retour&&f>=1&&!a.atterri){
   a.atterri=true
   if(!a.ennemi&&!m.court)Son.fx('pas',.52,1-.063*a.i)
  }
 }
 vuePort.value.lerpVectors(m.visee,m.arrivee,doux(u*1.14))
 const cadre=cadreTrajet(m,u),{angle,distance}=cadre,rang=Math.min(PAS_TRAJET-1,Math.floor(u*PAS_TRAJET))
 const elevation=Math.min(1.4,cadre.elevation+m.leve[rang]+(m.leve[rang+1]-m.leve[rang])*(u*PAS_TRAJET-rang))
 bras.loupe=Math.max(0,bras.loupe-dt*4);loupeVille.value=1.72*doux(bras.loupe)
 cameraRue.fov=54+(but.fov-54)*e;cameraRue.updateProjectionMatrix()
 cameraRue.position.set(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation)).multiplyScalar(distance).add(vuePort.value)
 cameraRue.lookAt(vuePort.value)
 // En portrait le bandeau des actions occupe le bas de l'écran. Ne pas
 // viser ce cadrage décentré avant la réception. Respecter les deux bords
 // du groupe sur l'axe horizontal de la caméra en mouvement.
 if(cameraRue.aspect<1.12 && u>0 && u<1){
  const largeur=clamp((1.12-cameraRue.aspect)/.39,0,1)
  const poids=largeur*doux(u/.22)*doux((1-u)/.21)
  const droite=new V(1,0,0).applyQuaternion(cameraRue.quaternion)
  const arriere=new V(0,0,1).applyQuaternion(cameraRue.quaternion)
  let min=Infinity,max=-Infinity
  const points=marcheurs.filter(a=>a.d.pivot.visible).map(a=>{
    const p=a.d.pivot.position.clone().sub(vuePort.value)
    p.y+=a.d.corps.position.y+1.4
    const x=p.dot(droite)
    min=Math.min(min,x);max=Math.max(max,x)
    return [x,p.dot(arriere)]
  })
  const decalage=(min+max)*.5*poids
  let recul=0
  for(const [x,z] of points){
   const besoin=(Math.abs(x-decalage)+.85)/(.89*cameraRue.aspect*Math.tan(cameraRue.fov*pi/360))
   recul=Math.max(recul,besoin+z-distance)
  }
  vuePort.value.addScaledVector(droite,decalage)
  cameraRue.position.addScaledVector(droite,decalage).addScaledVector(arriere,recul*poids)
 }
 degagerTrajet(m,dt)
 airPort.position.copy(cameraRue.position)
 if(progression>=1)m.dernier=true
}

const refuges=new Set()
let enDanger=-1,immunite=0,defi=8,probleme=null,combatPret=false,sortieArmee=0,retourDiffere=0
let autoriserJeu
const jeuDispo=new Promise(ok=>autoriserJeu=ok)
// Trois positions de départ par quartier. Le camp adverse est en rotation de 180°.
// Les hauteurs, le franchissement et la marée appartiennent au moteur du Gué.
const placements=[
 [27,38,64],[10,37,64],[18,36,54],[2,38,72],[29,9,65],
 [9,38,65],[1,36,73],[9,28,63],[27,38,63]
]
function groupeInitial(q){
 const adversaires=gardes[q].slice(4)
 const bande=equiperBande(adversaires,q),ordre=[0,1,2].flatMap(i=>[equipage[i],bande[i]])
 const partie=Combat.start(tracesCombat[q],ordre.map(h=>h.role),ordre.map(h=>structuredClone(h.kit)))
 for(const u of partie.units){
   const caseDepart=placements[q][u.id>>1]
   u.p=u.team===0?caseDepart:80-caseDepart
 }
 return partie
}
function amorcer(q){
 clearTimeout(timer);Accueil.combat();planned=null;bandeMontee=forceBande();level=bandeMontee.jeu;bots=[0,1];replay=null;paused=false
 s=groupeInitial(q);Reparties.reset(s)
 mode='move';hover=-1;busy=false;render()
}
function placerRepli(){
 const cadre=document.getElementById('round').getBoundingClientRect()
 if(cadre.height)rue('Pause').style.setProperty('--sousRonde',Math.round(cadre.bottom+10)+'px')
}
addEventListener('resize',()=>requestAnimationFrame(placerRepli))
function surprise(q){
 if(etatRue!=='rue'||fenetreRue||probleme)return
 fermerBernard();interrompreClavier()
 oublierVue();jalons.visible=true;defi=q;etatRue='alerte';episode={t:performance.now(),p:positionRue.clone(),demarrage:false,az:pasRue.az,cap:pasRue.cap,marche:pasRue.marche,route:pasRue.route.slice()}
 rue('Attente').hidden=combatPret
 rue('Surtitre').textContent='Embuscade · '+quartiers[q].nom
 rue('TitreCombat').textContent=gardes[q][1];rue('Detail').textContent=gardes[q][0]+' · '+forceBande().nom
 clearTimeout(tMessage);rue('Avis').hidden=true
 rue('HUD').hidden=true;rue('Annonce').hidden=false
 for(const [i,d] of hostiles.entries()){
  d.pivot.visible=true
  const p=guets[q].places[i]
  animerMarin(d,p,Math.atan2(positionRue.x-p.x,positionRue.z-p.z),false,0,0,1.33)
 }
 symboleAlerte();Son.fx('cloche',.40,1.1);Son.phase('alerte',q)
 rue('Passer').hidden=false;episode.court=matchMedia('(prefers-reduced-motion: reduce)').matches
}
function jouerEmbuscade(t,dt){
 const ep=episode,sec=(t-ep.t)/1000,g=guets[defi]
 if(ep.demarrage)return
 for(const [i,d] of hostiles.entries()){
  const p=g.places[i],f=doux(sec/.54)
  const cible=p.clone().addScaledVector(g.u,-(i?1.26:.12)*f)
  if(i)cible.addScaledVector(g.dir,(i===1?-1:1)*.52*f)
  animerMarin(d,cible,Math.atan2(ep.p.x-p.x,ep.p.z-p.z),i>0,0,dt,1.33,i?'marche':'pare')
 }
 if(ep.court||sec>.645){ep.demarrage=true;lancerCombat().catch(souci)}
}
function abreger(){
 if(etatRue!=='alerte')return
 episode.court=true
 if(trajetPlace)trajetPlace.court=true
}
rue('Passer').onclick=abreger
async function lancerCombat(){
 await jeuDispo
 if(probleme||etatRue!=='alerte')return
 const j=window.JEU3D
 await j.montage
 await preparation
 if(etatRue!=='alerte')return
 if(!j.pret||j.monte!==s||!j.lieu()?.terrain.alentours.passage)throw Error('Le damier ne s’est pas installé')
 document.documentElement.classList.add('miseEnPlace')
 etendard.visible=false
 j.monde.taille();j.mesurer()
 j.cam.recadrer()
 const vue=j.cam.viserPlace()
 if(!episode.court)await rejoindrePlace(j,vue)
 rendreCorps();j.lieu().terrain.alentours.passage.installer(defi)
 cadreCommun(false)
 rue('Passer').hidden=true
 Son.phase('combat',defi)
 document.documentElement.classList.remove('miseEnPlace')
 j.monde.retaille=true
 j.cam.recadrer()
 etatRue='partie';visiteActive=false
 document.documentElement.classList.remove('promenade')
 document.querySelector('main').inert=false
 rue('Annonce').hidden=true;rue('Pause').hidden=false
 render();j.monde.taille();j.mesurer();j.cam.viserPlace();j.monde.retaille=false;j.pas(.016);placerRepli()
 document.getElementById('end').blur()
}
let gagnee=false
function fin(resultat,mot=''){
 if(etatRue!=='partie')return
 etatRue='bilan';clearTimeout(timer);planned=null
 const gagne=gagnee=resultat===0;Son.phase('repos',defi)
 const nouveau=gagne&&!refuges.has(defi)
 butinDeVille(nouveau,defi)
 if(gagne){if(!vraieVille)for(const q of lireRefuges())refuges.add(q);refuges.add(defi);garderRefuges()}
 feter(gagne,defi,nouveau)
 rue('Pause').hidden=true
 rue('Issue').textContent=gagne?'Victoire':resultat===2?'Match nul':'Défaite'
 rue('Texte').textContent=gardes[defi][1]
 rue('Bilan').textContent=gagne?butins[defi]:'Ton équipage se regroupe. Tu peux reprendre la route à l’abri des gobelins.'
 rue('Mot').innerHTML=mot;rue('Mot').hidden=!mot
 rue('Resultat').hidden=false;rue('Retour').focus({preventScroll:true})
 retourDiffere=setTimeout(()=>retourRue(gagne),5200)
}
async function retourRue(gagne=false){
 if(etatRue!=='bilan'&&etatRue!=='partie')return
 if(busy||window.JEU3D?.enCours){clearTimeout(retourDiffere);retourDiffere=setTimeout(()=>retourRue(gagne),150);return}
 clearTimeout(retourDiffere);clearTimeout(timer);planned=null;paused=true
 calqueRue.classList.remove('raccord');calqueRue.style.opacity=''
 for(const modal of document.querySelectorAll('dialog[open]'))modal.close()
 rue('Resultat').hidden=rue('Pause').hidden=true
 document.documentElement.classList.add('promenade');document.querySelector('main').inert=true
 cadreCommun(true)
 rendreVille();mondeRue.add(solPort,grandLarge);masqueVille.value=1;niveauVille.value.set(1,0);toutRemettre();eclairerRue(true);soleilAu(positionRue,true)

 positionRue.copy(episode.p);pasRue.az=episode.az;pasRue.v=pasRue.haut=0;pasRue.cap=episode.cap;pasRue.marche=episode.marche;pasRue.route=episode.route.slice();poserElan()
 rue('Annonce').hidden=true;rue('HUD').hidden=true
 etatRue='retour';visiteActive=true;immunite=18;enDanger=-1;rue('Attente').hidden=true;derniereImage=performance.now();sortieArmee=0
 rue('Sortie').textContent='Se replier'
 interrompreClavier();mettreLieu(quartierRue);constaterRisque();tailleEcran()
 const j=window.JEU3D,v=j.monde.vue
 Son.phase('rue',defi)
 prendreCorps()
 for(const a of hostiles)a.pivot.visible=false
 avancerRue(0);viserRue(0,true)
 let finVoyage
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  finVoyage=rejoindrePlace(j,{x:v.c.x,y:v.c.y,z:v.c.z,az:v.az,el:v.el,d:v.d,fov:v.fov},true)
 }
 requestAnimationFrame(cadreRue)
 if(finVoyage)await finVoyage
 // Réinitialiser la partie et les effets éventuels avant une autre alerte.
 try{await preparerRonde(defi)}catch(e){return reprendreRue(e)}
 avancerRue(0);viserRue(0,true)
 etatRue='rue';rue('HUD').hidden=false;derniereImage=performance.now()
 messageRue(gagne?(refuges.size===9?'Les neuf quartiers sont libres !':butins[defi]):'Retour dans la rue · 18 m de répit')
}
rue('Sortie').onclick=()=>{
 if(sortieArmee>performance.now()){retourRue();return}
 sortieArmee=performance.now()+3600;rue('Sortie').textContent='Confirmer le repli ?'
 setTimeout(()=>{if(sortieArmee<=performance.now())rue('Sortie').textContent='Se replier'},3700)
}
rue('Retour').onclick=()=>retourRue(gagnee)
function souci(e){
 document.documentElement.classList.remove('miseEnPlace')
 probleme=String(e?.message||e);console.error(e);autoriserJeu()
 if(etatRue==='alerte'){
  rue('Annonce').hidden=true;rue('HUD').hidden=false;etatRue='rue'
  hostiles.forEach(a=>a.pivot.visible=false)
 }
 messageRue('Combat indisponible · '+probleme,12000)
}


async function reprendreRue(e){
 if(etatRue==='reprise')return
 console.warn('Rétablissement du poste',dernierPoste,e)
 etatRue='reprise';interrompreClavier()
 rue('Reessayer').hidden=true
 rue('Annonce').hidden=rue('Pause').hidden=rue('HUD').hidden=true
 const point=positionRue.clone(),cap=pasRue.cap
 try{
  await preparerRonde(dernierPoste)
  probleme=null;immunite=Math.max(immunite,4)
  positionRue.copy(point);pasRue.cap=cap
  avancerRue(0);viserRue(0,true);mettreLieu(quartierRue)
  etatRue='rue';rue('HUD').hidden=false
  derniereImage=performance.now()
  messageRue('Chargement interrompu. Ton équipe est de retour dans la rue.',4500)
 }catch(erreur){
  probleme=erreur.message
  etatRue='indisponible'
  rue('Reessayer').hidden=false
  messageRue('Vérifie que le jeu est entièrement extrait.',12000)
 }
}
rue('Reessayer').onclick=()=>reprendreRue(new Error('Nouvel essai'))

// V36 : nos heros en relief marchent dans la rue, et le joueur choisit son equipe de trois.
// Les figurines d'origine restent la, invisibles : elles portent la position, l'ombre et le trajet vers le plateau.
const CLASSES=[[0,'Archer'],[1,'Chevalier'],[2,'Druide'],[3,'Mage'],[4,'Assassin'],[5,'Invocateur'],[7,'Bastion'],[8,'Horloger'],[9,'Flambeur'],[10,'Corsaire'],[11,'Alchimiste'],[12,'Barde'],[13,'Berserker'],[14,'Artilleur'],[15,'Oracle']]
const nomClasse=r=>CLASSES.find(c=>c[0]===r)[1],CLE_EQUIPE='brise-lames.v36.equipe',CLE_EQUIPAGE='brise-lames.v36.equipage'
// Un hasard rejouable : la meme bande porte le meme equipement tant qu'elle n'est pas battue.
const hasardFixe=n=>()=>{n=n+0x6D2B79F5|0;let v=Math.imul(n^n>>>15,1|n);v=v+Math.imul(v^v>>>7,61|v)^v;return((v^v>>>14)>>>0)/4294967296}
const equipageValide=l=>{try{if(l.length!==3)return false;Combat.duel(0,[l,l]);return !l.some(h=>h.role===5&&h.kit.spells[2]&&!Combat.hasSummon(h.kit))}catch{return false}}
let equipage=null,equipe=[10,1,3],atelierOuvert=false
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
let bandeMontee=null // la force de celle qui attend en ce moment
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

async function changerEquipage(choix){
 const precedent=equipage
 if(!equipageValide(choix))return messageRue("Équipe invalide")
 equipage=structuredClone(choix);equipe=equipage.map(h=>h.role)
 try{
  await preparerRonde(quartierMonte)
  if(!vraieVille)garderCle(CLE_EQUIPAGE,JSON.stringify(equipage)) // pas pendant un essai du mode debug
  messageRue('Équipe prête · '+equipe.map(nomClasse).join(' · '))
 }catch(e){
  equipage=precedent;equipe=precedent.map(h=>h.role)
  await preparerRonde(quartierMonte)
  messageRue("Équipe précédente restaurée")
 }finally{avancerRue(0);surveiller(0,0)}
}
function choisirEquipe(){
 if(etatRue!=='rue'||fenetreRue||!combatPret||enMontage)return
 fenetreRue=atelierOuvert=true;interrompreClavier()
 window.atelier(false,0,{equipe:equipage,rendre:l=>changerEquipage(l).catch(souci)})
 document.getElementById('modal').addEventListener('close',()=>{fenetreRue=atelierOuvert=false;interrompreClavier();toileRue.focus({preventScroll:true})},{once:true})
}
rue('Equipe').onclick=choisirEquipe

let tMessage=0,prochainRadar=0
function messageRue(phrase,duree=2950){
 rue('Avis').classList.remove('sortieQuai')
 clearTimeout(tMessage);rue('Avis').textContent=phrase;rue('Avis').hidden=false
 tMessage=setTimeout(()=>rue('Avis').hidden=true,duree)
}
function mettreLieu(q){
 if(q!==quartierRue&&etatRue==='rue'&&!vol&&!emergence)annoncerLieu(q)
 if(q!==quartierRue&&etatRue==='rue'&&!mouvementReduit.matches)rue('Lieu').animate([{transform:'none'},{transform:'scale(1.09)',filter:'brightness(1.4)',offset:.35},{transform:'none'}],{duration:620,easing:'ease-out'})
 quartierRue=q
 rue('Nom').textContent=quartiers[q].nom
 rue('Score').textContent=refuges.size+' / 9'
 constaterRisque()
}
function constaterRisque(){
 const alerte=enDanger>=0&&!refuges.has(enDanger)&&!immunite
 const texte=immunite?'Répit · '+Math.ceil(immunite)+' m':alerte?'Guetteur tout proche':refuges.has(quartierRue)?'Quartier libéré':'Rue tranquille'
 const v=rue('Danger');v.classList.toggle('risque',!!alerte)
 if(v.lastElementChild.textContent!==texte)v.lastElementChild.textContent=texte
}
const crayon=rue('Radar').getContext('2d')
function radarRue(t){
 if(groupesRue.length!==3)return
 if(t<prochainRadar)return
 prochainRadar=t+65
 const c=crayon,a=pasRue.az,k=3.31,p=positionRue
 const pt=b=>[(Math.cos(a)*(b.x-p.x)-Math.sin(a)*(b.z-p.z))*k,(Math.sin(a)*(b.x-p.x)+Math.cos(a)*(b.z-p.z))*k]
 c.save();c.setTransform(1,0,0,1,168,168)
 c.fillStyle='#e3c688';c.fillRect(-168,-168,336,336)
 c.lineCap=c.lineJoin='round'
 for(let i=0;i<3;i++){
  c.strokeStyle=['#d3ae69','#8a5a2b','#fff3d2'][i]
  for(const e of edges){
   if(Math.hypot(graph[e.a].p.x-p.x,graph[e.a].p.z-p.z)>83)continue
   c.lineWidth=i===0?e.w*7+46:i===1?e.w*7+6:e.w*6.45
   c.beginPath();c.moveTo(...pt(graph[e.a].p));c.lineTo(...pt(graph[e.b].p));c.stroke()
  }
 }
 for(const v of origines){
  c.fillStyle='#fff3d2';c.beginPath();c.arc(...pt(v),v===origines[8]?58:28,0,pi*2);c.fill()
 }
 c.save();c.rotate(a)
 for(const o of monde.lots){
   if(Math.abs(o.p.x-p.x)>64||Math.abs(o.p.z-p.z)>64)continue
   c.save();c.translate((o.p.x-p.x)*k,(o.p.z-p.z)*k);c.rotate(-o.a)
   c.fillStyle='#5a2c13';c.fillRect(-o.w*k/2,-o.d*k/2,o.w*k,o.d*k)
   c.fillStyle='#c08a4e';c.fillRect(-o.w*k/2+2,-o.d*k/2+2,o.w*k-4,o.d*k-4)
   c.restore()
 }
 c.restore()
 for(const g of guets){
  if(refuges.has(g.q)||immunite||g.centre.distanceTo(p)>37)continue
  const xy=pt(g.oeil)
  const bout=g.oeil.clone().addScaledVector(g.dir,porteeVue)
  c.beginPath();c.moveTo(...xy)
  for(const s of [-1,1])c.lineTo(...pt(bout.clone().addScaledVector(g.u,penteVue*porteeVue*s)))
  c.closePath();c.fillStyle='#fe712c91';c.fill();c.strokeStyle='#7d260e';c.lineWidth=2;c.stroke()
  c.fillStyle='#b03214';c.beginPath();c.arc(...xy,7,0,2*pi);c.fill();c.strokeStyle='#fff4c4';c.stroke()
 }
 // L'adresse du 48, dans le même repère que les guetteurs.
 const [tx,tz]=pt(repere48)
 if(Math.hypot(tx,tz)<151){
  c.save();c.beginPath();c.arc(tx,tz,19,0,2*pi);c.fillStyle='#a3321b';c.fill()
  c.lineWidth=3;c.strokeStyle='#2b1408';c.stroke();c.fillStyle='#fff3d2'
  c.textAlign='center';c.font='bold 22px Georgia';c.fillText('48',tx,tz+7);c.restore()
 }
 dessinerPort(c,pt)
 for(let i=2;i>=1;i--){
  c.beginPath();c.arc(...pt(groupesRue[i].pivot.position),5,0,pi*2);c.fillStyle='#14616c';c.fill()
 }
 c.fillStyle='#a3321b';c.strokeStyle='#fff8e4';c.lineWidth=4
 c.beginPath();c.moveTo(0,-17);c.lineTo(13,13);c.lineTo(0,8);c.lineTo(-13,13);c.closePath();c.fill();c.stroke()
 c.save();c.rotate(a);c.translate(0,-141);c.rotate(-a);c.fillStyle='#2b1408';c.beginPath();c.arc(0,0,18,0,2*pi);c.fill();c.fillStyle='#ffdfa0';c.font='bold 23px Georgia';c.textAlign='center';c.fillText('N',0,8);c.restore()
 c.restore()
}
function fermerPanneau(){rue('Masque').hidden=true;rue('Panneau').scrollTop=0;fenetreRue=false;interrompreClavier();toileRue.focus({preventScroll:true})}
async function voyage(q){
 if(survolVille||enMontage)return
 const but=pointLocal(q,q===8?-3.2:-2.3)||pointLocal(q,0),u=sensLieu(q)
 try{
  await survoler(but,Math.atan2(-u.x,-u.z),async (pret,encore)=>{
   if(q!==8)await chargerLot('rue'+q)
   await bandesArrivees();if(!encore())return
   await preparerRonde(q,true);departQuartier(q);pret()
  })
  etatRue='rue';surveiller(0,0);Son.phase('rue',q)
 }catch(e){return reprendreRue(e)}
 if(!annoncerLieu(q))messageRue(quartiers[q].lieu+' · '+(refuges.has(q)?'Quartier libéré':gardes[q][1]),1950)
}
function ouvrirPanneau(aide=false){
 if(etatRue!=='rue'||enMontage)return
 finirPerte();fenetreRue=true;interrompreClavier()
 rue('Masque').hidden=false;rue('Titre').textContent=aide?'En route':'Les neuf quartiers'
 rue('Collection').hidden=aide;rue('Collection').open=false;if(!aide)presenterCollection()
 rue('Acces48').hidden=aide;rue('AccesGrue').hidden=aide;rue('Liste').hidden=aide;rue('Instructions').hidden=!aide
 if(aide)return
 const l=rue('Liste');l.replaceChildren()
 const p=document.createElement('p');p.textContent=equipe.map(nomClasse).join(' · ')+'  —  '+refuges.size+'/9 quartiers libérés';l.append(p)
 for(const q of [8,0,1,2,3,4,5,6,7]){
  const b=document.createElement('button');b.type='button'
  b.innerHTML='<i style="background:#'+gardes[q][2].toString(16).padStart(6,'0')+'">'+(q===8?'✦':q+1)+'</i><span><b>'+quartiers[q].nom+'</b><small>'+gardes[q][0]+'</small></span>'+(q===8?'<kbd class="toucheLieu">9</kbd>':'')+'<em>'+(refuges.has(q)?'Libéré':q===quartierRue?'Ici':'›')+'</em>'
  b.querySelector('small').textContent=['Le Gué des runes','Les Îles de givre','La Faille ardente'][tracesCombat[q]];b.onclick=()=>voyage(q);l.append(b)
  if(q===quartierRue&&Bureau.actif)b.focus({preventScroll:true})
 }
}
rue('Bernard').onclick=e=>{e.currentTarget.blur();ouvrirBernard()}
rue('Plan').onclick=()=>ouvrirPanneau()
rue('Aide').onclick=()=>ouvrirPanneau(true)
rue('Fermer').onclick=fermerPanneau
rue('Masque').onclick=e=>{if(e.target===rue('Masque'))fermerPanneau()}
document.addEventListener('keydown',e=>{
 if(!visiteActive||e.ctrlKey||e.altKey||e.metaKey)return
 if(document.getElementById('modal').open)return
 e.stopImmediatePropagation()
 const k=e.key.toLowerCase()
 if(k==='tab'||/^f\d/.test(k))return
 if(emergence){if(k==='enter'&&e.target===passerIntro)return;e.preventDefault();if(!e.repeat&&['escape',' ','enter'].includes(k))passerEmergence();return}
 if(etatRue==='seuil'||etatRue==='taverne')return touche48(e,k)
 if(k==='f'&&!e.repeat&&etatRue==='rue'&&!fenetreRue&&devant48()){e.preventDefault();entrer48();return}
 if(etatRue==='grue'){
   if(k==='enter'&&e.target.tagName==='BUTTON')return
   e.preventDefault();if(!e.repeat)toucheGrue(k,e.code)
   return
 }
 if(k==='f'&&etatRue==='rue'&&!fenetreRue&&!e.repeat&&!rue('Embarquer').hidden){e.preventDefault();embarquer();return}
 if(k==='f'&&etatRue==='rue'&&!fenetreRue&&!e.repeat&&!rue('Sonner').hidden){e.preventDefault();sonnerBernard();return}
 if(etatRue==='alerte'&&['escape',' ','enter'].includes(k)){e.preventDefault();abreger();return}
 if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return
 if(e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return
 e.preventDefault()
 if(etatRue==='menu'){if(menuPort.classList.contains('titre')){if(!e.repeat&&!/^(f\d+|control|shift|alt|meta|tab)$/.test(k)){e.preventDefault();commencer()}return}
  if(k==='escape'){if(!menuPort.classList.contains('racine'))menuRacine()}else Bureau.fleches(k,menuPort);return}
 if(fenetreRue&&!e.repeat&&raccourciCarte(k,e.code))return
 if(fenetreRue&&Bureau.fleches(k,rue('Panneau')))return
 if(k==='escape'){if(e.repeat)return;if(fenetreRue)fermerPanneau();else if(OUVERT_BERNARD())fermerBernard();else if(vol)poserVol();else ouvrirMenu();return}
 if(k==='e'&&!e.repeat){choisirEquipe();return}
 if((k==='m'||k==='h')&&!e.repeat){const aide=k==='h',ouvert=fenetreRue&&rue('Liste').hidden===aide;if(fenetreRue)fermerPanneau();if(!ouvert)ouvrirPanneau(aide);return}
 if(k==='n'&&!e.repeat){rue('Son').click();return}
 if(k==='o'&&!e.repeat&&etatRue==='rue'&&!fenetreRue){reglerImage();return}
 if(fenetreRue||etatRue!=='rue')return
 if(k==='b'&&!e.repeat){if(OUVERT_BERNARD())fermerBernard();else ouvrirBernard();return}
 if(vueColosse)return
 if(k==='v'&&!e.repeat&&(vol||window.Debug?.ouvert)){basculerVol();return}
 if(k==='r'){pasRue.az=pasRue.cap+pi;pasRue.inclinaison=.30;pasRue.portee=7.95}
 if(k===' '&&!e.repeat)sauterPort()
 if(k==='g'&&!e.repeat)faireGeste()
 touchesRue.add(k)
},true)
document.addEventListener('keyup',e=>{touchesRue.delete(e.key.toLowerCase());if(visiteActive)e.stopImmediatePropagation()},true)
addEventListener('blur',interrompreClavier)
toileRue.oncontextmenu=e=>e.preventDefault()
toileRue.onpointerdown=e=>{
 if(!e.isPrimary||fenetreRue||!(etatRue==='rue'||etatRue==='taverne'||etatRue==='grue'&&!enGalerie()))return
 glisse=0;if(Bureau.prise())return
 toileRue.setPointerCapture(e.pointerId);appuiRue=[e.clientX,e.clientY,e.pointerId]
}
toileRue.onpointermove=e=>{
 if(!appuiRue||appuiRue[2]!==e.pointerId)return
 glisse+=Math.hypot(e.clientX-appuiRue[0],e.clientY-appuiRue[1])
 if(etatRue==='grue'){
    levage.az+=(e.clientX-appuiRue[0])*.0059
    levage.el=clamp(levage.el+(e.clientY-appuiRue[1])*.0044,-.92,1.09)
    appuiRue=[e.clientX,e.clientY,e.pointerId]
    return
 }
 if(vueColosse)tournerColosse(e.clientX-appuiRue[0],e.clientY-appuiRue[1])
 else regarder(e.clientX-appuiRue[0],e.clientY-appuiRue[1])
 appuiRue=[e.clientX,e.clientY,e.pointerId]
}
toileRue.onlostpointercapture=()=>appuiRue=null
toileRue.onwheel=e=>{if(!visiteActive)return;e.preventDefault()
 if(vueColosse){vueColosse.main=true;vueColosse.zoom=clamp(vueColosse.zoom*Math.exp(e.deltaY*.0007),.4,1.6);return}
 if(etatRue==='seuil')return
 if(etatRue==='taverne'){visite48.arrivee=null;visite48.recul=clamp(visite48.recul*Math.exp(e.deltaY*.00087),2.1,5.25);return}
 if(etatRue==='grue'){levage.zoom=clamp(levage.zoom*Math.exp(-e.deltaY*.00071),.51,2.4);return}pasRue.portee=clamp(pasRue.portee*Math.exp(e.deltaY*.00069),4.3,15)}
const pad=rue('Stick')
function manette(e){
 const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,k=Math.max(32,Math.hypot(dx,dy))
 mancheRue.x=dx/k;mancheRue.y=dy/k;mancheRue.fond=Math.hypot(dx,dy)>30
 pad.firstElementChild.style.transform='translate('+dx/k*31+'px,'+dy/k*31+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.actif=e.pointerId;manette(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))manette(e)}
pad.onlostpointercapture=()=>{pad.actif=null;mancheRue.x=mancheRue.y=0;pad.firstElementChild.style.transform='none'}
rue('Bond').onpointerdown=e=>{elan.doigt=true;try{rue('Bond').setPointerCapture(e.pointerId)}catch{}sauterPort()}
rue('Bond').onpointerup=rue('Bond').onpointercancel=rue('Bond').onlostpointercapture=lacherSaut


// V37.6 : le confort au clavier et à la souris, en ville et dans la taverne.
// La taille de l'interface, la prise de la souris et les réglages sont dans jeu/bureau.js.
const fenetreJeu=document.getElementById('modal')
const vueLibre=()=>(etatRue==='rue'&&!fenetreRue&&!vueColosse&&!emergence||etatRue==='taverne')&&!fenetreJeu.open
function regarder(dx,dy){
 if(drone)return viserDrone(dx,dy)
 savoir('souris',(Math.abs(dx)+Math.abs(dy))*.0059/2.4)
 if(etatRue==='taverne')return tourner48(dx,dy)
 pasRue.az-=dx*.0059
 pasRue.inclinaison=clamp(pasRue.inclinaison+dy*.0044,.069,1.22)
}
// Appelé à chaque image : une fenêtre, le menu, la grue ou un combat rendent la souris, la promenade la reprend
const entreDeux=new Set(['seuil','trajet','retour','reprise'])
function suivreSouris(){
 if(vueLibre()){if(!window.Debug?.ouvert&&!OUVERT_BERNARD())Bureau.reprendre(toileRue)} // le panneau de debug a besoin du curseur
 else if(!entreDeux.has(etatRue))Bureau.rendre()
}
let glisse=0
toileRue.addEventListener('click',e=>{if(e.pointerType!=='touch'&&!e.button&&glisse<6&&vueLibre()&&!OUVERT_BERNARD())Bureau.prendre(toileRue)})
document.addEventListener('mousemove',e=>{if(Bureau.prise()&&vueLibre())regarder(...Bureau.deplacement(e))})
function direSouris(){
 const mot=Bureau.prise()?'<kbd>Échap</kbd> Rendre la souris':Bureau.libre?'<kbd>Clic</kbd> Tourner à la souris':'Glisser pour tourner'
 for(const n of ['Cam','Cam48'])if(rue(n).innerHTML!==mot)rue(n).innerHTML=mot
}
addEventListener('souris',direSouris);direSouris()

// ---------- la barre des touches : chaque geste réussi s'éteint, et la barre se réduit quand les quatre sont connus
const CLE_GESTES='brise-lames.gestes.1',acquis={marche:0,course:0,saut:0,souris:0}
try{for(const n of JSON.parse(localStorage.getItem(CLE_GESTES)||'[]'))if(n in acquis)acquis[n]=1}catch{}
function montrerAcquis(){
 for(const n in acquis)document.querySelector('#rueGuide [data-geste='+n+']').classList.toggle('su',acquis[n]>=1)
 rue('Guide').classList.toggle('connue',Object.values(acquis).every(k=>k>=1))
}
function savoir(n,part){
 if(acquis[n]>=1)return
 acquis[n]+=part;if(acquis[n]<1)return
 montrerAcquis()
 try{localStorage.setItem(CLE_GESTES,JSON.stringify(Object.keys(acquis).filter(k=>acquis[k]>=1)))}catch{}
}
montrerAcquis()

// ---------- le bois des boutons
document.addEventListener('click',e=>{if(!enMontage&&e.target.closest?.('button,summary')?.closest('#ronde,#menuPort,#rueResultat,#modal'))bruitRue('bois',.6)},true)
document.addEventListener('focusin',e=>{if(e.target.closest?.('#menuPanneaux,#rueListe')&&e.target.matches(':focus-visible'))bruitRue('bois',.22,1.5)})

// ---------- dans la carte : 1 à 8 pour un quartier, 9 pour le Fanal, T pour la taverne, G pour la grue
function raccourciCarte(k,code){
 if(rue('Liste').hidden)return false
 const n=/^(?:Digit|Numpad)([1-9])$/.exec(code)?.[1]
 if(n)voyage(n==='9'?8:n-1)
 else if(k==='t')rue('Acces48').click()
 else if(k==='g')rue('AccesGrue').click()
 else return false
 return true
}

// V36 : la bulle « Ton objectif », toujours a l'ecran en ville, avec une fleche vers les gobelins les plus proches.
let minuterieBut=null,objectifVu='',objectifReplie=false
const bulleObjectif=rue('Objectif'),auDoigt=matchMedia('(pointer:coarse)')
function plierObjectif(oui,manuel=false){
 clearTimeout(minuterieBut)
 if(!manuel&&!oui&&matchMedia("(pointer:coarse)").matches)minuterieBut=setTimeout(()=>{if(etatRue==="rue"&&!fenetreRue&&!refuges.has(quartierRue))plierObjectif(true)},9000)
 objectifReplie=oui;bulleObjectif.classList.toggle('replie',oui);rue('ObjectifPlier').textContent=oui?'Objectif':'×';rue('ObjectifPlier').setAttribute('aria-label',oui?'Afficher ton objectif':'Réduire ton objectif')}
function suivreObjectif(){
 if(!combatPret||etatRue!=='rue')return
 const q=quartierRue,n=refuges.size,libre=refuges.has(q)
 let zone=null,loin=1e9
 if(!libre)for(const z of guets)if(z.q===q){const d=Math.max(0,Math.hypot(z.p.x-positionRue.x,z.p.z-positionRue.z));if(d<loin){loin=d;zone=z}}
 const etat=[q,n,libre,loin<1,auDoigt.matches].join()
 if(etat!==objectifVu){
  if(objectifVu&&objectifVu.split(',')[1]!==String(n))plierObjectif(false)
  objectifVu=etat
  const tout=n===9
  rue('ObjectifTitre').textContent=tout?'Toute la ville est libre !':libre?'Quartier libéré !':'Chasse les gobelins'
  rue('ObjectifTexte').textContent=tout?'Bravo, les neuf bandes sont parties.':libre?'Choisis le quartier suivant sur la carte.':loin<1?'Passe devant le guetteur pour défier sa bande.':'Suis la flèche et passe devant le guetteur.'+(auDoigt.matches&&!n?' Avance avec le joystick.':'')
  rue('ObjectifCarte').hidden=!libre||tout
  rue('ObjectifFleche').hidden=!zone||loin<1
  rue('ObjectifCompte').textContent=n+' / 9 quartiers libres'+(n?' · '+n+' objet'+(n>1?'s':''):'')
 }
 if(zone&&loin>=1){
  const v=new V();cameraRue.getWorldDirection(v);const x=zone.p.x-positionRue.x,z=zone.p.z-positionRue.z
  rue('ObjectifPointe').style.transform='rotate('+Math.atan2(-x*v.z+z*v.x,x*v.x+z*v.z)+'rad)'
  rue('ObjectifDistance').textContent=Math.max(1,Math.round(loin))+' m'
 }
}
setInterval(suivreObjectif,150)
rue('ObjectifPlier').onclick=()=>plierObjectif(!objectifReplie,true)
rue('ObjectifCarte').onclick=()=>ouvrirPanneau()

// Le menu principal. Depuis la V38 : l’écran-titre avec Bernard en 3D (titre.js), puis un parchemin qui se déroule.
const CLE_REFUGES='brise-lames.v36.refuges'
const menuPort=document.getElementById('menuPort'),filmPort=document.getElementById('filmPort')
const lireCle=k=>{try{return localStorage.getItem(k)}catch{return null}},garderCle=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
const lireRefuges=()=>{try{return JSON.parse(lireCle(CLE_REFUGES)||'[]').filter(q=>Number.isInteger(q)&&q>=0&&q<9)}catch{return []}}
for(const q of lireRefuges())refuges.add(q)
// Un essai du mode debug reste en mémoire : il n'est jamais enregistré
const garderRefuges=()=>{if(!vraieVille)garderCle(CLE_REFUGES,JSON.stringify([...refuges]))}
// Un quartier libéré dans un autre onglet l'est aussi ici
addEventListener('storage',e=>{
 if(e.key!==CLE_REFUGES)return
 if(vraieVille){vraieVille=lireRefuges();return}
 refuges.clear();for(const q of lireRefuges())refuges.add(q)
 if(etatRue==='rue')mettreLieu(quartierRue)
})
// Sur un téléphone, Bernard en 3D pèserait trop lourd : le menu garde la ville vue de loin
const cadreMenu={cible:[-20,197,0],r:332,az:1.47,el:.235,fov:46}
let accueilli=false,filmOuvert=false,filmSuite=null,retourVue=null,sonLance=false,allerMenu=null
function lancerSon(){sonLance=true;Son.start()}
for(const n of ['pointerdown','keydown'])addEventListener(n,()=>{if(!sonLance&&accueilli&&!filmOuvert&&!menuPort.classList.contains('titre'))lancerSon()},true)
function viserMenu(t,dt=.016){
 const titre=enTitre();if(titre&&viserMenu.avant===false&&!allerMenu)allerMenu={t:0,duree:1.9,p:cameraRue.position.clone(),q:cameraRue.quaternion.clone(),fov:cameraRue.fov}
 viserMenu.avant=titre
 if(titre){
  if(!toileLarge.visible&&cameraRue.far<2000)lointain(true)
  sceneCommune.fog=null;viserTitre(t,dt)
  // Depuis la rue, la caméra recule jusqu'au large au lieu de sauter
  const a=allerMenu;if(a){a.t+=dt;const k=clamp(a.t/a.duree,0,1),e=k*k*(3-2*k);_v.copy(cameraRue.position);cameraRue.position.lerpVectors(a.p,_v,e);cameraRue.position.y+=60*Math.sin(pi*e);_q9.copy(cameraRue.quaternion);cameraRue.quaternion.slerpQuaternions(a.q,_q9,e);cameraRue.fov=a.fov+(cameraRue.fov-a.fov)*e;if(k===1)allerMenu=null;montrerToile(clamp(k*2.2,0,1),dt)}
  else montrerToile(1,dt)
  cameraRue.updateProjectionMatrix();cameraRue.updateMatrixWorld();airPort.position.copy(cameraRue.position);return
 }
 const c=cadreMenu,calme=matchMedia('(prefers-reduced-motion: reduce)').matches,k=calme?0:t*.001
 const etroit=cameraRue.aspect<1,az=c.az+.11*Math.sin(k*.09),el=c.el+.025*Math.sin(k*.13),r=c.r*(etroit?1.45:1)
 const v=new V(...c.cible)
 cameraRue.position.set(v.x+r*Math.cos(el)*Math.sin(az),v.y+r*Math.sin(el),v.z+r*Math.cos(el)*Math.cos(az))
 cameraRue.fov=c.fov;cameraRue.updateProjectionMatrix();cameraRue.lookAt(v)
 resterDehors(cameraRue)
 // Les panneaux occupent la gauche : on decale la ville vers la droite.
 if(etroit)cameraRue.clearViewOffset();else{const L=toileRue.clientWidth,A=toileRue.clientHeight;cameraRue.setViewOffset(L,A,-L*.13,0,L,A)}
 airPort.position.copy(cameraRue.position)
}
const _q9=new T.Quaternion()
function brumeMenu(oui){sceneCommune.fog=oui?new T.Fog(0x9edce4,220,650):null}
// Du menu a la rue, la camera descend au lieu de sauter.
// La caméra n'a plus de trajet en cours. Une arrivée du grand large coupée en route se range d'abord : portée de vue, aplats, commandes
function oublierVue(){
 const loin=retourVue?.loin;retourVue=null;sceneCommune.fog=null
 if(loin){montrerToile(0);lointain(false)}
}
function glisserVersRue(){
 if(!retourVue)return
 retourVue.t0??=performance.now()
 const k=clamp((performance.now()-retourVue.t0)/(retourVue.duree||1700),0,1),e=k*k*(3-2*k)
 const p=cameraRue.position.clone(),q=cameraRue.quaternion.clone()
 cameraRue.position.lerpVectors(retourVue.p,p,e);if(retourVue.haut)cameraRue.position.y+=retourVue.haut*Math.sin(pi*e);cameraRue.quaternion.slerpQuaternions(retourVue.q,q,e)
 cameraRue.fov=retourVue.fov+(cameraRue.fov-retourVue.fov)*e;cameraRue.updateProjectionMatrix()
 airPort.position.copy(cameraRue.position)
 if(retourVue.loin)montrerToile(clamp((.96-e)*2.4,0,1),.016)
 if(k===1){sceneCommune.fog=null;if(retourVue.loin){montrerToile(0);lointain(false);jalons.visible=true;viserRue(0,true)}retourVue=null}else if(sceneCommune.fog){sceneCommune.fog.near=220+200*e;sceneCommune.fog.far=650+350*e}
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
 crabe:'<circle cx="16" cy="8" r="5"/><circle cx="32" cy="8" r="5"/><path d="M17 13v8M31 13v8M9 31c0-7 6-10 15-10s15 3 15 10-6 10-15 10S9 38 9 31zM9 28 3 21M39 28l6-7M11 37l-7 6M37 37l7 6"/>',
 retour:'<path d="M20 9 6 24l14 15M7 24h35"/>',
 refaire:'<path d="M40 20A17 17 0 1 0 41 29M41 8v13H28"/>'
}
const icone=n=>'<svg class="embleme" viewBox="0 0 48 48" aria-hidden="true">'+DESSINS[n]+'</svg>'
const PINCE='<svg class="pince" viewBox="0 0 76 64" aria-hidden="true"><g stroke="#2b1408" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path fill="#d9532b" d="M4 26q20-24 44-20 18 3 25 17-13-3-20 3 9 2 18 12-22 22-46 14Q8 47 4 26z"/><path fill="none" stroke-width="4" d="M53 26q-10-2-20 3"/></g><path d="M16 22q12-12 26-10" fill="none" stroke="#ffb08a" stroke-width="5" stroke-linecap="round"/></svg>'
function panneaux(titre,liste,retour){
 const nav=document.getElementById('menuPanneaux');nav.replaceChildren()
 document.getElementById('menuRubrique').textContent=titre||'';document.getElementById('menuRubrique').hidden=!titre
 menuPort.classList.toggle('racine',!titre)
 const tout=retour?[...liste,{nom:'Retour',dessin:'retour',faire:retour,petit:true}]:liste,avant=menuPort.classList.contains('ouvert')?nav.parentElement.offsetHeight:0
 tout.forEach((p,i)=>{
  const b=document.createElement('button');b.type='button';b.className='panneau'+(p.petit?' petit':'')+(p.or?' or':'')
  b.innerHTML=PINCE+icone(p.dessin)+'<span class="mots"><b></b><small></small></span>'
  b.querySelector('b').textContent=p.nom;const s=b.querySelector('small');if(p.detail)s.textContent=p.detail;else s.remove()
  b.onclick=()=>p.faire(b);nav.append(b)
 })
 derouler(avant)
 nav.querySelector('button').focus({preventScroll:true})
}
// Le parchemin se déroule : le rouleau du bas descend, la feuille apparaît derrière lui, puis chaque ligne s'écrit
function derouler(avant){
 menuPort.classList.add('ouvert')
 if(mouvementReduit.matches||menuPort.hidden)return
 const f=menuPort.querySelector('.feuillet'),bas=menuPort.querySelector('.rouleau.bas'),H=f.offsetHeight,d=Math.max(0,H-avant),temps=avant?230:620,courbe=avant?'cubic-bezier(.3,.9,.4,1)':'cubic-bezier(.35,.1,.2,1)'
 f.animate([{clipPath:`inset(-20px -40px ${d}px)`},{clipPath:'inset(-20px -40px -20px)'}],{duration:temps,easing:courbe})
 bas.animate([{transform:`translateY(${avant-H}px)`},{transform:'none'}],{duration:temps,easing:courbe})
 f.querySelectorAll('.panneau').forEach((b,i)=>b.animate([{opacity:0,transform:'translateX(-16px)'},{opacity:1,transform:'none'}],{duration:240,delay:(avant?20:230)+i*(avant?22:62),easing:'ease-out',fill:'backwards'}))
 if(sonLance)bruitRue('parchemin',avant?.35:.8,avant?1.35:1)
}
const versDuel=mode=>{location.href='duel.html#'+mode}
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
  {nom:n&&n<9?'Continuer':'Chasse aux gobelins',detail:n===9?'Tous les quartiers sont libres':n?n+(n>1?' quartiers libérés':' quartier libéré')+' sur 9':'Libère les neuf quartiers de la ville',dessin:'ville',faire:commencerAventure,or:true},
  {nom:'Duel',detail:'Contre l’ordinateur, trois cartes',dessin:'duel',faire:()=>versDuel('solo')},
  {nom:'Apprendre à jouer',detail:'Quelques minutes, pas à pas',dessin:'livre',faire:()=>versDuel('tuto')}]
 if(n)l.push({nom:'Recommencer',detail:'Réinitialise les quartiers et la collection',dessin:'refaire',faire(b){
  const s=b.querySelector('small');if(!b.classList.contains('sur')){b.classList.add('sur');s.textContent='Clique encore pour confirmer';return}
  refuges.clear();garderRefuges();mettreLieu(8);departQuartier(8);immunite=0;preparerRonde(8).then(()=>{avancerRue(0);surveiller(0,0)}).catch(souci);menuSolo()}})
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
  {nom:'Bernard',detail:'Ses mouvements, et ce que la ville en sent',dessin:'crabe',faire:()=>{partirEnVille(true);ouvrirBernard();if(!petiteMachine)montrerColosse(true)}},
  {nom:'Plein écran',dessin:'ecran',faire:()=>PleinEcran.basculer()},
  petiteMachine?FILM:{nom:'Revoir',detail:'Le film, l’introduction',dessin:'film',faire:()=>panneaux('Revoir',[FILM,{nom:'L’introduction',detail:'Bernard sort de l’eau',dessin:'crabe',faire:emerger}],menuOptions)}
 ],menuRacine)
}
const FILM={nom:'Le film',detail:'Bernard, avant la ville',dessin:'film',faire:()=>jouerFilm(()=>{menuPort.hidden=false})}
function signalerBug(){
 Accueil.avis()
 const m=document.getElementById('modal');m.querySelector('h2').textContent='Signaler un bug'
 m.querySelector('p').textContent='Dis ce qui s’est passé, et ce que tu faisais juste avant.'
 document.getElementById('avisPlus').textContent='Version : '+Accueil.version+', menu\nÉcran : '+innerWidth+' × '+innerHeight+'\nQuartiers libérés : '+refuges.size+' / 9\nÉquipe : '+equipe.map(nomClasse).join(', ')+(probleme?'\nProblème relevé : '+probleme:'')+(window.Debug?'\n'+Debug.resume():'')
}

// ---------- ouvrir, fermer
function ouvrirMenu(suite=menuRacine){
 if(enMontage||fenetreRue||survolVille||etatRue!=='rue'&&etatRue!=='menu')return
 if(etatRue==='rue'){quitterRue();allerMenu=accueilli&&colosse.pret&&!mouvementReduit.matches&&patrouille.pret?{t:0,duree:1.9,p:cameraRue.position.clone(),q:cameraRue.quaternion.clone(),fov:cameraRue.fov}:null}
 cameraRue.far=1000;portArriere.visible=false;rue('Embarquer').hidden=true;etatRue='menu';oublierVue();jalons.visible=false;interrompreClavier();oublierParchemin();cadreTitre.droite=0
 if(!enTitre())brumeMenu(true)
 rue('HUD').hidden=true;rue('Avis').hidden=true;jalons.visible=false;menuPort.hidden=false;menuPort.classList.remove('part','ouvert','titre')
 suite?.()
}
// La première touche : le son peut démarrer, le titre se range et le parchemin se déroule
function commencer(){
 if(!menuPort.classList.contains('titre'))return
 menuPort.classList.remove('titre');lancerSon();vigiePort.cligner?.(1,.5);bruitRue('bois',.8);menuRacine()
}
document.getElementById('menuAppui').onclick=commencer
menuPort.addEventListener('pointerdown',e=>{if(menuPort.classList.contains('titre')&&!e.target.closest('#menuAppui'))commencer()})
// ---------- le volet : une vague monte, cache tout le temps qu'il faut, puis redescend
const voletVague=document.getElementById('voletVague')
let voletEnCours=false,apresVolet=null
async function volet(pendant){
 if(mouvementReduit.matches||voletEnCours||!patrouille.pret){await pendant();return}
 voletEnCours=true;voletVague.hidden=false;const o={duration:520,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'}
 if(sonLance)bruitRue('eau',.8,1.1)
 try{
  await voletVague.animate([{transform:'translateY(104%)'},{transform:'translateY(-24%)'}],o).finished
  await pendant();await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
 }finally{
  voletVague.animate([{transform:'translateY(-24%)'},{transform:'translateY(104%)'}],{...o,duration:640}).finished.then(()=>{voletVague.hidden=true;voletEnCours=false;for(const a of voletVague.getAnimations())a.cancel();const f=apresVolet;apresVolet=null;f?.()})
 }
}
const CLE_INTRO='brise-lames.intro.v38'
// direct : sans l'introduction (retour d'un duel, adresse d'un lieu précis)
function partirEnVille(direct=false){
 if(enMontage)return
 // Un clic pendant que la vague redescend n'est pas perdu : on part dès qu'elle est passée
 if(voletEnCours){apresVolet=()=>{if(etatRue==='menu')partirEnVille(direct)};return}
 // L'introduction : la première fois, puis à chaque nouvelle partie
 if(!direct&&emergencePossible()&&(!refuges.size||!lireCle(CLE_INTRO)))return emerger()
 entrerEnVille()
}
function entrerEnVille(){
 const loin=enTitre()&&toileLarge.visible
 retourVue={p:cameraRue.position.clone(),q:cameraRue.quaternion.clone(),fov:cameraRue.fov,loin,duree:loin?2300:1700,haut:loin?34:0}
 cameraRue.clearViewOffset();allerMenu=null
 Son.phase('rue',quartierRue);menuPort.classList.add('part');setTimeout(()=>{if(etatRue!=='menu')menuPort.hidden=true},290);etatRue='rue';jalons.visible=!loin;rue('HUD').hidden=false
 viserRue(0,true);constaterRisque();mettreLieu(quartierRue)
 if(mouvementReduit.matches){oublierVue();jalons.visible=true;viserRue(0,true)}
 toileRue.focus({preventScroll:true})
 plierObjectif(false);suivreObjectif()
}
function jouerFilm(suite,mode='jeu'){
 filmSuite=suite;filmOuvert=true;menuPort.hidden=true;Son.suspendre()
 const f=document.createElement('iframe');f.allow='autoplay; fullscreen';f.title='Bernard, avant la ville';f.src='film/film.html#'+mode
 // Le film annonce qu'il est là. Sinon, un bouton à nous permet de continuer, et au bout de douze secondes la partie commence sans lui
 const b=document.createElement('button');b.type='button';b.id='filmPasser';b.textContent='Continuer sans le film';b.hidden=true;b.onclick=()=>finirFilm(false)
 filmPort.replaceChildren(f,b);filmPort.hidden=false;f.onload=()=>f.focus()
 filmLa=false;filmAttente=[setTimeout(()=>{b.hidden=false},2500),setTimeout(()=>finirFilm(false),12000)]
}
let filmLa=false,filmAttente=[]
function finirFilm(vu){
 if(!filmOuvert)return
 filmAttente.forEach(clearTimeout);filmOuvert=false;filmPort.hidden=true;filmPort.replaceChildren()
 if(vu)garderCle('brise-lames.film.vu','1')
 const f=filmSuite;filmSuite=null;lancerSon();f?.()
 if(!menuPort.hidden)menuPort.querySelector('button')?.focus({preventScroll:true})
}
addEventListener('keydown',e=>{if(filmOuvert&&!filmLa&&e.key==='Escape')finirFilm(false)})
addEventListener('message',e=>{
 if(!filmOuvert||e.source!==filmPort.firstChild?.contentWindow)return
 if(e.data==='film-pret'){filmLa=true;filmAttente.forEach(clearTimeout);const b=document.getElementById('filmPasser');if(b)b.hidden=true}
 if(e.data==='film-fini')finirFilm(true)
})
function rejoindreFacade(lieu){
 const [x,z,az]=lieu,h=arrivee(x,z)
 if(!h)return
 positionRue.set(x,h.y,z);pasRue.cap=az+Math.PI;pasRue.az=az
 pasRue.inclinaison=.18;pasRue.portee=9.7;pasRue.route=[]
 for(let i=0;i<56;i++){
  const d=i*.087,t=arrivee(x+d*Math.sin(az),z+d*Math.cos(az))
  if(t)pasRue.route.push({p:new V(t.x,t.y,t.z),dist:-d,h:0,cap:pasRue.cap})
 }
 avancerRue(0);viserRue(0,true);guetter(0)
}
// Le chargement est fini. Une adresse précise (#ville, #48…) mène droit à cet endroit, #menu (le retour d'un duel) droit au menu
const VISITES={'#48':[64.47,13.2,Math.PI/2],'#mairie':[94.65,13.24,-Math.PI/2],'#etal':[96.9,13.26,-Math.PI/2],'#puits':[77,-12.97,.106]}
const allerDroit=()=>!!VISITES[location.hash]||location.hash==='#ville'
function accueillir(){
 if(accueilli)return
 const c=rue('Chargement'),enVille=allerDroit(),visite=VISITES[location.hash],retour=location.hash==='#menu'
 ouvrirMenu(null);accueilli=true
 if(location.hash==='#48')placerAu48();else if(visite)rejoindreFacade(visite)
 if(enVille||retour)try{history.replaceState(null,'',location.pathname)}catch{}
 if(enVille){viserMenu(performance.now());c.hidden=true;partirEnVille(true);return}
 // La vague qui cache l'écran de chargement découvre Bernard, pour de vrai cette fois
 const montrer=()=>{c.hidden=true;if(retour)menuRacine();else{menuPort.classList.add('titre');document.getElementById('menuAppui').focus({preventScroll:true})}}
 patrouille.pret=true;volet(montrer)
}
// L'aventure commence : le film la toute première fois, puis Bernard sort de l'eau
function commencerAventure(){
 if(lireCle('brise-lames.film.vu')||refuges.size)return partirEnVille()
 jouerFilm(()=>partirEnVille())
}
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

// Port-à-Faux • Le Grand Mouflage. Mètres, Y vertical. X regarde la mer.
// Chaque sous-ensemble a un pivot propre. Même définition pour la page et Blender.
function construirePonton(T,kit,figurine,visite=false) {
 const {box,cyl,forme,barre,faces,boule,groupe,fusion,V}=kit
 const pi=Math.PI,tau=2*pi,sides=[-1,1],sin=Math.sin,cos=Math.cos
 const fer=0x20364a,nuit=0x112539,fonte=0x355568,peint=0x096980,sarcelle=0x149a9a,bleu=0x167897
 const miel=0xe79a49,bois=0x99502b,noix=0x552d27,bois2=0xbd6a32,bois3=0xd4813b
 const or=0xffbb39,cuivre=0xc46722,paille=0xffdb79,sel=0xfff0cc,rouge=0xdc4130,brique=0x983023,corde=0xc99856,pierre=0xe0b278
 const boisT=[bois2,bois3,0xe89d50,0xd38742,0xcb7731,0xdf9441],pierres=[0xbc784d,0xda9a62,0xcf8655,0xb77455,0xd0945d,0xe6a765]
 const root=new T.Group();root.name='Le port suspendu'
 let liste=[],mouvements=[],pieces={}
 function piece(nom,p=root,x=0,h=0,z=0,mvt=''){
  let o=groupe(p,x,h,z);o.name=nom;liste.push(o);pieces[nom]=o
  if(mvt){o.userData.axe=mvt;mouvements.push(o)}
  return o
 }
 const axe=(p,x,y,z,r,d,col,dir='z',n=16,r2=r)=>{
  const o=forme(p,new T.CylinderGeometry(r2,r,d,n),col,x,y,z)
  if(dir=='z')o.rotation.x=pi/2;if(dir=='x')o.rotation.z=-pi/2;return o
 }
 const cer=(p,x,y,z,r,e,c,dir='z',n=28)=>{
  const o=forme(p,new T.TorusGeometry(r,e,7,n),c,x,y,z)
  if(dir=='x')o.rotation.y=pi/2;if(dir=='y')o.rotation.x=pi/2;return o
 }
 function poutre(p,a,b,l,h,c){
  const A=V(...a),B=V(...b),d=B.clone().sub(A),C=A.lerp(B,.5)
  let o=box(p,C.x,C.y,C.z,l,d.length(),h,c);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
 }
 function lien(p,a,b,r,c){return barre(p,V(...a),V(...b),r,c)}
 function nappe(p,a,b,c,d,k){return faces(p,[a,b,c,a,c,d],k)}
 function rivet(p,x,y,z,dir='z',r=.082){axe(p,x,y,z,r,.085,or,dir,6)}
 function lanterne(p,x,y,z,s=1){
  let g=groupe(p,x,y,z);g.scale.setScalar(s)
  axe(g,0,0,0,.189,.423,0xffd24d,'y',6,.216)
  for(let k=0;k<6;k++)lien(g,[.189*sin(k*pi/3),-.22,.189*cos(k*pi/3)],[.219*sin(k*pi/3),.22,.219*cos(k*pi/3)],.018,fer)
  for(let d of sides)axe(g,0,.23*d,0,.249,.077,fer,'y',6)
  axe(g,0,.339,0,.288,.177,peint,'y',6,.063);cer(g,0,.47,0,.087,.018,or)
 }
 function drapeau(p,x,y,z,s=1){
  const g=groupe(p,x,y,z);g.scale.setScalar(s);axe(g,0,1.44,0,.052,3.0,fer,'y');boule(g,0,3.04,0,.119,.149,.119,or)
  for(let i=0;i<8;i++){
   const P=(u,v)=>[u*1.89,2.85-.12*u+.124*sin(6*u)-v*(.83-.25*u),.21*sin(u*7)]
   let a=i/8,b=(i+1)/8,c=i==1?sel:or
   if(i==7)faces(g,[P(a,0),P(b,0),P(a,.5),P(a,1),P(a,.5),P(b,1)],c)
   else nappe(g,P(a,0),P(b,0),P(b,1),P(a,1),c)
  }
 }
 function garde(p,a,b,h=1.05,n=1,ton=peint,croix=true){
  let [x,y,z]=a,[X,Y,Z]=b
  function P(u,v){return [x+(X-x)*u,y+(Y-y)*u+v,z+(Z-z)*u]}
  for(let i=0;i<=n;i++){let [u,v,w]=P(i/n,0)
   box(p,u,v+h*.506,w,.125,h*1.053,.125,ton)
   box(p,u,v+.13,w,.193,.26,.193,fer);box(p,u,v+h+.061,w,.176,.088,.176,or)}
  for(let l of [h,.184])poutre(p,P(0,l),P(1,l),.102,.102,l==h?miel:ton)
  for(let i=0;i<n;i++)for(let d of sides){
    const u=i/n,v=(i+1)/n
    if(croix)poutre(p,P(u,d>0?.2:h-.04),P(v,d>0?h-.04:.2),.069,.069,ton)
    else lien(p,P(u,d>0?.44:.75),P(v,d>0?.44:.75),.03,corde)
  }
 }
 function caisse(p,x,y,z,w=1,h=.9,d=.9,angle=0){
  let g=groupe(p,x,y,z,angle);g.scale.set(w,h,d)
  box(g,0,.496,0,.94,.93,.95,noix)
  for(let j=0;j<5;j++){
   let l=(j-2)*.182
   box(g,l,.967,0,.177,.045,.944,boisT[j])
   for(let s of sides){box(g,.466*s,.48,l,.026,.87,.177,boisT[(j+3)%6]);box(g,l,.48,.466*s,.174,.86,.025,boisT[j])}
  }
  for(let s of sides){
   for(let r of sides){
    box(g,.45*s,.5,r*.45,.1,1,.1,miel)
    box(g,0,.5+r*.444,.47*s,1,.106,.08,miel);box(g,.47*s,.5+r*.444,0,.08,.105,1,miel)
    for(let b of [.08,.92])rivet(g,.486*s,b,r*.44,'x',.025)
   }
   poutre(g,[s*.484,.092,-.414],[s*.484,.9,.414],.067,.105,miel)
   poutre(g,[-.39,.092,s*.485],[.39,.9,s*.485],.094,.068,miel)
  }
 }
 function fut(p,x,y,z,s=1){
  const g=groupe(p,x,y,z);g.scale.setScalar(s)
  const R=[.374,.446,.462,.442,.375]
  for(let i=0;i<14;i++){
   let pt=(j,k)=>[R[j]*sin(tau*(i+k)/14),j*.273,R[j]*cos(tau*(i+k)/14)]
   for(let j=0;j<4;j++)nappe(g,pt(j,0),pt(j,.999),pt(j+1,.999),pt(j+1,0),boisT[i%5])
  }
  axe(g,0,1.088,0,.375,.047,miel,'y',14)
  for(let [h,r] of [[.073,.404],[.31,.463],[.801,.463],[1.025,.41]])axe(g,0,h,0,r,.067,fer,'y',14)
  cyl(g,.13,1.117,0,.046,.026,noix)
 }
 function personne(p,nom,x,y,z,angle,taille,i){
  const o=figurine(T,nom,i),h=new T.Box3().setFromObject(o,true).max.y;o.scale.multiplyScalar(taille/h);o.position.set(x,y,z);o.rotation.y=angle;p.add(o)
 }
 function engrenage(g,r,n,e){
  const pas=tau/n,l=r*pas,te=l*.281
  function point(i,t,rr,s){let a=pas*(i+t);return [rr*cos(a),rr*sin(a),s*e*.5]}
  for(let i=0;i<n;i++){
   let k=0
   for(let [a,ra,b,rb] of [[-.5,r-te,-.32,r-te],[-.32,r-te,-.191,r+te],[-.191,r+te,.191,r+te],[.191,r+te,.32,r-te],[.32,r-te,.5,r-te]]){
    for(let s of sides){
     nappe(g,point(i,a,.78*r,s),point(i,a,ra,s),point(i,b,rb,s),point(i,b,.78*r,s),k==2?paille:or)
    }
    nappe(g,point(i,a,ra,-1),point(i,b,rb,-1),point(i,b,rb,1),point(i,a,ra,1),[cuivre,cuivre,miel,cuivre,cuivre][k++])
   }
   nappe(g,point(i,-.5,.78*r,1),point(i,.5,.78*r,1),point(i,.5,.78*r,-1),point(i,-.5,.78*r,-1),cuivre)
  }
  for(let s of sides){
   cer(g,0,0,e*s*.5,r*.825,r*.035,cuivre,'z',n*2);cer(g,0,0,e*s*.504,r*.855,r*.023,paille,'z',n*2)
   axe(g,0,0,s*e*.63,r*.221,e*.4,or,'z');axe(g,0,0,s*e*.86,r*.147,e*.174,fer,'z',8)
   axe(g,0,0,s*e*.99,r*.086,e*.155,paille,'z',6)
  }
  for(let i=0;i<(n>20?10:6);i++){
   const a=tau*i/(n>20?10:6),gg=groupe(g);gg.rotation.z=a
   box(gg,r*.45,0,0,r*.76,r*.112,e*.71,cuivre)
   for(let s of sides){
    box(gg,r*.476,0,e*.344*s,r*.64,r*.074,e*.19,or)
    if(r>1)rivet(gg,r*.76,0,s*e*.454,'z',.066)
   }
  }
  axe(g,0,0,0,r*.267,e*1.15,cuivre,'z')
 }
 const ancrage=piece('01 • Assise haute')
 const passerelle=piece('02 • Palier des voyageurs')
 const grue=piece('03 • Doubles fleches')
 const tambour=piece('04 • Arbre et deux tambours',root,-3.38,4.91,0,'treuil')
 const roue=piece('05 • Couronne 36 dents',tambour,0,0,-6.91)
 const pinion=piece('06 • Pignon 12 dents',root,-5.663,3.431,-6.91,'pignon')
 const ph=piece('07 • Coffre de frein')
 const soute=piece('08 • Grotte aux ballots')
 const reserve=piece('09 • Reserve du magasin')
 const marches=piece('10 • Escalier de la Forge')
 const p=piece('11 • Pont mobile',root,0,0,0,'pont')
 const cabine=piece('12 • Toit des passagers',p)
 const occupants=piece('13 • Traversees',p)
 const fret=piece('14 • Chariot a malt',p,0,0,0,'fret')
 const barque=piece('15 • La Belle de Lillers',root,8.996,-170,0)
 const voile=piece('16 • Mats et greement',barque)
 const rive=piece('17 • Appontage',barque)
 const marchepied=piece('18 • Bavette vers la barque',p,5.79,.087,-2.62,'bavette')
 const bavette=piece('23 • Rampe des tonneaux',p,5.791,.087,2.879,'bavette')
 const verrou=piece('24 • Barriere des voyageurs',p,.069,0,-2.61,'verrou')
 const filet=piece('25 • Filet de la soute',p,.073,0,2.86,'verrou')
 const rampe=piece('26 • Barriere du magasin',root,-.35,0,2.858,'verrou')
 const portillon=piece('19 • Garde du palier',root,-.26,0,-3.87,'portillon')
 const seuil=piece('20 • Pont de service',root,-.26,0,2.87,'seuil')
 // Infrastructure portée seulement par la lèvre du manteau.
 for(let z of [-6.25,-2.07,2.07,6.25]){
  box(ancrage,-5.16,-.85,z,10.15,.84,.57,noix)
  box(ancrage,-3.37,-.76,z,6.53,.39,.61,bois2)
  poutre(ancrage,[-10.25,-8.6,z],[-.77,-.94,z],.66,.61,bois)
  poutre(ancrage,[-7.62,-1.05,z],[-4.67,-4.04,z],.44,.49,bois3)
  // Intersections mesurées de chaque jambe avec la paroi des Parvis.
  const [ax,ay]=({'-6.25':[-6.416,-5.502],'-2.07':[-3.703,-3.310],'2.07':[-2.685,-2.488],'6.25':[-4.504,-3.957]})[z]
  const cale=groupe(ancrage,ax,ay,z)
  boule(cale,-.314,0,0,1.035,1.507,1.164,0x985e3a)
  for(let k=0;k<8;k++){
   let a=tau*k/8
   boule(cale,.103,.921*sin(a),.69*cos(a),.422,.614,.468,pierres[(k+2)%6])
  }
  box(cale,.344,.17,0,.834,2.184,1.757,0xad6f4a)
  box(cale,.731,.297,0,.32,1.901,1.574,fer)
  box(cale,.925,.297,0,.112,1.73,1.425,peint)
  for(let u of sides)for(let v of sides){
    axe(cale,.984,.295+u*.653,v*.529,.142,.077,noix,'x',10)
    rivet(cale,1.052,.295+u*.653,v*.529,'x',.114)
  }
  box(cale,1.01,.426,0,.373,.173,.89,cuivre)
  for(let [x,y] of [[-.86,-1.1],[-3.61,-.87]]){
   box(ancrage,x,y,z,.97,.99,.739,fonte)
   for(let s of sides)for(let k of [-.24,.24])rivet(ancrage,x+k,y,z+s*.374)
  }
 }
 // Doublure sombre entre les traverses sous les jours de 12 mm du plancher.
 box(ancrage,-4.17,-.135,0,8.05,.17,13.245,noix)
 for(let i=0;i<26;i++){
  const z=(i-12.5)*.51
  box(ancrage,-4.17,-.172,z,8.05,.34,.498,boisT[(i*7)%6])
  for(let x of [-.38,-3,-5])rivet(ancrage,x,0,z,'y',.044)
 }
 box(ancrage,-.335,-.474,0,.354,.482,13.43,peint)
 for(let z of [-6.19,-.28,6.19]){
  box(ancrage,-.258,-.456,z,.3,.681,.47,fonte)
  rivet(ancrage,-.076,-.464,z,'x')
 }
 for(let z of [1.95,3.79]){
  box(ancrage,-5.48,.036,z,10.58,.075,.137,fer)
  box(ancrage,-5.48,.068,z,10.59,.014,.069,0xffcf82)
 }
 garde(passerelle,[-.55,0,-.18],[-5.95,0,-.18],1.04,3)
 for(let [z1,z2] of [[-5.84,-3.93],[-1.28,-.2],[-.14,1.37],[4.32,5.89]])garde(passerelle,[-.26,0,z1],[-.26,0,z2])
 for(let [g,d] of [[portillon,2.55],[seuil,2.82]]){
  if(g===portillon)garde(g,[0,0,0],[0,0,d],1.02,2,rouge)
  else{
   box(g,.201,.025,0,.412,.047,d,bois2)
   for(let z of [-.92,.92])box(g,.201,.059,z,.413,.032,.138,fer)
   // Deux platelages sur la même commande de seuil. Le second couvre les 14,85 cm à franchir à pied.
   box(g,.201,.021,-5.47,.412,.042,2.312,peint)
   for(let i=0;i<11;i++)box(g,.198,.047,-5.47+(i-5)*.198,.348,.012,.034,fonte)
   for(let x of [.03,.376])box(g,x,.044,-5.47,.043,.013,2.315,or)
   for(let z of [-6.53,-5.47,-4.41,0,-1.265,1.265])axe(g,.015,.037,z,.037,.17,or,'z',10)
  }
 }
 // Chanfreins peints et clous le long des nez de poutre.
 for(let z of [-6.25,6.25]){
  for(let i=0;i<5;i++){
   let x=-.56-i*1.013
   box(ancrage,x,-.485,z,.85,.138,.714,or)
   rivet(ancrage,x,-.742,z+.35*Math.sign(z))
  }
 }
 // Machines de tête, arbres et traction.
 engrenage(roue,2.04,36,.418);engrenage(pinion,.68,12,.357)
 axe(tambour,0,0,0,.282,13.52,fonte,'z',20)
 axe(ph,-5.653,3.437,-5.51,.153,2.7,fer)
 for(let s of sides){
  const z=6.245*s
  for(let x of [-5.66,-1.32]){
   box(grue,x,2.51,z,.526,5.27,.55,noix);box(grue,x,2.75,z,.39,5.26,.594,bois2)
   for(let h of [.3,1.35,4.4,5.04]){
    box(grue,x,h,z,.658,h==.3?.8:.266,.659,fonte);rivet(grue,x,h,z+.336*s)
   }
  }
  if(s>0)poutre(grue,[-5.65,.6,z],[-1.29,4.9,z],.31,.38,bois)
  if(s>0)poutre(grue,[-1.29,.6,z],[-5.65,4.9,z],.295,.33,bois3)
  box(grue,-3.34,4.24,z,5.31,.422,.624,bois)
  box(grue,-3.38,4.95,z,1.12,1.16,.711,fonte)
  axe(grue,-3.38,4.91,z,.498,.914,cuivre)
  if(s>0)axe(tambour,0,0,6.793,.315,.296,or,'z',8)
  for(let h of [5.006,6.205]){
   box(grue,-.058,h,z,11.86,.284,.455,noix)
   
   box(grue,-.058,h,z,11.865,.161,.481,bois3)
  }
  for(let i=0;i<12;i++){
   let x=-5.78+.949*i
   poutre(grue,[x,5.07+(i%2)*1.12,z],[x+.949,6.19-(i%2)*1.12,z],.194,.266,i%2?bois2:miel)
   for(let h of [5.006,6.205])rivet(grue,x,h,z+.247*s,'z',.055)
  }
  for(let x of [-5.67,-1.35,5.25]){
   box(grue,x,5.58,z,.42,1.62,.532,fonte)
   for(let h of [5.006,6.205])rivet(grue,x,h,z+.279*s)
  }
  drapeau(grue,-5.65,6.17,z,.79)
  lanterne(grue,-.68,4.41,z,.99)
  lien(grue,[-.68,4.83,z],[-.68,5.04,z],.036,fer)
  axe(tambour,0,0,s*4.33,1.018,3.223,noix,'z',36)
  for(let k of [2.67,4.33,5.99]){
   axe(tambour,0,0,k*s,1.229,.115,fonte,'z',32)
   cer(tambour,0,0,k*s,1.195,.065,cuivre)
  }
  for(let i=0;i<32;i++)cer(tambour,0,0,s*(2.76+i*.101),1.054,.058,i%4==0?0xb67c39:corde,'z',32)
  for(let [j,x,zs] of [[0,.265,5.12],[1,5.525,5.718]]){
   const fz=s*zs,xp=x-.426,yp=5.584
   const poulie=piece('21 • Renvoi '+(s>0?'N':'S')+(j+1),root,xp,yp,fz,'revoi')
   axe(grue,xp,yp,s*(6.26+zs)/2,.138,6.57-zs,fer)
   axe(poulie,0,0,0,.414,.2,cuivre)
   for(let k of sides){
    axe(poulie,0,0,.105*k,.49,.088,fer,'z',24)
    axe(poulie,0,0,.166*k,.358,.048,or,'z',20)
    axe(poulie,0,0,.203*k,.162,.065,fonte,'z',8)
    for(let i=0;i<3;i++)rivet(poulie,.254*cos(i*tau/3),.254*sin(i*tau/3),k*.185,'z',.044)
   }
   const entree=j?fz:3.74*s
   lien(grue,[-3.38,6.01,entree],[xp,6.01,fz],.053,corde)
   for(let i=0;i<8;i++){const c=k=>[xp+.426*sin(k*pi/16),yp+.426*cos(k*pi/16),fz];lien(grue,c(i),c(i+1),.053,corde)}
   const brin=piece('22 • Garant '+(s>0?'N':'S')+(j+1),root,x,yp,fz,'cordage')
   axe(brin,0,-.5,0,.053,1,corde,'y',8)
   box(p,x,.074,fz,.359,.41,.37,fonte)
   cer(p,x,.374,fz,.185,.056,or)
   axe(p,x,.623,fz,.09,.207,cuivre,'y',10)
  }
 }
 box(ph,-5.63,2.91,-6.28,1.257,1.49,.916,peint)
 for(let y of [2.207,3.674])box(ph,-5.63,y,-6.28,1.375,.119,.966,or)
 // Dalles, planches, défenses et compartiments.
 for(let i=0;i<20;i++){
  let x=.145+.29*i
  box(p,x,-.126,0,.283,.247,12,boisT[(i*17)%6])
  for(let z of [-5.76,-.28,.28,5.76])rivet(p,x,-.019,z,'y',.033)
 }
 for(let x of [.165,2.9,5.635]){
  box(p,x,-.425,0,.301,.453,12.24,noix)
  box(p,x,-.399,0,.352,.211,12.28,peint)
 }
 for(let s of sides){
  box(p,2.9,-.395,5.925*s,5.965,.542,.281,fonte)
  for(let x of [.28,2.92,5.501]){
   box(p,x,-.289,5.974*s,.34,.69,.314,peint)
   for(let h of [-.128,-.418])rivet(p,x,h,6.143*s)
  }
  garde(p,[.51,0,s*5.826],[5.265,0,s*5.826],1.06,3)
 }
 for(let z of [-5.67,-.337,.337,5.67])for(let x of [0.178,5.624]){
  box(p,x,-.385,z,.41,.628,.52,fonte);rivet(p,x<1?-.036:5.842,-.357,z,'x')
 }
 for(let x of [.113,5.69])for(let [z0,z1] of [[-5.81,-3.907],[-1.311,1.328],[4.316,5.44]])garde(p,[x,0,z0],[x,0,z1],1.042,2)
 garde(p,[.186,0,.032],[5.63,0,.032],1.073,3)
 for(let z of [-4.47,-.975,.961,4.732]){
  lien(p,[5.7,.748,z],[5.967,-.18,z],.039,corde);boule(p,5.969,-.295,z,.214,.433,.214,corde)
  for(let h of [-.445,-.311,-.163])cer(p,5.969,h,z,.18,.036,noix,'y',12)
 }
 for(let z of [1.95,3.79])box(p,2.874,.0375,z,5.75,.075,.14,fer)
 for(let z of [-1.17,-4.17])for(let x of [1.248,4.648]){
   axe(cabine,x,1.27,z,.081,2.56,peint,'y',10)
   axe(cabine,x,.267,z,.113,.534,cuivre,'y',8)
   boule(cabine,x,2.638,z,.118,.139,.118,or)
 }
 for(let z of [-4.14,-1.21]){
  box(cabine,2.956,.457,z,2.91,.132,.52,bois3)
  for(let x of [1.875,4.042])box(cabine,x,.221,z,.14,.459,.43,fer)
 }
 for(let i=0;i<9;i++){
  let z=-4.425+i*.39,c=i%2?sel:sarcelle
  function pt(j,v){let a=(j/12-.5)*pi*.78;return [2.95+2.18*sin(a),1.965+1.191*cos(a),z+v*.39]}
  for(let j=0;j<12;j++)nappe(cabine,pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),c)
  for(let j of [0,12]){
   const bas=u=>[pt(j,u)[0],pt(j,u)[1]-.14-.136*sin(u*pi),pt(j,u)[2]]
   for(let k=0;k<4;k++)nappe(cabine,pt(j,k*.25),pt(j,k*.25+.25),bas(k*.25+.25),bas(k*.25),c)
  }
  if(i==0||i==8)for(let k=0;k<12;k++)lien(cabine,pt(k,i==0?0:1),pt(k+1,i==0?0:1),.042,or)
 }
 for(let j=0;j<6;j++)box(marchepied,.088+.16*j,0,0,.153,.088,2.21,boisT[j])
 for(let z of [-1.03,1.03])box(marchepied,.48,-.043,z,.989,.091,.086,or)
 for(let j=0;j<6;j++)box(bavette,.088+.16*j,0,0,.153,.102,2.785,boisT[(j+1)%6])
 for(let z of [-.92,.92])box(bavette,.48,.036,z,1.005,.047,.162,fonte)
 for(let g of [verrou,filet,rampe]){
  const L=g===verrou?1.205:1.415
  for(let s of sides){
   for(let j=0;j<4;j++){
    const pt=t=>[0,.862-.117*(1-t*t),L*s*t]
    lien(g,pt(j/4),pt((j+1)/4),.038,j%2?sel:rouge)
   }
  }
  cer(g,0,.74,0,.076,.022,or,'x',9)
 }
 // Wagonnet à essieux, dans l'axe du passage.
 box(fret,2.72,.637,2.87,3.91,.227,2.57,noix)
 for(let x of [1.34,4.085]){
   axe(fret,x,.361,2.87,.083,2.513,fonte)
   for(let z of [1.95,3.79]){axe(fret,x,.361,z,.286,.179,fer);axe(fret,x,.361,z,.165,.197,cuivre)}
 }
 for(let z of [1.64,4.1]){
   box(fret,2.72,.831,z,3.883,.352,.138,bois3)
   for(let x of [1.103,2.72,4.36])box(fret,x,.81,z,.11,.456,.161,peint)
 }
 const colis=piece('50 • Paletée de la Belle de Lillers',fret)
 caisse(colis,1.614,.747,2.275,1.401,1.186,1.096)
 caisse(colis,1.614,.747,3.386,1.401,1.186,1.096)
 caisse(colis,1.581,1.935,2.815,1.155,.913,.971,.088)
 for(let z of [2.298,3.435])fut(colis,3.098,.757,z,1.183)
 for(let z of [2.353,3.403])fut(colis,4.114,.757,z,.905)
 // Magasin de la Forge. Embrasure réellement excavée dans la copie du manteau.
 const cx=2.87
 // Variante de visibilité pour la visite embarquée. L'atelier conserve ses pièces d'origine.
 function cintre(p,x){
   box(p,x,5.363,cx,.236,.192,2.77,bois)
   for(let s of sides){
    poutre(p,[x,4.105,cx+s*2.568],[x,5.373,cx+s*1.319],.218,.195,bois)
    box(p,x,5.356,cx+s*1.30,.26,.218,.14,cuivre)
   }
 }
 
 box(soute,-11.239,-.342,cx,10.891,.65,7.901,0x844c34)
 for(let s of sides){
  box(soute,-14.812,2.677,cx+3.478*s,17.582,5.477,.5,0x644337)
  box(soute,-6.459,2.11,cx+3.58*s,2.012,4.7,1.12,0x875338)
  for(let i=0;i<6;i++)box(soute,-5.944,.267+.541*i,cx+s*3.247,1.224,.524,1.057,pierres[(i+2+s)%6])
  box(soute,-5.843,3.189,cx+s*3.241,1.571,.255,1.343,pierre)
  box(soute,-5.8,.311,cx+s*3.241,1.559,.612,1.281,0xad6d43)
  garde(soute,[-5.48,0,cx+s*2.88],[-4.004,0,cx+s*2.88],.949)
  for(let x of [-10.47,-8.12]){
   box(soute,x,1.713,cx+s*3.015,.34,3.487,.341,bois)
   poutre(soute,[x,2.382,cx+s*2.97],[x,visite?5.34:4.115,cx+s*(visite?1.32:1.193)],.19,.25,bois2)
  }
  lien(soute,[-5.082,3.606,cx+s*2.34],[-5.082,4.282,cx+s*2.34],.047,fer)
  lien(soute,[-5.082,4.282,cx+s*2.34],[-5.973,4.282,cx+s*2.34],.057,fer)
  lanterne(soute,-5.082,3.162,cx+s*2.34,1.241)
 }
 function arc(g,x,X,a,b,r,R,col){
   const P=(u,q,h)=>[u,3.239+h*sin(q),cx+h*cos(q)]
   for(let xx of [x,X])nappe(g,P(xx,a,r),P(xx,b,r),P(xx,b,R),P(xx,a,R),col)
   for(let h of [r,R])nappe(g,P(x,a,h),P(x,b,h),P(X,b,h),P(X,a,h),col)
   for(let q of [a,b])nappe(g,P(x,q,r),P(x,q,R),P(X,q,R),P(X,q,r),col)
 }
 for(let i=0;i<15;i++){
   let a=i*pi/15,b=a+pi/15
   arc(soute,-23.57,-5.977,a,b,2.911,3.642,i%2?0x673d2c:0x674430)
   arc(soute,-6.683,i==7?-4.936:-5.252,a+.0025,b-.0025,i==7?2.45:2.732,i==7?4.041:3.781,i==7?pierre:pierres[(i+3)%6])
   for(let x of [-22.84,-20,-17.35,-14.841,-12.191,-10.47,-8.12])arc(soute,x-.139,x+.139,a,b,2.656,3.12,bois)
 }
 for(let x of [-8.12,-10.47]){
  if(visite)cintre(soute,x);else box(soute,x,4.136,cx,.295,.316,5.681,bois3)
  for(let s of sides){
    lien(soute,[x,3.939,cx+s*1.18],[x,visite?5.33:4.083,cx+s*1.18],.039,fer)
    lanterne(soute,x,3.453,cx+s*1.18,.82)
   }
 }
 for(let j=0;j<3;j++){
  caisse(reserve,-10.407+1.336*j,.003,cx+2.142,1.306,1.178,1.09)
  if(j<2)caisse(reserve,-10.407+1.336*j,1.181,cx+2.142,1.271,1.152,1.081)
  fut(reserve,-10.534+1.19*j,0,cx-2.125,1.178)
 }
 personne(reserve,'garde',-4.414,.01,4.988,1.85,1.853,4)
 for(let i=0;i<15;i++){
  const u=(i-7)/7
  boule(soute,-6.435-.394*cos(i),6.08-2.73*u*u,cx+4.23*u,.9,1.11,1.163,pierres[i%6])
  for(let j=0;j<3;j++){
   const h=7.035-2.82*u*u-.32*j
   boule(soute,-6.15-.276*cos(i)-.03*j,h,cx+4.32*u+.21*j,.66,.29,.573,[0x658130,0x44622e,0x89aa36][j])
  }
 }
 for(let s of sides)for(let k=0;k<4;k++){
   let z=cx+s*(3.897+.322*k)
   for(let m=0;m<8;m++)boule(soute,-6.45-.48*k,.394+m*.803,z,1.09,.867,.78,pierres[(m+k)%6])
 }
 // Dalles d'affleurement et mottes au-dessus des voussoirs enterrés.
 for(let k=0;k<8;k++)for(let j=-4;j<=4;j++){
   const x=-6.813-1.09*k,z=cx+.779*j+.099*cos(k*8+j)
   const h=3.24+Math.sqrt(3.645**2-(z-cx)**2)+.066*cos(j+k)+.119*sin(x+z)
   boule(soute,x,h-.14,z,1.386,.672,.983,pierres[(k+12+j)%6])
   boule(soute,x-.193,h+.272,z,1.225,.394,.813,[0x77832e,0x899334,0x6a853a,0x989736][(2*k+4+j)%4])
   if((j+7*k)%5===0)for(let q=0;q<4;q++){
    boule(soute,x+.274*cos(q*2.7),h+.626,z+.241*sin(q*2.6),.388,.32,.315,[0x46602d,0x697f2f][q%2])
    boule(soute,x+.25*cos(q*2.7),h+.918,z+.284*sin(q*2.6),.058,.061,.057,q%2?or:sel)
   }
 }
 // Une enseigne émaillée sur le retour de la passerelle.
 const plaque=groupe(marches,-2.453,2.914,-11.317,-.265)
 axe(plaque,0,-.655,0,.071,3.719,fer,'y')
 lien(plaque,[0,1.087,0],[1.936,1.087,0],.066,fer)
 lien(plaque,[0,.443,0],[.653,1.087,0],.062,cuivre)
 for(let x of [.894,1.59])lien(plaque,[x,1.079,0],[x,.433,0],.024,fer)
 axe(plaque,1.24,.043,0,.641,.165,fonte,'z',12)
 cer(plaque,1.24,.043,0,.572,.057,or,'z',12)
 for(let s of sides){
  cer(plaque,1.24,.298,s*.103,.088,.024,sel)
  lien(plaque,[1.24,.214,s*.103],[1.24,-.311,s*.103],.036,sel)
  lien(plaque,[1.076,.103,s*.103],[1.404,.103,s*.103],.032,sel)
  for(let k of sides)lien(plaque,[1.24,-.311,s*.103],[1.24+k*.285,-.092,s*.103],.044,sel)
 }
 // Échelles de circulation. Trois volées, repos et retour vers le sol de la Forge.
 function repos(x,y,z,l,d){
  box(marches,x,y-.352,z,l,.564,d,noix)
  const n=Math.ceil(d/.38)
  for(let i=0;i<n;i++)box(marches,x,y-.074,z-d*.5+(i+.5)*d/n,l,.144,d/n-.012,boisT[(i+1)%6])
 }
 function volee(x,z,X,Z,h,H,n){
  let dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),a=Math.atan2(dx,dz)
  let g=groupe(marches,x,h,z,a),u=L/n,t=(H-h)/n
  for(let k=0;k<n;k++){
   box(g,0,(k+1)*t-.107,(k+.5)*u,2.512,.211,u+.019,boisT[(k*5)%6])
   box(g,0,(k+1)*t-.042,k*u-.026,2.53,.08,.048,miel)
  }
  for(let s of sides){
   poutre(g,[s*1.021,-.327,0],[s*1.021,H-h-.327,L],.201,.438,noix)
   garde(g,[s*1.189,.079,0],[s*1.189,H-h+.079,L],1.008,Math.ceil(L/2.176),peint,false)
  }
 }
 repos(-3.44,0,-7.33,2.654,1.776)
 for(let s of sides)garde(marches,[-3.44+s*1.195,0,-6.05],[-3.44+s*1.195,0,-8.191])
 volee(-3.44,-8.194,-3.44,-15.908,0,4.098,23)
 repos(-3.44,4.098,-17.207,2.62,2.618)
 garde(marches,[-2.25,4.098,-15.908],[-2.25,4.098,-18.427])
 garde(marches,[-2.25,4.098,-18.427],[-4.754,4.098,-18.427])
 volee(-4.75,-17.207,-13.737,-17.207,4.098,8.351,24)
 repos(-14.937,8.351,-17.207,2.402,2.579)
 for(let s of sides)garde(marches,[-13.73,8.351,-17.207+s*1.185],[-16.13,8.351,-17.207+s*1.185])
 volee(-16.127,-17.207,-24.735,-17.207,8.351,12.58,24)
 repos(-26.037,12.58,-17.207,2.617,2.574)
 repos(-26.037,12.58,-13.687,2.617,4.53)
 garde(marches,[-24.778,12.58,-18.396],[-27.285,12.58,-18.396])
 for(let s of sides)garde(marches,[-26.04+s*1.183,12.58,s>0?-16.023:-17.94],[-26.04+s*1.183,12.58,-11.578],1.053,3)
 for(let [x,y,z,prof] of [[-3.44,-.45,-7,7],[-3.44,3.66,-17.207,17],[-14.94,7.91,-17.207,7.6],[-26.04,12.11,-17.207,5.74]]){
  for(let s of sides){
   let Z=z+s*.922
   poutre(marches,[x+.91,y-.1,Z],[x-prof,y-7.8,Z],.444,.44,bois)
   box(marches,x-prof/2,y,Z,prof+1.97,.45,.414,noix)
   box(marches,x+.436,y-.127,Z,.423,.744,.586,fonte)
   rivet(marches,x+.658,y-.127,Z,'x')
  }
  if(prof>=7){
   axe(marches,x+.757,y+1.962,z-.994,.072,3.28,fonte,'y')
   lanterne(marches,x+.757,y+3.647,z-.994)
  }
 }
 // Caboteur. Couple maître droit au droit des deux coupées.
 const couples=[[-10.28,.071,1.97],[-9.678,.816,1.324],[-8.37,1.768,.755],[-6.241,2.435,.363],[-4.48,2.629,.058],[-2.7,2.65,0],[0,2.65,0],[4.51,2.65,0],[6.818,2.371,.197],[8.628,1.843,.538],[9.28,1.668,.653]]
 const niveaux=[[.074,-3.401,noix],[.594,-2.923,brique],[.894,-2.453,rouge],[.976,-2.146,nuit],[1,-1.635,peint],[1.046,-.509,sel],[1.037,-.376,bleu],[1.028,-.149,or],[1.029,.024,noix]]
 const pt=(i,j,s)=>{let [z,w,h]=couples[i],[u,v]=niveaux[j];return [u*w*s,v+h*Math.max(0,(j-3)/5),z]}
 for(let s of sides){
  for(let i=0;i<couples.length-1;i++){
   for(let j=0;j<8;j++)nappe(barque,pt(i,j,s),pt(i+1,j,s),pt(i+1,j+1,s),pt(i,j+1,s),niveaux[j][2])
   nappe(barque,pt(i,8,s),pt(i+1,8,s),pt(i+1,8,0),pt(i,8,0),boisT[i%5])
   nappe(barque,pt(i,0,s),pt(i+1,0,s),pt(i+1,0,0),pt(i,0,0),noix)
   if(s==1||i<4||i>6){
    lien(barque,pt(i,8,s),pt(i+1,8,s),.124,bois)
    const A=pt(i,8,s),B=pt(i+1,8,s)
    for(let d of [0,.5,1]){
     let x=A[0]*(1-d)+B[0]*d,y=A[1]*(1-d)+B[1]*d,z=A[2]*(1-d)+B[2]*d
     axe(barque,x,y+.347,z,.069,.732,peint,'y')
    }
    lien(barque,[A[0],A[1]+.694,A[2]],[B[0],B[1]+.694,B[2]],.084,miel)
   }
  }
 }
 for(let i of [0,10])for(let j=0;j<8;j++)nappe(barque,pt(i,j,1),pt(i,j,-1),pt(i,j+1,-1),pt(i,j+1,1),bois)
 for(let k=-8;k<=8;k++){
  box(barque,k*.308,.053,0,.298,.061,8.937,boisT[(k+12)%6])
 }
 for(let z of [-2.621,2.877])for(let x of [-2.262,-1.707])box(barque,x,.072,z,.141,.029,2.18,sel)
 box(rive,0,1.194,6.851,3.395,2.146,3.471,sel)
 box(rive,0,.342,6.851,3.657,.482,3.69,peint)
 for(let s of sides){
  for(let k=-1;k<=1;k++){
    box(rive,s*1.706,1.575,6.851+k*1.018,.086,.849,.899,bois)
    box(rive,s*1.75,1.575,6.851+k*1.018,.055,.694,.776,fer)
    box(rive,s*1.78,1.724,6.851+k*1.018,.045,.104,.757,bleu)
    box(rive,k*1.018,1.561,6.851+1.732*s,.942,.857,.091,bois)
    box(rive,k*1.018,1.561,6.851+1.78*s,.755,.696,.045,nuit)
   }
   for(let z of [5.14,8.56])box(rive,s*1.672,1.267,z,.173,2.25,.211,bois)
   cer(rive,s*1.813,.973,6.829,.442,.111,rouge,'x',16)
   for(let k=0;k<4;k++)axe(rive,s*1.813,.973+.442*cos(k*pi/2),6.829+.442*sin(k*pi/2),.12,.162,sel,k%2?'y':'z')
 }
 box(rive,0,2.31,6.85,3.933,.226,3.945,peint)
 for(let j=-5;j<=5;j++)box(rive,j*.352,2.471-.065*(j/5)**2,6.85,.342,.102,3.972,bleu)
 axe(rive,.999,2.909,7.37,.174,.983,fonte,'y');axe(rive,.999,3.392,7.37,.239,.122,or,'y')
 axe(voile,0,5.05,-5.818,.179,10.387,bois,'y',14,.091)
 for(let h of [1.01,7.68,9.997])axe(voile,0,h,-5.818,.186,.188,fer,'y')
 drapeau(voile,0,9.681,-5.818,.658)
 for(let s of sides){
  lien(voile,[0,9.6,-5.818],[2.337*s,.519,-6.554],.026,corde)
  lien(voile,[0,9.44,-5.818],[1.24*s,.68,8.339],.024,corde)
 }
 lien(voile,[0,9.966,-5.818],[0,1.836,-10.16],.042,corde)
 lien(voile,[0,5.698,-6.19],[0,5.698,3.39],.105,bois)
 for(let i=0;i<8;i++){
   let z=-5.657+1.066*i
   axe(voile,0,5.367,z+.531,.324,1.096,sel,'z',10,.399)
   cer(voile,0,5.399,z,.373,.046,cuivre)
 }
 personne(rive,'marin',1.485,.09,.393,-1.645,1.813,0)
 fut(rive,.934,.103,-3.34,1.061);caisse(rive,1.215,.107,-1.72,1.237,1.192,1.309)
  // Grandes Réserves • coordonnées du plateau en mètres. Les Z croissent vers la malterie.
 const XX=209.6,ZZ=8.87,arrive=29.12,finPivot=39.12
 const plan={XX,ZZ,arrive,finPivot,domaines:[
  [-62,-47,'La Ferronnerie','Ferrures et pièces de rechange',0xc44e30],
  [-47,-31,'Le Travers-Banc','Galerie de roulage',0xd58d43],
  [-31,-8,'La Tonnellerie','Fûts de bière et cerclages',0xe89321],
  [-8,16,'La Grande Recette','Tri des arrivages et monte-charge',0x147988],
  [16,39,'La Halle aux grains','Malt, farine et houblon',0x72933b],
  [39,51,'La Veine bleue','Galerie de roulage',0x187591],
  [51,68,'Le Garde-manger','Salaisons, pommes et conserves',0xb73735]
 ]}
 const stat=plan.domaines.map(a=>({nom:a[2],travees:0,niveaux:0,places:0,stock:0})),lumieres=[]
 const mix=(a,b,u)=>a+(b-a)*u,sat=x=>Math.max(0,Math.min(1,x)),lisse=u=>sat(u)**2*(3-2*sat(u))
 const axeRail=z=>XX-5.77*lisse((-z-21)/16)-3.08*lisse((-z-37)/15)-5.65*lisse((z-27)/15)-1.52*lisse((z-56)/11)
 function etatRail(u,s=-1){
  const avance=Math.max(0,u-finPivot),z=ZZ+s*avance
  const dx=(axeRail(z+.1)-axeRail(z-.1))/.2
  const r=s*Math.PI/2*lisse((u-35.12)/4)
  return {x:u<arrive?238.72-u:axeRail(z),y:24-24*lisse((u-arrive)/6),z,a:r+(avance>0?Math.atan(dx):0),r}
 }
 for(const p of fret.children){p.position.x-=2.72;p.position.z-=2.87}
 const pontMine=piece('27 • Cage tournante',root,XX-236,0,cx,'plateau')
 const piston=piece('28 • Verin du puits',root,XX-236,-24.69,cx,'verin')
 function placerFret(u,b){
  const {x,y,z,a,r}=etatRail(u,b)
  fret.position.set(x-236,y-24,z-6);fret.rotation.y=a
  pontMine.position.y=y-24;pontMine.rotation.y=r;piston.scale.y=.25+y
 }
 // Le seuil de la cage est tangent aux deux rampes de rail.
 axe(pontMine,0,-.238,0,3.015,.464,fonte,'y',48)
 axe(pontMine,0,-.065,0,2.88,.124,bois3,'y',48)
 cer(pontMine,0,-.035,0,2.921,.067,or,'y',48)
 for(let i=0;i<24;i++)rivet(pontMine,2.743*sin(i*pi/12),-.008,2.743*cos(i*pi/12),'y',.061)
 for(let i=-6;i<=6;i++)box(pontMine,0,-.004,i*.38,2*Math.sqrt(2.85**2-(i*.38)**2),.016,.031,noix)
 for(let s of sides){
  box(pontMine,0,.0375,s*.92,5.749,.075,.14,fer)
  box(pontMine,0,.073,s*.92,5.749,.007,.084,0xd3cbae)
  for(let i=0;i<9;i++)box(pontMine,(i-4)*.36,.015,1.881*s,.19,.02,.34,i%2?or:fer,.27)
 }
 axe(piston,0,.5,0,.529,1,cuivre,'y',22)
 const section=(name)=>{
  const o=piece(name);return groupe(o,-236,-24,-6)
 }
 const voute=section('30 • Gres et failles'),plancher=section('31 • Dallage'),rails=section('32 • Voie souterraine'),arcs=section('33 • Arcs doubleaux'),portique=section('34 • Chevalement'),docks=section('35 • Quais de manutention'),eclairage=section('36 • Lanternes et balises'),vie=section('37 • Equipe de fond'),faux=section('38 • Passerelles et echelles'),seuilMine=section('39 • Galerie haute')
 const stocks=plan.domaines.map((r,i)=>section((40+i)+' • '+r[2]))
 const foudres=section('47 • Foudres de garde'),roche=section('48 • Nacre et concretions')
 const chemin=piece('49 • Entree sous le beffroi')
 const teintes=[0x694041,0x563339,0x95584b,0x473745,0x744340,0x91564b,0x6a4650,0x41404a]
 const rocheCh=[0x854d41,0x935039,0x66383a,0x74433e,0x994e3a]
 let graine=4129
 function bruit(){graine=(Math.imul(graine,1664525)+1013904223)>>>0;return graine/4294967296}
 const choix=l=>l[Math.floor(bruit()*l.length)],froid=0x5bcfc3,ambre=0xff9f22
 const pie=(p,x,h,z,l,t,d,c)=>box(p,x,h,z,l,t,d,c)
 // Profils de la paroi. Z, flanc coquille, flanc falaise, hauteur au centre.
 const profils=[[-62,196.1,204.55,11.3],[-57,196.8,204.3,11.2],[-51,198.43,203.3,7.23],[-48,198.56,203.34,6.99],[-45,199.72,206.14,8],[-36,201.1,207.28,7.7],[-33,201.6,208.65,7.98],[-30.5,199.12,215.57,13.2],[-25,197.1,217.2,15.41],[-20,198.65,215.94,15.82],[-16,197.13,215.72,14.018],[-11,193.43,217.82,19.27],[-7,188.46,219.37,24.78],[-4,187.46,220.83,29.43],[4.57,187.46,220.05,32.15],[5.49,187.46,214.54,32.56],[12.25,187.46,214.54,32.56],[13.17,187.46,217.65,31.29],[17,191.44,216.74,24.78],[24,197.77,215.74,16.43],[28,199.46,217.23,14.26],[33,198.99,216.72,15.17],[37,199.26,214.27,13.72],[39,201.81,210.27,8.35],[41,201.56,207.24,7.47],[45,200.87,207,6.943],[50,199.99,209.11,9.338],[53,199.26,209.64,11.18],[57,198.04,210.05,12.8],[63,196.41,210.32,12.62],[66,196.03,207.09,12],[68,196.03,205.79,11.62]]
 function coupe(z){
  let i=profils.findIndex(a=>a[0]>=z);if(i<1)return i===0?profils[0]:profils.at(-1)
  let A=profils[i-1],B=profils[i];return A.map((a,j)=>mix(a,B[j],(z-A[0])/(B[0]-A[0])))
 }
 plan.profils=profils
 const milieu=(l,r)=>(l+r)/2
 function pierrePoint(z,i,irr=true){
  const [,l,r,h]=coupe(z),q=i/16,ang=pi*(1-q)
  const m=milieu(l,r),dim=(r-l)/2
  let d=irr?bruit()*.58:0
  if(i<0||i>16)return [i<0?l-d*.16:r+d*.16,(i<0?i+4:20-i)*h*.124,z]
  return [m+(dim+d*.13)*cos(ang),h*(.496+.497*sin(ang))+d*.87,z]
 }
 let points=[]
 for(let i=1;i<profils.length;i++){
  const a=profils[i-1][0],b=profils[i][0],n=Math.ceil((b-a)/1.31)
  for(let j=0;j<n;j++)points.push(mix(a,b,j/n))
 }
 points.push(68)
 const coupes=points.map(z=>Array.from({length:25},(_,j)=>pierrePoint(z,j-4)))
 for(let i=0;i<coupes.length-1;i++){
  const A=coupes[i],B=coupes[i+1],z=points[i],Z=points[i+1]
  for(let j=0;j<24;j++){
    if(j>=20&&z>=5.489&&Z<=12.251)continue
    let col=choix(j<4||j>=20?rocheCh:teintes)
    const col2=bruit()<.32?choix(teintes):col
    if(j>=14&&z>=5.489&&Z<=12.251)continue
    faces(voute,[A[j],A[j+1],B[j+1]],col);faces(voute,[A[j],B[j+1],B[j]],col2)
  }
  if(z>=5.489&&Z<=12.251){
    // Gorge et fosse d'encastrement de la cage.
    nappe(voute,A[14],B[14],[214.6,30.284,Z],[214.6,30.284,z],0x67443d)
    if(z===5.49||Z===12.25){
     let C=z===5.49?A:B
     for(let j=14;j<20;j++)faces(voute,[C[j],C[j+1],[214.62,30.284,C[0][2]]],0x774642)
    }
    const l=XX-3.065,r=XX+3.065
    for(let [L,R] of [[187.32,l],[r,214.65]])nappe(plancher,[L,0,z],[L,0,Z],[R,0,Z],[R,0,z],0x66514e)
  }else nappe(plancher,A[0],B[0],B[24],A[24],0x66514e)
  const x=axeRail(z)
  if(Math.abs(z-ZZ)>4.4){
   for(let j=-3;j<=3;j++){
    if(j<0&&x+j*1.14<A[0][0]+.37||j>0&&x+j*1.14>A[24][0]-.37)continue
    const a=axeRail(z)+j*1.14,b=axeRail(Z)+j*1.14
    nappe(plancher,[a-.56,.006,z],[a+.56,.006,z],[b+.56,.006,Z-.021],[b-.56,.006,Z-.021],choix([0x907062,0xa07d63,0x846557,0xb0896e,0x916d54]))
   }
  }
  if(Math.abs(z-ZZ)>4.8){
   for(let s of sides)for(let k=0;k<2;k++){
    const u=bruit(),x=s<0?A[0][0]:A[24][0],y=.22+bruit()*2.9
    boule(roche,x,y,z,.32+bruit()*.32,.56+bruit(),.54+bruit()*.37,choix(rocheCh))
    if(u>.84)for(let r=0;r<4;r++)axe(roche,x-s*.56,.18+bruit()*.39,z+.17*r,.15,.61+bruit(),choix([0x269da2,0x489eaa,0x75dfcc]),'y',5,.016).rotation.z=s*bruit()*.44
   }
  }
  for(let j of [7,15,17]){
   if(bruit()>.645){
    let [x,y,b]=A[j]
    const prof=.852+bruit()*1.08,tonRoche=choix(teintes)
    if(Math.abs(b-ZZ)<3.42&&j>=15)continue
    axe(roche,x,y-.285,b,.027,prof,tonRoche,'y',6,.341)
   }
  }
 }
 for(let s of sides){
  const C=s<0?coupes[0]:coupes.at(-1),z=s<0?-62:68
  for(let j=0;j<24;j++)faces(voute,[C[j],C[j+1],[axeRail(z),0,z]],choix(teintes))
  for(let k=0;k<25;k++)boule(roche,mix(C[0][0],C[24][0],bruit()),1.75+bruit()*6,z,1.37,1+bruit(),.56,choix(teintes))
  box(rails,axeRail(z-s*2.35),.495,z-s*2.35,2.79,.366,.5,bois)
  for(let t of sides)box(rails,axeRail(z-s*2.35)+t*.926,.372,z-s*2.35,.312,.79,.446,fer)
 }
 // Le couloir de réception passe en hauteur au-dessus du tri.
 box(chemin,-19.77,-.218,cx,7.194,.422,6.98,bois)
 for(let i=0;i<21;i++)box(chemin,-16.341-i*.326,-.007,cx,.311,.024,6.25,boisT[(i*7)%6])
 for(let x of [-23.12,-20.48,-17.35]){
  for(let s of sides){
   box(chemin,x,1.704,cx+s*3.015,.313,3.46,.35,bois3)
   poutre(chemin,[x,2.361,cx+3*s],[x,visite?5.34:4.14,cx+(visite?1.32:1.196)*s],.185,.222,bois)
  }
  if(visite)cintre(chemin,x);else box(chemin,x,4.135,cx,.295,.316,5.68,bois)
  for(let s of sides){
   lien(chemin,[x,visite?5.33:4.14,cx+s*1.117],[x,3.698,cx+s*1.117],.039,fer)
   lanterne(chemin,x,3.349,cx+s*1.117,.74)
  }
 }
 for(let a of [1.95,3.79]){
  box(chemin,-17.178,.0375,a,12.726,.075,.138,fer)
  box(chemin,-17.178,.068,a,12.726,.014,.078,miel)
 }
 // Débouché du tunnel dans la nef. Portes en hauteur, fermeture des rives.
 box(seuilMine,214.602,11.86,ZZ,.58,23.72,7.12,0x53333a)
 for(let s of sides){
  box(seuilMine,214.45,26.934,ZZ+s*3.136,.536,6.43,.507,bois)
  poutre(seuilMine,[214.38,22.132,ZZ+s*3.08],[212.88,23.878,ZZ+s*3.08],.406,.412,bois2)
 }
 for(let j=0;j<12;j++){
  const a=j*pi/12,b=a+pi/12
  const P=(u,y)=>[214.56,y,ZZ+3.156*cos(u)]
  nappe(seuilMine,P(a,27.239+2.878*sin(a)),P(b,27.239+2.878*sin(b)),P(b,31.43),P(a,31.43),choix(teintes))
 }
 // Voie de fond. Les rails suivent la tangente de la galerie.
 const rail=(z,s,w)=>{const a=Math.atan((axeRail(z+.01)-axeRail(z-.01))/.02)
  return [axeRail(z)+s*w*cos(a),.038,z-s*w*sin(a)]}
 for(let sign of sides){
  const fin=sign<0?-59.74:65.75,debut=ZZ+sign*2.863
  const n=Math.ceil(Math.abs(fin-debut)/.56)
  for(let j=0;j<n;j++){
   let z=mix(debut,fin,j/n),Z=mix(debut,fin,(j+1)/n),m=(Z+z)/2
   box(rails,axeRail(m),.015,m,2.53,.042,.216,bruit()>.5?0x4e3530:0x684338,Math.atan((axeRail(m+.08)-axeRail(m-.08))/.16))
   for(let s of sides){
    const A=rail(z,s,.92),B=rail(Z,s,.92)
    const a=Math.atan((B[0]-A[0])/(B[2]-A[2]))
    const l=Math.hypot(B[0]-A[0],B[2]-A[2]),x=(A[0]+B[0])/2,h=(A[2]+B[2])/2
    box(rails,x,.036,h,.153,.073,l+.008,fer,a);box(rails,x,.071,h,.085,.011,l+.006,0xc0ad8e,a)
    if(j%2===0)rivet(rails,x+s*.156,.012,h,'y',.038)
   }
  }
 }
 // Tambour inférieur et guides, tous à l'extérieur du disque en rotation.
 box(portique,XX,-.79,ZZ,6.35,.174,6.87,fonte)
 for(let i=0;i<64;i++){
  function coin(i,f,h){let a=tau*i/64,t=f?Math.min(3.073/Math.abs(cos(a)),3.386/Math.abs(sin(a))):3.046;return [XX+t*cos(a),h,ZZ+t*sin(a)]}
  nappe(portique,coin(i,1,0),coin(i,0,0),coin(i+1,0,0),coin(i+1,1,0),fonte)
  nappe(portique,coin(i,0,0),coin(i,0,-.725),coin(i+1,0,-.725),coin(i+1,0,0),nuit)
 }
 cer(portique,XX,.018,ZZ,3.088,.055,cuivre,'y',52)
 for(let i of sides)for(let k of sides){
   const x=XX+i*2.743,z=ZZ+k*2.737
   box(portique,x,14.915,z,.355,29.83,.322,peint)
   box(portique,x,.29,z,.616,.578,.616,fer)
   for(let h of [1.104,5.86,6.21,11.83,12.16,17.87,18.16,23.86,24.21,28.539,29.52])box(portique,x,h,z,.424,.183,.453,cuivre)
   lien(portique,[x-i*.24,.027,z-k*.13],[x-i*.24,29.646,z-k*.13],.04,corde)
   if(visite){
     const xc=XX+i*2.31,zc=ZZ+k*2.138
     lien(portique,[xc,.09,zc],[xc,29.58,zc],.069,fer)
     for(let h of [3,9,15,21,24,27])axe(portique,xc,h,zc,.098,.222,or,'y',8)
     box(portique,xc,29.44,ZZ+k*2.41,.335,.245,.927,fer)
   }
   poutre(portique,[x,28.626,z],[XX+i*.986,29.537,z],.254,.266,bois2)
   for(let j of [4,10,16,22,28])lampe(eclairage,x-i*.136,j,z-k*.19,.92)
 }
 for(let s of sides){
  box(portique,XX,29.655,ZZ+2.737*s,6.76,.481,.442,bois)
  box(portique,XX+2.743*s,29.65,ZZ,.318,.341,5.835,fer)
  for(let k of sides)axe(portique,XX+2.347*k,29.66,ZZ+2.737*s,.495,.632,cuivre,'z')
 }
 // Travées de la ville. Laisser une bande de roulage, y compris dans les courbes.
 const zone=z=>plan.domaines.findIndex(([a,b])=>z>=a&&z<=b)
 const ton=z=>plan.domaines[Math.max(0,zone(z))][4]
 const couleurFer=0x304355
 function petitFut(g,x,h,z,s){
  axe(g,x,h+.206,z,.421,.405,bois2,'y',10,.474)
  axe(g,x,h+.785,z,.473,.756,bois3,'y',10,.418)
  for(let y of [.156,.86])axe(g,x,h+y,z,.459,.084,fer,'y',10)
  axe(g,x,h+1.168,z,.397,.034,miel,'y',10)
  box(g,x+s*.443,h+.534,z,.042,.183,.21,paille)
 }
 function sac(g,x,h,z,r){
  boule(g,x,h+.434,z,.474,.579,.462,r)
  axe(g,x,h+.886,z,.169,.269,0xe2c083,'y',7,.229)
  axe(g,x,h+.866,z,.19,.084,noix,'y',7)
 }
 function caisseL(g,x,h,z,j,c,s){
  box(g,x,h+.478,z,.981,.956,1.074,c)
  for(let t of sides){
    box(g,x,h+.468+.423*t,z,1.038,.106,1.127,bois3)
    box(g,x+s*.504,h+.479,z+t*.478,.062,.936,.078,miel)
  }
  poutre(g,[x+s*.512,h+.123,z-.422],[x+s*.512,h+.844,z+.422],.052,.098,0xd78e50)
  box(g,x+s*.552,h+.571,z-.238,.018,.193,.245,j%3?sel:or)
 }
 function lampe(g,x,y,z,taille=1,coul=0xffbc53){
  const k=groupe(g,x,y,z)
  k.scale.setScalar(taille)
  axe(k,0,0,0,.209,.499,coul,'y',8,.232)
  for(let h of [-.268,.268])axe(k,0,h,0,.257,.081,fer,'y',8)
  axe(k,0,.383,0,.325,.159,cuivre,'y',8,.055)
  for(let i=0;i<4;i++)box(k,.181*sin(pi*i/2),0,.181*cos(pi*i/2),.027,.511,.03,fer)
  lumieres.push([x,y,z,taille,coul])
 }
 function fanion(g,x,y,z,col,id,e=1){
  const h=groupe(g,x,y,z)
  h.scale.setScalar(e)
  box(h,0,0,0,1.033,1.667,.066,col)
  for(let s of sides)box(h,.443*s,0,0,.036,1.642,.082,or)
  faces(h,[[-.517,-.811,0],[.517,-.811,0],[0,-1.194,0]],col)
  box(h,0,.864,0,1.44,.103,.096,cuivre)
  for(let k of sides){
   const f=.047*k
   if(id==2){
    box(h,0,0,f,.492,.708,.045,sel)
    for(let y of [-.24,.24])box(h,0,y,.077*k,.566,.058,.029,col)
   }else if(id===4){
    for(let j=0;j<4;j++)for(let s of sides){
     const u=boule(h,s*.126,-.323+j*.201,.077*k,.079,.153,.042,paille)
     u.rotation.z=-s*.69
    }
    box(h,0,0,.076*k,.038,.961,.033,sel)
   }else if(id===0||id===1){
    box(h,-.039,-.068,f,.117,.831,.051,sel).rotation.z=-.42
    box(h,.102,.235,f,.567,.251,.051,sel).rotation.z=-.42
   }else if(id===6){
    boule(h,0,-.07,f,.325,.338,.076,paille)
    boule(h,.102,.31,f,.16,.088,.048,sel).rotation.z=.62
   }else{
    cer(h,0,0,f,.279,.048,or,'z',12)
    box(h,0,0,f,.067,.799,.048,sel)
    box(h,0,0,f,.764,.065,.044,sel)
   }
  }
 }
 function echelle(g,x,z,H){
  for(let s of sides)box(g,x,H*.5,z+s*.398,.092,H+.66,.12,bois2)
  for(let j=.264;j<H+.166;j+=.325)box(g,x,j,z,.103,.072,.816,miel)
 }
 function grosFoudre(g,x,z,s){
   const c=groupe(g,x,.024,z,s>0?pi/2:-pi/2)
   for(let t of sides){
    box(c,0,.492,t*.784,3.664,.974,.322,bois)
    for(let v of sides)box(c,1.48*v,.481,t*.79,.191,1.032,.379,fer)
   }
   for(let i=0;i<22;i++){
    let A=i*tau/22,B=(i+1)*tau/22
    const p=(a,z)=>[1.725*cos(a),2.263+1.725*sin(a),z]
    nappe(c,p(A,-1.241),p(A,1.241),p(B,1.241),p(B,-1.241),boisT[(i*5)%6])
   }
   axe(c,0,2.263,0,1.698,2.491,0xae5624,'z',30)
   for(let j=-5;j<=5;j++){
    const h=Math.sqrt(1.67**2-(j*.292)**2)
    box(c,0,2.263+j*.292,1.262,2*h,.278,.061,boisT[(j+6)%6])
   }
   for(let v of [-1.208,-.614,.594,1.219])cer(c,0,2.263,v,1.707,.119,fer)
   cer(c,0,2.263,1.332,1.419,.045,or)
   for(let j=0;j<12;j++)rivet(c,1.587*cos(j*pi/6),2.263+1.587*sin(j*pi/6),1.348,'z',.047)
   cer(c,0,2.37,1.326,.514,.053,sel)
   for(let i=0;i<3;i++)for(let d of sides)boule(c,.121*d,2.171+.232*i,1.345,.117,.172,.07,sel).rotation.z=-d*.56
   axe(c,0,1.331,1.636,.124,.737,cuivre)
   axe(c,0,1.166,1.912,.077,.367,or,'y')
   box(c,0,1.541,1.866,.366,.059,.068,or)
 }
 plan.rayons=[]
 let noTravee=0
 function baie(z,s){
  const idx=zone(z),g=stocks[idx],c=ton(z)
  const a=Array.from({length:11},(_,i)=>z+(i-5)*.417)
  const mur=s>0?Math.max(...a.map(v=>coupe(v)[1])):Math.min(...a.map(v=>coupe(v)[2]))
  const voie=s>0?Math.min(...a.map(axeRail)):Math.max(...a.map(axeRail))
  const largeur=s*(voie-mur)
  if(largeur<3.632||Math.abs(z-ZZ)<5.483)return
  let H=Math.min(...a.map(v=>coupe(v)[3])),coef=Math.min(idx===3||idx===2||idx===4?8:5,Math.floor((H*.67-.39)/1.367))
  const lot=stat[idx]
  const x=mur+s*.964
  if(largeur>6.218&&idx===2&&s<0){
   grosFoudre(foudres,mur+1.704*s,z,s)
   lot.foudres=(lot.foudres||0)+1;return
  }
  const niveaux=Math.max(2,coef)
  lot.travees++;lot.niveaux+=niveaux;noTravee++
  plan.rayons.push({x,z,s,idx,niveaux,largeur})
  let h=niveaux*1.377+.25
  for(let b of sides)for(let k of sides){
   box(g,x+.619*k,h/2,z+2.01*b,.171,h,.176,bois)
   for(let j of [.244,h-.251])box(g,x+.619*k,j,z+2.01*b,.223,.326,.219,peint)
  }
  for(let k=0;k<=niveaux;k++){
   let H=.165+k*1.377
   box(g,x,H,z,1.43,.144,4.117,bois2)
   box(g,x+s*.735,H,z,.067,.131,4.126,k%2?bois3:cuivre)
   if(k===niveaux)break
   for(let i=-1;i<=1;i++){
    let Z=z+i*1.226
    lot.places++
    if(bruit()<.082&&k>0)continue
    lot.stock++
    if(idx===2||(idx===3&&k%2==0)||idx===6&&k===1)petitFut(g,x,H+.077,Z,s)
    else if(idx===4||idx===6&&k>1)sac(g,x,H+.091,Z,choix([0xdec38b,0xbbaa77,0xc49863,0xe1cf95]))
    else if(idx===0&&k%2===0){
     for(let j of [-1,0,1])for(let f of [-1,1])box(g,x,H+.401+j*.229,Z+.246*f,.98,.194,.447,choix([0x768592,0x405e6c,0x48677a]))
    }else caisseL(g,x,H+.09,Z,i+k,choix([bois,bois2,0xa9774a,0x996547]),s)
   }
  }
  if(largeur>=5.142&&niveaux>=3){
   box(faux,x+s*1.279,2.876,z,1.117,.166,4.067,bois2)
   for(let t of sides)poutre(faux,[x+s*.7,2.08,z+t*1.821],[x+s*1.784,2.777,z+t*1.821],.139,.181,noix)
   garde(faux,[x+s*1.78,2.971,z-1.985],[x+s*1.78,2.971,z+1.05],.94,2,peint)
   echelle(faux,x+s*1.832,z+1.516,2.921)
  }
  if(largeur>5.142&&niveaux>=6){
   for(let floor of niveaux===8?[5.63,8.384]:[5.63]){
     box(faux,x+s*1.279,floor,z,1.117,.166,4.067,bois2)
     for(let t of sides)poutre(faux,[x+s*.7,floor-.796,z+t*1.821],[x+s*1.784,floor-.091,z+t*1.821],.139,.181,noix)
     garde(faux,[x+s*1.78,floor+.095,z-1.985],[x+s*1.78,floor+.095,z+1.05],.94,2,peint)
     for(let t of sides)box(faux,x+s*1.832,floor-1.29,z+1.516+t*.398,.092,2.754,.12,bois2)
     for(let b=.1;b<2.77;b+=.325)box(faux,x+s*1.832,floor+.03-b,z+1.516,.103,.072,.816,miel)
   }
  }
  if(noTravee%2===0){
   const D=x+s*1.122
   box(g,D,h+.231,z-1.927,1.661,.097,.113,fer)
   fanion(g,D+s*.424,h-.441,z-1.919,c,idx,.694)
   lampe(eclairage,D,h-.617,z+1.764,1.03)
   box(eclairage,D-s*.308,h-.066,z+1.764,.846,.138,.117,fer)
  }
  if(largeur>=6.38&&idx!==2){
   for(let j=-1;j<2;j++){
    let X=x+s*2.568
    if(idx===4)sac(g,X,.079,z+j*1.059,0xe0c987)
    else caisseL(g,X,.06,z+j*1.129,j,bois2,s)
   }
  }
 }
 for(let z=-58.75;z<65.95;z+=4.44)for(let s of sides)baie(z,s)
 function portee(z){
   let [_,l,r,H]=coupe(z),m=(l+r)/2
   let w=(r-l)*.5
   function p(i,x,b){let a=pi*i/16;return [m-(w-.21-x)*cos(a),H*.492+(H*.503-.27-x)*sin(a),z+b]}
   for(let i=0;i<16;i++){
    const c=choix([0xb57954,0xc19162,0x966049,0xb07654])
    for(let s of sides)nappe(arcs,p(i,0,.262*s),p(i+1,0,.262*s),p(i+1,.356,.262*s),p(i,.356,.262*s),c)
    nappe(arcs,p(i,.356,.262),p(i+1,.356,.262),p(i+1,.356,-.262),p(i,.356,-.262),i===7||i===8?or:0x996147)
   }
   for(let s of sides){
    const x=m+(w-.394)*s
    for(let k=0;k<6;k++)box(arcs,x,(k+.5)*H*.082,z,.447,H*.081,.574,choix(rocheCh))
    box(arcs,x,H*.476,z,.715,.36,.723,bois3)
    box(arcs,x,.33,z,.694,.66,.726,fer)
   }
   let h=Math.min(H-.936,Math.max(5.58,H*.72))
   const D=w<4.2?Math.max(w*.732,2.4):Math.min(w*.612,3.764)
   box(arcs,m,h,z,2*w-.96,.31,.267,bois)
   for(let t of sides){
    poutre(arcs,[m+t*D,h,z],[m,H-.614,z],.177,.191,bois3)
    lien(arcs,[m+t*D*.718,h,z],[m+t*D*.718,h-(w<4.2?.34:.826),z],.031,fer)
    lampe(eclairage,m+t*D*.718,h-(w<4.2?.75:1.3),z,w<4.2?.965:1.39)
   }
   if(w>4.5)fanion(arcs,m,h-.896,z,ton(z),zone(z),.873)
 }
 for(let z of [-59.36,-52.56,-46.58,-39.55,-33.16,-28.27,-20.3,-12.688,-5.51,2.14,15.25,22.26,30.42,37.1,43,50.2,57.58,64.28])portee(z)
 // Mezzanines sur la face interne, au-dessus des piles de fret.
 for(let h of [6,12,18,24]){
   const debut=h===24?-1.5:-5.5,fin=h===24?13.12:14.42
   const x=h<18?193.32:h===18?194.34:196.16
   box(faux,x,h-.18,(debut+fin)/2,4.194,.36,fin-debut,bois)
   for(let s of sides){
    garde(faux,[x+s*2,h,debut],[x+s*2,h,fin],1.11,9,peint)
    box(faux,x+s*2,h-.342,(debut+fin)/2,.248,.322,fin-debut,cuivre)
   }
   for(let z=debut+1;z<fin-1;z+=3.1){
    lampe(eclairage,x+2,h+.42,z,1.166)
    for(let i=0;i<2;i++)caisseL(docks,x-.83,h+.05+i*1.04,z,1,bois3,1)
    petitFut(docks,x-.83,h+.05,z+1.246,1)
   }
   personne(vie,h%12?'marin':'garde',x+.904,h+.019,3.519,1.307,1.8,h)
   if(h!==24){
    const L=205.95-x
    box(faux,x+L/2+1.54,h-.19,ZZ,L-1.08,.38,3.29,bois2)
    for(let s of sides){
     garde(faux,[x+2,h,ZZ+s*1.561],[206.58,h,ZZ+s*1.561],1.14,5,peint)
     box(faux,x+L/2+1.54,h-.421,ZZ+s*1.597,L-1.082,.27,.325,fer)
     poutre(faux,[202.412,h-.34,ZZ+s*1.61],[206.79,h-3.87,ZZ+s*1.61],.239,.282,bois3)
    }
    lampe(eclairage,205.991,h+1.331,ZZ-1.576,1.269)
    fanion(faux,202.102,h-1.511,ZZ+1.63,0x126777,3,1.3)
   }
 }
 for(let z of [-3.61,1.71,6.715,11.8]){
  for(let x of [192.042,195.093,197.817]){
   box(faux,x,10.65,z,.39,21.3,.39,bois)
   for(let h of [5.47,11.47,17.47,20.87])box(faux,x,h,z,.56,.342,.56,peint)
   if(z>0&&x>194)box(faux,x,22.386,z,.41,3.32,.41,bois2)
  }
  for(let h of [5.47,11.47,17.47,23.47])if(h<22||z>0)box(faux,195.245,h,z,6.39,.43,.446,bois)
 }
 for(let j=0;j<4;j++)echelle(faux,195.56,-.56+j*3.48,18.1)
 for(let [x,z] of [[200.1,-3.19],[200.1,2.28],[196,-9.6],[201.7,15.13]]){
   for(let i of [-1,0,1])for(let t of sides)for(let k=0;k<3;k++)caisseL(docks,x+t*.575,k*1.072+.083,z+i*1.231,i,bois2,t)
   personne(vie,'garde',x+2.053,0,z,1.31,1.78,4)
 }
 for(let z of [-3.64,1.74,11.15]){
  for(let x of [198.56,202.951]){
    lien(faux,[x,25.9,z],[x,14.921,z],.05,fer)
    lampe(eclairage,x,14.116,z,1.969)
  }
 }
 // Atelier de tri sous le patin d'entrée. Deux chambres de levage auxiliaires.
 for(let [x,z,a] of [[216.3,-1.207,-pi/2],[213.739,32.02,-pi/2],[207.47,58.4,-pi/2]]){
  const gg=groupe(docks,x,0,z,a)
  box(gg,0,.217,0,3.676,.428,3.27,noix)
  for(let i=0;i<11;i++)box(gg,i*.32-1.6,.47,0,.309,.137,3.183,boisT[i%6])
  for(let k of sides){
   box(gg,k*1.77,3.416,-1.127,.251,7.006,.334,peint)
   box(gg,k*1.77,6.826,-.23,.192,.287,2.627,bois3)
   lien(gg,[k*1.63,6.945,.84],[k*1.63,.526,.84],.047,corde)
   axe(gg,k*1.77,6.704,.817,.31,.285,or,'x')
  }
  box(gg,0,6.88,-1.127,4.042,.335,.483,bois)
  axe(gg,0,6.664,.787,.211,3.376,fer,'x')
  for(let i=0;i<3;i++)caisseL(gg,0,.564,i*.99-1,2,bois2,1)
  fanion(gg,0,5.641,.819,0x14627f,3,1.035)
 }
 for(let [x,z,k] of [[206.98,-24,1],[212.45,-8.12,2],[206.36,1.781,0],[212.217,17.41,3],[206.822,29,1],[201.18,54.88,2],[207.09,61,0]]){
   if(Math.abs(x-axeRail(z))>2.223)personne(vie,['marin','brasseuse','marchande','garde'][k],x,.032,z,x<axeRail(z)?1.147:-1.92,1.743,k+2)
 }
 for(let z of [-58,-50,-44,-38,-33,-29,-23,-17,-10,-4,2,15,21,28,35,41,46,51,57,64]){
  for(let s of sides){
   const x=axeRail(z)+s*1.872
   box(eclairage,x,.063,z,.292,.112,.7,fer)
   box(eclairage,x,.142,z,.183,.089,.587,0x65e3cf)
  }
 }


 // Les pivots restent des objets à part. Seules les pièces solidaires sont soudées.
 for(let o of liste){
   let ma=groupe();for(let x of [...o.children])if(!liste.includes(x))ma.add(x)
   let m=fusion(ma,o.name);for(let a of [...m.children])o.add(a)
 }
 root.position.set(236,190.625,6)
 function etat(d=0,decharge=0,branche=-1){
  d=Math.max(0,Math.min(170,d))
  for(let o of mouvements){
   switch(o.userData.axe){
    case 'pont':o.position.y=-d;break
    case 'cordage':o.scale.y=d+4.962;break
    case 'treuil':o.rotation.z=-d/1.1;break
    case 'pignon':o.rotation.z=d*3/1.1-.0562;break
    case 'revoi':o.rotation.z=-d/.426;break
    case 'fret':placerFret(d<.001?decharge:0,branche);break
    case 'verrou':o.scale.y=.002+.998*Math.min(1,d*2.38);break
    case 'portillon':o.rotation.y=-pi/2*Math.max(0,1-d*2.38);break
    case 'bavette':o.rotation.z=pi/2*Math.min(1,(170-d)*1.8);break
    case 'seuil':o.rotation.z=pi/2*Math.min(1,d*2.38);break
   }
  }
 }
 etat()
 return {p,barque,marchepied,fret,colis,cabine,root,pieces,mouvements,etat,plan,axeRail,etatRail,stat,lumieres}
}


// GLB statique des ateliers de Port-à-Faux. Les images font partie du bloc
// binaire et Blender a déjà converti les coordonnées en Y vertical.
async function chargerCoquille(T,base64){
  const b=Uint8Array.fromBase64?Uint8Array.fromBase64(base64):Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
  const d=new DataView(b.buffer,b.byteOffset,b.byteLength),u=i=>d.getUint32(i,true)
  if(u(0)!==0x46546c67||u(4)!==2||u(8)!==b.length||u(16)!==0x4e4f534a)throw Error('Fichier GLB invalide')
  const fin=20+u(12),debut=fin+8
  const gl=JSON.parse(new TextDecoder().decode(b.subarray(20,fin)))
  if(u(fin+4)!==0x004e4942||debut+u(fin)>b.length)throw Error('Bloc binaire absent du GLB')
  const vues=gl.bufferViews.map(v=>b.subarray(debut+(v.byteOffset||0),debut+(v.byteOffset||0)+v.byteLength))
  const attrs=gl.accessors.map(a=>{
    const v=vues[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]
    const C={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
    const stride=gl.bufferViews[a.bufferView].byteStride
    if(!n||!C||a.sparse||stride&&stride!==n*C.BYTES_PER_ELEMENT)throw Error('Attribut de maillage non pris en charge')
    return new T.BufferAttribute(new C(v.buffer,v.byteOffset+(a.byteOffset||0),a.count*n),n,!!a.normalized)
  })
  const images=await Promise.all((gl.images||[]).map(async im=>{
    if(im.bufferView==null)throw Error('Une image doit être intégrée au GLB')
    const url=URL.createObjectURL(new Blob([vues[im.bufferView]],{type:im.mimeType}))
    try{
      const img=new Image()
      await new Promise((ok,ko)=>{img.onload=ok;img.onerror=()=>ko(Error('Image illisible : '+im.name));img.src=url})
      return img
    }finally{URL.revokeObjectURL(url)}
  }))
  const cache=new Map()
  function texture(ref,srgb=false){
    if(!ref)return null
    const key=[ref.index,srgb,ref.texCoord||0].join('/')
    if(cache.has(key))return cache.get(key)
    const src=gl.textures[ref.index],s=gl.samplers?.[src.sampler]||{},t=new T.Texture(images[src.source])
    const wrap=v=>v===33071?T.ClampToEdgeWrapping:v===33648?T.MirroredRepeatWrapping:T.RepeatWrapping
    t.name=gl.images[src.source].name||'';t.flipY=false;t.channel=ref.texCoord||0
    t.wrapS=wrap(s.wrapS);t.wrapT=wrap(s.wrapT);t.anisotropy=4
    if(srgb)t.colorSpace=T.SRGBColorSpace
    t.magFilter=s.magFilter===9728?T.NearestFilter:T.LinearFilter
    t.minFilter=({9728:T.NearestFilter,9729:T.LinearFilter,9984:T.NearestMipmapNearestFilter,
      9985:T.LinearMipmapNearestFilter,9986:T.NearestMipmapLinearFilter})[s.minFilter]||T.LinearMipmapLinearFilter
    t.needsUpdate=true;cache.set(key,t);return t
  }
  const mats=(gl.materials||[]).map(m=>{
    const p=m.pbrMetallicRoughness||{},f=p.baseColorFactor||[1,1,1,1],orm=texture(p.metallicRoughnessTexture)
    // Les facteurs du glTF sont déjà linéaires, seules les images couleur sont en sRGB.
    return new T.MeshStandardMaterial({name:m.name||'',side:T.DoubleSide,
      color:new T.Color().fromArray(f),map:texture(p.baseColorTexture,true),
      opacity:f[3],transparent:m.alphaMode==='BLEND',alphaTest:m.alphaMode==='MASK'?(m.alphaCutoff??.5):0,
      roughness:p.roughnessFactor??1,metalness:p.metallicFactor??1,roughnessMap:orm,metalnessMap:orm,
      normalMap:texture(m.normalTexture),normalScale:new T.Vector2().setScalar(m.normalTexture?.scale??1),
      aoMap:texture(m.occlusionTexture),aoMapIntensity:m.occlusionTexture?.strength??1,
      emissive:new T.Color().fromArray(m.emissiveFactor||[0,0,0]),emissiveMap:texture(m.emissiveTexture,true),
      emissiveIntensity:m.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1})
  })
  const maillages=gl.meshes.map(m=>m.primitives.map(p=>{
    if((p.mode??4)!==4)throw Error('Triangles attendus dans le modèle')
    const g=new T.BufferGeometry()
    for(const [nom,id] of Object.entries(p.attributes)){
      const attr={POSITION:'position',NORMAL:'normal',TANGENT:'tangent',TEXCOORD_0:'uv',TEXCOORD_1:'uv1',COLOR_0:'color'}[nom]
      if(attr)g.setAttribute(attr,attrs[id])
    }
    if(p.targets?.length){
      g.morphTargetsRelative=true
      for(const [id,k] of [['position','POSITION'],['normal','NORMAL']])if(p.targets[0][k]!=null)g.morphAttributes[id]=p.targets.map(t=>attrs[t[k]])
    }
    if(p.indices!=null)g.setIndex(attrs[p.indices])
    if(!g.attributes.normal)g.computeVertexNormals()
    let mat=mats[p.material]||new T.MeshStandardMaterial({side:T.DoubleSide})
    if(g.attributes.color){mat=mat.clone();mat.vertexColors=true}
    g.name=m.name||''
    return {g,mat}
  }))
  const noeuds=gl.nodes.map(n=>{
    const o=new T.Group()
    o.name=n.name||''
    if(n.matrix)o.applyMatrix4(new T.Matrix4().fromArray(n.matrix))
    else{
      if(n.translation)o.position.fromArray(n.translation)
      if(n.rotation)o.quaternion.fromArray(n.rotation).normalize()
      if(n.scale)o.scale.fromArray(n.scale)
    }
    if(n.mesh!=null)for(const {g,mat} of maillages[n.mesh]){
      const m=new T.Mesh(g,mat)
      m.name=g.name+' · '+mat.name;m.castShadow=m.receiveShadow=true;o.add(m)
    }
    return o
  })
  gl.nodes.forEach((n,i)=>{for(const child of n.children||[])noeuds[i].add(noeuds[child])})
  const scene=gl.scenes[gl.scene??0],g=new T.Group()
  g.name=scene.name||''
  for(const id of scene.nodes)g.add(noeuds[id])
  g.updateMatrixWorld(true)
  return g
}



// Brise-Lames • petits habitants de Bernard, face vers +Z.
// Les volumes sont fermés, sans image. Les pivots vivent à la racine.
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

// Brise-Lames • Les veines d'écume. Monde Y vertical, une unité vaut 25 m.
function merDuPort(T,scene){
  const groupe=new T.Group()
  groupe.name='Mer peinte • vagues et embruns'
  scene.add(groupe)
  let seed=427
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const bornes=x=>Math.max(0,Math.min(255,Math.round(x)))
  // La grande pince, à 18,625 m. Depuis la V37.7 les sept pattes marchent : leur écume les suit (pieds, plus bas).
  const phases=[
    [-7.932,4.518,.381],[-7.16,5.576,.286],[-6.58,5.863,.376],
    [-5.971,6.052,.403],[-5.354,6.233,.385],[-4.763,6.315,.338]
  ]
  const appuis=phases.length
  // Remous sous le bec levé et dans le prolongement de son pouce.
  phases.push([-8.814,-4.416,.397],[-8.23,-4.19,.473],[-7.74,-4.112,.489],
              [-7.073,-3.856,.385],[-7.816,-3.311,.333])
  // Champ de distance à la ligne mouillée. Le coût par fragment reste
  // constant, indépendamment du nombre de pattes et de pinces.
  const nx=384,nz=288,rayons=new Uint8Array(nx*nz).fill(255)
  const sec=new Uint8Array(nx*nz).fill(255)
  for(const [jamb,[x,z,r]] of phases.entries()){
    const u=(x+16)*12-.5,v=(z+12)*12-.5,rr=(r+2.35)*12
    for(let j=Math.max(0,Math.floor(v-rr));j<Math.min(nz,v+rr+1);j++){
      for(let i=Math.max(0,Math.floor(u-rr));i<Math.min(nx,u+rr+1);i++){
        const k=i+j*nx,d=Math.sqrt((i-u)**2+(j-v)**2)/12-r
        rayons[k]=Math.min(rayons[k],bornes(64+82*d))
        if(jamb<appuis)sec[k]=rayons[k]
      }
    }
  }
  const lignes=new Uint8Array(2*nx*nz)
  for(let i=0;i<rayons.length;i++){lignes[2*i]=sec[i];lignes[2*i+1]=rayons[i]}
  const distance=new T.DataTexture(lignes,nx,nz,T.RGFormat)
  distance.magFilter=distance.minFilter=T.LinearFilter;distance.needsUpdate=true

  // Petites touches de peinture périodiques et leurs deux dérivées.
  // La texture est calculée une seule fois, sans image ni ressource externe.
  const N=192,haut=new Float32Array(N*N),grain=new Uint8Array(N*N*4)
  for(const n of [4,8,16,32,64]){
    const grille=Float32Array.from({length:n*n},rand),ampl=Math.pow(4/n,.86)
    for(let j=0;j<N;j++){
      const z=j*n/N,v=Math.floor(z),f=z-v,b=f*f*(3-2*f)
      const k0=n*v,k1=n*((v+1)%n)
      for(let i=0;i<N;i++){
        const x=i*n/N,u=Math.floor(x),w=(u+1)%n,g=x-u,a=g*g*(3-2*g)
        const lo=grille[k0+u]*(1-a)+grille[k0+w]*a
        const hi=grille[k1+u]*(1-a)+grille[k1+w]*a
        haut[j*N+i]+=((lo+b*(hi-lo))-.5)*ampl
      }
    }
  }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=j*N+i
    const dx=haut[j*N+(i+1)%N]-haut[j*N+(i+N-1)%N]
    const dz=haut[((j+1)%N)*N+i]-haut[((j+N-1)%N)*N+i]
    grain[4*k]=bornes(128+1180*dx)
    grain[4*k+1]=bornes(128+1180*dz)
    grain[4*k+2]=bornes(128+163*haut[k])
    grain[4*k+3]=255
  }
  const bruit=new T.DataTexture(grain,N,N)
  bruit.wrapS=bruit.wrapT=T.RepeatWrapping
  bruit.generateMipmaps=true;bruit.magFilter=T.LinearFilter
  bruit.minFilter=T.LinearMipmapLinearFilter;bruit.needsUpdate=true
  // Traits fuselés à bords ébréchés. Les couches sont distinctes pour
  // que la lumière puisse glisser sur le dos et le flanc d'une lame.
  const largeur=512,trait=new Uint8Array(largeur*largeur*4)
  const graineAvant=seed
  function pinceau(c,x,y,demi,epaisseur,pente,courbe,valeur){
    const bruit=rand()*6.28
    for(let i=-Math.floor(demi);i<=demi;i++){
      const q=i/demi,droite=1-q*q
      const centre=y+pente*i+courbe*droite+.47*Math.sin(bruit+i*.281)
      const bord=epaisseur*droite*(.87+.28*q+.122*Math.sin(6*q+bruit))
      const opacite=valeur*(.78+.22*Math.sin(4*q+bruit))
      for(let j=Math.floor(centre-bord);j<=centre+bord+.81;j++){
        const d=Math.min(1,bord+.62-Math.abs(j-centre))
        if(d<=0)continue
        const ind=4*((j&511)*largeur+((x+i)&511))+c
        trait[ind]=Math.max(trait[ind],bornes(d*opacite))
      }
    }
  }
  for(const [canal,n,l,h] of [[0,681,41,5.25],[1,619,32,4.7],[2,384,22,2.4],[3,527,34,2.01]]){
    for(let j=0;j<n;j++){
      const x=Math.floor(rand()*largeur),y=rand()*largeur,r=l*(.27+.94*rand())
      const ep=h*(.37+.77*rand()),angle=(rand()-.5)*.51+(canal===0?.139:-.093)
      const courbe=r*(.5-rand())*.393
      pinceau(canal,x,y,r,ep,angle,courbe,171+rand()*84)
      if(rand()<.43)pinceau(canal,x+3,y+ep*1.93,r*.72,ep*.311,angle,courbe*.787,221)
    }
  }
  seed=graineAvant
  const touches=new T.DataTexture(trait,largeur,largeur)
  touches.wrapS=touches.wrapT=T.RepeatWrapping
  touches.generateMipmaps=true
  touches.magFilter=T.LinearFilter
  touches.minFilter=T.LinearMipmapLinearFilter
  touches.anisotropy=4
  touches.needsUpdate=true
  const temps={value:0},sillage={value:new T.Vector3(-8.55,7.6,0)}
  const miseAEau={value:new T.Vector3(0,0,0)},ruissellement=new T.Group()
  ruissellement.name='Sortie de l’eau • nappes passagères';ruissellement.visible=false;groupe.add(ruissellement)
  const bout={value:1000}
  // V37.7. dehors : du monde immobile à la ville qui penche. oeil : la caméra vue de la mer. course : le chemin fait par Bernard, en mètres.
  // pieds : pour chaque patte, où elle entre dans l'eau (x, z), le rayon mouillé, et l'onde du dernier plongeon (1 à l'impact, puis 0)
  const dehors={value:new T.Matrix4()},oeilMer={value:new T.Vector3()},course={value:new T.Vector2()}
  const pieds={value:Array.from({length:7},()=>new T.Vector4(0,0,-9,0))}
  // V37.7, l'introduction : le contour de l'île à la hauteur de l'eau (emergence.js), et combien l'eau y est brassée
  const contour=new T.DataTexture(new Uint8Array([0]),1,1,T.RedFormat);contour.wrapS=T.RepeatWrapping;contour.magFilter=contour.minFilter=T.LinearFilter;contour.unpackAlignment=1;contour.needsUpdate=true
  const ile={value:new T.Vector4()},remue={value:0}
  const uniforms={contour:{value:contour},ile,remue,bout,miseAEau,dehors,oeilMer,course,pieds,t:temps,sillage,grain:{value:bruit},contacts:{value:distance},touches:{value:touches},aube:aubeVille}

  // Grille plus fine au premier plan. La géométrie porte la houle, le
  // fragment ajoute les vaguelettes qui seraient trop petites pour ses faces.
  const M=248,xyz=new Float32Array((M+1)**2*3),faces=new Uint16Array(M*M*6)
  const espace=i=>{const x=i*2/M-1;return 18.7*x+7*x**5+421*x**25}
  for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){
    const a=j*(M+1)+i,b=a+M+1
    xyz[3*a]=espace(i);xyz[3*a+2]=espace(j)
    if(j<M&&i<M)faces.set([a,b,a+1,a+1,b,b+1],6*(j*M+i))
  }
  const grille=new T.BufferGeometry()
  grille.setAttribute('position',new T.BufferAttribute(xyz,3))
  grille.setIndex(new T.BufferAttribute(faces,1))
  const vagues=`
    uniform float t;
    uniform vec3 sillage;
    uniform vec3 miseAEau;
    uniform sampler2D contacts;
    uniform vec3 oeilMer;
    uniform vec2 course;
    uniform vec4 pieds[7];
    uniform sampler2D contour;
    uniform vec4 ile;
    float bord(vec2 p){
      vec2 contact=texture2D(contacts,p/vec2(32.,24.)+.5).rg;
      float d=(mix(contact.r,contact.g,miseAEau.z)*255.-64.)/82.;
      if(ile.w>.5)d+=ile.w*.1;
      for(int i=0;i<7;i++)d=min(d,length(p-pieds[i].xy)-pieds[i].z);
      if(ile.w>.5){
        vec2 q=p-ile.xy;
        d=min(d,length(q)-10.2*texture2D(contour,vec2(atan(q.y,q.x)/6.28318+.5,ile.z)).r+9.*(1.-smoothstep(24.,58.,ile.w)));
      }
      return d;
    }
    // Repère orienté suivant la houle. Les brisures ondulent le long
    // de la crête et la dérivée de ces mouvements incline la surface.
    vec2 merLocale(vec2 p){
      return vec2(.8*p.x+.6*p.y,-.6*p.x+.8*p.y);
    }
    vec2 meandre(float x){
      return vec2(1.047*x+.58*t,2.46*x-.85*t);
    }
    vec4 angles(vec2 p){
      vec2 m=merLocale(p),a=sin(meandre(m.x));
      return m.x*vec4(.114,-1.13,1.67,-2.62)+m.y*vec4(1.91,2.35,2.53,2.97)
           + vec4(.485*a.x+.181*a.y,-.21*a.x,.307*a.y,0.)
           + t*vec4(-1.407,1.343,-1.61,1.97)+vec4(.62,2.48,1.26,4.93);
    }
    vec3 surface(vec2 p,float d){
      vec2 eau=p+course*.04;
      vec4 a=angles(eau),s=sin(a),c=cos(a);
      float large=1.-smoothstep(28.,53.,length(p));
      vec4 amp=vec4(.092,.042,.032,.018)*large;
      amp.x+=.018*smoothstep(7.5,15.,length(p))*large;
      float h=dot(amp,s+.264*s*s+.099*s*s*s)-.024*large;
      vec4 g=amp*c*(1.+.528*s+.297*s*s);
      vec2 dc=cos(meandre(merLocale(eau).x));
      vec2 pente=vec2(dot(g,vec4(.114+.508*dc.x+.445*dc.y,-1.13-.22*dc.x,1.67+.755*dc.y,-2.62)),
           dot(g,vec4(1.91,2.35,2.53,2.97)));
      pente=vec2(.8*pente.x-.6*pente.y,.6*pente.x+.8*pente.y);
      // Très basse sur l'eau, la caméra voit les crêtes du premier plan
      // passer devant le bateau. Une large épaule de houle le porte.
      float abri=(1.-smoothstep(1.12,6.52,length(p-vec2(-8.55,7.6))))*sillage.z;
      float rasant=(1.-smoothstep(.31,1.34,((oeilMer-vec3(0.,18.625,0.))*.04).y))*sillage.z;
      h-=.33*max(0.,h-.05)*rasant*(1.-abri);
      h=mix(h,.161+.187*h,abri);
      pente*=1.-.813*abri;
      float ecume=1.-smoothstep(.0,1.03,abs(d));
      h+=ecume*(.107+.072*sin(11.*d-3.1*t+s.x+s.w));
      float crique = smoothstep(.57,2.38,length(p-vec2(9.71,0.24)));return vec3(h,pente)*mix(.04,1.,crique);
    }
  `
  const eau=new T.ShaderMaterial({
    uniforms,toneMapped:false,side:T.DoubleSide,
    vertexShader:vagues+`
      uniform mat4 dehors;
      varying vec3 monde;
      varying vec2 pente;
      void main(){
        vec2 p=position.xz;
        vec3 g=surface(p,bord(p));
        pente=g.yz;
        monde=vec3(p.x,g.x,p.y);
        gl_Position=projectionMatrix*viewMatrix*dehors*vec4(monde*25.+vec3(0.,18.625,0.),1.);
      }
    `,
    fragmentShader:vagues+`
      uniform sampler2D grain;
      uniform sampler2D touches;
      uniform float bout;
      uniform float remue;uniform float aube;
      varying vec3 monde;
      varying vec2 pente;
      // L'épaisseur minimale tient compte de la distance, pour éviter
      // les scintillements des lignes d'écume aux angles rasants.
      float ligne(float d,float largeur){
        float bordure=clamp(.57*fwidth(d),.017,.189);
        return 1.-smoothstep(largeur-bordure,largeur+bordure,abs(d));
      }
      void main(){
        // p : le point vu de Bernard. eau : le même point, vu de l'eau qui défile sous lui
        vec2 p=monde.xz,eau=p+course*.04,m=merLocale(eau);
        vec3 oeil=normalize(((oeilMer-vec3(0.,18.625,0.))*.04)-monde);
        float distanceVue=distance(((oeilMer-vec3(0.,18.625,0.))*.04),monde);
        float details=1.-smoothstep(53.,122.,distanceVue);
        vec4 ph=angles(eau);
        vec4 s=sin(ph),c=cos(ph);
        vec3 a=texture2D(grain,m*vec2(.061,.108)+vec2(.012,-.027)*t).rgb;
        vec2 v=m+vec2(.29,.089)*(a.b-.5);
        vec3 b=texture2D(grain,v*vec2(.163,.358)+vec2(-.023,.097)*t).rgb;
        vec3 f=texture2D(grain,(v+.137*b.rg)*vec2(.437,.929)+vec2(.069,-.107)*t).rgb;
        // Deux passages de brosse. Le premier suit la crête, le second
        // hachure la pente dans le sens transversal.
        vec2 toile=m+vec2(.151*s.y+.13*(b.b-.5),.291*s.w+.09*s.z+.129*(a.b-.5));
        vec4 l=texture2D(touches,toile*vec2(.089,.112)+vec2(-.013,-.039)*t);
        vec2 vrille=vec2(.872*v.x-.488*v.y,.488*v.x+.872*v.y);
        vec4 r=texture2D(touches,vrille*vec2(.162,.207)+vec2(.019,.046)*t);
        vec2 rides=(a.rg-.5)*.352+(b.rg-.5)*.315+(f.rg-.5)*.136;
        vec2 courbe=pente+details*vec2(.8*rides.x-.6*rides.y,.6*rides.x+.8*rides.y);
        vec3 n=normalize(vec3(-courbe.x,1.,-courbe.y));
        vec3 reflet=reflect(-oeil,n);
        float face=dot(n,vec3(-.406,.618,.673));
        float flanc=smoothstep(.22,.96,face);
        float brosse=(l.r-.81*l.g)+.63*(r.g-r.r);
        float valeur=.449+.455*monde.y+.39*(face-.54)+.22*(a.b-.5)
                    +.102*(b.b-.5)+.043*(f.b-.5)+.139*brosse*details;
        // Bleus d'encre dans les replis, vert d'eau sur les faces claires.
        // On laisse des bandes de teinte franche entre les mélanges.
        vec3 mer=mix(vec3(.012,.249,.415),vec3(.007,.356,.553),smoothstep(.212,.325,valeur));
        mer=mix(mer,vec3(.008,.433,.595),smoothstep(.368,.454,valeur));
        mer=mix(mer,vec3(.008,.528,.674),smoothstep(.473,.582,valeur));
        mer=mix(mer,vec3(.033,.655,.776),smoothstep(.648,.755,valeur));
        mer=mix(mer,vec3(.147,.794,.866),smoothstep(.77,.861,valeur));
        float lagon=smoothstep(.255,.702,texture2D(grain,eau*.025+vec2(-.004,.012)*t).b);
        mer+=vec3(.001,.021,-.013)*lagon;
        mer=mix(mer,vec3(.016,.518,.766),smoothstep(38.,93.,distanceVue)*.57);
        float nuit=smoothstep(.229,.8,l.g+.289*r.a)*(.32+.68*(1.-flanc));
        mer=mix(mer,vec3(.017,.277,.409),.449*nuit*details);
        mer+=vec3(.002,.091,.083)*details*(l.r+.51*r.g+.247*l.a);
        mer=mix(mer,vec3(.066,.752,.891),smoothstep(.271,.823,r.a+l.a*.358)*.438*flanc*details);
        // Ombre sous le crabe. Le bleu y reste saturé, même à contre-jour.
        float d=bord(p);
        float flotte=length((p+vec2(-.1,.63)+rides*.99)/vec2(8.91,5.57));
        float ombre=1.-smoothstep(.52,1.21,flotte);
        float pres=1.-smoothstep(.04,1.63,d);
        mer=mix(mer,mer*vec3(.54,.622,.74)+vec3(.011,.026,.102),max(ombre*.93,pres*.79));
        // Liséré bleuté et nervures en réserve de blanc sur trois trains
        // de lames. Les petites ruptures suivent aussi les touches du fond.
        float e=c.x+.136*(b.b-.5)+.142*(f.g-.5)+.087*(l.a-l.r);
        float e2=c.y+.181*(a.g-.5)+.113*(f.b-.5);
        float e3=c.z+.109*(b.g-.5);
        float vif=smoothstep(.322,.531,a.b+.147*(r.a-.3)+.161*s.y+.103*s.z);
        float ecart=.081+.166*l.b+.076*r.b+.099*(f.b-.427);
        float ruban=ligne(e,ecart)*smoothstep(.61,.95,s.x);
        float brisant=ligne(e2,.069+.115*r.b)*smoothstep(.67,.953,s.y);
        float petit=ligne(e3,.036+.063*l.a)*smoothstep(.732,.977,s.z);
        float bordBleu=ligne(e-.162,.146)*smoothstep(.668,.951,s.x);
        float crete=ruban*vif+brisant*smoothstep(.52,.775,b.b+.25*s.x+.24*l.r)
                   +petit*smoothstep(.62,.844,a.b+.294*b.g);
        mer=mix(mer,vec3(.069,.808,.881),clamp(.542*bordBleu+.37*brisant+.247*petit,0.,1.)*details);
        mer+=vec3(.05,.126,.117)*vif*details*ligne(e+.052,.228)*smoothstep(.61,.95,s.x);
        float crayon=smoothstep(.362,.629,l.b+.348*r.b)*smoothstep(.439,.712,valeur+.08*b.r);
        float gouttes=smoothstep(.708,.921,f.r*.54+f.b*.51+r.b*.451)
                    *smoothstep(.251,.67,s.x+.44*s.y);
        float blanc=clamp(crete*1.51+crayon+.86*gouttes,0.,1.)*details;
        // Bande de soleil à gauche, en tirets couleur miel. La direction
        // est fixe dans le monde, le reflet se déplace avec l'observateur.
        vec2 vis=-oeil.xz/max(length(oeil.xz),.001),soleil=vec2(.542,-.8404);
        float ray=abs(dot(vis,vec2(-soleil.y,soleil.x))+.075*(a.b-.5)+.028*(f.b-.5));
        float voie=(1.-smoothstep(.007,.082,ray))*smoothstep(.875,.963,dot(vis,soleil));
        voie*=details*(1.-smoothstep(.56,.92,oeil.y));
        float miroir=dot(reflet,normalize(vec3(soleil.x,.28,soleil.y)));
        float orFin=smoothstep(.491,.782,l.b+.36*r.b+.32*b.g+.149*a.b);
        float orVif=smoothstep(.875,.993,miroir)*smoothstep(.489,.673,b.g+.275*r.a);
        float refletOr=clamp(voie*(1.38*orFin+.87*orVif+.71*blanc),0.,1.);
        mer+=vec3(.024,.077,.028)*voie;
        mer=mix(mer,vec3(.975,1.,.992),blanc);
        mer=mix(mer,mix(vec3(1.,.804,.349),vec3(1.,1.,.942),
             smoothstep(.389,.937,orFin+.26*orVif)),refletOr);
        // Écume brassée autour des aplombs. Une zone blanche compacte est
        // suivie de deux couronnes effilochées et de gouttelettes isolées.
        float d0=d+.391*(a.b-.5)+.221*(b.b-.5)+.115*(f.b-.5)+.144*(r.r-r.g);
        float front=sin(14.55*d0-3.085*t+1.79*(b.b-.5));
        float remous=(1.-smoothstep(.29,1.95,d))*(.56+.44*b.b);
        float mousse=1.-smoothstep(.21,.653,d0+.19*(f.b-.5));
        mousse+=remous*(1.28*smoothstep(.457,.914,front)+smoothstep(.571,.793,f.b+.19*a.g+.131*r.b));
        mousse+=.74*remous*smoothstep(.385,.69,l.b+.42*r.r);
        float brassage=mix(.41,1.,miseAEau.z);
        mousse*=brassage;
        // L'île se lève : l'eau blanchit contre elle, et des anneaux s'en vont
        if(remue>.01){
          float z=d+.6*(b.b-.5)+.3*(f.g-.5);
          mousse+=remue*((1.-smoothstep(.25,1.7,z))*smoothstep(.30,.66,f.b+.3*r.b)
            +(1.-smoothstep(.10,.24,abs(fract(z*.40-t*.50)-.5)))*(1.-smoothstep(1.4,6.5,z))*smoothstep(.36,.70,l.b+.45*r.b));
        }
        // Une patte vient de plonger : un anneau d'écume s'ouvre autour d'elle
        for(int i=0;i<7;i++){
          float k=pieds[i].w;if(k<.01)continue;
          float q=length(p-pieds[i].xy)+.30*(b.b-.5)+.2*(f.g-.5),large=.13+.30*(1.-k);
          mousse+=1.5*k*(1.-smoothstep(large*.4,large,abs(q-.45-2.7*(1.-k))))*smoothstep(.25,.62,l.b+.5*r.b+.4*k);
        }
        mer=mix(mer,vec3(.308,.836,.971),remous*.758*brassage);
        mer=mix(mer,vec3(.985,1.,.999),clamp(mousse,0.,1.));
        vec2 coque=merLocale(p-sillage.xy);
        float proue=length(coque/vec2(.416,.164));
        float ressac=proue+.19*(b.g-.5)+.154*(f.b-.5);
        
   // Contact du caboteur au niveau moyen de la mer. Repère des couples de coque.
   vec2 quai=p*25.-vec2(244.996,6.);
   float hb=quai.y;
   float demi=2.61;
   if(hb< -4.48)demi=mix(2.4,2.61,clamp((hb+6.241)/1.761,0.,1.));
   if(hb< -6.241)demi=mix(1.717,2.4,clamp((hb+8.37)/2.129,0.,1.));
   if(hb< -8.37)demi=mix(.05,1.717,clamp((hb+10.28)/1.91,0.,1.));
   if(hb>4.51)demi=mix(2.61,2.34,clamp((hb-4.51)/2.308,0.,1.));
   if(hb>6.818)demi=mix(2.34,1.63,clamp((hb-6.818)/2.462,0.,1.));
   float carene=max(abs(quai.x)-demi,max(-10.28-hb,hb-9.28));
   float feston=.15*sin(3.2*hb+1.6*t+quai.x)+.067*cos(6.7*hb-2.1*t);
   float cote=carene+.107*feston;
   mer=mix(mer,vec3(.008,.272,.358),.67*(1.-smoothstep(.0,1.376,cote)));
   float dentelle=1.-smoothstep(.058,.17,abs(cote-.224-feston));
   mer=mix(mer,vec3(.786,.973,.964),.835*dentelle);
   float refletBois=1.-smoothstep(.85,1.66,ressac);
        float ourlet=1.-smoothstep(.045,.296,abs(ressac-1.071));
        mer=mix(mer,vec3(.019,.267,.397),refletBois*.72*sillage.z);
        mer=mix(mer,vec3(.969,1.,1.),ourlet*smoothstep(.262,.619,b.b+.25*r.a)*sillage.z);
        mer=mix(mer,vec3(.397,.773,.898),smoothstep(14.,55.,distanceVue)*.897);
        // Au bout de la vue, elle prend la couleur de la mer peinte sur l'horizon (airPort, dans decor.js)
        vec3 large=mix(vec3(.12,.48,.66),vec3(.018,.28,.40),smoothstep(0.,.39,oeil.y));
        large=mix(vec3(.53,.82,.92),large,smoothstep(0.,.031,oeil.y));
        vec3 fin=mix(pow(clamp(mer,0.,1.),vec3(2.2)),large,smoothstep(.34,.84,distanceVue*25./bout));
        // L'aube : l'eau vire au prune, l'écume au rose, et le large prend la couleur du ciel
        if(aube>.001){float clair=dot(fin,vec3(.3,.59,.11));fin=mix(fin,mix(mix(fin*vec3(1.9,.60,.86)+vec3(.075,.008,.035),vec3(1.,.80,.70),smoothstep(.45,.95,clair)),vec3(.95,.52,.36),.85*(1.-smoothstep(0.,.10,oeil.y))),aube);}
        gl_FragColor=vec4(fin,1.);
        #include <colorspace_fragment>
      }
    `
  })
  const nappe=new T.Mesh(grille,eau)
  nappe.name='Lames et crêtes';nappe.frustumCulled=false;groupe.add(nappe)
  // dedans : l'inverse de dehors, tenu à jour par allure.js
  const dedans=new T.Matrix4()
  nappe.onBeforeRender=(r,s,camera)=>{oeilMer.value.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(dedans)}

  return {groupe,temps,bout,contour,ile:ile.value,remue,dehors:dehors.value,dedans,course:course.value,pieds:pieds.value}
}

function galerieDuPort(T,moufle,camera,ciel,solPort,peintre,coque){
const MAP=(x,y,z)=>new V(236+x,190.625+y,6+z)
const gCave=[],gLumiere=new T.Group()
moufle.root.add(gLumiere);gLumiere.position.set(-236,-190.625,-6)
const reliefCave=new T.ShaderMaterial({
 vertexColors:true,side:T.DoubleSide,
 vertexShader:`varying vec3 col,pose,nor;
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   pose=w.xyz-vec3(0.,166.625,0.);
   col=color.rgb;
   nor=normalize(mat3(modelMatrix)*normal);
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,
 fragmentShader:`varying vec3 col,pose,nor;
 void main(){
  vec3 p=pose;
  vec3 oeil=cameraPosition-vec3(0.,166.625,0.);
  float d=distance(oeil,p);
  // Ouverture douce au passage d'un pilier ou d'une lanterne en gros plan.
  float trame=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  if(d<1.46&&trame>smoothstep(.59,1.46,d))discard;
  vec3 n=normalize(nor);if(dot(n,oeil-p)<0.)n=-n;
  float bord=max(0.,dot(n,normalize(oeil-p)));
  float s=cos(p.z*.802+.395)+.18*cos(p.z*1.72);
  float cyan=smoothstep(.15,.83,cos(p.z*.256+1.)+.11*sin(p.y*.77));
  float lune=max(0.,dot(n,normalize(vec3(-.72,.87,.363))));
  float soleil=max(0.,dot(n,normalize(vec3(.39,.73,-.663))));
  float halo=1.-smoothstep(1.,5.3,abs(p.y-4.1));
  float couleur=.825+.19*s+.14*cos(p.x*1.6+p.z*.14);
  vec3 lumi=vec3(.167,.218,.314)+lune*vec3(.48,.605,.83)*(.52+cyan*.68);
  lumi+=vec3(1.,.51,.213)*couleur*(.112+halo*.36+soleil*1.01);
  float eau=1.-smoothstep(1.3,4.,p.y);
  lumi+=vec3(.097,.854,.951)*eau*cyan*.726;
  float pied=mix(.56,1.,smoothstep(.0,.56,p.y));
  pied=mix(pied,.76+.12*cos(p.z*2.7),n.y>.95&&p.y<.12?1.:0.);
  lumi*=pied;
  float clair=exp(-.027*dot(p-vec3(209.6,4.9,8.87),p-vec3(209.6,4.9,8.87)));
  lumi+=vec3(.71,.34,.12)*clair;
  float puits=1.-smoothstep(2.4,8.5,length(p.xz-vec2(209.6,8.87)));
  float bas=1.-smoothstep(23.95,29.1,p.y);
  lumi+=vec3(.038,.72,1.14)*puits*bas*(.36+max(0.,-n.y));
  float hall=1.-smoothstep(10.,19.,abs(p.z-5.));
  lumi+=hall*vec3(.11,.47,.68)*(.55+.55*cyan)*smoothstep(1.,13.,p.y)+hall*vec3(.10,.12,.17);
  vec3 sortie=col*lumi;
  if(col.r>.96&&col.g>.39&&col.b>.064&&col.b<.125)sortie+=vec3(1.32,.62,.158);
  if(col.g>.67&&col.b>.51&&col.r<.26)sortie+=vec3(.03,.61,.613);
  sortie*=.72+.28*smoothstep(.018,.28,bord);
  float f=1.-exp(-.000303*d*d);
  sortie=mix(sortie,vec3(.033,.081,.114),f*.962);
  float veille=exp(-.070*dot(p-vec3(206.1,23.1,8.87),p-vec3(206.1,23.1,8.87)));
  sortie+=vec3(.025,.226,.32)*veille;
  gl_FragColor=vec4(sortie,1.);
  #include <colorspace_fragment>
 }`
})
for(let [n,o] of Object.entries(moufle.pieces)){
 const num=parseInt(n)
 if(num>=27&&num<50||num===50||num===14||num===8||num===9)for(let m of o.children)if(m.isMesh)gCave.push([m,m.material,num])
}
const texel=new Uint8Array(64*64*4)
for(let i=0;i<4096;i++){
 const r=Math.hypot((i%64-31.5)/32,(Math.floor(i/64)-31.5)/32)
 texel.set([255,191,81,Math.round(174*Math.max(0,1-r)**3)],i*4)
}
let trait=new T.DataTexture(texel,64,64);trait.needsUpdate=true
const effets=new T.SpriteMaterial({map:trait,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
for(let [x,y,z,k] of moufle.lumieres){
 let o=new T.Sprite(effets)
 o.position.set(x,y+166.625,z);o.scale.setScalar(k*2.7);gLumiere.add(o)
}
// Le premier portique définit la fenêtre par laquelle on aperçoit le puits.
// La coque et la voirie restent visibles autour de son ouverture.
function cadrageMine(u,branche,vueTrain){
 const radial=0,elv=0,zoom=1,coffre=moufle.plan,aspect=()=>camera.aspect
 const {x,y,z,a}=moufle.etatRail(u,branche)
 const v=vueTrain,etroit=aspect()<.99

 let rayon=v===1?.04:v===2?6.86:5.971
 let hauteur=v===1?2.51:v===2?7.41:4.246
 let tour=radial+(u<29.12?0:.025*branche)
 let h=clamp(hauteur+elv*3,1.08,7.5)
 let lo=rayon/zoom
 const pivot=new V(x,y,z),avance=new V(-Math.cos(a),0,Math.sin(a))
 let oeil=pivot.clone().add(new V(Math.cos(tour+a)*lo,h,-Math.sin(tour+a)*lo))
 if(u<29.12){
   oeil.y=Math.min(oeil.y,27.67)
   oeil.z=clamp(oeil.z,7.52,10.22)
 }
 if(v===1){
  oeil=pivot.clone().addScaledVector(avance,2.079);oeil.y+=2.38
 }
 // Avancer l'objectif sous le treuil pour libérer la ligne de fuite.
 if(v!==1&&u<29.12){
   const debut=clamp((u-3.1)/5.5,0,1),fin=clamp((28.9-u)/4,0,1)
   const poids=debut*debut*(3-2*debut)*fin
   if(Math.cos(radial)>.6){
    oeil.x+=poids*(x+clamp((v===2?.91:1.431)/zoom,.24,4.2)-oeil.x)
    const relèvement=clamp((231.395-oeil.x)/.425,0,1)
    oeil.y+=poids*(27.55+.36*relèvement-oeil.y)
    oeil.z+=(8.87-oeil.z)*poids*.92
   }
 }
 const P=coffre.profils
 if(u>=29.12){
  oeil.z=clamp(oeil.z,-60.27,66.795)
  const k=Math.max(P.findIndex(p=>p[0]>=oeil.z),1)
  const A=P[k-1],B=P[k],val=i=>A[i]+(B[i]-A[i])*(oeil.z-A[0])/(B[0]-A[0])
  const margin=val(2)-val(1)>9?2.11:1.027
  if(u>33.45)oeil.x=clamp(oeil.x,val(1)+margin,val(2)-margin)
  if(u>33.41)oeil.y=Math.min(oeil.y,val(3)*(v===2?.767:.735))
  if(v===2&&u>42)oeil.y=Math.min(oeil.y,val(3)*.51)
  if(val(3)<8.6&&v!==1){
    const tunnel=clamp((8.6-val(3))*.94,0,1)
    oeil.x=oeil.x+(moufle.axeRail(oeil.z)-oeil.x)*tunnel*.9
    oeil.y=Math.min(oeil.y,3.236+.91*(1-tunnel))
  }
 }
 let cible=pivot.clone().addScaledVector(avance,v===1?7:v===2?1.5:2.26);cible.y+=v===1?2.653:v===2?1.48:1.923
 if(v!==1&&u<29.12){
   const k=clamp((u-3.1)/5.5,0,1)*clamp((28.9-u)/4,0,1)
   cible.lerp(new V(x-10.4,26.64,8.87),k)
 }
 if(v===1){
   let regard=tour+a
   if(u>=29.12&&u<39.12)regard=tour+branche*1.571*clamp((24-y)/24*.74+.26*clamp((u-35.12)/4,0,1),0,1)
   cible=oeil.clone().add(new V(-Math.cos(regard)*6,elv*7+.18,Math.sin(regard)*6))
 }
 if(u>=29.12&&u<43.54&&v!==1){
  const k=clamp((u-29.12)/.807,0,1)*clamp((43.54-u)/4.3,0,1)
  const angle=radial+branche*.216
  const p=new V(209.6+1.711*Math.cos(angle),Math.min(y+7.035,28.873),8.87-1.742*Math.sin(angle))
  oeil.lerp(p,k);cible.lerp(pivot.clone().add(new V(-.214,1.016,0)),k)
 }
 if(u>=28.3&&u<39.65&&v!==1){
  const angle=radial+.068
  const suivi=v===2?13.85:clamp(y+4.41,6.35,26.8)
  oeil.set(209.933+Math.sin(angle)*8.1/zoom,suivi+elv*6,8.87-Math.cos(angle)*(v===2?13.5:5.681)/zoom)
  cible.set(v===2?207.21:209.24,v===2?10.3:y+1.484,8.735)
 }
 if(v===2&&u>40&&u<57&&branche<0){
  let k=Math.min(1,(u-40)/5,(57-u)/4)
  oeil.lerp(new V(201.6+4*Math.sin(radial),11.35+elv*5,6.70-7*(zoom-1)),k)
  cible.lerp(new V(208.1,4.06,-4.75),k)
 }
 camera.position.copy(MAP(oeil.x-236,oeil.y-24,oeil.z-6))
 const but=MAP(cible.x-236,cible.y-24,cible.z-6)
 camera.near=.034;camera.fov=etroit?84:v===1?70:v===2?73:71
 camera.updateProjectionMatrix();camera.lookAt(but);ciel.position.copy(camera.position);camera.updateMatrixWorld()
}

const creux=new T.Shape()
creux.moveTo(-2.87,-.08);creux.lineTo(2.87,-.08);creux.lineTo(2.87,3.239)
creux.absarc(0,3.239,2.87,0,Math.PI,false);creux.closePath()
const seuil=new T.Mesh(new T.ShapeGeometry(creux,24),new T.MeshBasicMaterial({
 colorWrite:false,depthTest:false,depthWrite:false,side:T.DoubleSide,
 stencilWrite:true,stencilRef:1,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ReplaceStencilOp
}))
seuil.position.set(-8.065,0,2.87)
seuil.rotation.y=Math.PI/2;seuil.renderOrder=-9999
moufle.root.add(seuil)
const fenetre=reliefCave.clone()
fenetre.stencilWrite=true;fenetre.stencilRef=1;fenetre.stencilFunc=T.EqualStencilFunc
const aMasquer=new Set(matierePort)
coque.traverse(o=>{if(o.isMesh)aMasquer.add(o.material)})
let etat=-1
function regler(mode){
 if(mode===etat)return
 const dedans=mode===2,porte=mode===1
 seuil.visible=porte
 for(const m of aMasquer){
   m.stencilWrite=porte;m.stencilRef=1;m.stencilFunc=T.NotEqualStencilFunc
 }
 gLumiere.visible=dedans
 for(const [m,mat,num] of gCave){
   const profond=num>=27&&num<49
   m.material=dedans?reliefCave:porte?(profond?fenetre:reliefCave):mat
   m.castShadow=m.receiveShadow=!dedans&&!profond
 }
 solPort.visible=!dedans
 for(const [n,o] of Object.entries(moufle.pieces)){
   const num=parseInt(n)
   if(num>=27&&num<49)o.visible=dedans||porte
   if([10,2,7,3,4,6,19,20,26].includes(num))o.visible=!dedans
 }
 peintre.shadowMap.needsUpdate=true
 etat=mode
}
regler(0)
return {regler,cadrageMine}
}

// Port arrière • tous les points sont en mètres dans le monde de la ville.
// La grue reste solidaire de la Forge. La barque est à 2 m du niveau moyen.
const portArriere=new T.Group()
portArriere.name='La Forge • Le port suspendu'
mondeRue.add(portArriere)
const levage={
 d:0,cap:0,v:0,phase:'haut',duree:0,vue:0,az:0,el:0,zoom:1,
 mode:0,u:0,branche:-1,lot:false,livres:[0,0],chemin:null,rail:0
}
let appareil=null,ouverture=null
const presDuPort=()=>positionRue.x>150&&Math.abs(positionRue.z-6)<78
const auPonton=()=>positionRue.x>=230.98&&positionRue.z>=-.8&&positionRue.z<5.4&&positionRue.y<191
async function ouvrirGrue(){
 if(ouverture)return ouverture
 ouverture=(async()=>{
   // Bernard et la mer sont les mêmes pour toute la ville (colosse.js)
   const {coque,mer}=await eveillerBernard()
   const m=construirePonton(T,kit,figurine,true)
   const cave=galerieDuPort(T,m,cameraRue,airPort,solPort,peintre,coque)
   portArriere.add(m.root)
   // Les anciennes silhouettes du ponton cèdent leur place aux corps articulés du jeu.
   m.barque.add(m.colis)
   m.colis.position.set(-2.87,-.659,0)
   m.colis.rotation.set(0,0,0)
   // Pieds et garde-corps de la dernière travée.
   const g=kit.groupe()
   for(const s of [-1,1]){
     for(const z of [-5.47,-7.21]){
       kit.box(g,209.96+s*1.168,203.82,z,.208,1.32,.206,0x125467)
       kit.box(g,209.96+s*1.168,204.51,z,.263,.093,.259,0xffbb39)
     }
     kit.box(g,209.96+s*1.168,204.31,-6.23,.12,.133,1.83,0xd78a3e)
   }
   portArriere.add(kit.fusion(g,'Retour du palier'))
   // Éviter les piliers au premier plan tout en gardant les marches entières.
   const garde=materiauVille(T.DoubleSide,false)
   const pieces=Object.entries(m.pieces)
   const ponts=pieces.filter(([n])=>[1,2,3,4,5,6,7,8,9,10,11,12,14,18,19,20,23,24,25,26,50].includes(parseInt(n))).flatMap(([,o])=>o.children.filter(v=>v.isMesh)).map(o=>[o,o.material])
   const levageFret=equiperFret(m)
   appareil={m,mer,cave,coque,ponts,garde,levageFret}
   peintre.shadowMap.needsUpdate=true
   return appareil
 })().catch(e=>{ouverture=null;throw e})
 return ouverture
}
function suiviDuPort(t){
 const proche=presDuPort()&&etatRue==='rue'
 if(proche&&!ouverture&&!suiviDuPort.echec)ouvrirGrue().catch(e=>{suiviDuPort.echec=true;messageRue(e.message)})
 portArriere.visible=!!appareil&&proche
 if(appareil){
   const {m,cave,ponts,garde}=appareil
   cave.regler(0)
   // La barque flotte : vue des rues, elle monte et descend avec la mer
   m.barque.position.y=(m.barque.repos??=m.barque.position.y)+_a.set(240,NIVEAU_MER,6).applyMatrix4(allure.dehors).y-NIVEAU_MER
   for(const [m,mat] of ponts)m.material=proche&&positionRue.x>208?garde:mat
 }
 const bouton=rue('Embarquer'),entree=proche&&Math.abs(positionRue.y-203.2)<1.6&&positionRue.x>206&&positionRue.x<213&&positionRue.z<.24&&positionRue.z>-7.1
 const ici=proche&&auPonton()
 bouton.hidden=fenetreRue||!(ici||entree)
 if(!bouton.hidden){
   const v=ici?'Prendre la grue':'Descendre au port'
   if(bouton.lastElementChild.textContent!==v)bouton.lastElementChild.textContent=v
 }
}
function dessinerPort(c,pt){
 if(positionRue.x<145)return
 c.save()
 const points=[[209.96,-4.5],[209.96,-11.207],[232.56,-11.207],[232.56,3.38],[239,3.38]]
 c.beginPath()
 points.forEach(([x,z],i)=>c[i?'lineTo':'moveTo'](...pt({x,z})))
 for(const [l,col] of [[12,'#29353b'],[7,'#ffc056']]){c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 c.translate(...pt({x:239,z:3.38}));c.fillStyle='#ffcb6b';c.beginPath();c.arc(0,0,16,0,2*pi);c.fill()
 c.lineWidth=3;c.strokeStyle='#15394b';c.beginPath();c.arc(0,-7,3,0,pi*2);c.moveTo(0,-4);c.lineTo(0,10);c.moveTo(-9,2);c.quadraticCurveTo(0,16,9,2);c.moveTo(-6,-1);c.lineTo(6,-1);c.stroke()
 c.restore()
}
// Trajets courts sur le vrai platelage. Les compagnons passent le tourniquet en file.
const routePort=[[209.96,-3.3],[209.96,-11.207],[232.56,-11.207],[232.56,3.38],[238.9,3.38]]
const placePont=[4.63,2.96,1.36],filePont=[2.92,3.38,3.69]
function mettreSurPont(dt){
 for(let i=0;i<3;i++){
   const p=new V(236+placePont[i],190.638-levage.d,filePont[i])
   animerPas(groupesRue[i],p,1.9+i*.11,false,0,dt)
   if(!i)positionRue.copy(p)
 }
}
function trajetPort(descente,duHaut=false){
 const l=levage
 l.phase=descente?'entree':'sortie'
 l.duree=0
 const etapes=descente?(duHaut?routePort.slice(0,4):[routePort[3]]):[routePort[3]]
 l.chemin=groupesRue.map((g,i)=>{
  const p=g.pivot.position.clone()
  const fin=descente?[236+placePont[i],filePont[i]]:[232.58,1.1+i*1.33]
  const points=[p,...etapes.concat([fin]).map(([x,z])=>new V(x,(solMoufle(x,z)??(x<220?203.205:190.625))+.014,z))]
  let len=0
  for(let n=0;n<points.length;n++){
   const a=points[n],b=points[n-1]
   if(b)len+=Math.hypot(a.x-b.x,a.z-b.z)
   a.l=len
  }
  return {points,len,attente:(descente?i:2-i)*.128}
 })
}
function marcherVersGrue(dt){
 const l=levage,entree=l.phase==='entree',long=l.chemin[0].len>16
 l.duree+=dt
 let fini=true
 for(const [i,{points,len,attente}] of l.chemin.entries()){
   const k=Math.max(0,l.duree-attente)*(long?8.2:4.7),d=Math.min(len,k)
   if(k<len)fini=false
   const n=points.findIndex((a,j)=>j>0&&a.l>=d)
   const b=points[n],a=points[n-1],p=a.clone().lerp(b,(d-a.l)/Math.max(.00001,b.l-a.l))
   const hauteur=solMoufle(p.x,p.z)
   if(hauteur!==null)p.y=hauteur+.018
   if(p.x>235.6&&p.x<236.22)p.y=190.692
   animerPas(groupesRue[i],p,Math.atan2(b.x-a.x,b.z-a.z),k>0&&k<len,0,dt)
   if(i===0)positionRue.copy(p)
 }
 if(!fini)return
 l.chemin=null;l.duree=0
 if(entree){
   l.phase='haut'
   if(long)vueGrue(0)
 }else reprendreForge()
}
async function embarquer(direct=false){
 if(etatRue!=='rue'||enMontage||(!direct&&(fenetreRue||rue('Embarquer').hidden)))return
 const haut=!direct&&!auPonton()
 quitterRue();oublierVue();jalons.visible=true;fermerPanneau();interrompreClavier()
 rue('Embarquer').hidden=true
 etatRue='quai'
 messageRue('Ouverture du port suspendu…',16000)
 try{
   await Promise.race([Promise.all([chargerLot('rue4'),ouvrirGrue()]),new Promise((_,non)=>setTimeout(()=>non(Error('la connexion ne répond pas')),25000))])
 }catch(e){etatRue='rue';messageRue('Port inaccessible · '+e.message);return}
 clearTimeout(tMessage);rue('Avis').hidden=true
 const vue=vueDepart()
 etatRue='grue';quartierRue=4
 pasRue.v=pasRue.haut=0
 for(const o of hostiles)o.pivot.visible=false
 rue('HUD').hidden=true;rue('Grue').hidden=false
 portArriere.visible=grandLarge.visible=appareil.coque.visible=appareil.mer.groupe.visible=true
 appareil.m.barque.position.y=appareil.m.barque.repos??appareil.m.barque.position.y
 for(const [m,mat] of appareil.ponts)m.material=mat
 const l=levage
 l.duree=0;l.rail=0;l.cap=l.v=l.raccord=0
 vueGrue(0)
 if(direct){
   l.phase='haut';mettreSurPont(0)
 }else trajetPort(true,haut)
 Son.phase('rue',4)
 cadreGrue();retourVue=vueVers(vue)
 dessinerGrue(0,performance.now())
}
// La caméra glisse d'un point de vue à l'autre : d'autant plus haut et longtemps que c'est loin
const vueDepart=()=>({p:cameraRue.position.clone(),q:cameraRue.quaternion.clone(),fov:cameraRue.fov})
const vueVers=v=>{
 const b=cameraRue.position.clone(),d=v.p.distanceTo(b);if(mouvementReduit.matches||d<.5)return null
 // Elle s'élève assez pour ne traverser ni un toit ni la falaise
 const touche=haut=>{let n=0;for(let i=1;i<40;i++){const k=i/40,e=k*k*(3-2*k);_vv.lerpVectors(v.p,b,e);_vv.y+=haut*Math.sin(pi*e);if(passageVol(_vv.x,_vv.z,_vv.y,.4)>_vv.y+.05)n++}return n}
 let haut=clamp(d*.2-2,0,60),mieux=touche(haut);for(let h=haut+3;mieux&&h<100;h+=3){const n=touche(h);if(n<mieux){mieux=n;haut=h}}
 return Object.assign(v,{haut,duree:clamp(700+d*9+haut*6,800,2900),touche:mieux})
}
const _vv=new V()
function reprendreForge(){
 const l=levage,vue=vueDepart()
 l.phase='haut';l.duree=0;l.chemin=null
 positionRue.set(232.56,190.643,1.10)
 for(const d of groupesRue)d.cap=pi
 appareil.cave.regler(0)
 etatRue='rue'
 airPort.scale.setScalar(1);cameraRue.fov=54;cameraRue.near=.065;cameraRue.far=1000;cameraRue.updateProjectionMatrix()
 Object.assign(pasRue,{cap:pi,az:0,inclinaison:.215,marche:0,portee:5.82,camera:.215})
 pasRue.route=Array.from({length:44},(_,j)=>({p:positionRue.clone().add(new V(0,0,j*.083)),dist:-j*.083,h:0,cap:pi}))
 for(const g of groupesRue)g.ecart=0
 interrompreClavier();mettreLieu(4);avancerRue(0);viserRue(0,true);retourVue=vueVers(vue)
 rue('HUD').hidden=false;rue('Grue').hidden=true
 toileRue.focus({preventScroll:true})
 messageRue('Vers la Forge · En haut à gauche',2100)
 rue('Avis').classList.add('sortieQuai')
}
function restituerFret(){
 const {m,levageFret}=appareil
 levageFret.repos()
 if(levage.lot){m.fret.add(m.colis);m.colis.position.set(-2.72,0,-2.87)}
 else{m.barque.add(m.colis);m.colis.position.set(-2.87,-.659,0)}
 m.colis.rotation.set(0,0,0)
}
function sortirGrue(direct=false){
 if(etatRue!=='grue')return
 const l=levage
 if(l.phase==='entree'){
   l.chemin=null;l.duree=0;l.phase='haut';vueGrue(0);mettreSurPont(0)
   return
 }
 if(l.phase==='haut'&&!direct){vueGrue(0);trajetPort(false);return}
 // Retour immédiat. Seul un dépôt terminé consomme la palette et compte.
 l.rail=l.u=l.raccord=l.d=l.v=l.cap=l.mode=0
 appareil.m.etat(0,0,l.branche)
 restituerFret()
 reprendreForge()
 suiviDuPort(performance.now())
 soleilAu(positionRue,true)
}
function commanderTreuil(sens){
 const l=levage
 l.phase='cable';l.cap=sens;l.v=0
 if(l.vue===0||l.vue===3){l.ancien=l.vue;l.raccord=.84;vueGrue(1)}
}
function vueGrue(v){
 const l=levage
 l.vue=v;l.el=l.az=0;l.zoom=1
}
function voieGrue(voie){
 const l=levage
 l.mode=0;l.sens=1;l.branche=voie;l.rail=1;l.phase='wagon';l.u=0;l.duree=0;l.raccord=0
}
function ordreGrue(second=false){
 if(etatRue!=='grue')return
 const l=levage
 switch(l.phase){
 case 'haut':
   if(l.lot)voieGrue(second?1:-1)
   else commanderTreuil(1)
   break
 case 'cable':
   if(second)commanderTreuil(-l.cap)
   else l.phase='pause'
   break
 case 'pause':commanderTreuil(second?-l.cap:l.cap);break
 case 'bas':
   if(l.lot||second)commanderTreuil(-1)
   else{l.phase='chargement';l.duree=0;vueGrue(3)}
   break
 case 'wagon':
   if(second){
     if(!l.lot)break
     l.rail=l.sens=-(l.rail||l.sens)
   }else if(l.rail){l.sens=l.rail;l.rail=0}
   else l.rail=l.sens
   break
 }
}
function toucheGrue(k,code){
 const l=levage
 if(k==='escape'){sortirGrue(true);return}
 if(l.chemin){if(k===' ')sortirGrue(true);return}
 if(l.phase==='haut'&&l.lot){
    if(k==='1'||code==='Digit1')ordreGrue(false)
    if(k==='2'||code==='Digit2')ordreGrue(true)
 }else if(k===' '||k==='e')ordreGrue()
 else if(k==='f'&&!rue('Autre').hidden)ordreGrue(true)
 if(k==='v'){
   if(l.phase==='wagon'||l.phase==='depot')l.mode=(l.mode+1)%3
   else vueGrue(l.vue===4?2:l.vue===2?(l.d===170?3:l.d>0?1:0):4)
 }
}
function conduiteGrue(dt){
 const l=levage,{m}=appareil
 l.raccord=Math.max(0,l.raccord-dt)
 if(l.chemin){marcherVersGrue(dt);return}
 if(l.phase==='cable'){
   const reste=l.cap>0?170-l.d:l.d
   l.v=Math.min(l.v+dt*16,21,1.4+Math.sqrt(33*reste))
   l.d=clamp(l.d+l.cap*Math.min(reste,dt*l.v),0,170)
   if(l.d===0||l.d===170){
     l.ancien=l.vue;l.raccord=l.vue===1?.84:0
     l.v=0;l.phase=l.d?'bas':'haut'
     vueGrue(l.d?3:0)
   }
 }
 if(l.phase==='chargement'){
   l.duree+=dt
   const u=clamp(l.duree/3.03,0,1)
   const f=doux((u-.22)/.46)
   // Une seule paletée va de la cale au chariot, avec une levée pour passer le rebord.
   const h=1.093*doux((u-.055)/.164)-.434*doux((u-.68)/.114)
   m.colis.position.set(-2.87-6.126*f,-.659+h,0)
   appareil.levageFret.barque(u,f,h)
   if(u===1){
     m.fret.add(m.colis);m.colis.position.set(-2.72,0,-2.87)
     l.lot=true;l.phase='bas';l.duree=0
   }
 }
 if(l.phase==='wagon'&&l.rail){
   l.sens=l.rail
   const vitesse=l.u>29&&l.u<35.12?1.64:l.u>27&&l.u<40?3.5:l.u<12?5.86:10.58
   const fin=l.branche<0?105.12:94.12
   l.u=clamp(l.u+dt*vitesse*l.rail,0,fin)
   if(l.u===fin&&l.rail>0){m.etat(l.d,l.u,l.branche);m.root.attach(m.colis);l.phase='depot';l.duree=0}
   if(l.u===0&&l.rail<0){
     l.phase='haut';l.rail=0;l.mode=0;vueGrue(0)
     if(!l.lot)restituerFret()
   }
 }
 if(l.phase==='depot'){
   l.duree+=dt
   const u=clamp(l.duree/1.98,0,1)
   appareil.levageFret.depot(l.branche,u)
   if(u===1){l.livres[l.branche<0?0:1]++;l.lot=false;l.phase='wagon';l.rail=l.sens=-1;l.duree=0}
 }
 m.etat(l.d,l.u,l.branche)
 mettreSurPont(dt)
}

// Le port suspendu se monte et se dessine une fois pendant le chargement : la première visite ne fige plus rien
async function chaufferGrue(){
 if(petiteMachine)return
 await ouvrirGrue();if(pressee)return
 const c=cameraRue,avant={p:c.position.clone(),q:c.quaternion.clone(),fov:c.fov}
 try{
  portArriere.visible=true;await Promise.race([peintre.compileAsync(portArriere,c,sceneCommune),new Promise(ok=>setTimeout(ok,2500))])
  c.position.set(262,206,-22);c.lookAt(236,191,6);c.fov=48;c.updateProjectionMatrix();peintre.render(sceneCommune,c)
 }finally{portArriere.visible=false;c.position.copy(avant.p);c.quaternion.copy(avant.q);c.fov=avant.fov;c.updateProjectionMatrix()}
}

// Palan télescopique de bord et deux lignes de levage au-dessus des butoirs.
// Le même chargement est successivement enfant de la barque, du wagon, puis du port.
function equiperFret(m){
 const {groupe,box,barre,forme,cyl,fusion}=kit
 const acier=0x20384b,peinture=0x10707b,or=0xfeb947,miel=0xc48244,chanvre=0xa46938
 const palan=groupe()
 const fil=(g,x,y,z,X,Y,Z,r,c)=>barre(g,new V(x,y,z),new V(X,Y,Z),r,c)
 const base=groupe()
 for(const s of [-1,1]){
   const z=2.87+1.31*s
   cyl(base,2.09,2.34,z,.123,4.52,peinture)
   for(const y of [.23,3.54,4.37])cyl(base,2.09,y,z,.17,.22,or)
   fil(base,2.09,2.71,z,-.11,4.717,2.87,.083,acier)
 }
 box(base,2.09,4.587,2.87,.33,.23,3.06,acier)
 box(base,.946,4.758,2.87,2.76,.36,.38,peinture)
 for(const x of [-.31,1.98])box(base,x,4.755,2.87,.14,.42,.43,or)
 m.barque.add(fusion(base,'Potence de la Belle'))
 const mat=box(m.barque,0,4.77,2.87,1,.202,.24,acier)
 const bout=box(m.barque,0,4.71,2.87,.249,.402,.349,or)
 const ligne=cyl(m.barque,0,0,2.87,.036,1,chanvre)
 function crochet(g){
   const f=groupe()
   cyl(f,0,.098,0,.11,.203,or)
   forme(f,new T.TorusGeometry(.098,.034,6,12),acier,0,0,0)
   const o=fusion(f,'Crochet de charge')
   g.add(o);return o
 }
 const prise=crochet(m.barque)
 // Palette et élingues, assez étroites pour traverser l'entrée du tunnel.
 for(const s of [-1,1]){
   box(palan,2.72,.746,2.87+s*.75,3.53,.1,.142,miel)
   for(const t of [-1,1]){
     const x=2.72+1.66*s,z=2.87+t*1.03
     fil(palan,x,.758,z,x,2.77,z,.026,chanvre)
     fil(palan,x,2.77,z,2.72,3.319,2.87,.026,chanvre)
   }
 }
 forme(palan,new T.TorusGeometry(.092,.026,7,12),or,2.72,3.329,2.87).rotation.y=pi/2
 const panier=fusion(palan,'Élingues et semelles')
 m.colis.add(panier)
 function barque(u,f,h){
   const repli=doux((u-.83)/.17)
   const x=-.15-6.126*f*(1-repli)
   const y=3.401-.659+h+1.472*doux((u-.79)/.04)
   bout.position.x=prise.position.x=ligne.position.x=x
   prise.position.set(x,y,2.87)
   mat.scale.x=.34+6.126*f*(1-repli);mat.position.x=x+.5*mat.scale.x-.04
   ligne.scale.y=Math.max(.06,4.65-y);ligne.position.y=(4.65+y)*.5
 }
 const lignes=[-1,1].map(s=>{
   const {x,z}=m.etatRail(s<0?105.12:94.12,s)
   const portique=groupe()
   box(portique,x,8.35,z,4.7,.35,.422,acier)
   for(const a of [-1,1]){
     cyl(portique,x+1.99*a,9.42,z,.132,2.33,peinture)
     fil(portique,x+a*1.928,8.51,z,x+a*.771,9.711,z,.083,or)
   }
   box(portique,x,8.069,z,1.78,.454,.442,peinture)
   for(let j=-2;j<=2;j++)box(portique,x+j*.295,8.038,z,.141,.327,.458,or)
   const g=fusion(portique,'Palan du magasin')
   g.position.set(-236,-24,-6)
   m.root.add(g)
   const cordon=cyl(g,x,0,z,.043,1,miel),croche=crochet(g)
   return u=>{
     const h=3.86*doux((u-.286)/.714)
     const y=3.401+h+3.89*(1-doux(u/.286))
     cordon.position.y=(y+7.976)*.5;cordon.scale.y=7.976-y
     croche.position.set(x,y,z)
     if(u>0)m.colis.position.y=h-24
   }
 })
 function repos(){for(const f of lignes)f(0);barque(0,0,0)}
 repos()
 return {barque,depot:(s,u)=>lignes[s<0?0:1](u),repos}
}

// Cadrages de la grue et pupitre de conduite. Même toile et même caméra que la rue.
const anglesGrue=['VuePont','VueRoue','VueLarge']
const enGalerie=()=>levage.phase==='wagon'||levage.phase==='depot'
function cadreGrue(){
 const l=levage,{m,mer,cave,coque}=appareil
 if(enGalerie()){
   cave.cadrageMine(l.u,l.branche,l.mode)
   const dedans=cameraRue.position.x<=228.06||l.u>=29.12
   cave.regler(dedans?2:1)
   coque.visible=mer.groupe.visible=!dedans
   soleilAu(positionRue)
   return
 }
 cave.regler(0)
 coque.visible=mer.groupe.visible=true
 let angle,site,distance,focale=41,proche=.065
 const cible=new V(236,190.625,6),aspect=cameraRue.aspect,haut=aspect<1.17
 const {d,vue}=l
 if(l.chemin&&l.chemin[0].len>16){
   cible.copy(positionRue);cible.y+=.96
   angle=-.92;site=.5;distance=15.8;focale=48
 }else if(vue===2){
   cible.add(new V(-21,-98,0));angle=-1.108;site=.11;distance=365;focale=43;proche=.49
 }else if(vue===1){
   cible.add(new V(3,.81-d,-.64));angle=-.736;site=.208;distance=18.43;focale=43
 }else if(vue===3){
   cible.add(new V(6.6,-168.69,-.32));angle=-.769;site=.496;distance=25.5;focale=43
 }else if(vue===4){
   cible.add(new V(-3,4.0,-5.69));angle=-1.263;site=.106;distance=13.12;focale=44
 }else{
   cible.add(new V(-1.04,1.3,0));angle=-.835;site=.33;distance=36.55;focale=41
 }
 // Au départ et à l’accostage, raccorder les deux objectifs dans le même espace.
 if(l.raccord>0&&!l.chemin&&(vue===1||((vue===0||vue===3)&&l.ancien===1))){
   const bas=(vue===1?l.ancien:vue)===3
   const poids=doux(vue===1?l.raccord/.84:1-l.raccord/.84)
   cible.set(239,191.435-d,5.36).lerp(bas?new V(242.6,21.935,5.68):new V(234.96,191.925,6),poids)
   angle=-.736+poids*(bas?-.033:-.099)
   site=.208+poids*(bas?.288:.122)
   distance=18.43+poids*(bas?7.07:18.12)
   focale=43-(bas?0:2*poids)
 }
 if(l.phase==='chargement'&&vue===3){
   // Vue latérale du palan. Se rapprocher avant la translation, dégager la vergue.
   const f=doux(l.duree/.64)*doux((3.03-l.duree)/.67)
   cible.lerp(new V(241.69,22.64,8.74),f)
   angle+=f*(-1.924-angle)
   site+=f*(.542-site)
   distance+=f*(16.1-distance)
   focale+=f*2
 }
 distance*=Math.max(1,(vue===2?.99:1.28)/aspect)/l.zoom
 angle+=l.az;site=clamp(site+l.el,-1.15,1.42)
 const dir=new V(Math.cos(angle)*Math.cos(site),Math.sin(site),Math.sin(angle)*Math.cos(site))
 if(haut)cible.y-=Math.min(1,distance/56)
 cameraRue.position.copy(cible).addScaledVector(dir,distance)
 cameraRue.position.y=Math.max(19.81,cameraRue.position.y)
 cameraRue.near=proche;cameraRue.far=2600+distance
 airPort.scale.setScalar(cameraRue.far*.88/356)
 cameraRue.fov=focale;cameraRue.updateProjectionMatrix();cameraRue.lookAt(cible)
 airPort.position.copy(cameraRue.position)
 vuePort.value.copy(cible)
 soleilAu(l.vue===4?new V(236,191,6):positionRue)
 if(l.phase==='cable'||l.phase==='chargement'||l.raccord>0||l.dernierePhase!==l.phase||l.ombre!==d)peintre.shadowMap.needsUpdate=true
 l.ombre=d;l.dernierePhase=l.phase
}
const txtGrue=(nom,txt)=>{const a=rue(nom);if(a.textContent!==txt)a.textContent=txt}
function pupitreGrue(){
 const l=levage,{phase:p,d,cap,lot,livres,u,branche}=l
 const rail=enGalerie(),versBas=cap===1,sens=versBas?'Remonter':'Descendre'
 const but=branche<0?'La Ferronnerie':'Le Garde-manger'
 let titre='Le port suspendu',etat='',description='',action='',alt='',metre=Math.round(172-d)+' m sur mer',val=1-d/170
 switch(p){
 case 'entree':etat='Embarquement';description='Ton équipage rejoint le ponton.';break
 case 'sortie':etat='Débarquement';description='L’escalier remonte vers la Forge.';break
 case 'haut':
   if(lot){etat='À livrer';description='Choisis le magasin qui recevra le chargement.';action='Ferronnerie';alt='Vivres'}
   else{etat='Amarré à la Forge';description='Descends chercher la cargaison de la Belle de Lillers.';action='Descendre'}
   break
 case 'pause':case 'cable':
   etat=p==='pause'?'En suspension':versBas?'Descente':'Remontée'
   description=lot?'Fûts et caisses à bord.':'Le ponton s’aligne sur le pont du bateau.'
   action=p==='pause'?'Reprendre':'Pause';alt=sens;break
 case 'bas':
   etat=lot?'Cargaison à bord':'Bord à bord';titre='La Belle de Lillers'
   description=lot?'Le chariot est prêt à remonter.':'Les deux passerelles sont en place.'
   action=lot?'Remonter':'Charger';alt=lot?'':'Remonter'
   break
 case 'chargement':etat='Chargement';description='Les fûts passent sur le chariot.';break
 case 'depot':case 'wagon':{
   titre='Les Grandes Réserves'
   const {y,z}=appareil.m.etatRail(u,branche)
   const lieu=appareil.m.plan.domaines.find(([a,b])=>z>=a&&z<=b)
   etat=p==='depot'?'Livraison':u<27?'Galerie d’entrée':u<35.12?'Puits de la Forge':u<39.12?'Aiguillage':lieu?.[2]||but
   description=p==='depot'?but+' · Déchargement':l.rail<0?'Retour au ponton':!l.rail?'Chariot à l’arrêt':'Destination · '+but
   metre=u>=29.12&&u<39.12?Math.round(24-y)+' m sous le quai':Math.round(Math.min(u,29.12)+Math.max(0,u-39.12))+' m de voie'
   val=u/(branche<0?105.12:94.12)
   if(p!=='depot'){action=l.rail?'Pause':'Reprendre';if(l.lot)alt=(l.rail||l.sens)>0?'Revenir':'Repartir'}
   break
 }
 }
 txtGrue('Secteur',rail?'Sous la Forge':'Port-à-Faux  /  La Forge')
 txtGrue('Emplacement',titre);txtGrue('Etape',etat);txtGrue('Metres',metre);txtGrue('Consigne',description)
 rue('Course').style.width=(val*100).toFixed(2)+'%'
 const n=livres[0]+livres[1]
 if(rue('Livre').dataset.n!==String(n)){
  rue('Livre').dataset.n=n;rue('Livre').innerHTML='<b>'+n+'</b> livraison'+(n>1?'s':'')
 }
 const choix=p==='haut'&&lot
 const quitter=l.chemin?'Passer':p==='haut'?'Débarquer':'Quitter la grue'
 for(const [nom,txt,touche] of [['Action',action,choix?'1':'E'],['Autre',alt,choix?'2':'F'],['Poser',quitter,'Échap']]){
   const b=rue(nom);b.hidden=!txt;txtGrue(nom,txt)
   if(b.dataset.touche!==touche)b.dataset.touche=touche
 }
 rue('Angles').hidden=!!l.chemin
 for(const [i,nom] of anglesGrue.entries()){
   txtGrue(nom,(rail?['Suivi','En tête','En hauteur']:['Ponton','Treuil','Ensemble'])[i])
   const v=rail?l.mode:l.vue===2?2:l.vue===4?1:0
   rue(nom).setAttribute('aria-pressed',String(i===v))
 }
}
function dessinerGrue(dt,t){
 conduiteGrue(dt)
 if(etatRue!=='grue'){suiviDuPort(t);return}
 cadreGrue();glisserVersRue();pupitreGrue()
}
rue('AccesGrue').onclick=()=>embarquer(true)
rue('Embarquer').onclick=()=>embarquer()
rue('Action').onclick=()=>ordreGrue()
rue('Autre').onclick=()=>ordreGrue(true)
rue('Poser').onclick=()=>sortirGrue()
for(const [i,nom] of anglesGrue.entries())rue(nom).onclick=()=>{
 if(enGalerie()){levage.mode=i;return}
 // La caméra glisse jusqu'au nouveau point de vue
 const vue=vueDepart();vueGrue(i===0?(levage.d===170?3:levage.d>0?1:0):i===1?4:2);cadreGrue();retourVue=vueVers(vue);if(retourVue){retourVue.duree=Math.min(1700,retourVue.duree);retourVue.haut*=.25}
}
function etatGrue(){
 const {phase,d,u,branche,lot,livres,rail,vue,mode,cap,v}=levage
 return {prete:!!appareil,phase,d,u,branche,lot,livres:[...livres],rail,vue,mode,cap,v,sol:solPort.visible,
   camera:cameraRue.position.toArray(),quai:auPonton(),grue:portArriere.visible,
   roue:appareil?.m.mouvements.find(o=>o.userData.axe==='treuil')?.rotation.z,
   chariot:appareil?.m.fret.getWorldPosition(new V()).toArray(),palette:appareil?.m.colis.getWorldPosition(new V()).toArray()}
}

// Le 48. La terrasse est une destination de la carte. La porte est le seul passage en salle.
// La position dans la rue, la file, la chasse et le plateau restent en place pendant la visite.
const seuil48={x:58.56,z:16.49},repere48=new V(57.64,241.74,16.88)
let decor48=null,livraison48=null,visite48=null,masque48=0
const bouton48=rue('Entrer48'),action48=rue('Action48'),indication48=rue('Indication48')
function charger48(){
 if(!livraison48)livraison48=librairiePort('rues/le48.js').then(()=>{
  if(!window.atelierDu48)throw Error('Décor du 48 incomplet')
 }).catch(e=>{livraison48=null;throw e})
 return livraison48
}
function devant48(){
 const {x,z}=positionRue
 return quartierRue===8&&x>=57.94&&x<59.22&&z>14.94&&z<17.15&&Math.abs(positionRue.y-237.82)<1.2&&pasRue.haut<.01&&pasRue.v===0
}
function baliser48(){
 const {x,z}=positionRue
 const terrasse=etatRue==='rue'&&!fenetreRue&&!enMontage&&quartierRue===8&&x<66.6&&x>57.7&&z>11.8&&z<17.45
 const seuil=terrasse&&devant48()
 bouton48.hidden=!seuil
 calqueRue.classList.toggle('pres48',terrasse)
 indication48.hidden=!terrasse||seuil
 if(!terrasse)return
 if(!livraison48&&!baliser48.essai){baliser48.essai=true;charger48().catch(()=>{})}
 if(seuil)return
 const d=Math.hypot(x-seuil48.x,z-seuil48.z)
 const guide=x>59.05?'Traverse la passerelle':'Longe la façade'
 const txt=guide+' · '+Math.max(1,Math.round(d))+' m'
 if(indication48.lastElementChild.textContent!==txt)indication48.lastElementChild.textContent=txt
 const p=repere48.clone().project(cameraRue)
 if(p.z>1||p.z< -1||(d<5.4&&Math.abs(p.x)<.91&&p.y<.96)){indication48.hidden=true;return}
 indication48.style.left=clamp(50+p.x*50,Math.min(48,10000/innerWidth),Math.max(52,100-10000/innerWidth))+'%'
 indication48.style.top=clamp(50-p.y*50-10,innerWidth<580?23:14,68)+'%'
}
function placerAu48(sortie=false){
 const {x,z}=seuil48,h=arrivee(x,z)
 if(!h)throw Error('Aucun appui devant le 48')
 pasRue.p.set(x,h.y,z);pasRue.marche=pasRue.v=pasRue.haut=0
 // En sortant, il nous fait face. En arrivant par la carte, il regarde la porte
 pasRue.az=pi/2-.23;pasRue.cap=sortie?pi/2-.42:-pi/2;pasRue.inclinaison=.184;pasRue.portee=6.9
 // Reconstituer le trajet réellement praticable, en tournant au bout du ponton.
 pasRue.route=[]
 for(let i=0;i<70;i++){
  const d=.083*i,trace=d+.72*clamp((d-1.42)/.92,0,1)
  const versPont=Math.min(trace,3.18),ecart=Math.max(0,trace-3.18)
  const sol=arrivee(x+ecart,z-versPont)
  if(sol)pasRue.route.push({p:new V(sol.x,sol.y,sol.z),dist:-d,h:0,cap:ecart?-pi/2:-.47})
 }
 enDanger=-1;immunite=0;mettreLieu(8)
 avancerRue(0);viserRue(0,true);guetter(0)
}
async function rejoindre48(){
 if(etatRue!=='rue'||enMontage||survolVille)return
 try{
  await survoler(new V(seuil48.x,237.82,seuil48.z),pi/2-.23,async (pret,encore)=>{
   await bandesArrivees();if(!encore())return
   if(quartierMonte!==8)await preparerRonde(8,true)
   placerAu48();pret()
  })
  etatRue='rue';surveiller(0,0);Son.phase('rue',8)
  clearTimeout(tMessage);rue('Avis').hidden=true;baliser48()
 }catch(e){return reprendreRue(e)}
}
function suspendre48(label){
 const etatAvant=etatRue;etatRue='seuil';interrompreClavier();poserElan()
 for(const d of groupesRue)d.geste=null
 clearTimeout(tMessage);rue('Avis').hidden=true;oublierVue();jalons.visible=true
 bouton48.hidden=indication48.hidden=rue('Embarquer').hidden=rue('Sonner').hidden=true
 const fond=rue('Seuil48')
 fond.lastElementChild.textContent=label
 // L'iris se ferme sur le héros
 const c=vuePort.value.clone().project(cameraRue),droit=etatAvant==='rue'&&Math.abs(c.x)<1&&Math.abs(c.y)<1
 fond.style.setProperty('--x',droit?(50+c.x*50).toFixed(1)+'%':'50%');fond.style.setProperty('--y',droit?(50-c.y*50).toFixed(1)+'%':'52%')
 clearTimeout(masque48);fond.hidden=false;fond.classList.remove('ouvert')
 toileRue.focus({preventScroll:true})
 return new Promise(ok=>setTimeout(ok,matchMedia('(prefers-reduced-motion: reduce)').matches?0:400))
}
function reveler48(){
 const fond=rue('Seuil48')
 fond.style.setProperty('--x','50%');fond.style.setProperty('--y','56%')
 fond.classList.add('ouvert')
 masque48=setTimeout(()=>{fond.hidden=true},620)
 derniereImage=performance.now();interrompreClavier()
 toileRue.focus({preventScroll:true})
}
const depart48=[3.315,.008,2.48],haltes48=[[-1.32,.008,-.46],[1.545,.008,-2.246]]
const coins48=[
 {id:'sortie',label:'Sortir au Fanal',x:5.34,z:1.98,d:1.67},
 {id:'service',label:'Voir les chopes',x:-2.25,z:.65,d:1.89,vue:[[-2.342,1.56,1.128],[-3.107,1.189,.805],41]},
 {id:'table',label:'Voir la table',x:2.79,z:.43,d:2.08,vue:[[1.649,1.747,2.083],[2.854,.867,.437],45]},
 {id:'cartes',label:'Voir la partie de cartes',x:1.78,z:-3.43,d:1.83,vue:[[.665,1.62,-2.14],[1.77,.824,-3.43],39]},
 {id:'foyer',label:'Regarder le feu',x:4.7,z:-1.3,d:2.14,vue:[[1.94,1.71,-2.33],[4.91,1.43,-1.34],54]},
 {id:'port',label:'Regarder le port',x:0,z:-5.11,d:1.69,vue:[[.124,1.797,-1.321],[-.11,2.025,-8.841],53]}
]
function point48(){
 const {p}=visite48
 let choix=null,dist=Infinity
 for(const c of coins48){
  const d=Math.hypot(p.x-c.x,p.z-c.z)
  if(d<c.d&&d<dist){dist=d;choix=c}
 }
 return choix
}
function commandes48(){
 const v=visite48,c=v.plan||point48()
 const label=v.arrivee!==null?'':v.plan?'Revenir en salle':c?.label
 if(label&&action48.lastElementChild.textContent!==label)action48.lastElementChild.textContent=label
 action48.hidden=!label
 calqueRue.classList.toggle('detail48',!!v.plan)
 rue('Vue48').hidden=!!v.plan
 const vue=rue('Vue48')
 if(vue.getAttribute('aria-pressed')!==String(v.yeux)){
  vue.setAttribute('aria-pressed',String(v.yeux))
  vue.lastElementChild.textContent=v.yeux?'Vue de dos':'Vue libre'
 }
}
function agir48(){
 if(etatRue!=='taverne'||visite48.arrivee!==null)return
 if(visite48.plan)visite48.plan=null
 else{
  const c=point48()
  if(!c)return
  if(c.id==='sortie')return sortir48()
  visite48.plan=c
 }
 interrompreClavier();commandes48();toileRue.focus({preventScroll:true})
}
function changerVue48(){
 if(etatRue!=='taverne'||visite48.plan)return
 const v=visite48;v.arrivee=null;v.yeux=!v.yeux;v.angle=v.yeux?.04:.248
 commandes48();toileRue.focus({preventScroll:true})
}
function restituer48(){
 const v=visite48
 if(v){
  for(const [i,d] of groupesRue.entries()){
   const avant=v.avant[i]
   personnes.add(d.pivot);d.pivot.visible=avant.visible
   d.ombre.scale.copy(avant.ombre);d.ecart=avant.ecart
   animerMarin(d,avant.p,avant.cap,false,0,0)
  }
  visite48=null
 }
 peintre.setRenderTarget(null)
 decor48?.relacher()
 calqueRue.classList.remove('dans48','detail48')
 rue('Salle48').hidden=true;rue('HUD').hidden=false
 etatRue='rue';interrompreClavier();tailleEcran()
 if(v)placerAu48(true);else{avancerRue(0);viserRue(0,true)}
 prochainRadar=0;baliser48();suivreObjectif();peintre.shadowMap.needsUpdate=true
}
function echec48(e){
 console.warn('Le 48',e)
 try{restituer48()}finally{reveler48()}
 messageRue('Ouverture du 48 impossible. Ton équipe est restée dans la rue.',4200)
}
async function entrer48(){
 if(etatRue!=='rue'||fenetreRue||enMontage||!combatPret||!devant48())return
 quitterRue()
 try{
  await Promise.all([suspendre48('La taverne du 48'),charger48(),preparation])
  decor48??=window.atelierDu48(T,peintre)
  const p=new V(...depart48)
  visite48={p,cap:-pi/2,az:.837,angle:.242,arrivee:matchMedia('(prefers-reduced-motion: reduce)').matches?null:0,recul:3.88,yeux:false,plan:null,
   elan:{x:0,z:0,v:0,y:0,vy:0,vs:0,air:0,envol:false,sauts:0,salto:0,choc:0,bond:0,memo:0},
   amis:haltes48.map(a=>new V(...a)),
   avant:groupesRue.map(d=>({cap:d.cap,p:d.pivot.position.clone(),ombre:d.ombre.scale.clone(),visible:d.pivot.visible,ecart:d.ecart}))}
  // Garder les squelettes et l'équipement du joueur. Les ennemis ne quittent jamais la rue.
  for(const d of groupesRue){
   decor48.scene.add(d.pivot);d.pivot.visible=true;d.ombre.scale.set(.36,1,.28)
  }
  calqueRue.classList.remove('pres48');calqueRue.classList.add('dans48')
  rue('Salle48').hidden=false
  dessiner48(performance.now(),0)
  etatRue='taverne';reveler48()
 }catch(e){echec48(e)}
}
async function sortir48(){
 if(etatRue!=='taverne')return
 await suspendre48('Retour au Fanal')
 restituer48();reveler48()
}
function touche48(e,k){
 if(k==='tab'||(k==='enter'||k===' ')&&e.target.tagName==='BUTTON')return
 e.preventDefault()
 if(etatRue==='seuil')return
 if(!e.repeat){
  if(k==='escape')return visite48.plan?agir48():sortir48()
  if(k==='f'||k==='enter')return agir48()
  if(k==='v')return changerVue48()
  if(k==='n')return rue('Son').click()
  if(k==='o')return reglerImage()
  if(k==='g')return faireGeste()
  if(k===' ')sauter48()
  if(k==='r'){visite48.arrivee=null;visite48.az=visite48.cap+pi;visite48.angle=visite48.yeux?.04:.242;visite48.recul=3.88}
 }
 if(!visite48.plan)touchesRue.add(k)
}
function tourner48(dx,dy){
 const v=visite48;v.arrivee=null
 if(!v.plan){
  v.az-=dx*.0059
  v.angle=clamp(v.angle+dy*.0044,v.yeux?-1.18:-.24,v.yeux?1.17:.96)
 }
}
function passage48(x,z){
 if(Math.abs(x)>5.07||z< -4.69||z>4.67)return false
 for(const {volume:b} of decor48.obstacles){
  if(b.min.y>1.82)continue
  const dx=x-clamp(x,b.min.x,b.max.x),dz=z-clamp(z,b.min.z,b.max.z)
  if(dx*dx+dz*dz<.32*.32)return false
 }
 for(const a of visite48.amis)if(Math.hypot(a.x-x,a.z-z)<.835)return false
 return true
}
// Traverser le seuil puis arrondir le coin du banc. Le moindre geste rend la main.
function franchir48(dt){
 const v=visite48
 if(v.arrivee===null)return false
 if(v.plan||appuiRue||mancheRue.x||mancheRue.y||touchesRue.size){
  v.arrivee=null
  return false
 }
 const t=v.arrivee=Math.min(1,v.arrivee+dt/1.26)
 const u=t*t*(3-2*t),k=t*(1.55-t*.55)
 const x=depart48[0]+(.03-depart48[0])*k,z=depart48[2]+(1.39-depart48[2])*k*k*k
 if(!passage48(x,z)){v.arrivee=null;return false}
 v.p.x=x;v.p.z=z;v.az=.837*(1-u)
 v.cap=-pi/2*(1+k*k)
 if(t===1)v.arrivee=null
 return t<1
}
// Le même élan que dehors, à l'échelle de la salle : il prend sa vitesse, freine, et saute sous les poutres
const PLAFOND48=2.02,SAUT48=.66
function sauter48(){const v=visite48;if(v&&!v.plan){v.arrivee=null;v.elan.memo=.13}}
function marcher48(dt){
 const v=visite48,p=v.p,e=v.elan,c=v.plan?null:commandeRue(dt,v.az)
 let w=e.v
 if(!dt)return
 if(c){
  const b=Math.atan2(c.x,c.z),a=w>.05?Math.atan2(e.x,e.z):b,cap=a+clamp(angleCourt(a,b),-(w<1?60:20)*dt,(w<1?60:20)*dt)
  w+=clamp((c.court?4.71:2.65)*c.f*(1-.3*clamp(Math.abs(angleCourt(cap,b))/1.4,0,1))-w,-26*dt,(e.air?9:21)*dt)
  v.cap=cap;e.x=Math.sin(cap)*w;e.z=Math.cos(cap)*w
 }else{const k=Math.max(0,w-(e.air?3:19)*dt)/Math.max(1e-6,w);e.x*=k;e.z*=k}
 const x=p.x,z=p.z,trajet=Math.hypot(e.x,e.z)*dt,pas=Math.max(1,Math.ceil(trajet/.075))
 for(let i=0;i<pas;i++){
  if(e.x&&passage48(p.x+e.x*dt/pas,p.z))p.x+=e.x*dt/pas
  if(e.z&&passage48(p.x,p.z+e.z*dt/pas))p.z+=e.z*dt/pas
 }
 // Contre un meuble, il ne garde que la vitesse qu'il a vraiment
 e.v=Math.min(Math.hypot(e.x,e.z),Math.hypot(p.x-x,p.z-z)/dt+.6)
 const n=Math.hypot(e.x,e.z);if(n>1e-6){e.x*=e.v/n;e.z*=e.v/n}
 e.memo=Math.max(0,e.memo-dt)
 if(e.memo>0&&(!e.air||e.sauts<2&&e.air>.09)){decoller(e,vitesseSaut()*Math.sqrt(SAUT48)*(e.air?.72:1),!!e.air);e.memo=0;bruitRue('bond',.7,e.sauts===2?1.35:1)}
 for(let r=dt;r>1e-5&&e.air;r-=1/90){
  const choc=tomber(e,Math.min(r,1/90),0,touchesRue.has(' '))
  if(e.y>PLAFOND48){e.y=PLAFOND48;e.vy=Math.min(0,e.vy)}
  if(choc){e.choc=choc;if(e.duree>.17)bruitRue('atterrit',clamp(choc/16,.2,.8))}
 }
}
function cadrer48(){
 const {p,az,angle,recul,plan,yeux}=visite48,C=decor48.camera
 C.aspect=innerWidth/innerHeight
 const etroit=clamp((1.1-C.aspect)/.61,0,1)
 if(plan){
  const [oeil,cible,f]=plan.vue
  C.position.set(...oeil);C.lookAt(...cible);C.fov=f+etroit*33
  for(const d of groupesRue)d.pivot.visible=false
 }else{
  const a=new V(Math.cos(angle)*Math.sin(az),Math.sin(angle),Math.cos(angle)*Math.cos(az))
  const centre=p.clone();centre.y=1.147+visite48.elan.y*.42
  C.fov=61+etroit*17
  const borne=(d,l,h,x)=>Math.abs(d)<.00001?1e6:((d>0?h:l)-x)/d
  let dist=Math.min(recul,borne(a.x,-5.22,5.22,centre.x),borne(a.z,-4.88,4.92,centre.z),borne(a.y,.52,3.72,centre.y))
  // La perche se raccourcit au contact d'un mur ou d'un meuble haut. Masquer un compagnon s'il occulte le chef.
  const rayon=new T.Ray(centre,a),hit=new V()
  for(const {volume:b} of decor48.obstacles)if(rayon.intersectBox(b,hit))dist=Math.min(dist,centre.distanceTo(hit)-.16)
  const libre=yeux||dist<1.46
  if(libre){C.position.copy(p);C.position.y=1.49+visite48.elan.y;C.lookAt(C.position.clone().sub(a))}
  else{C.position.copy(centre).addScaledVector(a,dist);C.lookAt(centre)}
  groupesRue[0].pivot.visible=!libre
  for(let i=1;i<3;i++){
   const ami=visite48.amis[i-1].clone();ami.y=1.01
   const surAxe=ami.clone().sub(centre).dot(a)
   groupesRue[i].pivot.visible=libre||surAxe<=0||surAxe>dist+.35||rayon.distanceToPoint(ami)>.774
  }
 }
 C.updateProjectionMatrix()
}
function dessiner48(t,dt){
 const v=visite48,e=v.elan,guide=franchir48(dt)
 animerAllure(dt)
 if(!guide)marcher48(dt)
 animerMarin(groupesRue[0],v.p,v.cap,guide||e.v>.05,e.y,dt,1.01,null,guide?null:{v:e.v,vy:e.vy,sol:!e.air,choc:e.choc,elan:e.bond,salto:e.salto})
 e.choc=e.bond=0
 for(let i=1;i<3;i++){
  const a=v.amis[i-1],proche=Math.hypot(v.p.x-a.x,v.p.z-a.z)<2.57
  const cap=proche?Math.atan2(v.p.x-a.x,v.p.z-a.z):i===1?1.03:-.584
  animerMarin(groupesRue[i],a,cap,false,0,dt,1.01)
 }
 cadrer48();commandes48()
 // Dedans on ne voit pas la mer : ce sont les lustres et l'image qui disent que Bernard marche
 decor48.balancer(allure.plie.x*1.3*vieBernard.ressenti,allure.plie.z*1.3*vieBernard.ressenti);sentirCamera(decor48.camera,.9)
 decor48.rendu(matchMedia('(prefers-reduced-motion: reduce)').matches?0:t)
}
function etat48(){
 const v=visite48
 return v?{position:v.p.toArray(),vue:v.plan?.id||(v.yeux?'yeux':'equipe'),arrivee:v.arrivee!==null,action:v.arrivee!==null?null:point48()?.id||null,entree:v.avant[0].p.toArray(),acteurs:groupesRue.map(d=>d.pivot.parent===decor48.scene)}:null
}
bouton48.onclick=entrer48;action48.onclick=agir48
rue('Sortir48').onclick=sortir48;rue('Vue48').onclick=changerVue48
rue('Acces48').onclick=rejoindre48


// V37.6 : les commandes de la ville dans le mode debug. Le panneau, les mesures et le rapport sont dans jeu/debug.js.
// Rien ne tourne ici tant que la caméra drone, le sol ou le regard des guetteurs ne sont pas allumés.
let drone=null,tapis=null,regards=null
// La vraie partie pendant un essai, quartiers et équipe. Elle attend en mémoire : l'enregistrement du jeu, lui, ne bouge pas
let vraieVille=null,vraieEquipe=null,aRendre=false
const debugLibre=()=>etatRue==='rue'&&!enMontage&&!fenetreRue&&!drone&&!vol&&!emergence&&!vueColosse&&combatPret

// ---------- les quartiers. La première triche ouvre un essai : rien n'est enregistré, et la vraie progression revient à la fermeture du panneau
function mettreDeCote(){if(!vraieVille){vraieVille=[...refuges];vraieEquipe=structuredClone(equipage)}}
function poserQuartiers(l){
 refuges.clear();for(const q of l)refuges.add(q)
 mettreLieu(quartierRue);if(regards)montrerRegards(true)
}
function triche(l){mettreDeCote();poserQuartiers(l);immunite=0}
function rendreProgression(){
 aRendre=false;if(!vraieVille)return
 const l=vraieVille,avant=vraieEquipe,dire=()=>{if(etatRue!=='menu')messageRue('Ta progression est revenue : '+refuges.size+' / 9')}
 vraieVille=vraieEquipe=null;poserQuartiers(l)
 immunite=Math.max(immunite,18) // un guetteur redevenu hostile ne surprend pas à la fermeture
 if(etatRue==='menu')menuRacine()
 if(JSON.stringify(avant)===JSON.stringify(equipage))dire();else changerEquipage(avant).then(dire).catch(souci)
}
// De la grue ou du 48, on ressort d'abord
const debugAller=()=>debugLibre()||!!vol&&etatRue==='rue'&&!enMontage||!enMontage&&!fenetreRue&&(etatRue==='grue'||etatRue==='taverne'&&!!visite48)
async function allerA(faire){
 if(etatRue==='grue'){sortirGrue(true);if(etatRue==='grue')sortirGrue(true)}
 else if(etatRue==='taverne')await sortir48()
 if(etatRue==='rue')return faire()
}
async function combatIci(){
 const q=quartierRue;mettreDeCote()
 try{if(quartierMonte!==q)await preparerRonde(q)}catch(e){return reprendreRue(e)}
 surprise(q)
}

// ---------- le sol où l'on peut marcher : un point tous les 50 cm autour de l'équipe, relu peu à peu
const COTE_TAPIS=48,PAS_TAPIS=.5
function montrerSol(oui){
 if(!oui){tapis.visible=false;return}
 if(!tapis){
  const g=new T.PlaneGeometry(.3,.3);g.rotateX(-pi/2)
  tapis=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0x1fe0a0,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),COTE_TAPIS**2)
  tapis.name='Debug • sol praticable';tapis.frustumCulled=false;tapis.cles=new Array(COTE_TAPIS**2);mondeRue.add(tapis)
 }
 tapis.cles.fill(null);tapis.visible=true
}
const poseTapis=new T.Matrix4()
function relireSol(){
 const cx=Math.round(positionRue.x/PAS_TAPIS),cz=Math.round(positionRue.z/PAS_TAPIS),n=COTE_TAPIS,mod=v=>((v%n)+n)%n
 let reste=140
 // Du plus proche au plus lointain : le sol se dessine d'abord sous les pieds
 for(let r=0;r<n/2&&reste;r++)for(let i=-r;i<=r&&reste;i++)for(const [dx,dz] of r?[[i,-r],[i,r],[-r,i],[r,i]]:[[0,0]]){
  const a=cx+dx,b=cz+dz,k=mod(a)+n*mod(b),cle=a+','+b
  if(tapis.cles[k]===cle)continue
  tapis.cles[k]=cle;reste--
  const x=a*PAS_TAPIS,z=b*PAS_TAPIS,h=arrivee(x,z),bon=h&&Math.hypot(h.x-x,h.z-z)<.04
  poseTapis.makeScale(bon?1:0,1,bon?1:0);poseTapis.setPosition(x,(h?.y??positionRue.y)+.05,z)
  tapis.setMatrixAt(k,poseTapis);tapis.instanceMatrix.needsUpdate=true
  if(!reste)break
 }
}

// ---------- ce que voient les neuf guetteurs, à travers les murs
function montrerRegards(oui){
 if(regards){mondeRue.remove(regards);regards.geometry.dispose();regards=null}
 if(!oui)return
 const p=[],c=[]
 for(const g of guets){
  const libre=refuges.has(g.q),y=Math.max(g.oeil.y,g.centre.y)+.14,bout=g.oeil.clone().addScaledVector(g.dir,porteeVue)
  for(const [o,s] of [[g.oeil,0],[bout,1],[bout,-1]]){
   p.push(o.x+g.u.x*s*porteeVue*penteVue,y,o.z+g.u.z*s*porteeVue*penteVue);c.push(...libre?[.5,.6,.62]:[1,.28,.16])
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 regards=new T.Mesh(geo,montrerRegards.matiere??=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.5,side:T.DoubleSide,depthTest:false,depthWrite:false}))
 regards.name='Debug • regard des guetteurs';regards.frustumCulled=false;regards.renderOrder=20;mondeRue.add(regards)
}

// ---------- la caméra drone : elle a de l'inertie, traverse tout, et l'équipe l'attend sur place
const hautMonde=new V(0,1,0)
function envolerDrone(){
 if(!debugLibre())return
 const d=cameraRue.getWorldDirection(new V())
 finirPerte();interrompreClavier();poserElan();oublierVue();jalons.visible=true
 // Le décor effacé devant l'équipe revient : le drone regarde ailleurs
 loupeVille.value=0;toutRemettre();for(const d of groupesRue)d.corps.visible=true
 drone={p:cameraRue.position.clone(),v:new V(),az:Math.atan2(d.x,d.z),el:Math.asin(clamp(d.y,-1,1)),fov:cameraRue.fov,vise:cameraRue.fov,touches:new Set()}
 drone.a=drone.az;drone.e=drone.el
 messageRue('Drone · ZQSD, Espace monte, C descend, Maj accélère, molette pour la focale, Échap atterrit',6500)
}
function poserDrone(){
 if(!drone)return
 drone=null;cameraRue.fov=54;cameraRue.updateProjectionMatrix()
 if(etatRue==='rue'){viserRue(0,true);soleilAu(positionRue,true)}
}
function viserDrone(dx,dy){
 const k=.0031*drone.fov/54 // plus la focale est longue, plus le geste est fin
 drone.az-=dx*k;drone.el=clamp(drone.el-dy*k,-1.5,1.5)
}
const focaleDrone=()=>12/Math.tan(drone.fov*pi/360) // équivalent 24 × 36
function piloter(dt){
 const d=drone,t=(...l)=>l.some(k=>d.touches.has(k))?1:0,doux=v=>1-Math.exp(-dt*v)
 d.a+=(d.az-d.a)*doux(8);d.e+=(d.el-d.e)*doux(8);d.fov+=(d.vise-d.fov)*doux(4)
 const dir=new V(Math.sin(d.a)*Math.cos(d.e),Math.sin(d.e),Math.cos(d.a)*Math.cos(d.e)),cote=new V(-Math.cos(d.a),0,Math.sin(d.a))
 const vers=new V().addScaledVector(dir,t('KeyW','ArrowUp')-t('KeyS','ArrowDown')).addScaledVector(cote,t('KeyD','ArrowRight')-t('KeyA','ArrowLeft')).addScaledVector(hautMonde,t('Space')-t('KeyC'))
 if(vers.lengthSq())vers.normalize().multiplyScalar(t('ShiftLeft','ShiftRight')?30:8)
 d.v.lerp(vers,doux(2.6));d.p.addScaledVector(d.v,dt)
 cameraRue.fov=d.fov;cameraRue.updateProjectionMatrix()
 cameraRue.position.copy(d.p);cameraRue.lookAt(d.p.clone().add(dir));airPort.position.copy(d.p)
 soleilAu(d.p.clone().addScaledVector(dir,16))
}
// Appelé à chaque image de la ville
function suivreDebug(dt){
 // Un combat, une visite ou un tour de grue commencés dans l'essai s'y terminent : on attend le retour en ville
 if(aRendre&&!enMontage&&!fenetreRue&&(etatRue==='rue'||etatRue==='menu'))rendreProgression()
 if(drone)etatRue==='rue'?piloter(dt):poserDrone()
 if(tapis?.visible&&etatRue==='rue')relireSol()
}
if(window.Debug){
 addEventListener('keydown',e=>{
  if(!drone||e.ctrlKey||e.altKey||e.metaKey||/^F\d/.test(e.key)||fenetreJeu.open)return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.key==='Escape')poserDrone();else drone.touches.add(e.code)
 },true)
 addEventListener('keyup',e=>{drone?.touches.delete(e.code)},true)
 addEventListener('blur',()=>drone?.touches.clear())
 addEventListener('wheel',e=>{
  if(!drone||e.target.closest?.('#debug'))return
  e.preventDefault();e.stopImmediatePropagation();drone.vise=clamp(drone.vise*Math.exp(e.deltaY*.0009),10,90)
 },{capture:true,passive:false})
 Debug.triche=mettreDeCote;Debug.quitte=()=>{aRendre=true};Debug.entre=()=>{aRendre=false}
 Debug.rang('Aller à',[...[8,0,1,2,3,4,5,6,7].map(q=>({mot:q===8?'Fanal':String(q+1),info:quartiers[q].nom,faire:()=>allerA(()=>voyage(q)),quand:debugAller,oui:()=>etatRue==='rue'&&quartierRue===q})),
  {mot:'Taverne',info:'Dans la salle du 48',faire:()=>allerA(async()=>{await rejoindre48();return entrer48()}),quand:()=>debugAller()&&etatRue!=='taverne'},{mot:'Grue',faire:()=>allerA(()=>embarquer(true)),quand:()=>debugAller()&&etatRue!=='grue'}],1)
 Debug.rang('Combat',[{mot:'Combat ici',info:'Lance l’embuscade du quartier où tu es',faire:combatIci,quand:debugLibre}],2)
 Debug.rang('Quartiers',[
  {mot:'Tout libérer',faire:()=>triche([0,1,2,3,4,5,6,7,8]),quand:debugLibre},{mot:'Tout occuper',faire:()=>triche([]),quand:debugLibre},
  {mot:'Celui-ci',info:'Libère ou rend aux gobelins le quartier où tu es',faire:()=>triche(refuges.has(quartierRue)?[...refuges].filter(q=>q!==quartierRue):[...refuges,quartierRue]),quand:debugLibre,oui:()=>refuges.has(quartierRue)},
  {mot:'Rendre ma progression',info:'Celle d’avant l’essai',faire:rendreProgression,quand:debugLibre,vue:()=>!!vraieVille}],4)
 Debug.rang('Se déplacer',[
  {mot:'Voler · V',info:'Le héros vole et traverse tout. Touche V : voler, se poser',faire:basculerVol,quand:()=>!!vol||debugLibre(),oui:()=>!!vol},
  {mot:'Drone',info:'Caméra libre, pour filmer ou inspecter',faire:()=>drone?poserDrone():envolerDrone(),quand:()=>!!drone||debugLibre(),oui:()=>!!drone}],.5)
 Debug.rang('Voir',[{mot:'Bernard',info:'Le panneau de ses mouvements (touche B)',faire:ouvrirBernard,quand:()=>debugLibre()&&!vueColosse},
  {mot:'Sol',info:'Là où l’on peut marcher',faire:()=>montrerSol(!tapis?.visible),oui:()=>!!tapis?.visible},
  {mot:'Guetteurs',info:'Ce que voient les guetteurs',faire:()=>montrerRegards(!regards),oui:()=>!!regards},
  {mot:'Parchemin',info:'« Nouveau lieu », avec le nom du quartier où tu es',faire:()=>decouvrir({nom:quartiers[quartierRue].nom,dessous:'Port-à-Faux'}),quand:debugLibre}],5)
 Debug.details(court=>{
  const essai=vraieVille?['Essai : ta progression ('+vraieVille.length+' / 9) revient en fermant']:[]
  if(court&&etatRue==='partie')return [quartiers[defi].nom,...essai]
  const p=drone?drone.p:vol?vol.p:etatRue==='taverne'&&visite48?visite48.p:positionRue,f=v=>v.toFixed(1).replace('.',',')
  const ou=quartiers[quartierRue].nom+' · x '+f(p.x)+' · h '+f(p.y)+' · z '+f(p.z)
  if(court)return [ou,drone?'Drone · '+Math.round(focaleDrone())+' mm · '+f(drone.v.length())+' m/s · '+f(drone.p.y-positionRue.y)+' m au-dessus':'Cap '+Math.round(((pasRue.cap*180/pi)%360+360)%360)+'° · '+f(Math.hypot(elan.x,elan.z))+' m/s'+(immunite?' · répit '+Math.ceil(immunite)+' m':''),...essai]
  return [ou+' · cap '+Math.round(pasRue.cap*180/pi)+'°','Libres : '+([...refuges].map(q=>quartiers[q].nom).join(', ')||'aucun')+(vraieVille?' (modifié en mode debug)':''),'Équipe : '+equipe.map(nomClasse).join(', '),...probleme?['Problème : '+probleme]:[]]
 })
}

// Voler, dans le mode debug (F3, « Voler »). Depuis la V38, le héros vire, plonge et passe de lui-même au-dessus des toits. Ses alliés volent en formation derrière lui.
// Il se pose n'importe où : il retombe, avec la vraie chute du jeu. let vol est dans libre.js.
const VOL_CALME=15,VOL_VITE=44
function envoler(){
 if(vol||!debugLibre())return
 const p=pasRue.p,y=elan.air?elan.y:p.y
 const dx=elan.x,dz=elan.z,tenues=[...touchesRue].filter(k=>k!==' ');finirPerte(false);interrompreClavier();for(const k of tenues)touchesRue.add(k);oublierVue();jalons.visible=true;poserElan()
 vol={p:new V(p.x,y+.05,p.z),v:new V(dx,7,dz),couche:0,roulis:0,tour:0,flotte:0,vers:quartierRue,portee:pasRue.portee,lieu:0,allies:groupesRue.slice(1).map((d,i)=>({p:d.pivot.position.clone().setY(d.pivot.position.y+d.corps.position.y),v:new V(),cote:i?-1:1,couche:0}))}
 pasRue.portee=Math.max(pasRue.portee,9.4)
 for(const d of groupesRue)d.geste=null
 poussiere.reception(p.x,y,p.z,.8);bruitRue('bond',1,1.1);bruitRue('vent',.6)
 messageRue('Vol · ZQSD, Espace monte, C descend, Maj accélère, V pour se poser',6000)
}
// Il lâche tout : la chute et la réception sont celles du jeu
function poserVol(){
 if(!vol)return
 if(rue('Avis').textContent.startsWith('Vol ·'))rue('Avis').hidden=true
 const w=vol,p=pasRue.p,vx=clamp(w.v.x*.5,-11,11),vz=clamp(w.v.z*.5,-11,11);vol=null;pasRue.portee=w.portee
 // Au milieu d'une maison ou d'un rocher, il ressort par le dessus
 let y=w.p.y;for(let k=0;k<240&&plein(w.p.x,w.p.z,y+.5,y+1.3,TERRAIN|MAISONS);k++)y+=.25
 const h=solLibre(w.p.x,w.p.z,y)||{x:w.p.x,z:w.p.z,y:y-30,vide:true}
 relireQuartier=0;poserPied(h);pasRue.marche=0;refaireTrace();poserElan();avancerRue(0)
 Object.assign(elan,{x:vx,z:vz,y,air:1e-4,vy:Math.min(2,w.v.y*.2),envol:false,sauts:1,vide:!!h.vide,ligne:h.y})
 // Chacun tombe d'où il volait, puis glisse vers sa place
 groupesRue.slice(1).forEach((d,i)=>{const e=d.a.elanVille,a=w.allies[i].p;if(e)Object.assign(e,{ox:e.ox+a.x-e.px,oz:e.oz+a.z-e.pz,px:a.x,pz:a.z,y:Math.max(e.y,a.y),air:1e-4,vy:0,envol:false,sauts:1,lache:true})})
}
// Le corps entier se couche dans le virage, autour des hanches
const axeVol=new V()
function pencherVol(d,r){
 if(Math.abs(r)<.002)return
 const k=d.corps,h=.85;k.quaternion.setFromAxisAngle(axeVol.set(Math.sin(d.cap),0,Math.cos(d.cap)),r)
 k.position.x-=Math.cos(d.cap)*Math.sin(-r)*h;k.position.z+=Math.sin(d.cap)*Math.sin(-r)*h;k.position.y+=h*(1-Math.cos(r))
}
function basculerVol(){vol?poserVol():envoler()}
// Jusqu'où monter ici pour ne traverser ni la roche ni une maison, quand on a les pieds à cette hauteur
function passageVol(x,z,y,tete=1.75){
 const R=relief,k=colonne(x,z);if(k<0||!R.debut)return y
 let h=y
 for(let s=R.debut[k],f=R.debut[k+1];s<f;s++)if(R.classe[s]&(TERRAIN|MAISONS)&&R.bas[s]*R.fin<h+tete&&R.haut[s]*R.fin>h-.3)h=R.haut[s]*R.fin+.32
 return h
}
function volerRue(dt,tenu){
 const w=vol,p=pasRue.p,T=touchesRue,f=(o,k,b)=>o+(b-o)*(1-Math.exp(-dt*k))
 const c=tenu&&dt>0?commandeRue(dt):null,vite=T.has('shift')||elan.fond>.28?VOL_VITE:VOL_CALME
 const monte=tenu?(T.has(' ')||elan.doigt?1:0)-(T.has('c')?1:0):0
 let v=Math.hypot(w.v.x,w.v.z)
 if(dt>0){
  // Il vire comme un oiseau : le cap tourne, l'allure reste. Un demi-tour le fait d'abord freiner
  let sens=v>.4?Math.atan2(w.v.x,w.v.z):pasRue.cap,tour=0
  if(c){
   const veut=Math.atan2(c.x,c.z),ecart=angleCourt(sens,veut),large=Math.abs(ecart),pique=1+clamp(-w.v.y/46,-.16,.30)
   if(v<2.4)sens+=ecart*(1-Math.exp(-dt*9))
   else{const max=3.5-1.7*clamp(v/VOL_VITE,0,1);tour=clamp(ecart*3.6,-max,max)}
   const but=vite*c.f*pique*(large>2.2?.22:1-.30*large/2.2);v=f(v,but>v?2.5:1.9,but)
  }else v=f(v,1.55,0)
  w.tour=f(w.tour,7,tour);sens+=w.tour*dt
  w.v.x=Math.sin(sens)*v;w.v.z=Math.cos(sens)*v
  // Il regarde où il ira dans la prochaine seconde, et s'élève juste assez tôt pour passer par-dessus
  let leve=-1e9;for(let s=.06;s<1.05;s+=clamp(.45/Math.max(v,1),.012,.15))leve=Math.max(leve,(passageVol(w.p.x+w.v.x*s,w.p.z+w.v.z*s,w.p.y)-w.p.y)/Math.max(.12,s-.05))
  const veutY=monte*(vite===VOL_VITE?25:9.5);w.v.y=leve>veutY&&leve>.2?f(w.v.y,11,Math.min(leve*1.12,40)):f(w.v.y,3.6,veutY)
  w.p.addScaledVector(w.v,dt)
  const R=relief;w.p.x=clamp(w.p.x,R.x-90,R.x+R.w*R.pas+90);w.p.z=clamp(w.p.z,R.z-90,R.z+R.d*R.pas+90);w.p.y=clamp(w.p.y,24,340)
  const sur=passageVol(w.p.x,w.p.z,w.p.y);if(sur>w.p.y)w.p.y=Math.min(sur,w.p.y+dt*20)
 }
 const vole=k=>.10+1.16*clamp(k/15,0,1)
 if(v>.6)pasRue.cap+=angleCourt(pasRue.cap,Math.atan2(w.v.x,w.v.z))*(1-Math.exp(-dt*9))
 // Le sol loin dessous : l'ombre, le quartier et le soleil s'y accrochent
 const h=solLibre(w.p.x,w.p.z,w.p.y);p.set(w.p.x,h?h.y:w.p.y-30,w.p.z)
 // C, au ras du sol : il se pose et continue en courant
 if(dt>0&&monte<0&&h&&w.p.y-h.y<1.05)return poserVol()
 // Le quartier ne change qu'une fois franchi pour de bon
 if((w.lieu-=dt)<0){w.lieu=.3;const q=grilleProche(w.p);if(q!==quartierRue&&q===w.vers)mettreLieu(q);w.vers=q}
 const e=elan;e.x=w.v.x;e.z=w.v.z;e.vm=v;e.y=w.p.y;e.air=1;e.ligne=p.y;e.vy=0;e.cote=0;e.decal=e.creux=0
 // Sur place, il flotte
 w.flotte=.15*Math.sin(derniereImage*.0021)*(1-clamp(v/6,0,1))
 pasRue.haut=Math.max(.011,w.p.y-p.y);pasRue.v=.001
 w.couche=f(w.couche,6,vole(v)-clamp(w.v.y*.028,-.55,.75));w.roulis=f(w.roulis,5.5,clamp(-w.tour*v*.030,-.85,.85))
 animerMarin(groupesRue[0],p.clone(),pasRue.cap,true,Math.max(.011,w.p.y-p.y+w.flotte),dt,1.38,null,{v,vy:.4,sol:false,plane:1,couche:w.couche})
 pencherVol(groupesRue[0],w.roulis)
 // Vu de la caméra : ce qui est à droite du héros, et ce qui est derrière lui
 const C=cameraRue.position,loinC=Math.hypot(w.p.x-C.x,w.p.z-C.z)||1,ux=(w.p.x-C.x)/loinC,uz=(w.p.z-C.z)/loinC,aDroite=q=>(q.x-w.p.x)*uz-(q.z-w.p.z)*ux
 w.allies.forEach((a,i)=>{
  const d=groupesRue[i+1],s=Math.sin(pasRue.cap),n=Math.cos(pasRue.cap),t=derniereImage*.001+i*1.7,recul=1.55+.5*i+.03*v,cote=a.cote*(1.5+.012*v)
  const but=new V(w.p.x-s*recul+n*cote,w.p.y-.35+.16*Math.sin(t*2.1),w.p.z-n*recul-s*cote),k=1-Math.exp(-dt*(5.4-.7*i)),av=a.p.clone()
  // Personne entre l'objectif et le héros : celui qui y passerait se range du côté libre
  if((but.x-w.p.x)*ux+(but.z-w.p.z)*uz<.5){
   const L=aDroite(but),autre=w.allies[1-i]?aDroite(w.allies[1-i].p):9,note=l=>.5*Math.abs(l-L)+1.6*Math.max(0,1.3-Math.abs(l-autre))+(Math.sign(l)===a.vu?0:.4),D=Math.max(1.55,L),G=-Math.max(1.55,-L),l=note(D)<note(G)?D:G
   a.vu=Math.sign(l);but.x+=(l-L)*uz;but.z-=(l-L)*ux
  }
  but.y=passageVol(but.x,but.z,but.y)
  // Il rattrape la vitesse du groupe, puis tient sa place avec un peu de retard
  if(dt>0){if(a.p.distanceToSquared(but)>900)a.p.copy(but);else{a.p.addScaledVector(w.v,dt*.86);a.p.lerp(but,k)}a.v.copy(a.p).sub(av).divideScalar(dt)}
  const u=Math.hypot(a.v.x,a.v.z),g=solLibre(a.p.x,a.p.z,a.p.y),y=g?g.y:a.p.y-30;a.couche=f(a.couche,6,vole(u)-clamp(a.v.y*.028,-.55,.75))
  animerMarin(d,new V(a.p.x,y,a.p.z),pasRue.cap,true,a.p.y-y,dt,1.38,null,{v:u,vy:.4,sol:false,plane:1,couche:a.couche})
  a.roulis=f(a.roulis||0,4.5-i,w.roulis);pencherVol(d,a.roulis)
 })
 if(dt>0)accompagner(dt,Math.min(v,14),tenu)
}

// V38 : changer d'endroit sans jamais couper l'image.
// Par la carte : l'équipe disparaît dans un nuage de poussière, la caméra s'élève, traverse la ville par-dessus les toits,
// redescend, et l'équipe retombe devant elle. Le quartier se prépare pendant le trajet. Un appui l'accélère.
let survolVille=null
const LOIN_SOUS=-420 // l'équipe attend sous la ville : la cacher changerait le nombre de lampes, donc tous les programmes de dessin
const CLE_LIEUX='brise-lames-lieux',lieuxVus=new Set([8])
try{for(const q of JSON.parse(localStorage.getItem(CLE_LIEUX)||'[]'))if(q>=0&&q<9)lieuxVus.add(q)}catch{}
// La première fois qu'on met les pieds dans un quartier, son nom arrive sur un parchemin. Vrai si c'était la première fois
function annoncerLieu(q,enRoute=true){
 if(lieuxVus.has(q))return false
 lieuxVus.add(q);garderCle(CLE_LIEUX,JSON.stringify([...lieuxVus]))
 decouvrir({nom:quartiers[q].nom,dessous:gardes[q][0],duree:3.6,enRoute});return true
}
const lisse=(a,b,k)=>T.MathUtils.smoothstep(k,a,b),plusLisse=k=>k*k*k*(k*(6*k-15)+10)
const poseCamera=()=>{const d=cameraRue.getWorldDirection(new V());return {p:cameraRue.position.clone(),az:Math.atan2(d.x,d.z),el:Math.asin(clamp(d.y,-1,1)),fov:cameraRue.fov}}
const nuageEquipe=(force=1)=>{for(const d of groupesRue){const p=d.pivot.position;poussiere.reception(p.x,p.y,p.z,force);poussiere.saut(p.x,p.y+.7,p.z,1)}}
// vers : le point d'arrivée, à peu près, et l'angle de la caméra là-bas. preparer : charge et installe tout ; appelé une fois en l'air
function survoler(vers,az,preparer){
 quitterRue();fermerPanneau();interrompreClavier();oublierParchemin()
 oublierVue();jalons.visible=true;etatRue='trajet';enDanger=-1
 rue('Embarquer').hidden=rue('Sonner').hidden=rue('Avis').hidden=true
 const A=poseCamera(),r=pasRue.portee||7.95,el=.30
 const B={p:new V(vers.x+Math.sin(az)*Math.cos(el)*r,vers.y+1.1+Math.sin(el)*r,vers.z+Math.cos(az)*Math.cos(el)*r),az:az+pi,el:-el,fov:54}
 const dx=B.p.x-A.p.x,dz=B.p.z-A.p.z,long=Math.hypot(dx,dz)
 return new Promise((ok,rate)=>{
  survolVille={A,B,long,ok,rate,preparer,t:0,allant:1,duree:clamp(1.55+long/105,1.7,3.1)+.45*Math.abs(angleCourt(A.az,az+pi))/pi,haut:clamp(14+long*.27,18,74),cap:Math.atan2(dx,dz),etape:0,vite:1,pret:false,frais:0}
  calqueRue.classList.add('survol')
  // Rien n'arrive : au bout de huit secondes, on peut revenir d'où l'on vient
  const s=survolVille,b=document.createElement('button');b.type='button';b.id='rueRevenir';b.textContent='Revenir';b.onclick=()=>{if(survolVille===s&&!enMontage)finirSurvol(Error('Ce quartier met trop de temps à arriver'))}
  s.bouton=b;s.patience=setTimeout(()=>{if(survolVille===s&&!s.pret){calqueRue.append(b);messageRue('Ce quartier met du temps à arriver…',60000)}},8000)
  if(mouvementReduit.matches){survolVille.fondu=true;voileRue.classList.add('mis')}
 })
}
function finirSurvol(erreur){
 const s=survolVille;if(!s)return
 clearTimeout(s.patience);if(s.bouton.isConnected){s.bouton.remove();clearTimeout(tMessage);rue('Avis').hidden=true}
 survolVille=null;personnes.position.y=0;calqueRue.classList.remove('survol');voileRue.classList.remove('mis')
 if(erreur)s.rate(erreur);else s.ok()
}
function dessinerSurvol(t,dt){
 const s=survolVille,{A,B}=s
 // Pas encore prêt : elle ralentit au-dessus des toits au lieu de s'arrêter net
 const avant=s.t/s.duree;s.allant+=((s.pret?1:clamp((.56-avant)/.2,.015,1))*s.vite-s.allant)*(1-Math.exp(-dt*7));s.t+=dt*s.allant
 const k=clamp(s.t/s.duree,0,1)
 if(s.etape===0){s.etape=1;if(!s.fondu){nuageEquipe();bruitRue('bond',.9,.8);personnes.position.y=LOIN_SOUS}}
 if(s.etape===1&&k>.2){
  s.etape=2
  s.preparer(()=>{s.pret=true;if(s.bouton.isConnected){s.bouton.remove();rue('Avis').hidden=true}if(!s.fondu)personnes.position.y=LOIN_SOUS},()=>survolVille===s).catch(e=>{if(survolVille===s)finirSurvol(e)})
 }
 vivreBernard(dt)
 if(s.pret&&groupesRue.length===3){
  // Dès que l'équipe est posée là-bas, la caméra d'arrivée est la vraie : aucun raccord à la fin
  avancerRue(dt,false);viserRue(dt);const v=poseCamera(),c=s.frais=Math.min(1,s.frais+dt*3);B.p.lerp(v.p,c);B.az+=angleCourt(B.az,v.az)*c;B.el+=(v.el-B.el)*c
  if(s.etape===2&&k>.70){s.etape=3;s.chute=0}
 }
 if(s.etape>=3&&!s.fondu){
  // Ils retombent du ciel, l'un après l'autre à peine
  s.chute+=dt;const h=Math.max(0,5.2-.5*46*s.chute*s.chute);personnes.position.y=h
  if(!h&&s.etape===3){s.etape=4;nuageEquipe(1.15);bruitRue('atterrit',1,.9);for(const d of groupesRue)if(d.a.allureVille)d.a.allureVille.s.vPlie-=5}
 }
 if(s.fondu){if(k>.92||s.pret)voileRue.classList.remove('mis')}
 else{
  const e=plusLisse(k),a1=lisse(.02,.44,k),a2=lisse(.52,.98,k),part=lisse(38,90,s.long)
  const direct=angleCourt(A.az,B.az),va=angleCourt(A.az,A.az+direct*.5+angleCourt(A.az+direct*.5,s.cap)*part)
  const az=A.az+va*a1+angleCourt(A.az+va,B.az)*a2,plonge=-.62-.12*part,el=A.el+(plonge-A.el)*lisse(.03,.42,k)+(B.el-plonge)*lisse(.52,1,k)
  cameraRue.position.lerpVectors(A.p,B.p,e);cameraRue.position.y+=s.haut*Math.sin(pi*lisse(0,1,k))
  cameraRue.rotation.set(el,az+pi,0,'YXZ')
  cameraRue.fov=A.fov+(B.fov-A.fov)*e+7*Math.sin(pi*k)*part;cameraRue.updateProjectionMatrix();cameraRue.updateMatrixWorld()
  airPort.position.copy(cameraRue.position)
 }
 guetter();voilerTroupe(dt);poussiere.va(dt)
 peintre.render(sceneCommune,cameraRue)
 if(k>=1&&s.pret&&(s.fondu||s.etape===4&&s.chute>.5))finirSurvol()
}
// Au premier lancement, une fois : chaque quartier est préparé d'avance, puis plus rien ne se compile en marchant
// Les bandes arrivent avant qu'on démonte l'équipe : une coupure ne laisse jamais la rue vide
const bandesArrivees=()=>Promise.all(['gros','chef','arbaletrier','rouille','voleur','devisseur'].map(k=>modelePort(k)))
// presse : une promesse tenue si le joueur choisit d'entrer sans attendre
async function chaufferQuartiers(suivre,presse=new Promise(()=>{})){
 const ici=quartierMonte;let assez=false;presse.then(()=>{assez=true})
 try{
  await Promise.race([bandesArrivees(),presse])
  for(const [i,q] of [...Array(9).keys()].filter(q=>q!==ici).entries()){if(assez)break;await preparerRonde(q);suivre?.((i+1)/9)}
 }finally{if(quartierMonte!==ici||groupesRue.length!==3)await preparerRonde(ici)}
 suivre?.(1)
}
// Pressé ? Une touche ou un clic accélère le survol
const presserSurvol=()=>{if(survolVille)survolVille.vite=2.7}
addEventListener('keydown',presserSurvol);addEventListener('pointerdown',presserSurvol)

// V37.7, demande de Origine : sentir Bernard bouger sous la ville, et pouvoir changer ses mouvements.
// Dans son histoire, la cloche donne le départ, jamais la direction ; Bernard marche de travers, soupire, se gratte, éternue, et parfois s'appuie : tout penche.
// Le corps est décrit par de petits angles et de petites hauteurs. Ce que la ville ressent en découle : horizon, mer, caméra, équilibre des gens, arbres, sons, poussière.
const CLE_BERNARD='brise-lames.bernard.v1'
// cadence : tours de pattes par seconde. enjambee, pas : longueur et hauteur d'un pas, en mètres. balance : force du roulis. souffle : mètres, et secondes par respiration
const ALLURES={
 dort:{nom:'Il dort',cadence:0,enjambee:0,pas:0,balance:.16,souffle:.62,respire:7.6,yeux:.16,paupieres:1,pinces:0,vie:.25},
 repos:{nom:'Il se repose',cadence:0,enjambee:0,pas:0,balance:.42,souffle:.34,respire:5.4,yeux:.5,paupieres:.12,pinces:0,vie:1},
 marche:{nom:'Il marche',cadence:.19,enjambee:27,pas:15,balance:1,souffle:.22,respire:4.8,yeux:.614,paupieres:0,pinces:.12,vie:1},
 presse:{nom:'Il se presse',cadence:.31,enjambee:36,pas:21,balance:1.75,souffle:.26,respire:3,yeux:.74,paupieres:0,pinces:.45,vie:1.5},
 tempete:{nom:'Gros temps',cadence:.15,enjambee:20,pas:13,balance:2.7,souffle:.3,respire:4,yeux:.45,paupieres:.2,pinces:.3,vie:1.3}
}
const GESTES={
 soupir:{nom:'Soupirer',duree:4.2},gratte:{nom:'Se gratter',duree:2.8},eternue:{nom:'Éternuer',duree:3.2},
 appuie:{nom:'S’appuyer',duree:8.5},salue:{nom:'Saluer',duree:4},cligne:{nom:'Dire oui',duree:1.6},
 etonne:{nom:'S’étonner',duree:2.8},louche:{nom:'Loucher',duree:3.2},cherche:{nom:'Chercher',duree:6}
}
const ORIGINE_BERNARD={allure:'marche',vitesse:1,hauteur:1,balance:1,souffle:1,secousse:1,roulis:0,tangage:0,biais:22,ressenti:1}
const vieBernard={...ORIGINE_BERNARD}
const BORNES_BERNARD={vitesse:[.3,2.5],hauteur:[.3,2.2],balance:[0,3],souffle:[0,4],secousse:[0,2.5],roulis:[-12,12],tangage:[-8,8],biais:[-60,60],ressenti:[0,1.6]}
// Une valeur abîmée dans le navigateur reprend celle d'origine, les autres restent
{let l=null;try{l=JSON.parse(localStorage.getItem(CLE_BERNARD))}catch{}
 if(l&&typeof l==='object')for(const k in ORIGINE_BERNARD)if(k==='allure'){if(typeof l[k]==='string'&&Object.hasOwn(ALLURES,l[k]))vieBernard[k]=l[k]}else if(Number.isFinite(l[k]))vieBernard[k]=clamp(l[k],...BORNES_BERNARD[k])}
const garderBernard=()=>garderCle(CLE_BERNARD,JSON.stringify(vieBernard))
const CENTRE_BERNARD=new V(20,118,0)
const allure={t:0,phase:0,marche:0,enjambee:27,hauteurPas:15,dir:new V(-1,0,0),cadence:0,balance:1,souffle:.2,respire:5,rythmeSouffle:1.2,yeux:.614,paupieres:0,pinces:0,vie:1,
 roulis:0,tangage:0,lacet:0,haut:0,cote:0,roulisLent:0,tangageLent:0,regard:0,moustache:0,geste:null,prochain:38,sonne:0,
 // q : l'inclinaison de la ville par rapport à la mer. dehors : passe du monde du dehors à la ville. haut3 : la verticale vraie, vue de la ville
 q:new T.Quaternion(),inverse:new T.Quaternion(),dehors:new T.Matrix4(),dedans:new T.Matrix4(),haut3:new V(0,1,0),choc:0,chocT:9,fond:0,forcee:null,eveil:1,plie:new V(),vplie:new V(),vhaut:0,ahaut:0,course:new T.Vector2(),force:1,glisse:new V()}
const elanVille={value:new T.Vector4()}
function versDehors(p){return p.applyMatrix4(allure.dehors)}
// Combien de tout cela arrive jusqu'au joueur. En combat on garde l'horizon qui bouge, presque rien d'autre ; sur la grue, la barque est amarrée
function forceVoulue(){
 if(mouvementReduit.matches)return .12
 return etatRue==='grue'?.1:etatRue==='partie'||etatRue==='bilan'?.5:1
}
function faireGesteBernard(nom){
 if(!GESTES[nom])return
 allure.geste={nom,t:0,k:0,d:GESTES[nom].duree,sens:Math.random()<.5?-1:1,fait:false};allure.prochain=34+Math.random()*44
 if(nom==='soupir')bruitRue('souffleBernard',1)
 if(nom==='gratte')bruitRue('gratteBernard',1)
 if(nom==='appuie')bruitRue('craqueBernard',1)
}
// La cloche donne le départ. Une seconde fois tout de suite, c'est insister : il n'aime pas ça
function sonnerBernard(){
 JEU3D.son?.cloche(.8);ondes=0
 const v=vieBernard,insiste=allure.sonne>0;allure.sonne=9
 if(insiste){v.allure='repos';faireGesteBernard('appuie');messageRue('Bernard n’aime pas qu’on insiste. Accroche-toi.',4200)}
 else if(v.allure==='marche'||v.allure==='presse'||v.allure==='tempete'){v.allure='repos';messageRue('Bernard s’arrête. Il écoute.',3200)}
 else{const dort=v.allure==='dort';v.allure='marche';faireGesteBernard(dort?'soupir':'cligne');messageRue(dort?'Bernard ouvre un œil… et se remet en route.':'La cloche donne le départ. La direction, c’est lui.',3800)}
 garderBernard();peindreBernard()
}
// La cloche du beffroi. Au pied, une invite ; quand elle sonne, trois ronds s'en vont dans l'air
const CLOCHE=new V(68.5,261.6,29.9)
let ondes=9,ronds=null
function fabriquerRonds(){
 if(ronds)return
 ronds=[0,1,2].map(()=>{const m=new T.Mesh(new T.RingGeometry(.90,1,56),new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.copy(CLOCHE);m.visible=false;m.name='Son de cloche';m.userData.sansAO=true;grandLarge.parent?.add(m);return m})
}
function baliserCloche(dt){
 const p=positionRue
 rue('Sonner').hidden=!(etatRue==='rue'&&!fenetreRue&&!emergence&&!vueColosse&&!vol&&!drone&&!retourVue&&Math.hypot(p.x-CLOCHE.x,p.z-CLOCHE.z)<14.6&&p.y>235)
 if(ondes>2.4)return
 fabriquerRonds();ondes+=dt
 ronds.forEach((m,i)=>{const u=(ondes-i*.26)/1.35;m.visible=u>0&&u<1&&etatRue==='rue';if(!m.visible)return;m.quaternion.copy(cameraRue.quaternion);m.scale.setScalar(2.6+23*(1-(1-u)**2));m.material.opacity=.72*(1-u)**1.4})
}
// Un pas se pose : la secousse remonte par la coquille
function poserPasBernard(k){
 const A=allure;A.choc=Math.min(2.4,Math.max(A.choc*Math.exp(-A.chocT*4.2),k));A.chocT=0
 A.vplie.x+=(Math.random()-.5)*.9*k;A.vplie.z+=(Math.random()-.5)*.9*k
 if(!['rue','menu','alerte','partie','taverne'].includes(etatRue))return
 const f=k*A.force*vieBernard.ressenti
 if(f>.05&&etatRue!=='menu')bruitRue('pasBernard',clamp(f*(etatRue==='partie'?.24:etatRue==='taverne'?.40:.56),0,1.1))
 // De la poussière tombe des toits autour de l'équipe
 if(etatRue==='rue'&&f>.32&&!mouvementReduit.matches&&!vol)for(let i=0;i<Math.min(7,1+f*3);i++){
  const a=Math.random()*pi*2,r=2.4+Math.random()*6.5,x=positionRue.x+Math.sin(a)*r,z=positionRue.z+Math.cos(a)*r,h=solLibre(x,z,positionRue.y+.6)
  if(h&&!h.vide&&Math.abs(h.y-positionRue.y)<2.5)poussiere.reception(x,h.y,z,.16+.13*Math.min(2,f))
 }
}
const _u=new V(),_qa=new T.Quaternion(),_qb=new T.Quaternion(),_X=new V(1,0,0),_Y=new V(0,1,0),_Z=new V(0,0,1)
function animerAllure(dt){
 const A=allure,r=vieBernard,M=ALLURES[A.forcee||r.allure]||ALLURES.marche
 if(!(dt>0))dt=0
 const vers=(k,v,vite)=>{A[k]+=(v-A[k])*(1-Math.exp(-dt*vite))}
 A.t+=dt;A.sonne=Math.max(0,A.sonne-dt)
 vers('force',forceVoulue(),2.4)
 vers('cadence',M.cadence*r.vitesse,.8);vers('marche',M.cadence*r.vitesse>.004?1:0,1.1);vers('enjambee',M.enjambee*(.72+.28*Math.min(2,r.vitesse))||A.enjambee,1.2)
 vers('hauteurPas',(M.pas||14)*r.hauteur,1.4);vers('balance',M.balance,.9);vers('souffle',M.souffle*r.souffle,.9);vers('respire',M.respire,.9);vers('yeux',M.yeux,.7)
 vers('pinces',M.pinces,1);vers('vie',M.vie,1);vers('paupieres',M.paupieres,1.6)
 const biais=r.biais*pi/180;A.dir.set(-Math.cos(biais),0,Math.sin(biais))
 const avant=A.phase;A.phase+=dt*A.cadence
 // Deux fois par tour, trois pattes se posent ensemble
 if(dt>0&&Math.floor(A.phase*2)!==Math.floor(avant*2)&&A.marche>.25)poserPasBernard(.62*Math.sqrt(Math.max(.05,A.hauteurPas/15))*(.6+.4*A.balance)*r.secousse*A.marche)
 A.phase%=4096
 const w=A.marche,b=A.balance*r.balance,p=A.phase*pi*2,t=A.t
 // Trois pattes levées, deux du même côté : il penche vers elles. Puis de l'autre côté
 let roulis=w*b*.0165*Math.cos(p-.82*pi*2)+b*(.0048+.004*(1-w))*Math.sin(t*.53)+(A.balance>2?.012*b*.4*Math.sin(t*.8):0)
 let tangage=w*b*.0088*Math.sin(2*p+.5)+b*.0045*Math.sin(t*.41+1)+(A.balance>2?.010*b*.4*Math.sin(t*.62+2):0)
 let lacet=w*b*.0065*Math.sin(p),haut=-w*b*.40*Math.cos(2*p-.5),cote=w*b*.55*Math.cos(p-.9*pi*2)
 // Il inspire vite et laisse retomber
 A.rythmeSouffle=pi*2/A.respire;const s=(t/A.respire)%1,air=s<.38?Math.sin(s/.38*pi/2):Math.cos((s-.38)/.62*pi/2);haut+=A.souffle*(air-.5)*1.5;tangage-=.0035*A.souffle*air
 // ---------- ses gestes
 let moustache=0,clos=A.paupieres,oeil=1,regard=0
 const G=A.geste
 if(G){
  G.t+=dt;const u=G.t/G.d,e=k=>k*k*(3-2*k),cloche=(a,b,c,d)=>u<a?0:u<b?e((u-a)/(b-a)):u<c?1:u<d?1-e((u-c)/(d-c)):0
  G.k=cloche(0,.22,.74,1)
  if(G.nom==='soupir'){const i=cloche(0,.34,.42,.62),o=cloche(.42,.58,.74,1);haut+=1.15*i-.55*o;tangage+=-.016*i+.014*o;moustache=o*(1+.18*Math.sin(G.t*22));clos=Math.max(clos,.55*o);if(u>.42&&!G.fait){G.fait=true;A.vplie.x+=1.6}}
  else if(G.nom==='gratte'){const k=G.k*(.5+.5*Math.sin(G.t*5.4));roulis+=.0085*G.k*Math.sin(G.t*52)*.5+.010*k;haut+=.05*G.k*Math.sin(G.t*61);A.vplie.x+=dt*26*G.k*Math.sin(G.t*47);clos=Math.max(clos,.6*G.k)}
  else if(G.nom==='eternue'){const i=cloche(0,.40,.47,.52),o=cloche(.47,.51,.56,1);tangage+=-.038*i+.085*o*Math.exp(-Math.max(0,u-.51)*3);haut+=.9*i-1.5*o*Math.exp(-Math.max(0,u-.51)*4);moustache=1.7*o;clos=Math.max(clos,u>.3?1:0);if(u>.48&&!G.fait){G.fait=true;bruitRue('eternueBernard',1);sursauter();poserPasBernard(2.1*r.secousse);A.vplie.x+=5}}
  else if(G.nom==='appuie'){const k=cloche(0,.24,.72,1);roulis+=G.sens*.105*k+.004*k*Math.sin(G.t*3.1);haut-=1.6*k;regard=G.sens*k;if(u>.24&&!G.fait){G.fait=true;poserPasBernard(1.1*r.secousse)}}
  else if(G.nom==='salue'){haut+=.5*G.k;roulis-=.012*G.k}
  else if(G.nom==='cligne')G.oeil=cloche(.1,.3,.6,.85)
  else if(G.nom==='etonne'){G.k=cloche(0,.07,.62,1);haut+=.35*G.k}
  if(u>=1)A.geste=null
 }else if(dt>0&&(etatRue==='rue'||etatRue==='menu')&&(A.prochain-=dt)<0)faireGesteBernard(['soupir','gratte','cligne','soupir','salue','cherche'][Math.random()*6|0])
 A.moustache=moustache;A.clos=clos;A.regard+=(regard-A.regard)*(1-Math.exp(-dt*3))
 roulis+=r.roulis*pi/180;tangage+=r.tangage*pi/180
 const f=A.force
 A.roulis=roulis*f;A.tangage=tangage*f;A.lacet=lacet*f;A.cote=cote*f
 if(dt>0){const v=(haut*f-A.haut)/dt;A.ahaut+=((v-A.vhaut)/dt-A.ahaut)*(1-Math.exp(-dt*10));A.vhaut=v}
 A.haut=haut*f;A.chocT+=dt
 A.roulisLent+=(A.roulis-A.roulisLent)*(1-Math.exp(-dt*2.2));A.tangageLent+=(A.tangage-A.tangageLent)*(1-Math.exp(-dt*2.2))
 // ---------- la ville par rapport au dehors
 A.q.setFromAxisAngle(_Y,A.lacet).multiply(_qa.setFromAxisAngle(_Z,A.tangage)).multiply(_qb.setFromAxisAngle(_X,A.roulis));A.inverse.copy(A.q).invert()
 A.haut3.set(0,1,0).applyQuaternion(A.inverse)
 _m.makeRotationFromQuaternion(A.inverse);A.dehors.makeTranslation(CENTRE_BERNARD.x,CENTRE_BERNARD.y,CENTRE_BERNARD.z).multiply(_m).multiply(_m.makeTranslation(-CENTRE_BERNARD.x,-CENTRE_BERNARD.y-A.haut+A.fond,-CENTRE_BERNARD.z-A.cote));A.dedans.copy(A.dehors).invert()
 // Au-delà d'un angle net, plus personne ne tient sans bouger : on glisse vers le bas
 const penche=Math.hypot(A.haut3.x,A.haut3.z),tire=f>.8?Math.max(0,penche-.05)*19/Math.max(1e-6,penche):0;A.glisse.set(-A.haut3.x*tire,0,-A.haut3.z*tire)
 // La mer défile sous lui
 const avance=A.enjambee*A.cadence/.64*A.marche*dt;A.course.x+=A.dir.x*avance;A.course.y+=A.dir.z*avance
 if(Math.abs(A.course.x)+Math.abs(A.course.y)>4e4)A.course.set(0,0)
 // Les arbres et les mâts : une tige souple, qui plie du côté où la ville penche et revient en oscillant
 const S=A.plie,W=A.vplie
 for(let k=dt;k>1e-5;k-=1/90){const h=Math.min(k,1/90);W.x+=h*(-22*(S.x+A.haut3.x*2.4)-2.1*W.x);W.z+=h*(-22*(S.z+A.haut3.z*2.4)-2.1*W.z);S.x+=h*W.x;S.z+=h*W.z}
 const sec=A.choc*Math.exp(-A.chocT*5.5)*r.ressenti*f
 eauVille.value.set(NIVEAU_MER+A.fond-A.haut,emergence?emergence.eau:0,t%600)
 elanVille.value.set(S.x*r.ressenti,S.z*r.ressenti,sec*.05*Math.abs(Math.cos(A.chocT*17)),mouvementReduit.matches?0:t%600)
}
// En combat la ville est tournée vers le plateau : les arbres plient toujours du bon côté
function tournerElan(angle){
 const v=elanVille.value,c=Math.cos(angle),s=Math.sin(angle),x=v.x*c+v.y*s;v.y=v.y*c-v.x*s;v.x=x
}
// Le ciel et la mer peinte penchent avec le dehors. angle : en combat, la ville est tournée vers le plateau
function accorderCiel(angle=0){airPort.quaternion.copy(allure.inverse);if(angle)airPort.quaternion.premultiply(_qa.setFromAxisAngle(_Y,angle))}
// Une vue du dehors (menu, introduction, Bernard en entier) reste d'aplomb avec la mer : c'est lui, et la ville sur son dos, qu'on voit bouger
function resterDehors(cam){
 cam.position.applyMatrix4(allure.dehors);cam.quaternion.premultiply(allure.inverse);cam.updateMatrixWorld()
}
// La caméra tient à moitié l'horizon, comme un cadreur sur un bateau : la ville penche dans l'image, la mer aussi, en sens contraire.
// On ne touche qu'à la projection : ni la place de la caméra ni ce qui s'en sert ne changent.
const _v=new V(),_w=new V()
function sentirCamera(cam,part=1,angle=0){
 const A=allure,k=vieBernard.ressenti*part
 cam.updateProjectionMatrix();if(k<=.001||mouvementReduit.matches)return
 _qa.copy(cam.quaternion).invert();_v.set(A.roulis,A.lacet,A.tangage);if(angle)_v.applyAxisAngle(_Y,angle);_v.applyQuaternion(_qa)
 // La secousse d'un pas : un coup vers le bas, deux rebonds, un léger tremblement
 const s=A.choc*A.force*Math.exp(-A.chocT*5.2)*k,u=A.chocT,coup=-.052*s*Math.cos(u*21),t=s*.0042
 const tenue=Math.min(1.1,.56*k)
 _w.set(_v.x*tenue+t*Math.sin(u*43),_v.y*tenue+t*.7*Math.sin(u*37+1),_v.z*tenue*1.12+t*Math.sin(u*31+2))
 _qb.set(_w.x*.5,_w.y*.5,_w.z*.5,1).normalize();_m.makeRotationFromQuaternion(_qb)
 _m.setPosition(-A.cote*.10*k*_v0(cam).x,-(coup+A.haut*.10*k),0)
 cam.projectionMatrix.multiply(_m);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
}
// Son axe de droite, à plat : le tangage de côté se voit surtout de face
function _v0(cam){return _u.set(1,0,0).applyQuaternion(cam.quaternion)}
// Les gens restent d'aplomb : dans une ville qui penche, ils se tiennent selon la vraie verticale
function tenirDebout(pivot){
 const h=allure.haut3,k=1.45*Math.min(1.5,vieBernard.ressenti);pivot.quaternion.set(h.z*k*.5,0,-h.x*k*.5,1).normalize()
}

// V37.7 : Bernard en entier. Sa coquille sculptée reçoit un squelette (rues/squelette.js) : six pattes qui marchent, deux pinces, deux petites pattes, la tête et la moustache.
// La ville ne bouge jamais dans le calcul : ce sont ses pattes, la mer et le ciel qui bougent autour d'elle. L'œil ne fait pas la différence, et les pas, les combats et les ombres restent exacts.
const grandLarge=new T.Group();grandLarge.name='Bernard et la mer';grandLarge.visible=false;mondeRue.add(grandLarge)
const colosse={pret:false,coque:null,mesh:null,mer:null,os:{},membres:{},echec:false}
let eveil=null
// Ses points les plus éloignés dans chaque direction : de quoi le cadrer en entier sans rien deviner. x, y, z, puis ce que ça bouge autour.
// D'abord ses yeux, dressés puis couchés, le phare et le beffroi ; le corps s'ajoute à son réveil
const silhouette=[[-145,292,31.5,31],[-145,296,-23.5,31],[-181,171,20,27],[-181,177,-32,27],[68.5,284,29.9,5],[190,200,0,8]]
function releverSilhouette(P,saute){
 // Un point sur onze suffit, et sous la mer on ne le voit plus
 const A=P.array,q=new Float32Array(3*Math.ceil(P.count/11)),pris=new Set();let m=0
 for(let k=0;k<P.count;k+=11)if(!saute(k)){q[m++]=A[3*k];q[m++]=Math.max(18,A[3*k+1]);q[m++]=A[3*k+2]}
 for(let a=0;a<20;a++)for(const h of [-.8,-.4,0,.4,.8]){
  const x=Math.sin(a*pi/10)*Math.cos(h),y=Math.sin(h),z=Math.cos(a*pi/10)*Math.cos(h);let mieux=-1e9,n=0
  for(let k=0;k<m;k+=3){const d=x*q[k]+y*q[k+1]+z*q[k+2];if(d>mieux){mieux=d;n=k}}
  pris.add(n)
 }
 for(const k of pris)silhouette.push([q[k],q[k+1],q[k+2],12])
}
function eveillerBernard(){
 return eveil??=(async()=>{
  // La mer d'abord : elle n'attend rien, et l'introduction commence par elle
  colosse.mer??=merDuPort(T,grandLarge)
  await Promise.all([window.carapaceBernard||librairiePort('rues/coquille.js'),window.squeletteBernard||librairiePort('rues/squelette.js')])
  const [info,texte]=window.squeletteBernard;delete window.squeletteBernard
  const [coque,octets]=await Promise.all([chargerCoquille(T,window.carapaceBernard),extrairePort(texte).arrayBuffer()]);window.carapaceBernard=null
  let m0;coque.traverse(o=>{if(o.isMesh)m0=o})
  const A=new Uint8Array(octets),n=info.n,g=m0.geometry
  // Les sommets passent en mètres de la ville : un os se lit alors directement sur une vue de la carte
  coque.updateMatrixWorld(true);g.applyMatrix4(m0.matrixWorld)
  const si=new Uint8Array(4*n),sw=new Uint8Array(4*n),oeil=k=>A[k]===255
  for(let k=0;k<n;k++){const o=oeil(k)?1:A[k],w=oeil(k)?255:A[n+k];si[4*k]=o;si[4*k+1]=Math.max(0,info.os[o][1]);sw[4*k]=w;sw[4*k+1]=255-w}
  releverSilhouette(g.attributes.position,oeil)
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true))
  const I=g.index.array,J=new Uint32Array(I.length);let j=0
  for(let i=0;i<I.length;i+=3)if(!(oeil(I[i])&&oeil(I[i+1])&&oeil(I[i+2]))){J[j++]=I[i];J[j++]=I[i+1];J[j++]=I[i+2]}
  g.setIndex(new T.BufferAttribute(J.slice(0,j),1));g.computeBoundingSphere()
  const mat=m0.material;mat.side=T.FrontSide
  mat.onBeforeCompile=sh=>{
   sh.uniforms.eauVille=eauVille
   sh.vertexShader='varying vec3 vPort;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvPort=(modelMatrix*vec4(transformed,1.)).xyz;')
   sh.fragmentShader='varying vec3 vPort;\n'+RUISSELER+sh.fragmentShader.replace('#include <opaque_fragment>',TRAIT_BERNARD+'#include <opaque_fragment>')
  }
  const corps=new T.SkinnedMesh(g,mat);corps.name='Bernard';corps.castShadow=false;corps.receiveShadow=true;corps.frustumCulled=false
  const os=info.os.map(([nom,parent,p])=>{const b=new T.Bone();b.name=nom;b.position.set(...p);b.repos=new V(...p);colosse.os[nom]=b;return b})
  info.os.forEach(([,parent],i)=>{if(parent<0)corps.add(os[i]);else{os[parent].add(os[i]);os[i].position.sub(os[parent].repos)}})
  corps.updateMatrixWorld(true);corps.bind(new T.Skeleton(os))
  const groupe=new T.Group();groupe.name='Bernard, le corps';groupe.add(corps)
  for(const [nom,j] of Object.entries(info.membres))colosse.membres[nom]=preparerMembre(nom,j.map(p=>new V(...p)))
  grandLarge.add(groupe)
  Object.assign(colosse,{pret:true,coque:groupe,mesh:corps})
  colosse.seau=Object.fromEntries(corps.skeleton.bones.map((b,i)=>[b.name,corps.skeleton.boneInverses[i]]))
  remuerBernard(0)
  // Ses images et sa matière se préparent avant qu'on le voie : la première image ne fige pas le jeu
  for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'])if(mat[k]){peintre.initTexture(mat[k]);await new Promise(ok=>setTimeout(ok,20))}
  fabriquerEau();fabriquerRonds()
  await Promise.race([Promise.all([groupe,colosse.mer.groupe,embruns.mesh,couronnes[0].mesh,ronds[0]].map(o=>peintre.compileAsync(o,cameraRue,sceneCommune))),new Promise(ok=>setTimeout(ok,4000))]).catch(()=>{})
  return colosse
 })().catch(e=>{eveil=null;colosse.echec=true;throw e})
}
// ---------- les pattes : le pied se pose où la marche le demande, la hanche et le genou suivent
const PAS_DE={A1:0,B2:0,C1:0,A2:.5,B1:.5,C2:.5,D1:.32,D2:.82}
function preparerMembre(nom,j){
 const m={nom,j,os:j.slice(0,-1).map((_,i)=>colosse.os[nom+i])},[H,K]=j,F=j.at(-1)
 m.l1=H.distanceTo(K);m.l2=K.distanceTo(F);m.hf=F.clone().sub(H).normalize();m.hk=K.clone().sub(H).normalize();m.kf=F.clone().sub(K).normalize()
 m.pole=m.hk.clone().addScaledVector(m.hf,-m.hk.dot(m.hf)).normalize();m.phase=PAS_DE[nom]??0;m.pied=F.clone();m.leve=0;m.K=K.clone();m.F=F.clone();m.gerbe=0;m.mouille=true;m.rayon=-9
 m.long=/^D/.test(nom)?.42:1;m.axe=new V().crossVectors(m.hf,new V(0,1,0)).normalize()
 return m
}
const _a=new V(),_b=new V(),_c=new V(),_d=new V(),_q=new T.Quaternion(),_r=new T.Quaternion(),_m=new T.Matrix4()
function plierPatte(m,F,cheville=0){
 const [H]=m.j,hf=_a.subVectors(F,H),d=clamp(hf.length(),Math.abs(m.l1-m.l2)+1,m.l1+m.l2-.5);hf.normalize()
 // Le genou reste du même côté que dans la pose sculptée
 _q.setFromUnitVectors(m.hf,hf);const pole=_b.copy(m.pole).applyQuaternion(_q);pole.addScaledVector(hf,-pole.dot(hf)).normalize()
 const c=clamp((m.l1*m.l1+d*d-m.l2*m.l2)/(2*m.l1*d),-1,1),K=_c.copy(hf).multiplyScalar(c*m.l1).addScaledVector(pole,Math.sqrt(1-c*c)*m.l1)
 m.K.copy(H).add(K);m.F.copy(H).addScaledVector(hf,d)
 m.os[0].quaternion.setFromUnitVectors(m.hk,_d.copy(K).normalize())
 const kf=_d.copy(hf).multiplyScalar(d).sub(K).normalize()
 _q.setFromUnitVectors(m.kf,kf);m.os[1].quaternion.copy(_r.copy(m.os[0].quaternion).invert()).multiply(_q)
 if(m.os[2])m.os[2].quaternion.setFromAxisAngle(m.axe,cheville)
}
const _e=new T.Euler()
const tourner=(nom,x,y,z)=>{const o=colosse.os[nom];if(o)o.quaternion.setFromEuler(_e.set(x,y,z))}
// Ce qu'un os a bougé depuis la pose sculptée. En combat le corps est dans le repère du plateau : on repasse par celui de la ville pour les yeux
const _n=new T.Matrix4(),mouvementDe=(nom,cible)=>cible.multiplyMatrices(colosse.os[nom].matrixWorld,colosse.seau[nom])
// L'écume suit les pattes : où chacune perce la surface, et l'onde qui s'ouvre quand elle replonge
const MOUILLES={D1:.247,A1:.321,B1:.235,C1:.223,A2:.346,B2:.253,C2:.236},NIVEAU_MER=18.625
function mouiller(dt){
 let i=0
 const f=allure.fond
 for(const nom in MOUILLES){
  // Enfoncé dans l'eau, ce sont ses deux yeux qui percent la surface
  if(f>60&&i<2){
   const z=i?-28:26,v=colosse.mer.pieds[i++],e=emergence,haut=171+121*(e?.h||0)+(e?.plonge||0)-f
   const k=haut>NIVEAU_MER-20?Math.exp(-Math.max(0,(e?.t||9)-2.55)*.9):0
   v.set(-178*.04,z*.04,haut>NIVEAU_MER-20?.42+.5*k:-9,k);continue
  }
  const m=colosse.membres[nom],v=colosse.mer.pieds[i++],a=_a.copy(m.K).applyMatrix4(allure.dedans),b=_b.copy(m.F).applyMatrix4(allure.dedans)
  const dedans=b.y<NIVEAU_MER&&a.y>NIVEAU_MER,k=clamp((a.y-NIVEAU_MER)/Math.max(.001,a.y-b.y),0,1)
  m.surface??=new T.Vector2();m.surface.set(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k)
  if(dedans&&!m.mouille){m.gerbe=1;if(dt>0&&!emergence)plonger(nom)}
  m.mouille=dedans;m.gerbe=Math.max(0,m.gerbe-dt/2.7)
  const r=dedans?MOUILLES[nom]*(1+1.6*m.gerbe*m.gerbe):-2.4
  m.rayon=dt>0?m.rayon+(r-m.rayon)*(1-Math.exp(-dt*(dedans?16:5))):r
  v.set((a.x+(b.x-a.x)*k)*.04,(a.z+(b.z-a.z)*k)*.04,m.rayon,m.gerbe)
 }
}
// Une image de sa vie. Tout vient de l'allure (allure.js) : phase du pas, longueur, hauteur, direction, humeur
function remuerBernard(dt){
 if(!colosse.pret)return
 const A=allure,t=A.t,B=colosse.membres,marche=A.marche,L=A.enjambee,lx=A.dir.x*L,lz=A.dir.z*L,DUR=.64
 for(const nom of ['A1','A2','B1','B2','C1','C2','D1','D2']){
  const m=B[nom],f=(A.phase+m.phase)%1,F=m.pied;let s,h=0
  if(f<DUR)s=.5-f/DUR // le pied est posé : c'est le fond de la mer qui recule sous lui
  else{const u=(f-DUR)/(1-DUR),e=u*u*(3-2*u);s=e-.5;h=Math.sin(pi*Math.min(1,u*1.04))**.8}
  // D2 est la petite patte qu'il garde en l'air : elle tâte devant lui
  const libre=nom==='D2',k=m.long*marche
  F.copy(m.j.at(-1));F.x+=lx*s*k*(libre?.3:1);F.z+=lz*s*k*(libre?.3:1)
  m.leve=h*marche*(libre?.4:1);const y0=F.y
  // La ville penche, le fond non : le pied reste sur le fond. Accroupi, il garde les pattes pliées sous lui
  if(!libre){versDehors(F);if(A.fond>45)F.y-=A.fond-45}
  F.y+=m.leve*A.hauteurPas*(nom[0]==='D'?.62:1)+(libre?2.2*Math.sin(t*.9)*A.vie:0)
  m.pose=y0
  plierPatte(m,F,-m.leve*.30)
 }
 // Les pinces suivent le corps avec un temps de retard. Quand il s'appuie ou se gratte, elles travaillent
 const r=A.roulisLent,g=A.tangageLent,s1=Math.sin(t*.62),s2=Math.sin(t*.47+1.3),v=A.vie,G=A.geste
 const salue=G?.nom==='salue'?G.k:0,gratte=G?.nom==='gratte'?G.k:0,leve=A.pinces
 tourner('P10',.030*s1*v-r*1.2+gratte*(.10*Math.sin(t*11)),.045*s2*v+gratte*.16,-.05*leve+.022*s2*v+g*1.4-salue*.30)
 tourner('P11',.02*s2*v,.03*s1*v,.030*s1*v-.10*leve-salue*(.28+.13*Math.sin(t*5.2)))
 tourner('P20',.026*s2*v-r*1.2,-.045*s1*v,-.04*leve+.024*s1*v+g*1.4)
 tourner('P21',.02*s1*v,-.03*s2*v,.034*s2*v-.08*leve)
 // La tête salue chaque pas, la moustache se soulève quand il soupire
 const soupir=A.moustache
 tourner('tete',r*.35,-.05*A.regard+.012*s2*v,g*.6+.014*Math.sin(t*A.rythmeSouffle)*v-.05*soupir)
 tourner('moustache1',-.05*soupir+.03*Math.sin(t*1.7)*v+r*1.6,-.10*soupir,-.22*soupir-.03*Math.sin(t*1.1)*v)
 tourner('moustache2',.05*soupir-.03*Math.sin(t*1.6+.6)*v+r*1.6,.10*soupir,-.22*soupir-.03*Math.sin(t*1.2+.4)*v)
 tourner('barbe',r*2.4,0,-.13*soupir+g*2+.03*Math.sin(t*.8)*v)
 colosse.mesh.updateMatrixWorld(true);mouiller(dt)
 // Les yeux animés tiennent à la tête, l'arbre de la pince levée tient à la pince
 _n.copy(colosse.mesh.matrixWorld).invert()
 mouvementDe('tete',vigiePort.yeux.matrix).premultiply(_n);if(emergence)vigiePort.yeux.matrix.elements[13]+=emergence.plonge
 mouvementDe('P21',pinceVille.value).multiply(_n)
}
// Qui voit-on ? Sur ordinateur, Bernard et la vraie mer partout. Sur téléphone, 14 Mo et une mer entière ne se justifient qu'au port ou quand on le demande
const petiteMachine=matchMedia('(pointer: coarse)').matches
function montrerLarge(){
 const c=colosse
 if(!c.pret)pinceVille.value.makeTranslation(0,petiteMachine?-2000:0,0)
 if(!c.mer)return grandLarge.visible=false
 const port=positionRue.x>196&&etatRue==='rue'||etatRue==='grue'||etatRue==='quai'
 grandLarge.visible=(c.pret||!!emergence)&&(!petiteMachine||port||!!vueColosse||!!emergence)
 if(etatRue!=='grue'){c.mer.groupe.visible=true;if(c.coque)c.coque.visible=true}
 return grandLarge.visible
}
// Une image de Bernard et de la mer, quel que soit l'endroit où se trouve le joueur
// site : la place du combat, quand il y en a un. Tout y est tourné et compté en cases
function vivreBernard(dt,site=null){
 animerAllure(dt)
 if(site)tournerElan(-site.angle)
 if(montrerLarge()){
  remuerBernard(dt)
  const m=colosse.mer
  if(!colosse.pret)for(const v of m.pieds)v.set(0,0,-9,0)
  m.temps.value=allure.t;m.bout.value=site?1000:cameraRue.far*(etatRue==='grue'?.88:1)
  m.dehors.copy(allure.dehors);m.dedans.copy(allure.dedans);m.course.copy(allure.course)
  // Assis dans l'eau, l'écume suit le contour de l'île
  m.ile.set(CENTRE_ILE[0]*.04,CENTRE_ILE[1]*.04,clamp((NIVEAU_MER+allure.fond-BAS_ILE)/(32*TRANCHE),0,1),contourIle?Math.max(0,allure.fond):0);m.remue.value=emergence?emergence.eau:0
  if(site){m.dehors.premultiply(site.versCases);m.dedans.multiply(site.versVille)}
  animerEmbruns(dt)
 }
 if(!site){accorderCiel();baliserCloche(dt)}
}

// V37.7, demande de Origine : pouvoir modifier les mouvements de Bernard. Le panneau (touche B), et la vue qui le montre en entier.
let vueColosse=null
const OUVERT_BERNARD=()=>!panneauBernard.hidden
const REGLES_BERNARD=[
 ['vitesse','Vitesse du pas',.05,v=>'× '+nombre(v)],['hauteur','Hauteur du pas',.05,v=>'× '+nombre(v)],['balance','Balancement',.05,v=>'× '+nombre(v)],
 ['souffle','Respiration',.1,v=>'× '+nombre(v)],['secousse','Secousses',.05,v=>'× '+nombre(v)],
 ['roulis','Penché de côté',.5,v=>nombre(v)+'°'],['tangage','Penché en avant',.5,v=>nombre(v)+'°'],['biais','Marche de travers',1,v=>nombre(v)+'°'],
 ['ressenti','Ressenti en ville',.05,v=>Math.round(v*100)+' %']
]
const nombre=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:2})
const panneauBernard=document.createElement('section')
panneauBernard.id='panneauBernard';panneauBernard.className='cartouche';panneauBernard.hidden=true;panneauBernard.setAttribute('aria-label','Bernard, ses mouvements')
panneauBernard.innerHTML=`<button type="button" class="fermer" aria-label="Fermer">×</button><small>Sous la ville</small><h2>Bernard</h2>
 <button type="button" class="sonner"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M20 5v4M8 30h24c-4-4-3-9-4-14-1-5-4-7-8-7s-7 2-8 7c-1 5 0 10-4 14zM17 34q3 3 6 0"/></svg><span><b>Sonner la cloche</b><i>Elle donne le départ, jamais la direction</i></span></button>
 <h3>Allure</h3><div class="allures" role="group" aria-label="Allure"></div><h3>Gestes</h3><div class="gestes" role="group" aria-label="Gestes"></div><h3>Réglages</h3><div class="regles"></div>
 <div class="pied"><button type="button" class="entier"></button><button type="button" class="origine">Allure d’origine</button><button type="button" class="copier">Copier les réglages</button></div>`
{
 const q=s=>panneauBernard.querySelector(s),bouton=(mot,faire)=>{const b=document.createElement('button');b.type='button';b.textContent=mot;b.onclick=()=>{b.blur();faire(b);peindreBernard()};return b}
 for(const k in ALLURES)q('.allures').append(Object.assign(bouton(ALLURES[k].nom,()=>{vieBernard.allure=k;garderBernard()}),{cle:k}))
 for(const k in GESTES)q('.gestes').append(bouton(GESTES[k].nom,()=>faireGesteBernard(k)))
 for(const [k,mot,pas,dire] of REGLES_BERNARD){
  const [a,b]=BORNES_BERNARD[k],l=document.createElement('label'),s=document.createElement('span'),r=document.createElement('input'),o=document.createElement('output')
  s.textContent=mot;Object.assign(r,{type:'range',min:a,max:b,step:pas});r.cle=k;r.dire=()=>{o.textContent=dire(+r.value)}
  r.oninput=()=>{vieBernard[k]=+r.value;r.dire();garderBernard()}
  // Une fois le curseur lâché, les touches reviennent au jeu
  r.onpointerup=()=>r.blur()
  l.append(s,r,o);q('.regles').append(l)
 }
 q('.fermer').onclick=()=>fermerBernard()
 rue('Sonner').onclick=()=>{sonnerBernard();toileRue.focus({preventScroll:true})}
 q('.sonner').onclick=e=>{e.currentTarget.blur();sonnerBernard()}
 q('.entier').onclick=e=>{const b=e.currentTarget;b.blur()
  if(vol||drone){b.textContent=vol?'Pose-toi d’abord : touche V':'Quitte d’abord le drone';setTimeout(peindreBernard,2600);return}
  montrerColosse(!vueColosse);peindreBernard()
 }
 q('.origine').onclick=e=>{e.currentTarget.blur();Object.assign(vieBernard,ORIGINE_BERNARD);garderBernard();peindreBernard()}
 q('.copier').onclick=async e=>{
  const b=e.currentTarget,t='Bernard, réglages : '+JSON.stringify(vieBernard);b.blur();let ok=true
  try{await navigator.clipboard.writeText(t)}catch{ok=false}
  b.textContent=ok?'Copiés : colle-les dans la conversation':'La copie est refusée par le navigateur';setTimeout(()=>{b.textContent='Copier les réglages'},3600)
 }
 calqueRue.append(panneauBernard)
 // Un clic dans le panneau ne doit pas faire tourner la vue derrière
 for(const n of ['pointerdown','wheel'])panneauBernard.addEventListener(n,e=>e.stopPropagation(),{passive:true})
}
function peindreBernard(){
 for(const b of panneauBernard.querySelectorAll('.allures button'))b.setAttribute('aria-pressed',String(b.cle===vieBernard.allure))
 for(const r of panneauBernard.querySelectorAll('input')){if(r!==document.activeElement)r.value=vieBernard[r.cle];r.dire()}
 panneauBernard.querySelector('.entier').textContent=vueColosse?'Revenir en ville':'Voir Bernard en entier'
}
function ouvrirBernard(){
 if(etatRue!=='rue'||enMontage||fenetreRue||emergence||OUVERT_BERNARD())return
 panneauBernard.hidden=false;calqueRue.classList.add('avecBernard');document.documentElement.classList.add('bernardOuvert');Bureau.rendre();peindreBernard()
 if(petiteMachine)return
 eveillerBernard().catch(()=>messageRue('Bernard reste sous l’eau : son dessin n’a pas pu se charger.'))
}
function fermerBernard(){
 if(!OUVERT_BERNARD())return
 panneauBernard.hidden=true;calqueRue.classList.remove('avecBernard');document.documentElement.classList.remove('bernardOuvert');montrerColosse(false);toileRue.focus({preventScroll:true})
}
// ---------- la vue de Bernard en entier : une caméra tourne autour de lui, au ras de la mer ou au-dessus de la ville
function lointain(oui){
 cameraRue.near=oui?.6:.065;cameraRue.far=oui?2600:1000;cameraRue.updateProjectionMatrix();airPort.scale.setScalar(oui?6.9:1)
 calqueRue.classList.toggle('dehors',oui);jalons.visible=!oui
}
function montrerColosse(oui){
 if(oui===!!vueColosse)return
 if(!oui){
  retourVue={p:cameraRue.position.clone(),q:cameraRue.quaternion.clone(),fov:cameraRue.fov,haut:70};vueColosse=null
  lointain(false);viserRue(0,true);return
 }
 if(etatRue!=='rue'||enMontage||emergence||vol||drone)return
 if(!colosse.pret){messageRue('Bernard sort de l’eau…',9000);eveillerBernard().then(()=>{rue('Avis').hidden=true;if(OUVERT_BERNARD())montrerColosse(true);peindreBernard()}).catch(()=>{});return}
 finirPerte();interrompreClavier();poserElan();loupeVille.value=0;toutRemettre();oublierVue();for(const d of groupesRue)d.corps.visible=true
 vueColosse={az:-1.02,el:.13,zoom:1,k:0,main:false,p:cameraRue.position.clone(),q:cameraRue.quaternion.clone(),fov:cameraRue.fov}
 lointain(true)
}
const douce=k=>{k=clamp(k,0,1);return k*k*(3-2*k)}
function viserColosse(dt){
 const v=vueColosse,c=cameraRue
 v.k=Math.min(1,v.k+dt/2.1);if(!v.main)v.az+=dt*.055
 // Le panneau couvre un bord de l'image, celui du mode debug se met à côté : Bernard tient tout entier dans ce qui reste, au milieu
 if((v.t=(v.t||0)-dt)<=0){
  const r=panneauBernard.getBoundingClientRect(),la=!panneauBernard.hidden,large=r.width>innerWidth*.7,d=window.Debug?.ouvert?document.getElementById('debug')?.getBoundingClientRect():null
  v.t=.4;v.aDroite=la&&!large?2*Math.min(r.left,d&&d.height>innerHeight*.4?d.left:r.left)/innerWidth-1:1;v.enBas=la&&large?1-2*r.top/innerHeight:-1
 }
 const vers=v.droite===undefined?1:1-Math.exp(-dt*5);v.droite=(v.droite||0)+(v.aDroite-(v.droite||0))*vers;v.bas=(v.bas||0)+(v.enBas-(v.bas||0))*vers
 cadrerBernard(c,v);resterDehors(c)
 if(v.k<1){ // il quitte la rue par le haut, au-dessus des toits
  const e=douce((v.k-.10)/.90),h=Math.sin(pi*douce(v.k*.93))*120
  _w.copy(c.position);_qa.copy(c.quaternion);c.position.lerpVectors(v.p,_w,e);c.position.y+=h;c.quaternion.slerpQuaternions(v.q,_qa,douce(v.k*1.15));c.fov=v.fov+(40-v.fov)*e
 }
 c.updateProjectionMatrix();c.updateMatrixWorld();airPort.position.copy(c.position)
}
// La caméra recule juste assez pour que toute sa silhouette tienne entre les quatre bords de la partie libre. X vers la droite, Y vers le haut, Z devant elle
function cadrerBernard(c,v){
 const cA=Math.cos(v.az),sA=Math.sin(v.az),cE=Math.cos(v.el),sE=Math.sin(v.el),demi=Math.tan(pi/9),large=demi*c.aspect,air=.05
 const g=large*(1-air),d=large*(v.droite-air),h=demi*(1-air),b=-demi*(v.bas+air),bord=t=>Math.hypot(1,t)
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9
 for(const [x,y,z,r] of silhouette){
  const X=x*cA-z*sA,Y=y*cE-(x*sA+z*cA)*sE,Z=-(x*sA+z*cA)*cE-y*sE
  x0=Math.min(x0,X+g*Z-r*bord(g));x1=Math.max(x1,X-d*Z+r*bord(d));y0=Math.min(y0,Y+b*Z-r*bord(b));y1=Math.max(y1,Y-h*Z+r*bord(h))
 }
 // Là où il touche deux bords, puis la molette ; jamais assez loin pour voir le bout de la mer
 const coeur=-12*sA*cE-150*sE,p=coeur-Math.min(1900,(coeur-Math.min((x0-x1)/(g+d),(y0-y1)/(b+h)))*v.zoom),X=(x0+x1+(d-g)*p)/2,Y=(y0+y1+(h-b)*p)/2
 c.position.set(cA*X-sA*sE*Y-sA*cE*p,Math.max(27,cE*Y-sE*p),-sA*X-cA*sE*Y-cA*cE*p)
 c.fov=40;c.up.set(0,1,0);c.lookAt(_v.set(-sA*cE,-sE,-cA*cE).add(c.position))
}
function tournerColosse(dx,dy){const v=vueColosse;v.main=true;v.az-=dx*.0052;v.el=clamp(v.el+dy*.0040,-.16,1.25)}

// V38 : l'écran-titre. Bernard, la vraie mer et la ville en 3D, devant les aplats de couches.js qui défilent chacun à sa vitesse.
// Les aplats tournent autour de la caméra : ils sont toujours derrière tout le reste, et la mer coupe leur pied.
const toileLarge=new T.Group();toileLarge.name='Aplats du large';toileLarge.visible=false;mondeRue.add(toileLarge)
const bandesLarge=[],TOURS_TOILE=5
function tendreToile(){
 if(bandesLarge.length)return
 const k=petiteMachine?1:1.5
 for(const [nom,R,l,h,bas,vite,dessin] of [
  ['Nuages lointains',2360,2048,430,46,.00055,(l,h,k)=>Couches.nuages(l,h,{graine:11,nombre:7,palette:'loin',trait:1.5*k,taille:[.3,.78]})],
  ['Nuages',2300,2048,640,22,.0011,(l,h,k)=>Couches.nuages(l,h,{graine:29,nombre:4,taille:[.35,.94],trait:2.2*k})],
  ['Terres',2240,2048,180,-26,.0019,(l,h)=>Couches.iles(l,h)]]){
  const c=dessin(l*k,h*k,k),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.x=-TOURS_TOILE;t.anisotropy=4
  const H=h/l*2*pi*R/TOURS_TOILE,g=new T.CylinderGeometry(R,R,H,96,1,true);g.translate(0,H/2+bas+NIVEAU_MER,0)
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,side:T.BackSide,depthWrite:false,fog:false}))
  m.name='Aplat • '+nom;m.frustumCulled=false;m.renderOrder=-20+bandesLarge.length;m.userData.sansAO=true;toileLarge.add(m);bandesLarge.push({m,t,vite})
 }
}
// part : de rien du tout à tout à fait là. Les nuages du ciel de la ville s'effacent d'autant
function montrerToile(part,dt=0){
 if(part>0)tendreToile()
 toileLarge.visible=part>0&&grandLarge.visible;airPort.material.uniforms.nu.value=toileLarge.visible?part:0
 if(!toileLarge.visible)return
 toileLarge.position.set(cameraRue.position.x,0,cameraRue.position.z)
 for(const b of bandesLarge){b.m.material.opacity=part;b.t.offset.x=(b.t.offset.x+b.vite*dt*(.35+.65*allure.marche))%1}
}
// ---------- la caméra du titre : au ras de l'eau, de trois quarts, comme sur l'affiche. Elle respire, et suit un peu la souris
const cadreTitre={az:-.80,el:.004,r:560,fov:40,cible:[-60,150,10],droite:0,bas:0,large:1}
const souris={x:0,y:0,sx:0,sy:0,vue:-1e9}
addEventListener('pointermove',e=>{souris.x=e.clientX/innerWidth*2-1;souris.y=1-e.clientY/innerHeight*2;souris.vue=performance.now()},{passive:true})
const enTitre=()=>etatRue==='menu'&&colosse.pret&&!petiteMachine
function viserTitre(t,dt){
 const c=cameraRue,q=cadreTitre,calme=mouvementReduit.matches?0:1,k=t*.001,f=1-Math.exp(-dt*2.2),etroit=c.aspect<1.25?1.25/c.aspect:1
 souris.sx+=(souris.x-souris.sx)*f;souris.sy+=(souris.y-souris.sy)*f
 // Seul avec le titre, Bernard laisse le haut du ciel au logo ; le menu ouvert, il s'approche
 const ouvert=menuPort.classList.contains('ouvert');q.large+=((ouvert?0:1)-q.large)*(1-Math.exp(-dt*2.6))
 const az=q.az+calme*(.045*Math.sin(k*.11)+.030*souris.sx),el=q.el+calme*(.010*Math.sin(k*.17)+.012*souris.sy),r=q.r*etroit*(1+.20*q.large)
 _v.set(...q.cible);_v.y+=62*q.large;c.position.set(_v.x+r*Math.cos(el)*Math.sin(az),_v.y+r*Math.sin(el),_v.z+r*Math.cos(el)*Math.cos(az))
 c.position.y=Math.max(NIVEAU_MER+16,c.position.y);c.fov=q.fov;c.up.set(0,1,0);c.lookAt(_v)
 // Le parchemin prend la gauche : Bernard se pousse à droite
 const veut=ouvert&&c.aspect>1.05?-.155:0;q.droite+=(veut-q.droite)*(1-Math.exp(-dt*3.4))
 const L=toileRue.clientWidth,A=toileRue.clientHeight;const bas=c.aspect<1.05&&ouvert?-.24:0;q.bas+=(bas-q.bas)*(1-Math.exp(-dt*3.4))
 if(Math.abs(q.droite)+Math.abs(q.bas)>.0005)c.setViewOffset(L,A,L*q.droite,A*q.bas,L,A);else c.clearViewOffset()
 // Il regarde ce que montre la souris
 if(performance.now()-souris.vue<5000){_v.set(souris.x,souris.y,.5).unproject(c).sub(c.position).normalize();(viserTitre.regard??=new V()).copy(c.position).addScaledVector(_v,300)}else viserTitre.regard=null
}

// V38 : l'aube de l'introduction. Le jour se lève en même temps que Bernard : ciel, mer, aplats et lumière partent du rose et reviennent aux couleurs du jeu.
// Une seule valeur, de 1 (aube) à 0 (plein jour) : aucune lampe n'est ajoutée, rien ne se compile en route.
const JOUR={soleil:soleilVille.color.clone(),ciel:cielAmbiant.color.clone(),sol:cielAmbiant.groundColor.clone(),fs:soleilVille.intensity,fc:cielAmbiant.intensity}
const AUBE={soleil:new T.Color(0xffa066),ciel:new T.Color(0xffd3cc),sol:new T.Color(0x8d7fb6),fs:1.75,fc:1.18},TEINTES_TOILE=[0xffb9b4,0xffcdbd,0x9f84bb].map(c=>new T.Color(c)),BLANC=new T.Color(0xffffff)
function mettreAube(k){
 if(aubeVille.value===k)return
 aubeVille.value=k
 soleilVille.color.lerpColors(JOUR.soleil,AUBE.soleil,k);soleilVille.intensity=JOUR.fs+(AUBE.fs-JOUR.fs)*k
 cielAmbiant.color.lerpColors(JOUR.ciel,AUBE.ciel,k);cielAmbiant.groundColor.lerpColors(JOUR.sol,AUBE.sol,k);cielAmbiant.intensity=JOUR.fc+(AUBE.fc-JOUR.fc)*k
 bandesLarge.forEach((b,i)=>b.m.material.color.lerpColors(BLANC,TEINTES_TOILE[i],k))
}
// ---------- les mouettes : elles planent autour de l'île endormie, trois nous ouvrent la route, et tout le monde s'envole quand elle bouge
const NB_MOUETTES=13,vol3d={ailes:null,corps:null,l:[]}
function fabriquerMouettes(){
 if(vol3d.ailes)return
 const forme=(P,C,F)=>{const g=new T.BufferGeometry(),p=[],c=[];for(const f of F)for(const k of [...f,f[0],f[2],f[1]]){p.push(...P[k]);const t=new T.Color(C[k]);c.push(t.r,t.g,t.b)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
 // L'aile : attache, coude, bout noir. Le corps : un losange, la queue, le bec
 const B=0xffffff,G=0xbfd4e0,N=0x2b3440
 const aile=forme([[0,0,-.42],[0,0,.40],[1.15,.16,-.62],[1.2,.16,.12],[2.1,.02,-.36],[2.15,.02,-.05],[2.75,-.10,-.02]],[B,G,B,G,B,G,N],[[0,2,1],[1,2,3],[2,4,3],[3,4,5],[4,6,5]])
 const corps=forme([[0,0,-1.15],[.27,.05,-.35],[-.27,.05,-.35],[0,.26,-.30],[0,-.25,-.25],[0,.04,1.05],[.30,.03,1.45],[-.30,.03,1.45],[0,-.03,-1.55]],[B,B,B,B,G,B,G,G,0xf39a2b],[[0,1,3],[0,3,2],[0,4,1],[0,2,4],[1,5,3],[2,3,5],[1,4,5],[2,5,4],[5,6,7],[8,1,2]])
 const matiere=new T.MeshBasicMaterial({vertexColors:true,fog:false}),poser=(g,n,nom)=>{const m=new T.InstancedMesh(g,matiere,n);Object.assign(m,{name:nom,frustumCulled:false,matrixAutoUpdate:false,visible:false});m.userData.sansAO=true;grandLarge.add(m);return m}
 vol3d.ailes=poser(aile,2*NB_MOUETTES,'Mouettes, les ailes');vol3d.corps=poser(corps,NB_MOUETTES,'Mouettes')
 let g=7;const r=()=>(g=g*16807%2147483647)/2147483647
 vol3d.l=Array.from({length:NB_MOUETTES},(_,i)=>({a:r()*2*pi,r:95+105*r(),h:64+66*r(),w:(.11+.09*r())*(i%4?1:-1),f:r()*7,v:3.4+1.5*r(),t:2.0+.9*r(),x:-1e4,y:0,z:0}))
}
const _mo=new T.Matrix4(),_ai=new T.Matrix4(),_mp=new V(),_mq=new T.Quaternion(),_ms=new V(),_me=new T.Euler()
// t : l'heure de l'introduction. guide : la caméra dans le repère de la mer (place, regard), pour les trois qui ouvrent la route
function volerMouettes(t,dt,guide){
 fabriquerMouettes();const {ailes,corps,l}=vol3d,fuite=douce((t-LEVER+.4)/4)
 l.forEach((m,i)=>{
  let x,y,z
  if(i<3&&guide){
   // Elles filent devant nous au ras de l'eau, puis s'écartent
   const u=douce((t+2.1)/2.6),c=[-7,8,1.5][i],d=[44,52,62][i]
   x=guide.p.x+guide.f.x*(d+190*u)+guide.r.x*(c*(1+9*u)+2*Math.sin(t*.9+i));z=guide.p.z+guide.f.z*(d+190*u)+guide.r.z*(c*(1+9*u)+2*Math.sin(t*.9+i));y=Math.max(NIVEAU_MER+5,guide.p.y-3+[1,3.4,-.6][i]+1.1*Math.sin(t*1.3+2*i))+58*u*u
  }else{m.a+=m.w*dt*(1+2.2*fuite);const R=m.r+210*fuite;x=CENTRE_ILE[0]+Math.cos(m.a)*R;z=CENTRE_ILE[1]+Math.sin(m.a)*R;y=NIVEAU_MER+m.h+9*Math.sin(t*.5+m.f)+190*fuite}
  const vx=x-m.x,vz=z-m.z,cap=Math.hypot(vx,vz)>.0005&&m.x>-9e3?Math.atan2(-vx,-vz):m.cap||0
  m.cap=cap;m.x=x;m.y=y;m.z=z
  // Trois battements, puis elle plane
  const phase=t*m.v+m.f,bat=.16+.84*Math.max(fuite*(1-fuite)*4,douce(Math.sin(t*.7+m.f)*1.4)),aile=.10+.62*bat*Math.sin(phase*2.4)
  _mq.setFromEuler(_me.set(0,cap,i<3?0:-.34*Math.sign(m.w),'YXZ'));_mo.compose(_mp.set(x,y+.35*bat*Math.sin(phase*2.4+2),z),_mq,_ms.setScalar(m.t*(i<3?.62:1)));corps.setMatrixAt(i,_mo)
  for(const s of [1,-1]){_ai.makeRotationZ(s*aile);_ai.scale(_ms.set(s,1,1));_ai.premultiply(_mo);ailes.setMatrixAt(2*i+(s<0?1:0),_ai)}
 })
 for(const m of [ailes,corps]){m.visible=true;m.instanceMatrix.needsUpdate=true;m.matrix.copy(allure.dehors);m.matrixWorldNeedsUpdate=true}
}
function rangerMouettes(){for(const m of [vol3d.ailes,vol3d.corps])if(m)m.visible=false;for(const m of vol3d.l)m.x=-1e4}

// V37.8 : « Nouveau lieu ». Un parchemin se déroule, le nom s'écrit, un sceau de cire frappe : tu-du-ding.
// L'introduction s'en sert (emergence.js), et chaque quartier à la première visite (voyage.js). enRoute : plus petit, en haut, pour ne pas gêner la marche.
// Tout est dessiné ici, une fois, au premier usage. Le parchemin ne prend jamais la souris et n'arrête pas le jeu.
let parchemin=null
const ENCRE='#2b1408'
function hasardPapier(g){return()=>{g=g*16807%2147483647;return g/2147483647}}
function dessinerPapier(){
 const L=1400,H=400,c=document.createElement('canvas'),g=c.getContext('2d'),r=hasardPapier(4711);c.width=L;c.height=H;c.className='feuille'
 // Le contour : deux bords usés, avec quelques accrocs
 const bord=(y,s)=>{const l=[];let d=0;for(let x=-10;x<=L+10;x+=14){d=d*.72+(r()-.5)*5;l.push([x,y+d+(r()<.045?s*(5+9*r()):0)])}return l}
 const haut=bord(27,1),bas=bord(H-29,-1),forme=()=>{g.beginPath();haut.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(let i=bas.length;i--;)g.lineTo(...bas[i]);g.closePath()}
 forme();g.save();g.shadowColor='#0008';g.shadowBlur=16;g.shadowOffsetY=9;g.fillStyle='#ecd29a';g.fill();g.restore();g.save();g.clip()
 let d=g.createLinearGradient(0,0,0,H);for(const [k,v] of [[0,'#d8ab64'],[.13,'#efd59d'],[.5,'#f8e7bd'],[.87,'#ecd096'],[1,'#cf9e58']])d.addColorStop(k,v);g.fillStyle=d;g.fillRect(0,0,L,H)
 // Taches, fibres et plis
 for(let i=0;i<46;i++){const x=r()*L,y=r()*H,q=30+130*r(),t=g.createRadialGradient(x,y,0,x,y,q);t.addColorStop(0,r()<.5?'#b9803d20':'#fff6d626');t.addColorStop(1,'#b9803d00');g.fillStyle=t;g.fillRect(x-q,y-q,2*q,2*q)}
 g.lineWidth=1;for(let i=0;i<520;i++){const x=r()*L,y=r()*H,l=6+22*r();g.strokeStyle=r()<.6?'#9c6a3020':'#fffbe636';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y+(r()-.5)*7,x+l,y+(r()-.5)*5);g.stroke()}
 for(const x of [262,512,884,1140]){const t=g.createLinearGradient(x-20,0,x+20,0);t.addColorStop(0,'#7d4e2000');t.addColorStop(.48,'#7d4e2026');t.addColorStop(.52,'#fff7da66');t.addColorStop(1,'#fff7da00');g.fillStyle=t;g.fillRect(x-20,0,40,H)}
 // Une carte marine à demi effacée : vagues, route en pointillés, rose des vents
 g.strokeStyle='#8a562c3a';g.lineWidth=3.2;g.lineCap='round'
 for(let k=0;k<17;k++){const x=(k%2?1010:120)+(r()*250|0),y=96+r()*205;g.beginPath();for(let i=0;i<3;i++){g.moveTo(x+i*25,y);g.quadraticCurveTo(x+i*25+12,y-13,x+i*25+24,y)}g.stroke()}
 g.setLineDash([13,12]);g.strokeStyle='#a3371f52';g.lineWidth=4.5;g.beginPath();g.moveTo(96,300);g.bezierCurveTo(300,366,330,322,470,340);g.bezierCurveTo(760,372,930,352,1130,322);g.stroke();g.setLineDash([])
 const rose=(x,y,R)=>{g.save();g.translate(x,y);g.rotate(-.12);g.strokeStyle='#7d471f6b';g.lineWidth=3;for(const q of [.74,.86]){g.beginPath();g.arc(0,0,R*q,0,7);g.stroke()}
  for(let i=0;i<16;i++){const a=i*Math.PI/8,l=i%4?i%2?.5:.70:1.08,w=i%4?i%2?.04:.09:.13;g.save();g.rotate(a);for(const s of [1,-1]){g.beginPath();g.moveTo(0,-R*l);g.lineTo(s*R*w,-R*w*1.1);g.lineTo(0,0);g.closePath();g.fillStyle=s>0?'#7d471f80':'#f8e7bd';g.fill();g.stroke()}g.restore()}g.restore()}
 rose(158,236,70)
 // Le cadre à l'encre, avec ses quatre coins
 g.strokeStyle='#6b3a1a';g.lineWidth=4;g.strokeRect(-40,52,L+80,H-106);g.lineWidth=1.6;g.strokeRect(-40,61,L+80,H-124)
 g.restore();forme();g.strokeStyle=ENCRE;g.lineWidth=6;g.lineJoin='round';g.stroke();return c
}
function dessinerRouleau(){
 const L=120,H=460,c=document.createElement('canvas'),g=c.getContext('2d');c.width=L;c.height=H;c.className='rouleau'
 const cylindre=(x,y,l,h,rd,t)=>{const d=g.createLinearGradient(x,0,x+l,0);t.forEach(([k,v])=>d.addColorStop(k,v));g.fillStyle=d;g.strokeStyle=ENCRE;g.lineWidth=6;g.beginPath();g.roundRect(x,y,l,h,rd);g.fill();g.stroke()}
 const bois=[[0,'#4c2410'],[.25,'#8c4a20'],[.45,'#c97b3a'],[.62,'#8c4a20'],[1,'#3b1a0b']],or=[[0,'#8a5312'],[.3,'#e2a137'],[.46,'#ffe9a0'],[.6,'#e2a137'],[1,'#7c4710']]
 for(const s of [0,1]){const y=v=>s?H-v:v,b=(x,a,l,h,rd,t)=>cylindre(x,s?H-a-h:a,l,h,rd,t);b(43,6,34,30,14,or);b(49,32,22,26,4,bois);b(36,50,48,14,6,or)}
 cylindre(20,62,80,H-124,[9],[[0,'#94602c'],[.2,'#d3a862'],[.42,'#f6dfac'],[.62,'#dcb26c'],[.86,'#a87238'],[1,'#7c4a20']])
 // L'enroulement se voit par ses tranches
 g.strokeStyle='#8a562c88';g.lineWidth=2.5;for(const [x,a] of [[34,14],[47,8],[84,12]]){g.beginPath();g.moveTo(x,62+a);g.lineTo(x,H-62-a);g.stroke()}
 for(const y of [70,H-70]){g.beginPath();g.ellipse(60,y,27,4.6,0,0,7);g.stroke();g.beginPath();g.ellipse(60,y,13,2.4,0,0,7);g.stroke()}
 return c
}
// Le sceau : de la cire rouge, et les deux yeux de Bernard
function dessinerSceau(){
 const N=240,c=document.createElement('canvas'),g=c.getContext('2d'),r=hasardPapier(91);c.width=c.height=N;c.className='sceau';g.translate(N/2,N/2);g.lineJoin='round'
 const p=Array.from({length:15},(_,i)=>{const a=i/15*2*Math.PI,q=88+15*r();return [Math.cos(a)*q,Math.sin(a)*q]});g.beginPath();p.forEach((a,i)=>{const b=p[(i+1)%15],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i){const z=p[14];g.moveTo((a[0]+z[0])/2,(a[1]+z[1])/2)}g.quadraticCurveTo(...a,...m)});g.closePath()
 g.save();g.shadowColor='#0009';g.shadowBlur=9;g.shadowOffsetY=6;let d=g.createRadialGradient(-34,-42,8,0,0,112);d.addColorStop(0,'#ff7a55');d.addColorStop(.35,'#d63a22');d.addColorStop(1,'#8e1710');g.fillStyle=d;g.fill();g.restore();g.strokeStyle=ENCRE;g.lineWidth=7;g.stroke()
 d=g.createLinearGradient(0,-70,0,70);d.addColorStop(0,'#9a1c12');d.addColorStop(1,'#d9452a');g.fillStyle=d;g.beginPath();g.arc(0,0,69,0,7);g.fill();g.strokeStyle='#6d0f0a';g.lineWidth=4;g.stroke()
 g.lineCap='round'
 for(const s of [-1,1]){
  g.strokeStyle='#6d0f0a';g.lineWidth=19;g.beginPath();g.moveTo(s*13,50);g.quadraticCurveTo(s*17,18,s*24,-8);g.stroke();g.strokeStyle='#f0673f';g.lineWidth=11;g.stroke()
  g.fillStyle='#f0673f';g.strokeStyle='#6d0f0a';g.lineWidth=5;g.beginPath();g.arc(s*25,-18,24,0,7);g.fill();g.stroke()
  g.fillStyle='#ffe6b4';g.beginPath();g.arc(s*25,-18,19,-.12,Math.PI+.12);g.closePath();g.fill();g.fillStyle=ENCRE;g.beginPath();g.arc(s*22,-12,7.5,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(s*22-3,-15,2.6,0,7);g.fill()
  g.strokeStyle='#6d0f0a';g.lineWidth=4.5;g.beginPath();g.moveTo(s*25-20,-20);g.lineTo(s*25+20,-20);g.stroke()
 }
 g.strokeStyle='#ffb08a';g.lineWidth=6;g.globalAlpha=.75;g.beginPath();g.arc(0,0,84,-2.5,-1.75);g.stroke();return c
}
function preparerParchemin(){
 if(parchemin)return parchemin
 const boite=document.createElement('div'),corps=document.createElement('div'),papier=document.createElement('div'),texte=document.createElement('div')
 boite.id='rueParchemin';boite.hidden=true;boite.setAttribute('role','status');corps.className='corps';papier.className='papier';texte.className='texte'
 papier.append(dessinerPapier(),texte)
 const gauche=dessinerRouleau(),droite=dessinerRouleau();droite.classList.add('droite');const sceau=dessinerSceau(),eclats=Array.from({length:10},()=>{const i=document.createElement('i');i.className='eclat';return i})
 corps.append(papier,gauche,droite,...eclats,sceau);boite.append(corps);calqueRue.append(boite)
 return parchemin={boite,corps,papier,texte,gauche,droite,sceau,eclats,jeux:[],fin:0,bruit:0,duree:0,froisse:false,ouvert:false}
}
// nom : le lieu. titre : la petite ligne du dessus. dessous : celle du dessous. duree : secondes à l'écran, tout compris, deux et demie au moins
function decouvrir({nom,titre='Nouveau lieu',dessous='',duree=4.4,enRoute=false,muet=false}){
 const p=preparerParchemin(),doux=mouvementReduit.matches;oublierParchemin();duree=Math.max(2.5,duree)
 const ligne=(b,t)=>{const e=document.createElement(b);e.textContent=t;return e},grand=document.createElement('strong');grand.setAttribute('aria-label',nom)
 // Un mot ne se coupe jamais ; chaque lettre s'écrit à son tour
 const lettres=[];nom.split(' ').forEach((mot,i)=>{if(i)grand.append(' ');const m=document.createElement('span');m.className='mot';m.setAttribute('aria-hidden','true');for(const l of mot){const s=document.createElement('span');s.textContent=l;m.append(s);lettres.push(s)}grand.append(m)})
 const petit=ligne('small',titre),sous=ligne('em',dessous);p.texte.replaceChildren(petit,grand,...dessous?[sous]:[])
 grand.style.setProperty('--taille',Math.min(1,13/Math.max(1,nom.length)))
 if(!muet)p.boite.style.opacity=p.boite.style.zIndex=''
 p.boite.classList.toggle('route',enRoute);p.boite.hidden=false;p.ouvert=true
 const joue=(e,k,o)=>{const a=e.animate(k,{fill:'both',...o});p.jeux.push(a);return a},T=duree*1000
 if(doux)joue(p.corps,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],{duration:T})
 else{
  // Le rouleau fermé monte, s'ouvre, puis se referme et redescend. Les deux rouleaux et la feuille partagent la même course
  const ouvrir=260,plein=ouvrir+520,frappe=ouvrir+560,fermer=T-620,fin=T-230,k=v=>v/T,course='cubic-bezier(.3,1.32,.52,1)',retour='cubic-bezier(.6,0,.8,.5)'
  joue(p.corps,[{opacity:0,transform:'translateY(34cqw) rotate(-5deg) scale(.8)',easing:'cubic-bezier(.2,1.3,.4,1)'},{opacity:1,transform:'none',offset:k(ouvrir)},{opacity:1,transform:'none',offset:k(frappe)},{transform:'translateY(.5cqw) rotate(.35deg) scale(.988)',offset:k(frappe+60)},{transform:'none',offset:k(frappe+230),easing:'ease-in-out'},{transform:'translateY(-.7cqw) rotate(-.25deg)',offset:k((frappe+230+fermer)/2),easing:'ease-in-out'},{transform:'none',opacity:1,offset:k(fermer)},{transform:'none',opacity:1,offset:k(fin),easing:'ease-in'},{transform:'translateY(26cqw) rotate(4deg) scale(.86)',opacity:0}],{duration:T})
  joue(p.papier,[{clipPath:'inset(-5% 48.5%)'},{clipPath:'inset(-5% 48.5%)',offset:k(ouvrir),easing:course},{clipPath:'inset(-5% 4%)',offset:k(plein)},{clipPath:'inset(-5% 4%)',offset:k(fermer),easing:retour},{clipPath:'inset(-5% 48.5%)',offset:k(fin)},{clipPath:'inset(-5% 48.5%)'}],{duration:T})
  for(const [e,s] of [[p.gauche,-1],[p.droite,1]]){const f=`translateX(${s*2.4}cqw) scaleX(1.18)`,o=`translateX(${s*46}cqw) scaleX(${.82})`;joue(e,[{transform:f},{transform:f,offset:k(ouvrir),easing:course},{transform:o,offset:k(plein)},{transform:o,offset:k(fermer),easing:retour},{transform:f,offset:k(fin)},{transform:f}],{duration:T})}
  joue(petit,[{opacity:0,letterSpacing:'.02em'},{opacity:1,letterSpacing:'.3em'}],{duration:420,delay:ouvrir+170,easing:'ease-out'})
  lettres.forEach((l,i)=>joue(l,[{opacity:0,transform:'translateY(.28em) rotate(9deg) scale(.7)'},{opacity:1,transform:'translateY(-.07em) scale(1.08)',offset:.6},{opacity:1,transform:'none'}],{duration:330,delay:ouvrir+230+i*Math.min(34,360/lettres.length),easing:'ease-out'}))
  joue(sous,[{opacity:0,transform:'translateY(.5em)'},{opacity:1,transform:'none'}],{duration:380,delay:frappe+90,easing:'ease-out'})
  joue(p.sceau,[{opacity:0,transform:'scale(2.7) rotate(-34deg)',easing:'cubic-bezier(.6,0,1,.6)'},{opacity:1,transform:'scale(.9) rotate(-9deg)',offset:.52},{opacity:1,transform:'scale(1.06) rotate(-9deg)',offset:.76},{opacity:1,transform:'scale(1) rotate(-9deg)'}],{duration:250,delay:frappe-130})
  joue(p.sceau,[{opacity:1},{opacity:0}],{duration:150,delay:fermer-60,fill:'forwards'})
  p.eclats.forEach((e,i)=>{const a=(i+.5)/p.eclats.length*2*Math.PI,l=9+5*(i%3);joue(e,[{opacity:0,transform:'translate(0,0) scale(.3)'},{opacity:1,transform:`translate(${Math.cos(a)*l*.7}cqw,${Math.sin(a)*l*.6}cqw) scale(${1.1-.2*(i%3)}) rotate(40deg)`,offset:.35},{opacity:0,transform:`translate(${Math.cos(a)*l}cqw,${Math.sin(a)*l*.9+1.6}cqw) scale(.2) rotate(110deg)`}],{duration:760+90*(i%3),delay:frappe,easing:'cubic-bezier(.1,.7,.3,1)'})})
 }
 // Le son vise la frappe du sceau : tu, du, puis ding
 if(!muet){bruitRue('nouveauLieu',.66);if(!doux)bruitRue('parchemin',.9)}
 p.duree=T;p.froisse=!doux&&!muet;minuterParchemin()
}
// Les deux rendez-vous restants : le bruit de la fermeture, puis la fin. Un onglet caché arrête tout, et tout repart là où c'était
function minuterParchemin(){
 const p=parchemin,t=+p.jeux[0].currentTime||0;clearTimeout(p.fin);clearTimeout(p.bruit)
 if(p.froisse)p.bruit=setTimeout(()=>{p.froisse=false;bruitRue('parchemin',.6,1.2)},Math.max(0,p.duree-620-t))
 p.fin=setTimeout(oublierParchemin,Math.max(0,p.duree-t))
}
addEventListener('visibilitychange',()=>{
 const p=parchemin;if(!p?.ouvert)return
 if(document.hidden){clearTimeout(p.fin);clearTimeout(p.bruit);for(const a of p.jeux)if(a.playState==='running')a.pause()}
 else{for(const a of p.jeux)if(a.playState==='paused')a.play();minuterParchemin()}
})
// Le ranger : fin normale, ou introduction passée. Dans ce cas, le son s'éteint avec lui
function oublierParchemin(){
 const p=parchemin;if(!p||!p.ouvert)return
 if((+p.jeux[0]?.currentTime||0)<p.duree-250)JEU3D.son?.taireLieu?.()
 clearTimeout(p.fin);clearTimeout(p.bruit);p.ouvert=p.froisse=false;for(const a of p.jeux)a.cancel();p.jeux.length=0;p.boite.hidden=true
}

// La toute première ouverture coûtait jusqu'à 0,2 s : le navigateur découvrait les dessins. On l'ouvre une fois, presque transparent, pendant le chargement
async function chaufferParchemin(){
 if(parchemin?.ouvert)return
 decouvrir({nom:'Port-à-Faux',dessous:'Sur le dos de Bernard',duree:2.5,muet:true})
 const b=parchemin.boite;Object.assign(b.style,{opacity:'.012',zIndex:101})
 await new Promise(ok=>setTimeout(ok,1050))
 if(b.style.opacity)oublierParchemin()
 b.style.opacity=b.style.zIndex=''
}

// V37.7 : l'introduction, quand on lance la carte. Une île dort au ras de l'eau, la cloche sonne, deux yeux sortent, l'île se lève : c'est Bernard.
// La ville, elle, ne bouge pas d'un millimètre : c'est la mer qui descend, avec le ciel et la caméra. Les pas, les ombres et les combats n'en savent rien.
let emergence=null,dejaEmerge=false
const _g={p:new V(),f:new V(),r:new V()},_pe=new V(),_qe=new T.Quaternion() // viserRue se sert des autres vecteurs de travail
const ASSIS=166,LEVER=5.9,DEBOUT=12.2,DESCENTE=15.8,FIN_EMERGENCE=17.9 // assis : de combien il est enfoncé dans l'eau, en mètres. Le reste en secondes
// La caméra, dans le repère de la mer : seconde, place, cible, angle
// V38 : on arrive du large à l'aube, face au soleil, au ras des vagues
const DEPART=-5
const PLANS_EMERGENCE=[
 [DEPART,-560,74,1010,20,78,-60,31],[-2.4,-566,23,600,0,60,-20,32],
 [0,-352,24.5,152,-30,44,0,36],[2.9,-338,24.5,140,-96,42,0,36],[5.3,-332,28,130,-150,52,-4,38],[7.9,-405,40,222,-76,66,0,40],
 [9.8,-470,62,282,-44,104,0,44],[11.6,-520,92,344,-8,128,0,46],[13.8,-470,146,374,8,140,0,45],[DESCENTE,-150,290,200,62,214,2,46],[FIN_EMERGENCE,40,340,0,83,236,4,52]]
const emergencePossible=()=>!dejaEmerge&&!petiteMachine&&!mouvementReduit.matches&&!colosse.echec&&auFanal()
// La descente vise le parvis du Fanal. Ailleurs (l'introduction revue depuis les options), un voile la remplace
const auFanal=()=>quartierRue===8&&Math.hypot(positionRue.x-83,positionRue.z-4)<13
// ---------- le contour de l'île à chaque hauteur : 96 directions, 32 tranches de 7 m. La mer y pose son écume, l'eau y retombe
const CENTRE_ILE=[60,0],BAS_ILE=20,TRANCHE=7
let contourIle=null
function tracerContour(){
 // D'abord d'après la ville seule ; puis avec la coquille et les pattes, dès qu'elles sont là
 if(!relief.debut||!colosse.mer||contourIle&&(contourIle.corps||!colosse.pret))return
 const A=96,B=32,R=new Uint8Array(A*B),note=(x,z,b)=>{
  if(b<0||b>=B)return
  const dx=x-CENTRE_ILE[0],dz=z-CENTRE_ILE[1],a=Math.min(A-1,Math.floor((Math.atan2(dz,dx)/(2*pi)+.5)*A)),r=Math.min(255,Math.hypot(dx,dz));if(r>R[b*A+a])R[b*A+a]=r
 }
 const P=colosse.pret?colosse.mesh.geometry.attributes.position.array:[]
 // Les yeux sculptés du modèle ne sont pas dessinés : ils ne comptent pas
 for(let i=0;i<P.length;i+=3)if(!(P[i]<-118&&P[i+1]>150&&Math.abs(P[i+2]+5)<60))note(P[i],P[i+2],Math.floor((P[i+1]-BAS_ILE)/TRANCHE))
 const L=relief
 for(let j=0;j<L.d;j+=5)for(let i=0;i<L.w;i+=5){
  const k=j*L.w+i,x=L.x+i*L.pas,z=L.z+j*L.pas
  for(let s=L.debut[k],f=L.debut[k+1];s<f;s++)if(L.classe[s]&(TERRAIN|MAISONS))for(let b=Math.floor((L.bas[s]*L.fin-BAS_ILE)/TRANCHE),h=Math.floor((L.haut[s]*L.fin-BAS_ILE)/TRANCHE);b<=h;b++)note(x,z,b)
 }
 contourIle={A,B,R,corps:colosse.pret};const t=colosse.mer.contour;t.image={data:R,width:A,height:B};t.needsUpdate=true
}
function rayonIle(a,y){
 const c=contourIle;if(!c)return 150
 const b=clamp(Math.round((y-BAS_ILE)/TRANCHE-.5),0,c.B-1),i=((Math.floor((a/(2*pi)+.5)*c.A)%c.A)+c.A)%c.A
 return c.R[b*c.A+i]
}
// ---------- les paquets d'eau : de grosses gouttes de dessin animé, dans le repère de la mer
const NB_EMBRUNS=260,embruns={mesh:null,l:Array.from({length:NB_EMBRUNS},()=>({vie:0})),k:0}
function jeterEau(x,y,z,vx,vy,vz,taille,vie){const g=embruns.l[embruns.k=(embruns.k+1)%NB_EMBRUNS];Object.assign(g,{x,y,z,vx,vy,vz,taille,vie,age:0})}
// Une gerbe : une couronne d'eau qui s'ouvre et retombe, et les gouttes qui s'en détachent
const couronnes=[]
let formeCouronne=null
function nouvelleCouronne(){
 const g={age:1,vie:0,mesh:new T.Mesh(formeCouronne,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}))}
 Object.assign(g.mesh,{name:'Couronne d’eau',matrixAutoUpdate:false,frustumCulled:false,visible:false});g.mesh.userData.sansAO=true;couronnes.push(g);grandLarge.add(g.mesh);return g
}
// La forme de la couronne et les gouttes, une fois pour toutes : elles se préparent avec Bernard (colosse.js)
function fabriquerEau(){
 if(formeCouronne)return
 {
  const N=52,R=6,p=[],t=[],ix=[],bas=new T.Color(0x8fdcf0),haut=new T.Color(0xffffff),c=new T.Color()
  for(let j=0;j<=R;j++)for(let i=0;i<N;i++){
   const a=i/N*2*pi,u=j/R,dent=.50+.50*Math.abs(Math.sin(i*1.30)*Math.cos(i*.47+.6))**.7,r=1+.30*u*u+.025*Math.sin(i*2.1)
   p.push(Math.cos(a)*r,u*dent,Math.sin(a)*r);c.lerpColors(bas,haut,douce((u-.12)/.5));t.push(c.r,c.g,c.b)
   if(j<R){const k=j*N+i,l=j*N+(i+1)%N;ix.push(k,l,k+N,l,l+N,k+N)}
  }
  formeCouronne=new T.BufferGeometry();formeCouronne.setIndex(ix);formeCouronne.setAttribute('position',new T.Float32BufferAttribute(p,3));formeCouronne.setAttribute('color',new T.Float32BufferAttribute(t,3))
  nouvelleCouronne()
 }
 // Blanches comme l'écume du dessin, bleutées par-dessous
 const f=new T.IcosahedronGeometry(1,2),y=f.attributes.position,t=new Float32Array(y.count*3),bas=new T.Color(0xa6e2f2),c=new T.Color()
 for(let k=0;k<y.count;k++){c.setRGB(1,1,1).lerp(bas,1-douce((y.getY(k)+.75)/.8));t.set([c.r,c.g,c.b],k*3)}
 f.setAttribute('color',new T.BufferAttribute(t,3))
 const m=embruns.mesh=new T.InstancedMesh(f,new T.MeshBasicMaterial({vertexColors:true,fog:false}),NB_EMBRUNS)
 Object.assign(m,{name:'Embruns',frustumCulled:false,matrixAutoUpdate:false,visible:false,count:0});m.userData.sansAO=true;grandLarge.add(m)
}
function gerbe(x,z,n,force,rayon=9){
 for(let i=0;i<n;i++){const a=Math.random()*2*pi,f=force*(.5+.8*Math.random());jeterEau(x+Math.cos(a)*rayon,NIVEAU_MER+force*.12,z+Math.sin(a)*rayon,Math.cos(a)*f*.40,f,Math.sin(a)*f*.40,(.42+1.7*Math.random()**2)*Math.min(1.25,.45+force/40),1.1+.8*Math.random())}
 fabriquerEau()
 let g=couronnes.find(g=>g.age>=g.vie)
 if(!g){if(couronnes.length>9)return;g=nouvelleCouronne()}
 Object.assign(g,{x,z,rayon,haut:force*force/62,vie:.42+force/30,age:0,tour:Math.random()*6})
}
function animerEmbruns(dt){
 const e=embruns
 if(!e.mesh)return
 let i=0
 for(const g of e.l){
  if(g.vie>0&&(g.age+=dt)<g.vie&&g.y>NIVEAU_MER-4){
   g.vy-=34*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt
   const u=g.age/g.vie,s=g.taille*Math.min(1,u*7)*(1-u*u*.8),file=Math.min(1,Math.abs(g.vy)/34)
   _n.makeScale(s*(1-.24*file),s*(1+.62*file),s*(1-.24*file));_n.setPosition(g.x,g.y,g.z);e.mesh.setMatrixAt(i++,_n)
  }else g.vie=0
 }
 for(const g of couronnes){
  g.mesh.visible=(g.age+=dt)<g.vie;if(!g.mesh.visible)continue
  const u=g.age/g.vie,r=g.rayon*(1+.62*u),h=g.haut*4*u*(1-u)
  _n.makeRotationY(g.tour);_n.scale(_w.set(r,Math.max(.01,h),r));_n.setPosition(g.x,NIVEAU_MER-g.haut*.55*u*u,g.z)
  g.mesh.matrix.multiplyMatrices(allure.dehors,_n);g.mesh.matrixWorldNeedsUpdate=true
 }
 e.mesh.count=i;e.mesh.visible=i>0;e.mesh.instanceMatrix.needsUpdate=true;e.mesh.matrix.copy(allure.dehors);e.mesh.matrixWorldNeedsUpdate=true
}
// Une patte plonge : la place est celle où elle coupe la surface (colosse.js)
function plonger(nom,force=1){
 const m=colosse.membres[nom],v=m?.surface;if(!v||!grandLarge.visible)return
 gerbe(v.x,v.y,Math.round(9*force),23*force,Math.max(3,(MOUILLES[nom]||.3)*25*1.05))
}
// ---------- le déroulé
const voileRue=document.createElement('div'),passerIntro=document.createElement('button')
voileRue.id='rueVoile'
const bandesCinema=document.createElement('div');bandesCinema.id='rueCinema'
passerIntro.id='ruePasserIntro';passerIntro.type='button';passerIntro.innerHTML='<span>Passer</span> <kbd>Échap</kbd>';passerIntro.hidden=true;passerIntro.onclick=()=>passerEmergence()
calqueRue.append(voileRue,bandesCinema,passerIntro)
function emerger(){
 if(emergence||enMontage||voletEnCours||voileRue.classList.contains('mis'))return
 dejaEmerge=true;garderCle(CLE_INTRO,'1')
 volet(async()=>{
  entrerEnVille();menuPort.hidden=true;retourVue=null;sceneCommune.fog=null;Bureau.rendre()
  emergence={t:DEPART,calme:0,fond:ASSIS,plonge:-64,h:.05,paupieres:1,clin:0,regard:new V(-400,60,-60),faits:new Set(),eau:0,goutte:0,sortie:false,ici:auFanal(),brume:0}
  vigiePort.oublier();allure.forcee='dort';allure.fond=ASSIS;allure.geste=null;allure.marche=allure.cadence=0
  lointain(true);passerIntro.hidden=false;calqueRue.classList.add('cinema');eveillerBernard().catch(()=>finirEmergence())
  if(!(colosse.pret&&villePrete)){emergence.brume=1;sceneCommune.fog=new T.Fog(0xd1f2ff,60,420)}
  preparerParchemin();jouerEmergence(0)
  // La vague tient un peu plus longtemps si la suite arrive
  for(const debut=performance.now();emergence&&!(colosse.pret&&villePrete)&&performance.now()-debut<700;)await new Promise(ok=>setTimeout(ok,60))
 }).catch(souci)
}
const aller=(t,a,b)=>douce((t-a)/(b-a)),rebond=k=>{k=clamp(k,0,1)-1;return 1+2.1*k*k*k+1.1*k*k}
// Une courbe douce qui passe par chaque plan, sans à-coup de vitesse
function planEmergence(t){
 const P=PLANS_EMERGENCE;let i=1;while(i<P.length-1&&t>P[i][0])i++
 const a=P[Math.max(0,i-2)],b=P[i-1],c=P[i],d=P[Math.min(P.length-1,i+1)],h=c[0]-b[0],u=clamp((t-b[0])/h,0,1),u2=u*u,u3=u2*u
 return b.map((v,k)=>{
  const m0=(c[k]-a[k])/Math.max(.01,c[0]-a[0])*h*(i===1?0:1),m1=(d[k]-v)/Math.max(.01,d[0]-b[0])*h
  return (2*u3-3*u2+1)*v+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[k]+(u3-u2)*m1
 })
}
function jouerEmergence(dt){
 const e=emergence,c=cameraRue,une=(n,quand,faire)=>{if(e.t>=quand&&!e.faits.has(n)){e.faits.add(n);faire()}}
 e.calme+=dt
 // Tant que la ville ou Bernard se chargent, la mer reste calme
 const pret=colosse.pret&&villePrete
 if(pret||e.t<1.5)e.t+=dt
 tracerContour()
 if(!pret&&e.calme>2.6&&!e.faits.has('attend')){e.faits.add('attend');messageRue('L’île dort encore…',20000)}
 // La brume du matin cache ce qui se charge encore, puis se lève
 if(sceneCommune.fog){
  if(pret)e.brume=Math.max(0,e.brume-dt/1.5)
  if(e.brume>0){const k=douce(e.brume);sceneCommune.fog.near=60+(1-k)*620;sceneCommune.fog.far=420+(1-k)*2200}else sceneCommune.fog=null
 }
 vigiePort.yeux.visible=colosse.pret
 const t=e.t;if(e.faits.has('attend')&&pret&&!e.faits.has('pret')){e.faits.add('pret');rue('Avis').hidden=true}
 une('cloche',.8,()=>JEU3D.son?.cloche(1.1))
 // Les yeux percent la surface, ensommeillés, regardent à gauche, à droite, puis nous
 e.plonge=-64*(1-rebond((t-2.3)/1.05));e.h=.05+.36*aller(t,2.3,3.4)+.20*aller(t,6.2,11.5)
 e.paupieres=1-aller(t,3.15,3.6);if(t<3.15)e.paupieres=.92
 e.surprise=.85*aller(t,3.2,3.45)*(1-aller(t,3.7,4.3)) // la première gorgée d'air
 e.clin=aller(t,5.0,5.2)*(1-aller(t,5.45,5.7))
 const g=aller(t,3.5,3.85)*(1-aller(t,4.05,4.4)),d=aller(t,4.05,4.4)*(1-aller(t,4.6,4.9)),vu=aller(t,4.6,4.9)
 _v.set(-400,NIVEAU_MER+ASSIS+70,-60+g*-420+d*460);e.regard.copy(_v).lerp(_w.copy(c.position),vu)
 une('yeux',2.62,()=>{for(const z of [20,-32])gerbe(-181,z,26,36,17);bruitRue('plouf',.9,.62);bruitRue('eau',.7,.7)})
 // Il se lève : lentement, puis tout le poids suit, et il se rassied un peu avant de tenir
 const u=clamp((t-LEVER)/(DEBOUT-LEVER),0,1),lever=u<=0?0:u*u*u*(u*(6*u-15)+10)
 e.fond=ASSIS*(1-lever)-2.2*Math.sin(pi*clamp((t-DEBOUT+.5)/1.7,0,1))*(t>DEBOUT-.5?1:0)
 const vite=t>LEVER&&t<DEBOUT?clamp(Math.sin(pi*u)*1.25,0,1):0
 une('gronde',LEVER-.25,()=>{bruitRue('emergeBernard',1);poserPasBernard(.8)})
 e.eau=t<LEVER?0:Math.min(1,(t-LEVER)/.8)*(1-aller(t,DEBOUT+.4,DEBOUT+3.4))
 // L'eau retombe tout autour
 if(vite>.05&&contourIle){
  e.goutte+=dt*(26+95*vite)
  while(e.goutte>1){
   e.goutte--;const a=(Math.random()*2-1)*pi,y=NIVEAU_MER+e.fond,r=rayonIle(a,y+4);if(r<30)continue
   const k=.94+.08*Math.random(),f=7+17*vite*Math.random();jeterEau(CENTRE_ILE[0]+Math.cos(a)*r*k,NIVEAU_MER+Math.random()*16*vite,CENTRE_ILE[1]+Math.sin(a)*r*k,Math.cos(a)*(5+9*Math.random()),f,Math.sin(a)*(5+9*Math.random()),.6+2.5*Math.random()**2*(.5+vite),.9+.9*Math.random())
  }
 }
 une('tremble',8.6,()=>poserPasBernard(.6))
 une('debout',DEBOUT,()=>{poserPasBernard(1.9);bruitRue('plouf',1,.5);for(const n of ['A1','A2','B1','B2'])plonger(n,1.5)})
 une('marche',DEBOUT+.7,()=>{allure.forcee=null;faireGesteBernard('soupir');Son.phase('rue',quartierRue)})
 // Le parchemin « Nouveau lieu » s'ouvre une fois Bernard debout, et se referme pendant la descente
 if(!e.sortie)une('lieu',DEBOUT+.75,()=>decouvrir({nom:'Port-à-Faux',dessous:'Sur le dos de Bernard',duree:4.3}))
 allure.fond=e.fond;allure.eveil=aller(t,6.5,DEBOUT)
 // Le jour se lève avec lui ; les aplats du large restent derrière jusqu'à la descente
 mettreAube(1-aller(t,2.4,DEBOUT+.6));une('noir',DESCENTE+.7,()=>calqueRue.classList.remove('cinema'))
 // ---------- la caméra
 const P=planEmergence(t),souffle=Math.sin(e.calme*.55)
 c.position.set(P[1],P[2]+souffle*.8,P[3]);_v.set(P[4],P[5],P[6]);c.fov=P[7]*(c.aspect<1?1.3:1);c.up.set(0,1,0)
 _g.p.copy(c.position);_g.f.subVectors(_v,c.position).setY(0).normalize();_g.r.set(-_g.f.z,0,_g.f.x)
 if(t<DESCENTE)volerMouettes(t,dt,t<1.2?_g:null)
 c.lookAt(_v);resterDehors(c)
 if(!e.ici&&t>DESCENTE-.3)passerEmergence()
 if(t>DESCENTE&&e.ici){
  const k=aller(t,DESCENTE,FIN_EMERGENCE);_pe.copy(c.position);_qe.copy(c.quaternion);const f=c.fov
  c.near=.6;viserRue(dt,true);const f1=c.fov
  c.position.lerp(_pe,1-k);c.quaternion.slerp(_qe,1-douce(k*1.1));c.fov=f+(f1-f)*k
 }
 // La secousse du lever
 if(vite>0&&!mouvementReduit.matches){const s=vite*.55;c.position.x+=s*Math.sin(e.calme*37);c.position.y+=s*.8*Math.sin(e.calme*43+1)}
 c.updateProjectionMatrix();c.updateMatrixWorld();airPort.position.copy(c.position);montrerToile(1-aller(t,DESCENTE+.2,FIN_EMERGENCE-.3),dt)
 if(t>=FIN_EMERGENCE)finirEmergence()
}
// Échap, Espace, Entrée ou le bouton : un voile, et on est en ville
function passerEmergence(){
 const e=emergence;if(!e||e.sortie)return
 e.sortie=true;voileRue.classList.add('mis');JEU3D.son?.taireLieu?.()
 setTimeout(()=>{finirEmergence();voileRue.classList.remove('mis')},300)
}
function finirEmergence(){
 if(!emergence)return
 const vuMarcher=emergence.faits.has('marche')
 emergence=null;allure.forcee=null;allure.fond=0;allure.eveil=1;for(const g of embruns.l)g.vie=0
 if(!vuMarcher)Son.phase('rue',quartierRue)
 passerIntro.hidden=true;oublierParchemin();rue('Avis').hidden=true;calqueRue.classList.remove('cinema');mettreAube(0);montrerToile(0);rangerMouettes()
 vigiePort.yeux.visible=true;vigiePort.oublier();sceneCommune.fog=null;vivreBernard(0);lointain(false);cameraRue.fov=54;viserRue(0,true);mettreLieu(quartierRue);suivreObjectif();toileRue.focus({preventScroll:true})
}

let villePrete=false
window.patrouille={
 pret:false,peintre,sceneCommune,
 sol:(x,z)=>arrivee(x,z),
 get taverne(){return etat48()},
 get collection(){return [...refuges].map(q=>tropheesPort[q][0])},
 // Juste avant chaque image du combat : le ciel suit la caméra, et l'horizon penche avec Bernard
 ciel(cam){
  const angle=-parvis[defi].angle
  airPort.position.copy(cam.position);accorderCiel(angle);sentirCamera(cam,.6,angle)
 },
 // Les scènes de terrain au repos ne doivent pas apparaître sous la ville.
 changementTerrain(precedent,suivant){
  if(!etatScene.size)return
  if(precedent)etatScene.delete(precedent)
  etatScene.set(suivant,true);suivant.visible=false
 },
 get port(){return etatGrue()},
 get troupe(){return idsPersonnages()},
 get cadre(){
  const m=trajetPlace
  if(!m)return null
  return {but:m.but,deb:m.visee.toArray(),fin:m.arrivee.toArray(),origine:m.site.point.toArray(),cible:vuePort.value.toArray(),cam:cameraRue.position.toArray(),projection:m.site.point.clone().project(cameraRue).toArray(),acteurs:m.marcheurs.map(a=>a.d.pivot.position.clone().project(cameraRue).toArray())}
 },
 get formation(){return {equipe,quartierMonte,phase:etatRue,partage:window.JEU3D?.monde.r===peintre&&window.JEU3D?.monde.scene===sceneCommune,anim:trajetPlace?.u??null,dalles:trajetPlace?.hauteurs??null,personnages:[...groupesRue,...hostiles].map(d=>[d.a.id,d.corps.position.y,d.pivot.visible])}},
 get quartierNom(){return quartiers[defi].nom},
 get enRue(){return visiteActive},
 get enCombat(){return etatRue==='partie'},
 get etat(){return {phase:etatRue,quartier:quartierRue,arene:defi,position:positionRue.toArray(),cap:pasRue.cap,bond:pasRue.haut,allies:groupesRue.map(a=>a.pivot.position.toArray()),zone:enDanger,immunite,libres:[...refuges],lots:lotsPort.size,villePrete,combatPret,probleme}},
 get vue(){return {azimut:pasRue.az,inclinaison:pasRue.inclinaison,portee:pasRue.portee}},
 get zones(){return guets.map(z=>[z.q,...z.centre.toArray(),porteeVue])},
 get guets(){return guets.map(z=>({q:z.q,oeil:z.oeil.toArray(),centre:z.centre.toArray(),direction:z.dir.toArray()}))},
 voit(q,p){return ligneDeVue(guets[q],new V(...p))},
 // Tout se charge et se prépare ici, derrière la barque : ensuite, plus rien ne se compile pendant qu'on joue
 async armer(){
  Chargement.avancer(.48,'L’équipage se rassemble au Fanal…')
  cadreCommun(true);prendreCorps();await facultatif(chaufferCombat(JEU3D,8).then(()=>chaufferRue(JEU3D)));portraits();departQuartier(8);guetter(0)
  chaufferSol(8,JEU3D)
  await chaufferInterface()
  combatPret=true;rue('Attente').hidden=true;autoriserJeu()
  surveiller(0,0);peintre.render(sceneCommune,cameraRue)
  const partir=()=>{Chargement.avancer(1);accueillir();patrouille.pret=true;derniereImage=performance.now();requestAnimationFrame(cadreRue)}
  // Une adresse précise ouvre la rue tout de suite, le reste arrive pendant qu'on marche
  if(allerDroit()){partir();alentours().then(()=>{if(etatRue==='rue'&&!parchemin)return chaufferParchemin()}).catch(souci);return}
  Chargement.avancer(.54,'On réveille Bernard…')
  let complet=false;const presse=sansAttendre()
  await Promise.race([alentours(f=>Chargement.avancer(.54+.34*f,f>.55?'Encore cinq minutes, dit Bernard…':'')).then(()=>{complet=true}).catch(souci),presse])
  if(complet){
   await Promise.all([chaufferParchemin(),chaufferQuartiers(f=>Chargement.avancer(.88+.10*f,'On compte les gobelins…'),presse).then(()=>pressee?null:Promise.race([chaufferGrue().then(chaufferTitre),presse]))].map(facultatif))
  }
  document.getElementById('rueSansAttendre')?.remove()
  partir()
 },
 get champ(){return angleParvis(defi)},
 get ancrage(){return mesurerParvis()},
 leve:leverCombat,
 stade,costume,fin,souci,gres,qualite:reglerNettete,cadreMenu
}
Chargement.avancer(.46)
await Promise.all([chargerLot('sommet'),chargerLot('pierre')])
amorcer(8)
document.querySelector('main').inert=true
const tours=[0,7,1,6,2,5,3,4]
async function alentours(suivre){
 const absents=new Set(),poser=async n=>{await chargerLot('rue'+n);absents.delete(n);if(!enMontage&&!suivre&&etatRue==='rue')await facultatif(chaufferRue(JEU3D))}
 for(const [i,n] of tours.entries()){
  await new Promise(ok=>setTimeout(ok,suivre?0:35));suivre?.(i/tours.length*.6)
  // Un quartier qui n'arrive pas ne bloque ni les autres, ni l'introduction, ni la chasse
  await poser(n).catch(e=>{absents.add(n);console.warn('Quartier en attente',n,e)})
 }
 suivre?.(.62)
 if(!petiteMachine)await eveillerBernard().catch(e=>console.warn('Bernard reste caché',e))
 // Bernard et la mer arrivent en dernier : le combat doit les connaître avant le premier affrontement, même si tout a fini de charger dans le menu
 const chauffer=()=>preparation=facultatif(chaufferCombat(JEU3D,quartierMonte,true)),libre=()=>!enMontage&&(etatRue==='rue'||etatRue==='menu')
 if(libre())await chauffer()
 else (async()=>{while(!libre())await new Promise(ok=>setTimeout(ok,500));await chauffer()})()
 villePrete=true;suivre?.(1)
 if(absents.size)redemander(absents,poser)
}
// La connexion revient souvent : on redemande, de moins en moins vite
async function redemander(absents,poser){
 for(let pause=4;absents.size;pause=Math.min(45,pause*1.5)){
  if(etatRue==='rue'&&!emergence&&!fenetreRue)messageRue('Une partie de la ville n’est pas arrivée. Je la redemande…',4000)
  await new Promise(ok=>setTimeout(ok,pause*1000))
  for(const n of [...absents])await poser(n).catch(()=>{})
 }
}


// Connexion lente : au bout de dix secondes, on peut entrer sans attendre la fin. Bernard et les quartiers arriveront en route
let pressee=false
function sansAttendre(){
 return new Promise(ok=>setTimeout(()=>{
  if(accueilli)return
  const b=document.createElement('button');b.type='button';b.id='rueSansAttendre';b.textContent='Entrer sans attendre';b.onclick=()=>{pressee=true;b.remove();ok()};rue('Progres').after(b)
 },10000))
}
// Dessiner une fois, cachés, le titre et les grands moments de l'introduction : textures et programmes partent sur la carte graphique
async function chaufferTitre(){
 if(petiteMachine||!colosse.pret||pressee)return
 const c=cameraRue,avant={p:c.position.clone(),q:c.quaternion.clone(),fov:c.fov},image=()=>new Promise(ok=>{requestAnimationFrame(ok);setTimeout(ok,60)})
 try{
  lointain(true);tendreToile();fabriquerEau();preparerParchemin();mettreAube(.5);embruns.mesh.visible=true;embruns.mesh.count=1;for(const g of couronnes)g.mesh.visible=true
  for(const P of [null,...PLANS_EMERGENCE.filter((_,i)=>i%2)]){
   if(pressee)break
   vivreBernard(.001);embruns.mesh.visible=true;embruns.mesh.count=1
   if(P){c.position.set(P[1],P[2],P[3]);c.lookAt(P[4],P[5],P[6]);c.fov=P[7];c.updateProjectionMatrix()}else viserTitre(0,.016)
   volerMouettes(0,0,null);montrerToile(1,0);airPort.position.copy(c.position);guetter();peintre.render(sceneCommune,c);await image()
  }
 }finally{
  embruns.mesh.visible=false;embruns.mesh.count=0;for(const g of couronnes)g.mesh.visible=false
  rangerMouettes();mettreAube(0);montrerToile(0);lointain(false);c.clearViewOffset();c.position.copy(avant.p);c.quaternion.copy(avant.q);c.fov=avant.fov;c.updateProjectionMatrix()
 }
}

}
