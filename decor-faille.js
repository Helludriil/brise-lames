'use strict';
/* La Faille ardente sur la coquille de Bernard, animé derrière les cases du jeu. C'est l'image validée ; le plateau est peint dedans.
   Repères : pixels de l'image (1671 x 738), plateau centré en (827, 477). Purement visuel. ?anime=0 fige l'image. */
let DecorFaille=null;
const creerDecorFaille=()=>{
 const sea=document.getElementById('sea'),W=1671,H=738;
 const cv=document.createElement('canvas');cv.id='vivantFaille';cv.setAttribute('aria-hidden','true');
 cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:none';
 const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return null;
 sea.prepend(cv);
 const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const fs=`precision highp float;
 uniform sampler2D art,pieces,masque;uniform vec2 vue;uniform float cote;uniform vec4 sol;uniform float t,souffle,coup,eclat,eru,battant;uniform vec4 G[5];uniform float dx[2];
 const vec2 S=vec2(${W}.,${H}.);
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 vec3 lire(vec2 p){return texture2D(art,clamp(p/S,.001,.999)).rgb;}
 vec3 zone(vec2 p){return texture2D(masque,clamp(p/S,.001,.999)).rgb;}
 // La coquille respire d'un bloc, plateau compris ; la mer et le ciel restent en place.
 float terre(vec2 p){return min(1.,smoothstep(-60.,120.,(p.y-190.)*1.05-(p.x-1330.)*.62)*smoothstep(1720.,1560.,p.x)+(1.-smoothstep(1180.,1300.,p.x))*smoothstep(40.,150.,p.y));}
 vec2 tourne(vec2 o,vec4 g){vec2 d=o-g.xy-vec2(0.,g.w);float s=sin(g.z),c=cos(g.z);return g.xy+vec2(c*d.x+s*d.y,-s*d.x+c*d.y);}
 vec3 poser(vec3 c,vec2 q,vec4 b){if(q.x<b.x||q.y<b.y||q.x>b.z||q.y>b.w)return c;vec4 k=texture2D(pieces,q/S);return mix(c,k.rgb,k.a);}
 // Un morceau peint qui monte sur place, dans son cadre b.
 vec3 couler(vec3 c,vec2 o,vec4 b,vec2 v,float vit,float n,float onde){
  vec2 e=min(o-b.xy,b.zw-o);float w=smoothstep(0.,9.,min(e.x,e.y));if(w<=0.)return c;
  float ph=t*vit+n*.37+bruit(o*.03),u=fract(ph),u2=fract(ph+.5);vec2 on=vec2(onde*sin(o.y*.13+t*1.4+n),0.);
  return mix(c,mix(lire(o-v*(u-.5)+on),lire(o-v*(u2-.5)+on),abs(2.*u-1.)),w);
 }
 vec3 magma(vec2 q){
  vec2 r=vec2(q.x*.5+q.y,q.x*.5-q.y);float a=bruit(vec2(r.x*.05,r.y*.022+t*.34)),b=bruit(vec2(r.x*.10+a*2.2,r.y*.045+t*.54)),k=abs(b-.5)*(.7+a);
  return mix(mix(vec3(.62,.13,.03),vec3(.97,.38,.05),a),vec3(1.,.86,.40),1.-smoothstep(0.,.075,k));
 }
 // Cendres et braises : trois profondeurs, un léger vent.
 vec3 cendres(vec3 c,vec2 p){
  float calme=1.-.55*step(abs(p.x-827.)/540.+abs(p.y-480.)/265.,1.);
  for(int i=0;i<3;i++){
   float n=float(i),m=46.+20.*n,vit=15.+11.*n;vec2 q=p+vec2(t*(5.+3.*n)+7.*sin(t*.35+n*2.+p.y*.008),-t*vit),id=floor(q/m);float h=hash(id+n*17.),h2=hash(id*1.7+n*5.+3.);
   if(h<.62){vec2 d=q-(id+.2+.6*vec2(h2,fract(h*7.3)))*m;float a=t*(.6+h2)+h*20.;d=vec2(cos(a)*d.x+sin(a)*d.y,-sin(a)*d.x+cos(a)*d.y);float r=.8+.55*n+.9*h2,f=1.-smoothstep(r*.55,r+.5,length(d*vec2(.72,1.25)));
    bool br=h2>.86;c=mix(c,br?vec3(1.,.55+.2*sin(t*5.+h*30.),.16):mix(vec3(.50,.43,.42),vec3(.80,.72,.69),h2),f*(br?.95:.72)*calme);}
  }
  return c;
 }
 vec3 scene(vec2 p){
  vec2 o=p;o.y-=souffle*terre(p);vec2 l=o;
  if(o.x>286.&&o.x<392.&&o.y>292.&&o.y<404.){                                                    // drapeaux
   float r=smoothstep(341.,376.,o.x)*(1.-smoothstep(378.,383.,o.x))*smoothstep(292.,300.,o.y)*(1.-smoothstep(362.,372.,o.y)),v=smoothstep(300.,314.,o.x)*(1.-smoothstep(320.,331.,o.x))*smoothstep(326.,342.,o.y)*(1.-smoothstep(394.,402.,o.y));
   l.y+=r*2.4*sin(o.x*.13-t*3.)+v*2.*sin(o.x*.13-t*2.6);
  }
  vec3 c=lire(l),z=zone(l);
  // Lave des canaux.
  if(z.r>.02){vec3 m=magma(o-vec2(827.,477.));c=mix(c,m,z.r*.92);}
  // Fumée derrière le plateau et au large : elle roule doucement, sans sortir de sa zone.
  if(z.b>.02&&p.x<1440.){
   vec2 v=vec2(15.,-3.);float ph=t*.085+bruit(o*.02)*.8,u=fract(ph),u2=fract(ph+.5);vec2 on=vec2(1.5*sin(o.y*.09+t*.6),1.3*sin(o.x*.05+t*.5)),a=o-v*(u-.5)+on,b=o-v*(u2-.5)+on;
   float za=zone(a).b,zb=zone(b).b;vec3 k=mix(mix(c,lire(a),za),mix(c,lire(b),zb),abs(2.*u-1.));c=mix(c,k,z.b);
   c+=vec3(.34,.12,.03)*z.b*(.10+.20*eru)*bruit(o*.02+vec2(-t*.12,t*.05));
  }
  // Mer : l'eau peinte ondule à peine, l'écume et les reflets du volcan glissent dessus.
  if(p.x>1470.&&p.y>262.&&p.y<560.){
   vec3 zm=zone(p);float e=zm.g,f=zm.b;
   if(e>.02||f>.02){
    vec2 dv=e>f?vec2(1.8*sin(p.y*.21+t*.9)+1.*sin(p.y*.07-t*.5),1.1*sin(p.x*.03+t*.9)):vec2(5.*sin(t*.16+p.y*.02),1.2*sin(p.x*.06+t*.4));vec3 q1=min(min(zone(p+vec2(4.,0.)),zone(p-vec2(4.,0.))),min(zone(p+vec2(0.,3.)),zone(p-vec2(0.,3.))));dv*=smoothstep(.55,1.,e>f?q1.g:q1.b)*(1.-step(abs(p.x-1597.),13.)*step(abs(p.y-492.),24.));vec3 zs=zone(p-dv),k=lire(p-dv);
    c=mix(lire(p),k,e>f?zs.g:zs.b);
    float b1=bruit(vec2(p.x*.045-t*.35,p.y*.26+t*.08))*bruit(vec2(p.x*.09+t*.28,p.y*.34));
    c+=e*(vec3(.24,.27,.29)*smoothstep(.50,.64,b1)+vec3(.55,.22,.05)*(1.+1.6*eru)*smoothstep(.36,.62,b1)*(1.-smoothstep(268.,350.,p.y))*.55);
   }
   if(p.x>1479.){c=poser(c,tourne(p-vec2(dx[0],0.),G[3]),vec4(1530.,355.,1562.,388.));c=poser(c,tourne(p-vec2(dx[1],0.),G[4]),vec4(1606.,347.,1653.,399.));}
  }
  // Volcan : panache, coulées qui pulsent, et une petite éruption de temps en temps.
  if(p.y<185.&&p.x>760.&&p.x<1180.){
   c=couler(c,p,vec4(816.,0.,1052.,70.),vec2(-17.,-9.),.17,0.,1.2);
   float w=smoothstep(.22,.5,c.r-c.b)*smoothstep(.62,.9,c.r)*smoothstep(50.,66.,p.y);vec2 d=(p-vec2(1004.,72.))/vec2(130.,100.);float pr=exp(-dot(d,d));
   c*=1.+w*pr*(.16*sin(t*1.3-p.y*.09)+.08*sin(t*4.3+p.x*.2)+.45*eru);c+=vec3(.95,.34,.08)*(.05+.03*sin(t*1.7)+.42*eru)*exp(-dot(d,d)*3.2);
   if(eru>.01)for(int i=0;i<30;i++){
    float n=float(i),a=hash(vec2(n,2.)),b=hash(vec2(n,9.)),u=fract(t*(.42+.22*a)+b);vec2 k=vec2(1003.+(a-.5)*(24.+150.*u),62.-(150.+90.*b)*u*(1.-u*.92)+42.*u*u),q=p-k;
    float r=1.6+2.3*b;c=mix(c,mix(vec3(1.,.90,.50),vec3(1.,.36,.05),u),(1.-smoothstep(r*.4,r+.7,length(q)))*min(1.,eru*1.6)*(1.-smoothstep(.75,1.,u)));
   }
  }
  c+=vec3(.42,.13,.02)*eru*.20*(1.-smoothstep(60.,330.,p.y))*exp(-abs(p.x-1004.)/520.);
  // Cheminées du village et flammes de la forge.
  c=couler(c,o,vec4(192.,74.,228.,104.),vec2(4.,-13.),.36,0.,1.8);c=couler(c,o,vec4(278.,106.,318.,140.),vec2(4.,-13.),.36,1.,1.8);c=couler(c,o,vec4(30.,86.,96.,134.),vec2(5.,-12.),.30,2.,1.8);c=couler(c,o,vec4(700.,50.,742.,90.),vec2(4.,-13.),.36,3.,1.8);
  c=couler(c,o,vec4(1231.,0.,1268.,20.),vec2(1.,-6.),1.1,5.,1.5);c=couler(c,o,vec4(1302.,46.,1336.,64.),vec2(1.,-6.),1.2,6.,1.5);
  // Fenêtres et lanternes : chaque lumière vacille à son rythme.
  if(o.y>85.&&z.r<.02&&!(p.x>1470.&&p.y<420.&&p.y>262.)&&!(p.x>940.&&p.x<1140.&&p.y<160.)){
   float j=smoothstep(.42,.66,c.r-c.b)*smoothstep(.55,.74,c.g);if(j>.01){float h=hash(floor(o/vec2(38.,34.)));c*=1.+j*(.09*sin(t*(2.+3.*h)+h*30.)+.06*sin(t*9.+h*50.)*sin(t*2.3+h*9.));}
  }
  float f1=.8+.2*sin(t*6.1)*sin(t*2.3),f2=.8+.2*sin(t*5.3+2.)*sin(t*2.9);
  vec2 e1=(o-vec2(513.,716.))/52.,e2=(o-vec2(1268.,672.))/52.,e3=(o-vec2(113.,603.))/40.,e4=(o-vec2(43.,625.))/60.,e5=(o-vec2(1350.,190.))/vec2(62.,46.),e6=(o-vec2(1249.,10.))/26.,e7=(o-vec2(1318.,56.))/22.;
  c+=vec3(1.,.55,.16)*(.22*(f1*exp(-dot(e1,e1)*2.)+f2*exp(-dot(e2,e2)*2.)+f1*exp(-dot(e3,e3)*2.)+f2*exp(-dot(e4,e4)*2.))+(.06+.60*coup)*exp(-dot(e5,e5)*2.)+.20*f1*exp(-dot(e6,e6)*2.)+.20*f2*exp(-dot(e7,e7)*2.));
  // Étincelles à chaque coup de marteau.
  if(eclat>=0.&&eclat<.9&&abs(o.x-1350.)<110.&&o.y>90.&&o.y<290.)for(int i=0;i<18;i++){float n=float(i),h=hash(vec2(n,7.)),a=-2.9+2.6*hash(vec2(n,3.)),w=eclat;vec2 k=vec2(1350.,198.)+vec2(cos(a),sin(a))*(34.+70.*h)*w+vec2(0.,95.*w*w),d=o-k;c+=vec3(1.,.8,.35)*(1.-w/.9)*(1.-smoothstep(.8,2.4,length(d)));}
  c=poser(c,tourne(o,G[2]),vec4(1478.,117.,1524.,257.));
  // La cloche balance ; le battant pend dedans, en retard sur elle, et vient toucher le bord.
  vec2 cl=tourne(o,G[0]);c=poser(c,cl,vec4(98.,256.,242.,432.));
  if(cl.x>98.&&cl.x<242.&&cl.y>376.&&cl.y<440.){float dx1=cl.x-152.,haut=379.5+(dx1<0.?.006:.004)*dx1*dx1;vec2 k=tourne(cl,vec4(176.,350.,battant,0.));if(k.x>122.&&k.x<218.&&k.y>332.&&k.y<438.){vec4 b=texture2D(pieces,(k+vec2(300.,0.))/S);c=mix(c,b.rgb,b.a*smoothstep(haut-.4,haut+1.,cl.y));}}
  c=poser(c,tourne(o,G[1]),vec4(14.,474.,100.,588.));
  return cendres(c,p);
 }
void main(){
  vec2 s=vec2(gl_FragCoord.x,vue.y-gl_FragCoord.y),q=(s-sol.xy)/sol.zw;float b=abs(q.x);if(b>560.)q.x=sign(q.x)*(560.+(b-560.)*cote);
  vec2 p=vec2(827.,477.)+q;vec3 c;
  // Téléphone : le soir au-dessus de l'image, l'océan sous la coquille.
  float bas=p.y-(724.+7.*sin(p.x*.02+t*.8)+4.*sin(p.x*.047-t*1.1));
  if(p.y<0.){c=mix(scene(vec2(p.x,-p.y*.25)),vec3(.22,.16,.42),smoothstep(0.,70.,-p.y));float h=hash(floor(p/11.));vec2 d=fract(p/11.)-.5;c+=vec3(.75,.85,1.)*step(.965,h)*(1.-smoothstep(.05,.16,length(d)))*(.55+.45*sin(t*2.+h*900.));}
  else if(vue.x/vue.y<1.2&&bas>0.){
   vec2 w=vec2(p.x,p.y*2.4);float a=bruit(vec2(w.x*.016+t*.15,w.y*.03-t*.2)),r=bruit(vec2(w.x*.05-t*.4,w.y*.07))*bruit(vec2(w.x*.09+t*.3,w.y*.11));
   c=mix(vec3(.12,.12,.34),vec3(.22,.24,.52),a)+vec3(.45,.46,.44)*smoothstep(.46,.60,r);c=mix(vec3(1.,.90,.86),c,smoothstep(3.,10.+8.*a,bas));
  }else c=scene(p);
  gl_FragColor=vec4(c,1.);
 }`;
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();
 try{gl.attachShader(pr,shader(gl.VERTEX_SHADER,vs));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))}
 catch(e){console.error('Décor de la Faille : '+e.message);cv.remove();return null}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const at=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  const u={};for(const n of ['art','pieces','masque','vue','cote','sol','t','souffle','coup','eclat','eru','battant'])u[n]=gl.getUniformLocation(pr,n);u.G=gl.getUniformLocation(pr,'G[0]');
 function texture(unit,src,f){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,f,f,gl.UNSIGNED_BYTE,src);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
 const s=Math.sin,arene=document.getElementById('arena'),hasard=(a,b)=>a+Math.random()*(b-a),bruit=(n,g,v)=>{if(typeof Son!=='undefined')Son.fx(n,g,v)};
 const gestes=new Float32Array(20),dx=new Float32Array(2),uDx=gl.getUniformLocation(pr,'dx[0]'),AUCUN={cloche:-99,pas:-99,forge:-99,eruption:-99},ev={...AUCUN};let t0=performance.now(),fige=new URLSearchParams(location.search).get('anime')==='0'?0:null,pret=false,derniere=0,cale='',monte=0,actif=false,manche='',images=0;
 // Ambiance : un seul petit événement à la fois, 20 à 30 secondes entre deux ; jamais deux fois le même d'affilée.
 let prochain=20,dernier='',sonnee=-99;
 const EVENEMENTS={
  cloche(t){balance(t,.45)},
  forge(t){ev.forge=t;bruit('forge',.45)},
  eruption(t){ev.eruption=t;bruit('volcan',.55)},
  mouette(){bruit('mouette',.2,hasard(.94,1.08))}
 };
 function vivre(t){
  if(t>prochain){const noms=Object.keys(EVENEMENTS).filter(n=>n!==dernier);dernier=noms[Math.floor(Math.random()*noms.length)];EVENEMENTS[dernier](t);prochain=t+hasard(20,30)}
  manches(t);
 }
 const ELAN=1.1,COUP=ELAN+.15,W0=Math.PI/.62,doux=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 function balancer(b,t){
  const repos=[.010*s(t*.9),-.25+.035*s(t*.9-.6)];if(b<0||b>13)return repos;
  const phase=W0*(b-COUP),force=doux(b/ELAN)*(b<COUP+2.5?1:Math.exp(-(b-COUP-2.5)*.55))*doux((13-b)/2),k=Math.max(-1,Math.min(1,1.14*Math.cos(phase)));
  return [repos[0]+.13*force*Math.cos(phase+1.15),repos[1]+.56*force*k];
 }
 function calculer(t){
  const [cl,battant]=balancer(t-ev.cloche,t),q=t-ev.forge,e=t-ev.eruption;let depuis=9;for(const x of [.02,.66,1.30,1.94])if(q>=x)depuis=q-x;
  // Les bateaux traversent la baie et passent derrière le ponton.
  const petit=220*((t/150+.72)%1),grand=230*((t/210+.27)%1);
  [[176,264,cl,0],[58,478,.03*s(t*1.35),0],[1502,122,.04*s(t*.95),0],[1545,383,.05*s(t*1.2+1),1.2*s(t*1.4)],[1630,392,.04*s(t*1.05),1.5*s(t*1.3+2)]].forEach((x,i)=>gestes.set(x,i*4));
  dx[0]=1700-petit-1545;dx[1]=1710-grand-1630;
  gl.uniform4fv(u.G,gestes);gl.uniform1fv(uDx,dx);gl.uniform1f(u.t,t);gl.uniform1f(u.coup,Math.exp(-depuis*5));gl.uniform1f(u.eclat,depuis<.9?depuis:-1);
  gl.uniform1f(u.eru,e>=0&&e<6.5?Math.min(1,e/.5)*Math.min(1,(6.5-e)/3)*(.85+.15*s(e*9)):0);gl.uniform1f(u.battant,battant);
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
  const montre=(sea.dataset.map==='2');if(cv.style.display!==(montre?'block':'none')){cv.style.display=montre?'block':'none';sea.classList.toggle('peintFaille',montre)}
  if(!montre){if(actif){caler(1,9);arene.style.transform='';monte=0;actif=false}return}
  if(document.hidden||now-derniere<24&&fige===null)return;derniere=now;actif=true;
  const L=sea.clientWidth,A=sea.clientHeight,d=Math.min(devicePixelRatio||1,1.5),w=Math.round(L*d),h=Math.round(A*d);if(!w||!h)return;
  caler(L,A);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const t=fige??(now-t0)/1000;if(fige===null)vivre(t);
  const img=document.getElementById('solDos'),m=img&&img.getScreenCTM(),r=m&&cv.getBoundingClientRect();if(!m)return;
  const p=t-ev.pas,y=2.4*s(t*.84)+(p>=0&&p<3?5*s(p*5)*Math.exp(-p*1.5):0);calculer(t);gl.uniform1f(u.souffle,y);
  const ex=w/r.width,ey=h/r.height,x0=(m.e-r.left)*ex,ax=m.a*ex,dy=m.d*ey,bord=Math.max(x0,w-x0)/ax;
  gl.viewport(0,0,w,h);gl.uniform2f(u.vue,w,h);gl.uniform4f(u.sol,x0,(m.f-r.top-monte)*ey,ax,dy);gl.uniform1f(u.cote,bord>820?(820-560)/(bord-560):1);
  monte=y*m.d*(A/r.height);arene.style.transform='translateY('+monte.toFixed(2)+'px)';
  gl.drawArrays(gl.TRIANGLES,0,3);images++;
 }
 // Nouvelle manche : la cloche prend son élan et Bernard fait un pas.
 function manches(t){const m=document.getElementById('num')?.textContent||'';if(m!==manche){if(manche&&/\d/.test(m)&&!/\b1$/.test(m))sonner(t);manche=m}}
 function balance(t,g){ev.cloche=t;setTimeout(()=>{if(actif)bruit('cloche',g)},ELAN*1000)}
 function sonner(t=(performance.now()-t0)/1000){
  ev.pas=t;if(t-sonnee<30)return;                                              // manches rapides : la cloche ne sonne pas à chaque fois
  sonnee=t;prochain=Math.max(prochain,t+hasard(20,30));balance(t,.6);const b=document.querySelector('.brand svg');
  if(b&&b.animate){b.style.transformOrigin='50% 10%';b.animate([0,24,-21,17,-13,9,-5,2,0].map(a=>({transform:'rotate('+a+'deg)'})),{duration:3300,easing:'ease-in-out'})}
 }
 const charger=src=>new Promise((ok,non)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=non;i.src=src});
 Promise.all([charger(FOND_FAILLE),charger(PIECES_FAILLE),charger(MASQUE_FAILLE)]).then(([f,p,m])=>{texture(0,f,gl.RGB);texture(1,p,gl.RGBA);texture(2,m,gl.RGB);gl.uniform1i(u.art,0);gl.uniform1i(u.pieces,1);gl.uniform1i(u.masque,2);pret=true;requestAnimationFrame(dessiner)}).catch(()=>{console.error('DecorFaille : images illisibles');cv.remove()});
 return {sonner,get pret(){return pret},get images(){return images},figer(t,e={}){fige=t;Object.assign(ev,AUCUN,e)},reprendre(){fige=null},erreur:()=>gl.getError()};
};
// Le décor n'est préparé qu'à la première arrivée sur cette carte.
{
 const sea=document.getElementById('sea'),voir=()=>{const m=sea.dataset.map;if((m==='2')){guet.disconnect();DecorFaille=creerDecorFaille()}},guet=new MutationObserver(voir);
 guet.observe(sea,{attributes:true,attributeFilter:['data-map']});voir();
}