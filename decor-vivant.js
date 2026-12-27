'use strict';
/* Le Gué sur la coquille de Bernard, animé derrière les cases du jeu. C'est l'image validée ; le plateau est peint dedans.
   Repères : pixels de l'image (1663 x 738), plateau centré en (827, 477). Purement visuel. ?anime=0 fige l'image. */
let DecorVivant=null;
const creerDecorVivant=()=>{
 const sea=document.getElementById('sea'),W=1663,H=738;
 const cv=document.createElement('canvas');cv.id='vivantGue';cv.setAttribute('aria-hidden','true');
 cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:none';
 const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return null;
 sea.prepend(cv);
 const vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
 const fs=`precision highp float;
 uniform sampler2D art,pieces,masque;uniform vec2 vue;uniform float cote;uniform vec4 sol;uniform float t,souffle,battant,voile;uniform vec4 G[4];
 const vec2 S=vec2(${W}.,${H}.);
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 vec3 lire(vec2 p){return texture2D(art,clamp(p/S,.001,.999)).rgb;}
 vec3 zone(vec2 p){return texture2D(masque,clamp(p/S,.001,.999)).rgb;}
 // La coquille respire d'un bloc, plateau compris ; la mer et le ciel restent en place.
 float terre(vec2 p){return min(1.,smoothstep(-60.,120.,(p.y-190.)*1.05-(p.x-1330.)*.62)*smoothstep(1720.,1560.,p.x)+(1.-smoothstep(1180.,1300.,p.x))*smoothstep(40.,150.,p.y));}
 vec2 tourne(vec2 o,vec4 g){vec2 d=o-g.xy-vec2(0.,g.w);float s=sin(g.z),c=cos(g.z);return g.xy+vec2(c*d.x+s*d.y,-s*d.x+c*d.y);}
 vec3 poser(vec3 c,vec2 q,vec4 b,float f){if(q.x<b.x||q.y<b.y||q.x>b.z||q.y>b.w)return c;vec4 k=texture2D(pieces,q/S);return mix(c,k.rgb,k.a*f);}
 vec3 fumee(vec3 c,vec2 o,vec3 ch,float n){
  if(abs(o.x-ch.x-14.)>48.||o.y>ch.y+6.||o.y<ch.y-105.)return c;
  // Un filet continu qui s'élargit, se courbe et s'effile en montant.
  vec2 d=(o-ch.xy)/ch.z;float h=-d.y/92.;if(h<=0.||h>=1.)return c;
  float axe=24.*h*h+(3.+7.*h)*sin(h*7.-t*1.1+n*2.)*min(1.,h*4.),w=4.+15.*h,g=bruit(vec2(d.x*.11+n*7.,d.y*.075+t*1.15))*.65+bruit(vec2(d.x*.24-n*3.,d.y*.17+t*1.7))*.35,e=abs(d.x-axe)/w+(g-.5)*1.25;
  float a=(1.-smoothstep(.45,.95,e))*smoothstep(0.,.06,h)*(1.-smoothstep(.35,1.,h))*.78;
  c=mix(c,mix(vec3(.70,.80,.85),vec3(.97,.97,.94),smoothstep(.35,-.35,(d.x-axe)/w+(g-.5))),a);
  return c;
 }
 // Trois goélands au loin.
 vec3 goeland(vec3 c,vec2 o,float n){
  float u=fract(t*(.010+.003*n)+n*.31+.2);vec2 q=o-vec2(mix(1130.,1700.,u),30.+17.*n+8.*sin(t*.5+n*2.));float e=10.+2.*n;if(abs(q.x)>e+2.||abs(q.y)>12.)return c;
  float x=abs(q.x)/e,b=sin(t*(5.+n)+n)*(.35+.65*step(.45,fract(t*.11+n*.4))),y=-(sin(x*2.6)*4.5+x*b*5.);
  return mix(c,vec3(.97,.97,.93),(1.-smoothstep(1.1*(1.15-x),2.*(1.15-x)+.35,abs(q.y-y)))*smoothstep(0.,.06,u)*smoothstep(1.,.94,u));
 }
 vec3 scene(vec2 p){
  vec2 o=p;o.y-=souffle*terre(p);vec2 l=o;
  if(l.x<250.&&l.y>478.&&l.y<612.){float h=l.y-(480.+.33*l.x),k=smoothstep(4.,44.,h)*(1.-smoothstep(56.,76.,h))*smoothstep(250.,215.,l.x);l.y-=k*2.4*sin(l.x*.075-t*2.1);}   // auvent
  vec3 c=lire(l),z=zone(o);
  vec2 q=o-vec2(827.,477.);float dv=q.y-(270.-abs(q.x)*.5085);bool plateau=abs(q.x)/540.+abs(q.y)/285.<1.02||o.x>465.&&o.x<656.&&o.y>566.;
  // Rigoles : le courant descend, puis tombe devant.
  if(z.r>.02&&plateau){
   vec3 e;vec2 m=vec2(q.x/118.+q.y/60.,q.x/118.-q.y/60.);
   if(m.y<=-4.45){float y=q.y-q.x*.51,f=bruit(vec2(q.x*.17,y*.018-t*1.5)),g=bruit(vec2(q.x*.42+7.,y*.026-t*2.1)),h=smoothstep(-4.45,-4.62,m.y);e=mix(mix(vec3(.03,.28,.50),vec3(.12,.50,.72),f),vec3(.86,.95,.98),max(smoothstep(.54,.80,f*.45+g*.6)*.85,.75*(1.-h)));}
   else{vec2 r=vec2(q.x*.5+q.y,q.x*.5-q.y);float a=bruit(vec2(r.x*.05,r.y*.022+t*.55)),b=bruit(vec2(r.x*.052+a*1.3,r.y*.040+t*.85));e=mix(mix(vec3(.02,.21,.40),vec3(.06,.40,.64),a),vec3(.70,.89,.96),(1.-smoothstep(.0,.075,abs(b-.5)*(.6+a)))*.95);}
   c=mix(c,e,z.r);
  }
  // Feuillages.
  if(z.b>.02&&!plateau){vec2 v=vec2(sin(t*1.2+o.x*.03+4.*bruit(o*.025)),.5*sin(t*1.6+o.y*.05))*1.9;c=mix(c,lire(l-v),min(z.b,zone(o-v).b));}
  // Les trois chutes de l'aqueduc.
  if(o.y>174.&&o.y<220.&&o.x>536.&&o.x<782.){
   float m=smoothstep(.22,.36,c.b-c.r)*smoothstep(.55,.72,c.b);if(m>.01){vec2 v=vec2(5.,20.);float ph=t*1.4+bruit(o*.09),u=fract(ph),w=fract(ph+.5);vec3 a=lire(o-v*(u-.5)),b=lire(o-v*(w-.5));
    a=mix(c,a,smoothstep(.15,.3,a.b-a.r));b=mix(c,b,smoothstep(.15,.3,b.b-b.r));c=mix(c,mix(a,b,abs(2.*u-1.))+.09*sin(o.y*.7-t*9.+3.*bruit(o*.2)),m);}
  }
  c=goeland(c,p,0.);c=goeland(c,p,1.);c=goeland(c,p,2.);
  // Mer : l'eau peinte ondule à peine, l'écume glisse dessus. Le bateau passe derrière les maisons.
  if(p.x>1400.&&p.y>184.&&p.y<600.){
   float e=zone(p).g;if(e>.01){
    vec2 dv=vec2(2.2*sin(p.y*.21+t*.95)+1.2*sin(p.y*.07-t*.5),1.2*sin(p.x*.04+t*1.1));dv*=smoothstep(.55,1.,min(min(zone(p+vec2(5.,0.)).g,zone(p-vec2(5.,0.)).g),min(zone(p+vec2(0.,4.)).g,zone(p-vec2(0.,4.)).g)));vec3 k=lire(p-dv);
    float b1=bruit(vec2(p.x*.045-t*.35,p.y*.26+t*.08))*bruit(vec2(p.x*.09+t*.28,p.y*.34));k+=vec3(.34,.33,.28)*smoothstep(.46,.62,b1)*smoothstep(196.,260.,p.y);
    c=mix(c,k,e);c=poser(c,tourne(p-vec2(voile,0.),G[3]),vec4(1588.,347.,1649.,414.),e);
   }
  }
  // Phare : la lanterne pulse, le faisceau tourne, discret en plein jour.
  float ph=.5+.5*sin(t*.9);vec2 fa=o-vec2(361.,28.);c+=vec3(1.,.82,.42)*(.05+.20*ph)*exp(-dot(fa,fa)/380.);
  float co=cos(t*.9);vec2 di=fa*vec2(sign(co),1.);if(di.x>0.){float lg=210.*abs(co)+1.,w=5.+di.x*.12;c+=vec3(1.,.9,.6)*.17*abs(co)*(1.-smoothstep(w*.4,w,abs(di.y+di.x*.03)))*(1.-smoothstep(lg*.2,lg,di.x));}
  c=poser(c,tourne(o,G[0]),vec4(1418.,140.,1640.,342.),1.);
  c=fumee(c,o,vec3(108.,82.,1.1),0.);c=fumee(c,o,vec3(560.,68.,.6),1.);c=fumee(c,o,vec3(849.,92.,.6),2.);c=fumee(c,o,vec3(1436.,360.,.7),3.);c=fumee(c,o,vec3(1537.,571.,.9),4.);c=fumee(c,o,vec3(1394.,647.,.8),5.);c=fumee(c,o,vec3(1016.,186.,.7),6.);
  // Fenêtres et lanternes : chaque lumière vacille à son rythme.
  if(z.r>.02&&!plateau){float h=hash(floor(o/vec2(38.,34.)));c+=vec3(1.,.62,.20)*z.r*(.05*sin(t*(1.6+2.*h)+h*30.)+.035*sin(t*8.+h*50.)*sin(t*2.3+h*9.))*smoothstep(.15,.45,c.r-c.b);}
  // La cloche balance derrière le poteau de gauche ; son battant la suit avec un temps de retard.
  if(o.x>433.&&o.x<560.&&o.y<175.){
   vec2 cl=tourne(o,G[1]);c=poser(c,cl,vec4(432.,44.,534.,156.),1.);
   float d=cl.x-485.;vec2 k=tourne(cl,vec4(485.,108.,battant,0.));if(k.x>470.&&k.x<500.&&k.y>102.&&k.y<161.){vec4 b=texture2D(pieces,(k+vec2(300.,0.))/S);float haut=129.5+.0045*d*d;c=mix(c,b.rgb,b.a*smoothstep(haut-.4,haut+1.,cl.y));}
  }
  return poser(c,tourne(o,G[2]),vec4(180.,383.,310.,556.),1.);
 }
 void main(){
  vec2 s=vec2(gl_FragCoord.x,vue.y-gl_FragCoord.y),q=(s-sol.xy)/sol.zw;float b=abs(q.x);if(b>560.)q.x=sign(q.x)*(560.+(b-560.)*cote);
  vec2 p=vec2(827.,477.)+q;vec3 c;
  // Téléphone : du ciel au-dessus de la photo, l'océan sous la coquille.
  float bas=p.y-(724.+7.*sin(p.x*.02+t*.8)+4.*sin(p.x*.047-t*1.1));
  if(p.y<0.){c=lire(vec2(p.x,2.));c=mix(c,vec3(.20,.55,.68),min(1.,-p.y/500.));}
  else if(vue.x/vue.y<1.2&&bas>0.){
   vec2 w=vec2(p.x,p.y*2.4);float a=bruit(vec2(w.x*.016+t*.15,w.y*.03-t*.2)),r=bruit(vec2(w.x*.05-t*.4,w.y*.07))*bruit(vec2(w.x*.09+t*.3,w.y*.11));
   c=mix(vec3(.06,.38,.50),vec3(.16,.60,.70),a)+vec3(.45,.42,.36)*smoothstep(.46,.60,r);c=mix(vec3(.93,1.,.98),c,smoothstep(3.,10.+8.*a,bas));
  }else c=scene(p);
  gl_FragColor=vec4(c,1.);
 }`;
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();
 try{gl.attachShader(pr,shader(gl.VERTEX_SHADER,vs));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))}
 catch(e){console.error('Décor de la Faille : '+e.message);cv.remove();return null}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const at=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  const u={};for(const n of ['art','pieces','masque','vue','cote','sol','t','souffle','battant','voile'])u[n]=gl.getUniformLocation(pr,n);u.G=gl.getUniformLocation(pr,'G[0]');
 function texture(unit,src,f){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,f,f,gl.UNSIGNED_BYTE,src);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
 const s=Math.sin,arene=document.getElementById('arena'),hasard=(a,b)=>a+Math.random()*(b-a),bruit=(n,g,v)=>{if(typeof Son!=='undefined')Son.fx(n,g,v)};
 const gestes=new Float32Array(16),AUCUN={cloche:-99,pas:-99,pince:-99},ev={...AUCUN};let t0=performance.now(),fige=new URLSearchParams(location.search).get('anime')==='0'?0:null,pret=false,derniere=0,cale='',monte=0,actif=false,manche='',images=0;
 // Ambiance : un seul petit événement à la fois, 20 à 30 secondes entre deux ; jamais deux fois le même d'affilée.
 let prochain=20,dernier='',sonnee=-99;
 const EVENEMENTS={
  cloche(t){balance(t,.45)},
  pince(t){ev.pince=t;setTimeout(()=>{if(actif)bruit('pince',.65)},1950)},
  pioche(){const n=2+Math.floor(Math.random()*2);for(let i=0;i<n;i++)setTimeout(()=>{if(actif)bruit('pioche',.4,hasard(.96,1.05))},i*1150)},
  mouette(){bruit('mouette',.2,hasard(.94,1.08))}
 };
 function vivre(t){
  if(t>prochain){const noms=Object.keys(EVENEMENTS).filter(n=>n!==dernier);dernier=noms[Math.floor(Math.random()*noms.length)];EVENEMENTS[dernier](t);prochain=t+hasard(20,30)}
  manches(t);
 }
 const ELAN=1.1,COUP=ELAN+.15,W0=Math.PI/.62,doux=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 function balancer(b,t){
  const repos=[.010*s(t*.9),.05*s(t*.9-.6)];if(b<0||b>13)return repos;
  const phase=W0*(b-COUP),force=doux(b/ELAN)*(b<COUP+2.5?1:Math.exp(-(b-COUP-2.5)*.55))*doux((13-b)/2),k=Math.max(-1,Math.min(1,1.14*Math.cos(phase)));
  return [repos[0]+.115*force*Math.cos(phase+1.15),repos[1]+.62*force*k];
 }
 function calculer(t){
  const [cl,battant]=balancer(t-ev.cloche,t),q=t-ev.pince,leve=q>=0&&q<1.9?doux(q/1.7):q>=1.9&&q<2.1?Math.max(0,1-(q-1.9)/.09):0,choc=q>1.97&&q<3?s((q-1.97)*32)*Math.exp(-(q-1.97)*6):0;
  [[1436,290,.05*(1+s(t*.8))*.5+.17*leve-.02*choc,0],[485,54,cl,0],[248,388,.028*s(t*1.35),0],[1618,412,.05*s(t*1.1),2*s(t*1.5)]].forEach((x,i)=>gestes.set(x,i*4));   // doigt, cloche, enseigne, bateau
  gl.uniform4fv(u.G,gestes);gl.uniform1f(u.t,t);gl.uniform1f(u.battant,battant);
  gl.uniform1f(u.voile,-200+290*((t/170+.69)%1));                                       // il sort de derrière les maisons et part au large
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
  const montre=(sea.dataset.map===undefined||sea.dataset.map==='0');if(cv.style.display!==(montre?'block':'none')){cv.style.display=montre?'block':'none';sea.classList.toggle('peintGue',montre)}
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
 Promise.all([charger(FOND_GUE),charger(PIECES_GUE),charger(MASQUE_GUE)]).then(([f,p,m])=>{texture(0,f,gl.RGB);texture(1,p,gl.RGBA);texture(2,m,gl.RGB);gl.uniform1i(u.art,0);gl.uniform1i(u.pieces,1);gl.uniform1i(u.masque,2);pret=true;requestAnimationFrame(dessiner)}).catch(()=>{console.error('DecorVivant : images illisibles');cv.remove()});
 return {sonner,get pret(){return pret},get images(){return images},figer(t,e={}){fige=t;Object.assign(ev,AUCUN,e)},reprendre(){fige=null},erreur:()=>gl.getError()};
};
// Le décor n'est préparé qu'à la première arrivée sur cette carte.
{
 const sea=document.getElementById('sea'),voir=()=>{const m=sea.dataset.map;if((m===undefined||m==='0')){guet.disconnect();DecorVivant=creerDecorVivant()}},guet=new MutationObserver(voir);
 guet.observe(sea,{attributes:true,attributeFilter:['data-map']});voir();
}