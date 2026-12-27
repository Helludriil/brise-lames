'use strict';
/* Les îles de givre sur la coquille de Bernard : l'image d'hiver, animée. Rien ne vient d'un autre terrain.
   FOND_GLACE = image sans interface ni personnages ; PIECES_GLACE = cloche, enseigne de la pêcherie, crochet, bateaux, et la pince du Gué enneigée.
   Mêmes repères que le Gué : pixels de l'image (1672 x 738), plateau centré en (827, 477).
   Purement visuel : aucune règle n'est touchée. ?anime=0 fige l'image. */
let DecorGlace=null;
const creerDecorGlace=()=>{
 const sea=document.getElementById('sea'),W=1672,H=738;
 if(typeof FOND_GLACE==='undefined')return null;
 const cv=document.createElement('canvas');cv.id='vivantGlace';cv.setAttribute('aria-hidden','true');
 cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:none';
 const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return null;
 sea.prepend(cv);
 const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const fs=`precision highp float;
 uniform sampler2D art,pieces;uniform vec2 vue;uniform float t,souffle,cote,battant;uniform vec4 G[7];uniform vec4 sol;
 const vec2 S=vec2(${W}.,${H}.);
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 vec3 lire(vec2 p){return texture2D(art,clamp(p/S,.001,.999)).rgb;}
 // La coquille respire d'un bloc, plateau compris ; la mer et le ciel restent en place.
 float terre(vec2 p){return min(1.,smoothstep(-60.,120.,(p.y-190.)*1.05-(p.x-1330.)*.62)*smoothstep(1720.,1560.,p.x)+(1.-smoothstep(1180.,1300.,p.x))*smoothstep(40.,150.,p.y));}
 vec2 tourne(vec2 o,vec4 g){vec2 d=o-g.xy-vec2(0.,g.w);float s=sin(g.z),c=cos(g.z);return g.xy+vec2(c*d.x+s*d.y,-s*d.x+c*d.y);}
 vec3 poser(vec3 c,vec2 q,vec4 b){if(q.x<b.x||q.y<b.y||q.x>b.z||q.y>b.w)return c;vec4 k=texture2D(pieces,q/S);return mix(c,k.rgb,k.a);}
 // Fumées peintes des cheminées : elles montent et ondulent sur place.
 vec3 fumer(vec3 c,vec2 o,vec4 b,float n){
  vec2 e=min(o-b.xy,b.zw-o);float w=smoothstep(0.,7.,min(e.x,e.y));if(w<=0.)return c;
  float h=(b.w-o.y)/(b.w-b.y),ph=t*.36+n*.37+bruit(o*.03),u=fract(ph),u2=fract(ph+.5);vec2 on=vec2((1.+3.5*h)*sin(o.y*.13+t*1.4+n),0.),v=vec2(4.,-13.);
  return mix(c,mix(lire(o-v*(u-.5)+on),lire(o-v*(u2-.5)+on),abs(2.*u-1.)),w);
 }
 // Les mouettes de l'image, en vol.
 vec3 goeland(vec3 c,vec2 o,float n){
  float u=fract(t*(.009+.003*n)+n*.29);vec2 q=o-vec2(mix(-40.,1100.,u),24.+15.*n+8.*sin(t*.5+n*2.));float e=11.+3.*n;if(abs(q.x)>e+2.||abs(q.y)>14.)return c;
  float x=abs(q.x)/e,b=sin(t*(4.6+n)+n)*(.35+.65*step(.45,fract(t*.11+n*.4))),y=-(sin(x*2.6)*5.+x*b*5.5);
  return mix(c,vec3(.93,.95,1.),(1.-smoothstep(1.2*(1.15-x),2.1*(1.15-x)+.35,abs(q.y-y)))*smoothstep(0.,.05,u)*smoothstep(1.,.95,u));
 }
 vec3 scene(vec2 p){
  vec2 o=p;o.y-=souffle*terre(p);
  // Canaux : l'eau glacée court sous la surface translucide du plateau.
  vec2 q=o-vec2(827.,477.),m2=vec2(q.x/118.+q.y/60.,q.x/118.-q.y/60.);
  if(abs(abs(m2.x)-2.)<.51&&abs(m2.y)<4.49){
   vec2 r=vec2(q.x*.5+q.y,q.x*.5-q.y);float a=bruit(vec2(r.x*.05,r.y*.022+t*.6)),b=bruit(vec2(r.x*.11+a*2.,r.y*.045+t));
   return mix(mix(vec3(.02,.27,.50),vec3(.08,.50,.74),a),vec3(.86,.97,1.),1.-smoothstep(0.,.05,abs(b-.5)*(.6+a)));
  }
  vec2 l=o;
  
  if(o.x>298.&&o.x<390.&&o.y>292.&&o.y<402.){                                                      // drapeaux du village
   float r=smoothstep(339.,384.,o.x)*(1.-smoothstep(386.,390.,o.x))*smoothstep(292.,297.,o.y)*(1.-smoothstep(366.,374.,o.y)),v=smoothstep(302.,318.,o.x)*(1.-smoothstep(322.,333.,o.x))*smoothstep(330.,345.,o.y)*(1.-smoothstep(396.,402.,o.y));
   l.y+=r*3.*sin(o.x*.11-t*3.)+v*2.2*sin(o.x*.13-t*2.6);
  }
  vec3 c=lire(l);
  if(p.y<235.){
   // Aurore : les voiles ondulent et s'illuminent. Les étoiles scintillent.
   float zone=max(smoothstep(690.,760.,p.x)*(1.-smoothstep(1170.,1215.,p.x))*(1.-smoothstep(120.,150.,p.y)),smoothstep(1385.,1430.,p.x)*(1.-smoothstep(200.,235.,p.y)));
   if(zone>.01){
    vec2 d=vec2(7.*sin(p.y*.025+t*.45)+4.*sin(p.x*.02-t*.3),2.5*sin(p.x*.03+t*.5));vec3 k=lire(p+d);
    float a1=smoothstep(-.20,.04,c.g-c.b)*smoothstep(.10,.24,c.g-c.r)+smoothstep(.02,.12,c.r-c.g)*smoothstep(.12,.26,c.b-c.r),a2=smoothstep(-.20,.04,k.g-k.b)*smoothstep(.10,.24,k.g-k.r)+smoothstep(.02,.12,k.r-k.g)*smoothstep(.12,.26,k.b-k.r),a=min(1.,min(a1,a2))*zone;
    c=mix(c,k,a);c*=1.+a*(.75*bruit(vec2(p.x*.022-t*.22,t*.18+p.y*.004))-.30);
   }
   if(p.y<165.){float lu=dot(c,vec3(.333));if(lu>.42){float au=max(dot(lire(o+vec2(5.,2.)),vec3(.333)),max(dot(lire(o-vec2(5.,2.)),vec3(.333)),max(dot(lire(o+vec2(-2.,5.)),vec3(.333)),dot(lire(o-vec2(-2.,5.)),vec3(.333)))));c*=1.-.55*(1.-smoothstep(.28,.42,au))*(.5+.5*sin(t*2.3+40.*hash(floor(o/9.))));}}
  }
  // Mer, icebergs et brume du large.
  float mer=smoothstep(1478.,1496.,p.x)*smoothstep(264.,282.,p.y)*(1.-smoothstep(-12.,10.,p.y-(388.+(p.x-1490.)*.80)));
  if(mer>.01){
   vec3 k=lire(p-vec2(2.6*sin(p.y*.21+t*1.1)+1.6*sin(p.y*.07-t*.6),1.7*sin(p.x*.03+t*1.1)));k+=vec3(.26,.30,.32)*smoothstep(.50,.62,bruit(vec2(p.x*.045-t*.45,p.y*.26+t*.1))*bruit(vec2(p.x*.09+t*.35,p.y*.34)))*smoothstep(.12,.3,k.b-k.r);c=mix(c,k,mer);
   c=poser(c,tourne(p,G[3]),vec4(1530.,355.,1562.,388.));c=poser(c,tourne(p,G[4]),vec4(1606.,347.,1653.,399.));
  }
  float bz=smoothstep(1440.,1520.,p.x)*max(smoothstep(255.,300.,p.y)*(1.-smoothstep(350.,400.,p.y)),smoothstep(650.,690.,p.y));
  if(bz>.01)c=mix(c,vec3(.68,.74,.92),bz*.42*smoothstep(.42,.8,bruit(vec2(p.x*.011-t*.09,p.y*.03))*.65+bruit(vec2(p.x*.028-t*.15,p.y*.06+t*.04))*.35));
  // La pince de Bernard, levée derrière la coquille : pince, doigt, puis collines et maisons par-dessus.
  if(o.x>285.&&o.x<605.&&o.y<226.){vec2 k=tourne(o,G[5]);c=poser(c,k+vec2(400.,0.),vec4(690.,0.,1000.,224.));c=poser(c,tourne(k,G[6])+vec2(720.,0.),vec4(1010.,0.,1320.,224.));c=poser(c,o+vec2(400.,100.),vec4(690.,229.,1000.,325.));}
  c=fumer(c,o,vec4(194.,76.,226.,104.),0.);c=fumer(c,o,vec4(280.,108.,316.,142.),1.);c=fumer(c,o,vec4(26.,114.,66.,136.),2.);c=fumer(c,o,vec4(702.,52.,740.,90.),3.);c=fumer(c,o,vec4(900.,98.,932.,132.),4.);c=fumer(c,o,vec4(1376.,302.,1412.,336.),5.);
  c=goeland(c,p,0.);c=goeland(c,p,1.);c=goeland(c,p,2.);
  // Fenêtres et lanternes du village : chaque lumière vacille à son rythme.
  if(o.y>70.&&!(o.x>90.&&o.x<308.&&o.y>250.&&o.y<560.)&&!(o.x>305.&&o.x<560.&&o.y<190.)){
   float j=smoothstep(.22,.5,c.r-c.b)*smoothstep(.42,.66,c.g);if(j>.01){float h=hash(floor(o/vec2(38.,34.)));c*=1.+j*(.10*sin(t*(2.+3.*h)+h*30.)+.07*sin(t*9.+h*50.)*sin(t*2.3+h*9.));}
  }
  float f1=.8+.2*sin(t*6.1)*sin(t*2.3),f2=.8+.2*sin(t*5.3+2.)*sin(t*2.9),f3=.8+.2*sin(t*4.7+4.)*sin(t*1.9);
  vec2 e1=(o-vec2(513.,716.))/52.,e2=(o-vec2(1268.,672.))/52.,e3=(o-vec2(113.,603.))/40.,e4=(o-vec2(43.,625.))/60.,e5=(o-vec2(828.,82.))/16.;
  c+=vec3(1.,.62,.20)*.26*(f1*exp(-dot(e1,e1)*2.)+f2*exp(-dot(e2,e2)*2.)+f3*exp(-dot(e3,e3)*2.)+f2*exp(-dot(e4,e4)*2.))+vec3(1.,.75,.5)*(.25+.35*sin(t*1.1))*exp(-dot(e5,e5)*2.);
  c=poser(c,tourne(o,G[2]),vec4(1476.,117.,1524.,257.));
  // La cloche balance ; le battant pend dedans, derrière les stalactites, et vient toucher les bords.
  vec2 cl=tourne(o,G[0]);c=poser(c,cl,vec4(98.,254.,242.,442.));
  if(cl.x>104.&&cl.x<232.&&cl.y>376.&&cl.y<424.){float dx=cl.x-172.,haut=381.5+.0038*dx*dx;vec2 k=tourne(cl,vec4(168.,300.,battant,0.));
   if(k.x>150.&&k.x<182.&&k.y>362.&&k.y<422.){vec4 b=texture2D(pieces,(k+vec2(300.,0.))/S),g=texture2D(pieces,cl/S);c=mix(c,b.rgb,b.a*smoothstep(haut-.4,haut+1.,cl.y)*(1.-g.a*smoothstep(.34,.50,g.b)));}}
  return poser(c,tourne(o,G[1])+vec2(300.,0.),vec4(326.,468.,418.,588.));
 }
 void main(){
  vec2 s=vec2(gl_FragCoord.x,vue.y-gl_FragCoord.y),q=(s-sol.xy)/sol.zw;float b=abs(q.x);if(b>560.)q.x=sign(q.x)*(560.+(b-560.)*cote);
  vec2 p=vec2(827.,477.)+q;vec3 c;
  // Téléphone : la nuit au-dessus de l'image, l'océan sous la coquille.
  float bas=p.y-(724.+7.*sin(p.x*.02+t*.8)+4.*sin(p.x*.047-t*1.1));
  if(p.y<0.){c=mix(scene(vec2(p.x,-p.y*.25)),vec3(.05,.12,.34),smoothstep(0.,70.,-p.y));float h=hash(floor(p/11.));vec2 d=fract(p/11.)-.5;c+=vec3(.75,.85,1.)*step(.965,h)*(1.-smoothstep(.05,.16,length(d)))*(.55+.45*sin(t*2.+h*900.));}
  else if(vue.x/vue.y<1.2&&bas>0.){
   vec2 w=vec2(p.x,p.y*2.4);float a=bruit(vec2(w.x*.016+t*.15,w.y*.03-t*.2)),r=bruit(vec2(w.x*.05-t*.4,w.y*.07))*bruit(vec2(w.x*.09+t*.3,w.y*.11));
   c=mix(vec3(.04,.20,.42),vec3(.10,.38,.62),a)+vec3(.45,.46,.44)*smoothstep(.46,.60,r);c=mix(vec3(.92,.97,1.),c,smoothstep(3.,10.+8.*a,bas));
  }else c=scene(p);
  gl_FragColor=vec4(c,1.);
 }`;
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();
 try{gl.attachShader(pr,shader(gl.VERTEX_SHADER,vs));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))}
 catch(e){console.error('Décor de glace : '+e.message);cv.remove();return null}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const at=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 const u={};for(const n of ['art','pieces','vue','t','souffle','cote','sol','battant'])u[n]=gl.getUniformLocation(pr,n);u.G=gl.getUniformLocation(pr,'G[0]');
 function texture(unit,src,f){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,f,f,gl.UNSIGNED_BYTE,src);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
 const s=Math.sin,gestes=new Float32Array(28),arene=document.getElementById('arena'),AUCUN={cloche:-99,pas:-99,pince:-99},ev={...AUCUN};
 let t0=performance.now(),fige=null,pret=false,derniere=0,cale='',monte=0,actif=false;
 if(new URLSearchParams(location.search).get('anime')==='0')fige=0;
 // Cinq coups dans cloche.wav, tous les 0,62 s : le battant touche un bord, puis l'autre, au même moment. Même mouvement que la Faille.
 const ELAN=1.1,COUP=ELAN+.15,W0=Math.PI/.62,lisse=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 function balancer(b,t){
  const repos=[.010*s(t*.9),.02*s(t*.9-.6)];if(b<0||b>13)return repos;
  const phase=W0*(b-COUP),force=lisse(b/ELAN)*(b<COUP+2.5?1:Math.exp(-(b-COUP-2.5)*.55))*lisse((13-b)/2),k=Math.max(-1,Math.min(1,1.14*Math.cos(phase)));
  return [repos[0]+.13*force*Math.cos(phase+1.15),repos[1]+.38*force*k];
 }
 function calculer(t){
  const p=t-ev.pas,pas=p>=0&&p<3?s(p*5)*Math.exp(-p*1.5):0,[cl,battant]=balancer(t-ev.cloche,t);
  const q=t-ev.pince,doux=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},leve=q>=0&&q<1.9?doux(q/1.7):q>=1.9&&q<2.1?Math.max(0,1-(q-1.9)/.09):0,choc=q>1.97&&q<3?s((q-1.97)*32)*Math.exp(-(q-1.97)*6):0;
  [[170,258,cl,0],[72,474,.035*s(t*1.35)+.05*pas,0],[1502,122,.045*s(t*.95)+.05*pas,0],          // grande cloche, enseigne de la pêcherie, crochet
   [1545,383,.05*s(t*1.2+1),1.4*s(t*1.4)],[1630,392,.045*s(t*1.05),1.8*s(t*1.3+2)],
   [432,206,.012*s(t*.7)+.02*pas,0],[440.5,192.6,.03*(1+s(t*.8))+.13*leve-.05*choc,0]].forEach((x,i)=>gestes.set(x,i*4));   // bateaux
  gl.uniform4fv(u.G,gestes);gl.uniform1f(u.battant,battant);gl.uniform1f(u.t,t);
  return 3.2*s(t*.84)+7*pas;
 }
 // Le plateau du jeu se pose exactement sur celui de l'image, quelle que soit la fenêtre.
 function caler(w,h){
  const debout=vertical.matches&&w>1,large=debout||w/h>1.45,cle=large?w+'x'+h+debout:'',a=arene.style;if(cle===cale&&(!large||a.position))return;cale=cle;
  if(!large){for(const n of ['position','left','top','width','height','margin'])a[n]='';return}
  if(debout){cadrer(a,w,h);return}
  let k=h/H,rogne=0;const demi=w/2/k;if(demi>850){rogne=Math.min(45,H*(1-850/demi));k=h/(H-rogne)}
  Object.assign(a,{position:'absolute',margin:'0',width:1102*k+'px',height:685*k+'px',left:w/2-551*k+'px',top:(127-rogne)*k+'px'});
 }
 function dessiner(now){
  requestAnimationFrame(dessiner);
  const montre=sea.dataset.map==='1';if(cv.style.display!==(montre?'block':'none'))cv.style.display=montre?'block':'none';
  if(!montre){if(actif){caler(1,9);arene.style.transform='';monte=0;actif=false}return}
  if(document.hidden||now-derniere<24&&fige===null)return;derniere=now;actif=true;
  const L=sea.clientWidth,A=sea.clientHeight,d=Math.min(devicePixelRatio||1,1.5),w=Math.round(L*d),h=Math.round(A*d);if(!w||!h)return;
  caler(L,A);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const t=fige??(now-t0)/1000;if(fige===null)vivre(t);const y=calculer(t);
  const img=document.getElementById('solDos'),m=img&&img.getScreenCTM(),r=m&&cv.getBoundingClientRect();if(!m)return;
  const ex=w/r.width,ey=h/r.height,x0=(m.e-r.left)*ex,ax=m.a*ex,dy=m.d*ey,bord=Math.max(x0,w-x0)/ax;
  gl.viewport(0,0,w,h);gl.uniform2f(u.vue,w,h);gl.uniform4f(u.sol,x0,(m.f-r.top-monte)*ey,ax,dy);gl.uniform1f(u.cote,bord>830?(830-560)/(bord-560):1);gl.uniform1f(u.souffle,y);
  monte=y*m.d*(A/r.height);arene.style.transform='translateY('+monte.toFixed(2)+'px)';
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 // Petits événements : chacun tombe à un moment imprévisible, avec son bruit.
 const hasard=(a,b)=>a+Math.random()*(b-a);let manche='';
 const bruit=(n,g,v)=>{if(typeof Son!=='undefined')Son.fx(n,g,v)};
 // Ambiance : un seul petit événement à la fois, 20 à 30 secondes entre deux ; jamais deux fois le même d'affilée.
 let prochain=20,dernier='',sonnee=-99;
 const EVENEMENTS={
  cloche(t){balance(t,.45)},
  pince(t){ev.pince=t;setTimeout(()=>{if(actif)bruit('pince',.65)},1950)},
  pioche(){const n=2+Math.floor(Math.random()*2);for(let i=0;i<n;i++)setTimeout(()=>{if(actif)bruit('pioche',.4,hasard(.96,1.05))},i*1150)},
  pecherie(){bruit('pecherie',.48,hasard(.95,1.05))},
  mouette(){bruit('mouette',.2,hasard(.94,1.08))}
 };
 function vivre(t){
  if(t>prochain){const noms=Object.keys(EVENEMENTS).filter(n=>n!==dernier);dernier=noms[Math.floor(Math.random()*noms.length)];EVENEMENTS[dernier](t);prochain=t+hasard(20,30)}
  const m=document.getElementById('num')?.textContent||'';if(m!==manche){if(manche&&/\d/.test(m)&&!/\b1$/.test(m))sonner(t);manche=m}
 }
 // La cloche prend son élan, puis le bruit part pour tomber avec le premier coup du battant.
 function balance(t,g){ev.cloche=t;setTimeout(()=>{if(sea.dataset.map==='1')bruit('cloche',g)},ELAN*1000)}
 // Nouvelle manche : la grande cloche sonne, Bernard fait un pas.
 function sonner(t=(performance.now()-t0)/1000){
  ev.pas=t;if(t-sonnee<30)return;                                              // manches rapides : la cloche ne sonne pas à chaque fois
  sonnee=t;prochain=Math.max(prochain,t+hasard(20,30));balance(t,.6);const b=document.querySelector('.brand svg');
  if(b&&b.animate){b.style.transformOrigin='50% 10%';b.animate([0,24,-21,17,-13,9,-5,2,0].map(a=>({transform:'rotate('+a+'deg)'})),{duration:3300,easing:'ease-in-out'})}
 }
 const charger=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
 Promise.all([charger(FOND_GLACE),charger(PIECES_GLACE)]).then(([f,p])=>{texture(0,f,gl.RGB);texture(1,p,gl.RGBA);gl.uniform1i(u.art,0);gl.uniform1i(u.pieces,1);pret=true;requestAnimationFrame(dessiner)}).catch(()=>{console.error('Décor de glace : images illisibles');cv.remove()});
 return {sonner,get pret(){return pret},figer(t,e={}){fige=t;Object.assign(ev,AUCUN,e)},reprendre(){fige=null},erreur:()=>gl.getError()};
};
// Le décor n'est préparé qu'à la première arrivée sur la glace.
{
 const sea=document.getElementById('sea'),voir=()=>{if(sea.dataset.map==='1'){guet.disconnect();DecorGlace=creerDecorGlace()}},guet=new MutationObserver(voir);
 guet.observe(sea,{attributes:true,attributeFilter:['data-map']});voir();
}
