// Effets dessinés des 92 sorts. Le même fichier sert au jeu et à la page d'évaluation.
// Chaque sort a deux temps : « v » (ce qui part du lanceur, rend la durée du trajet) et « i » (ce qui se passe à l'arrivée).
// poser(x, y, dessin, étapes, durée, retard) est fourni par celui qui affiche.
const Effets=(()=>{
 const T='stroke="#2b1b2e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
 const G=(s,k=1,r=0)=>`<g transform="scale(${k}) rotate(${r})">${s}</g>`;
 const D=(d,c,t=T)=>`<path d="${d}" fill="${c}" ${t}/>`;
 // ---- petits dessins
 const S={
  feuille:c=>D('M-9 5Q-9 -9 9 -8Q10 7 -9 5Z',c)+'<path d="M-8 5L5 -5" stroke="#2b1b2e" stroke-width="1.5"/>',
  epine:D('M-16 -4L16 0L-16 5L-11 0Z','#c9e06a'),
  fleche:(c='#e9f2ff')=>'<path d="M-34 0H6" stroke="#2b1b2e" stroke-width="7"/><path d="M-34 0H6" stroke="#d6a15c" stroke-width="3"/>'+D('M4 -7L20 0L4 7Z',c)+D('M-36 -6L-26 0L-36 6L-40 0Z','#fff'),
  goutte:c=>D('M0 -11Q9 1 6 6Q0 13 -6 6Q-9 1 0 -11Z',c)+'<circle cx="-2" cy="4" r="2" fill="#fff" opacity=".8"/>',
  etoile:c=>D('M0 -12L4 -4 12 -3 6 3 8 12 0 7 -8 12 -6 3 -12 -3 -4 -4Z',c),
  eclat:c=>D('M0 -10L3 -3 10 0 3 3 0 10 -3 3 -10 0 -3 -3Z',c,'stroke="#2b1b2e" stroke-width="1.5"'),
  coeur:c=>D('M0 10C-18 -3 -8 -15 0 -5C8 -15 18 -3 0 10Z',c),
  croix:c=>D('M-4 -11H4V-4H11V4H4V11H-4V4H-11V-4H-4Z',c),
  note:c=>D('M-3 8a5 4 0 1 1 -2 -4V-13L10 -16V3a5 4 0 1 1 -3 -4V-9L-2 -7V7Z',c),
  carte:(x,c)=>`<rect x="-10" y="-14" width="20" height="28" rx="3" fill="#fffdf2" ${T}/><text y="7" text-anchor="middle" font-size="19" fill="${c}">${x}</text>`,
  or:D('M0 -11a11 11 0 1 0 .1 0Z','#ffd24a')+'<path d="M0 -6V6M-3 -3H3M-3 3H3" stroke="#a5661a" stroke-width="2.5"/>',
  de:`<rect x="-12" y="-12" width="24" height="24" rx="5" fill="#fff" ${T}/><g fill="#c9264c"><circle cx="-5" cy="-5" r="2.6"/><circle cx="5" cy="5" r="2.6"/><circle r="2.6"/><circle cx="5" cy="-5" r="2.6"/><circle cx="-5" cy="5" r="2.6"/></g>`,
  boulet:D('M0 -12a12 12 0 1 0 .1 0Z','#3c3a4c')+'<circle cx="-4" cy="-4" r="3.5" fill="#a9abc2"/>',
  flamme:D('M0 14C-16 10 -13 -4 -5 -10Q-4 -4 0 -5Q0 -14 6 -20Q5 -10 11 -3C17 6 10 14 0 14Z','#ff7a22')+'<path d="M0 11C-8 8 -6 0 0 -4C7 1 8 8 0 11Z" fill="#ffe45c"/>',
  boule:D('M18 0C14 -16 -4 -15 -14 -9L-34 -12 -22 -4 -42 0 -22 4 -34 12 -14 9C-4 15 14 16 18 0Z','#ff7a22')+'<circle cx="4" r="9" fill="#ffe45c"/><circle cx="7" r="4" fill="#fff"/>',
  bulle:c=>`<circle r="8" fill="${c}" fill-opacity=".75" ${T}/><circle cx="-3" cy="-3" r="2" fill="#fff"/>`,
  roue:c=>D('M-3 -13H3L4 -9 8 -11 11 -7 9 -4 13 -3V3L9 4 11 8 7 11 4 9 3 13H-3L-4 9 -8 11 -11 7 -9 4 -13 3V-3L-9 -4 -11 -8 -7 -11 -4 -9Z',c)+'<circle r="4" fill="#2b1b2e"/>',
  cadran:`<circle r="27" fill="#fff6d8" stroke="#2b1b2e" stroke-width="9"/><circle r="27" fill="none" stroke="#f0b63a" stroke-width="5"/><path d="M0 -20V-16M0 20V16M-20 0H-16M20 0H16" stroke="#2b1b2e" stroke-width="3"/>`,
  crane:D('M-11 2C-15 -16 15 -16 11 2L7 5V10H-7V5Z','#fff6e2')+'<circle cx="-4" cy="-2" r="3"/><circle cx="4" cy="-2" r="3"/>',
  rocher:D('M-22 6L-17 -13 -3 -20 14 -15 23 1 14 15 -10 17Z','#8d7b86')+'<path d="M-10 -8L-2 -2 -5 8M8 -9L12 0" stroke="#4d3f50" stroke-width="2.5" fill="none"/>',
  comete:D('M20 0C18 -15 0 -16 -8 -9L-46 -14 -30 -3 -58 2 -28 7 -40 15 -6 10C4 16 19 13 20 0Z','#a35bff')+'<circle cx="7" r="10" fill="#ffe9ff"/>',
  eclair:c=>D('M4 -22L-9 2H-1L-5 22 11 -5H2L9 -22Z',c),
  oeil:c=>D('M-20 0Q0 -17 20 0Q0 17 -20 0Z','#fff')+`<circle r="7" fill="${c}" ${T}/><circle r="3" fill="#2b1b2e"/>`,
  cible:c=>`<g fill="none" stroke="#2b1b2e" stroke-width="7"><circle r="20"/><path d="M0 -29V-12M0 29V12M-29 0H-12M29 0H12"/></g><g fill="none" stroke="${c}" stroke-width="3.5"><circle r="20"/><path d="M0 -29V-12M0 29V12M-29 0H-12M29 0H12"/></g>`,
  crochet:D('M-6 -3H6C16 -4 17 -17 6 -18L4 -24C25 -24 27 5 6 5H-6Z','#dfe6f2'),
  grappin:D('M-8 -3H6L2 -15 20 -5 24 0 20 5 2 15 6 3H-8Z','#cfd8e6'),
  gant:D('M-12 -8H0C4 -14 14 -12 14 -4V5C14 11 4 12 0 8H-12Z','#dfe3ef')+'<path d="M4 -8V8M9 -7V7" stroke="#2b1b2e" stroke-width="2"/>',
  dague:D('M-16 -3H-6V-7H-2V-3L22 0L-2 3V7H-6V3H-16Z','#e8ebf7'),
  fiole:c=>D('M-3 -14H3V-5C13 0 11 13 0 13C-11 13 -13 0 -3 -5Z',c)+D('M-5 -17H5V-13H-5Z','#b57a43'),
  poisson:D('M22 0C12 -13 -8 -12 -16 -1L-27 -9V10L-16 2C-8 12 12 13 22 0Z','#cbd6ea')+'<circle cx="12" cy="-2" r="2.5"/>',
  ancre:c=>D('M-3 -14a5 5 0 1 1 6 0V-9H9V-4H3V9Q11 8 13 0L18 5Q12 18 0 18Q-12 18 -18 5L-13 0Q-11 8 -3 9V-4H-9V-9H-3Z',c),
  soleil:D('M0 -24L5 -12 17 -17 12 -5 24 0 12 5 17 17 5 12 0 24 -5 12 -17 17 -12 5 -24 0 -12 -5 -17 -17 -5 -12Z','#ffd84d')+'<circle r="10" fill="#fff6c4"/>',
  lune:D('M6 -18A18 18 0 1 0 6 18A24 24 0 0 1 6 -18Z','#ffe9a8'),
  plume:c=>D('M-16 4Q0 -12 17 -5Q5 8 -16 4Z',c)+'<path d="M-18 6L12 -4" stroke="#2b1b2e" stroke-width="1.5"/>',
  patte:c=>`<g fill="${c}" ${T}><ellipse cy="5" rx="9" ry="7"/><circle cx="-10" cy="-4" r="4"/><circle cx="-3" cy="-9" r="4"/><circle cx="5" cy="-9" r="4"/><circle cx="11" cy="-3" r="4"/></g>`,
  z:c=>`<text font-size="22" font-weight="900" fill="${c}" stroke="#2b1b2e" stroke-width="4" paint-order="stroke">Z</text>`,
 };
 const mot=(m,c,k=24)=>`<text text-anchor="middle" font-size="${k}" font-weight="900" font-family="Trebuchet MS,Arial" fill="${c}" stroke="#2b1b2e" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${m}</text>`;
 // Livre, montre, cartes, boule, canon : où se trouve l'objet d'où part le sort (à droite du lanceur, au moment du départ).
 const TENU={5:[52,-41,'#e4b5ff'],8:[44,-39,'#ffe27a'],9:[42,-60,'#fff'],10:[48,-60,'#ffd08a'],15:[35,-52,'#8fe0ff']};
 const tenu=(role,n)=>{const g=FICHES[role].sorts[n].geste;return ['incante','abat','rappelle','jette','largue'].includes(g)||role===15&&n===0?role===15&&n===0?[43,-38,'#8fe0ff']:TENU[role]:null};
 const tr=(x,y,r=0,s=1,sy=s)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${s},${sy})`;
 function outils(c){                                              // c : a [x,y] lanceur, b [x,y] cible, zone, dist, dir, d (départ)
  const [ax,ay]=c.a,[bx,by]=c.b,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx)*180/Math.PI;
  const ou=o=>o==='a'?c.a:o==='b'?c.b:o;
  const p=(o,svg,fr,t,q=0)=>{const [x,y]=ou(o);c.poser(x,y,svg,fr.map(f=>({opacity:1,...f})),t,q+c.decal)};
  const e={...c,dx,dy,L,ang,p,
   chemin(svg,n,{t=280,arc=24,spin=0,q=0,h=-42,h2=-38,s=1,oriente=1,inv=0,ox=0,oy=0}={}){
    const de=!inv&&tenu(c.role,c.n);if(de)h=de[1];const loin=!inv&&c.role!==0,av=loin&&L>70&&!de?30/L:0,fr=[],N=10,sx=inv?bx:de?ax+de[0]*c.dir:ax+dx*av,sy=inv?by:ay+dy*av,X=inv?-dx:de?bx-sx:dx*(1-av),Y=inv?-dy:dy*(1-av);if(loin&&svg)t=Math.max(t,Math.min(420,L*1.4));   // part de la main, vole assez longtemps pour être vu
    for(let i=0;i<=N;i++){const k=i/N,y=Y*k+h+(h2-h)*k-4*arc*k*(1-k),v=Y+(h2-h)-4*arc*(1-2*k);
     fr.push({transform:tr(X*k+ox*k,y+oy*k,(oriente?Math.atan2(v,X)*180/Math.PI:0)+spin*k*(X<0?-1:1),s),opacity:i===N?.9:1})}
    if(loin)for(const [r,op] of [[80,.18],[40,.36]])p([sx,sy],svg,fr.map((f,i)=>({...f,opacity:i?op*(1-i/N*.5):0})),t,q+r);p([sx,sy],svg,fr,t,q);return t+q-c.d;
   },
   volant:()=>Math.max(230,Math.min(420,Math.hypot(dx,dy)*1.4)),
   // Une flèche part de l'arc avec sa traînée ; plante() la laisse vibrer dans la cible.
   fleche(c1='#e9f2ff',{t=Math.max(280,Math.min(440,L*1.5)),arc=10,k=.7,q=0,trace='#fff6c8'}={}){const X=dx/L,Y=dy/L,o=[ax+30*X,ay+30*Y],fr=[],tl=[],N=10,DX=bx-o[0]-14*X,DY=by-o[1]-14*Y;
    for(let i=0;i<=N;i++){const j=i/N,r=Math.atan2(DY-4*arc*(1-2*j),DX)*180/Math.PI,x=DX*j,y=DY*j-42-4*arc*j*(1-j);fr.push({transform:tr(x,y,r,k)});tl.push({transform:tr(x,y,r,k),opacity:j<.3?0:.85*(1.3-j)})}
    p(o,`<path d="M-84 -5L-38 -3M-100 0H-42M-78 5L-38 3" stroke="${trace}" stroke-width="3" stroke-linecap="round"/>`,tl,t,c.d+q);p(o,S.fleche(c1),fr,t,c.d+q);return t+q},
   plante(o,c1='#e9f2ff',r=ang,t=700,h=-38,x=-12){const f=dx<0?-1:1;p(o,G(S.fleche(c1),.68),[0,9,-7,5,-3,1,0,0,0].map((w,i)=>({transform:tr(x*f,h,r+w),opacity:i>7?0:1})),t)},
   vole(svg,o={}){return e.chemin(svg,0,{q:c.d,...o})},
   chaine(tete,coul,t=c.role?260:190,w=.65){const av=c.role&&L>70?28/L:0,o=[ax+dx*av,ay+dy*av],L0=L*(1-av),X=dx*(1-av),Y=dy*(1-av);                                       // part, accroche, revient
    const l=`<path d="M0 0H${L0}" stroke="#2b1b2e" stroke-width="${9*w}"/><path d="M0 0H${L0}" stroke="${coul}" stroke-width="${4.5*w}" stroke-dasharray="9 5"/>`,r=k=>`translate(0px,-42px) rotate(${ang}deg) scale(${k},1)`;
    p(o,l,[{transform:r(.02)},{transform:r(1),offset:.4},{transform:r(1),offset:.55},{transform:r(.15)}],t*2.5,c.d);
    p(o,`<g transform="rotate(${ang})">${tete}</g>`,[{transform:tr(0,-42)},{transform:tr(X,Y-42),offset:.4},{transform:tr(X,Y-42),offset:.55},{transform:tr(X*.15,Y*.15-42)}],t*2.5,c.d);return t;
   },
   // Lueur qui grossit sur l'objet tenu juste avant le départ : on voit d'où vient le sort.
   lueur(){const o=tenu(c.role,c.n);if(!o||c.role===10||c.role===9)return;const [x,y,k]=o,X=x*c.dir;
    p('a',`<circle r="30" fill="${k}" opacity=".35"/><circle r="19" fill="${k}" opacity=".55"/><circle r="9" fill="#fff" opacity=".9"/>`,[{transform:tr(X-20*c.dir,y,0,.1),opacity:0},{transform:tr(X-19*c.dir,y,0,.75),offset:.5},{transform:tr(X,y,0,1.25),offset:.78},{transform:tr(X,y,0,.3),opacity:0}],440,c.d-330)},
   rayon(coul,l=14,t=330){const de=tenu(c.role,c.n),x0=de?ax+de[0]*c.dir:ax+dx*26/L,y0=de?ay+de[1]:ay+dy*26/L-42,Lx=bx-x0,Ly=by-42-y0,L=Math.hypot(Lx,Ly)+26,ang=Math.atan2(Ly,Lx)*180/Math.PI,r=(k,s)=>`translate(0px,0px) rotate(${ang}deg) scale(${k},${s})`;
    p([x0,y0],`<path d="M0 0H${L-26}" stroke="#2b1b2e" stroke-width="${l+5}" stroke-linecap="round"/><path d="M0 0H${L-26}" stroke="${coul}" stroke-width="${l}" stroke-linecap="round"/><path d="M0 0H${L-26}" stroke="#fff" stroke-width="${l*.4}" stroke-linecap="round"/>`,[{transform:r(.05,.4)},{transform:r(1,1.1),offset:.35},{transform:r(1,1),offset:.7},{transform:r(1,.05)}],t,c.d);return t*.4},
   eclats(o,svg,n,R=46,t=460,q=0,g=16,h=-36){for(let i=0;i<n;i++){const a=(i+.35)*2*Math.PI/n,x=R*Math.cos(a),y=R*.8*Math.sin(a),s=Array.isArray(svg)?svg[i%svg.length]:svg;
    p(o,s,[{transform:tr(0,h,0,.3)},{transform:tr(x*.85,h+y*.85-6,i*70,1),offset:.5},{transform:tr(x*1.15,h+y+g,i*130,.4),opacity:0}],t+i%3*40,q)}},
   monte(o,svg,n,H=62,t=720,q=0,R=34){for(let i=0;i<n;i++){const x=n>1?-R+2*R*i/(n-1):0,s=Array.isArray(svg)?svg[i%svg.length]:svg;
    p(o,s,[{transform:tr(x*.7,-4,-12,.2),opacity:0},{transform:tr(x,-H*.6,10,1),offset:.45},{transform:tr(x*1.1,-H-24,-10,.7),opacity:0}],t,q+(i*67)%230)}},
   tombe(o,svg,t=300,q=0,x0=-60,H=-330,r=0,h=-14){p(o,svg,[{transform:tr(x0,H,r,.8)},{transform:tr(0,h,r,1.1)}],t,q);return q+t},
   anneau(o,coul,R=52,t=420,q=0,h=0){p(o,`<ellipse rx="${R}" ry="${R/2}" fill="${coul}" fill-opacity=".25" stroke="#2b1b2e" stroke-width="7"/><ellipse rx="${R}" ry="${R/2}" fill="none" stroke="${coul}" stroke-width="4"/>`,[{transform:tr(0,h,0,.15)},{transform:tr(0,h,0,1),opacity:.95,offset:.6},{transform:tr(0,h,0,1.25),opacity:0}],t,q)},
   choc(o,coul='#ffd84d',k=1,t=300,q=0,h=-38){p(o,D('M0 -40L9 -17 30 -30 20 -8 42 0 20 9 29 31 8 18 0 42 -9 18 -31 30 -19 8 -42 0 -20 -9 -29 -31 -8 -18Z',coul,'stroke="#2b1b2e" stroke-width="3.5" stroke-linejoin="round"')+D('M0 -19L5 -7 17 -5 8 4 10 17 0 9 -10 17 -8 4 -17 -5 -5 -7Z','#fff',''),[{transform:tr(0,h,-20,.2*k)},{transform:tr(0,h,6,1.1*k),offset:.35},{transform:tr(0,h,12,.95*k),offset:.65},{transform:tr(0,h,20,.4*k),opacity:0}],t,q)},
   coupe(o,coul='#fff',r=0,k=1,t=240,q=0){const f=c.dir;p(o,D('M-46 -28Q8 -34 44 24Q14 -8 -46 -28Z',coul,'stroke="#2b1b2e" stroke-width="3" stroke-linejoin="round"'),[{transform:tr(-12*f,-46,r*f-30*f,.2*f*k,.4*k)},{transform:tr(4*f,-38,r*f,1.1*f*k,1.1*k),offset:.4},{transform:tr(12*f,-32,r*f+18*f,1.15*f*k,.2*k),opacity:0}],t,q)},
   nuage(o,coul,n=6,t=620,q=0,R=34,h=-18){if(o==='a'&&c.role===14)o=[ax+46*c.dir,ay-4];for(let i=0;i<n;i++){const a=i*2*Math.PI/n,x=R*Math.cos(a),y=R*.5*Math.sin(a);p(o,`<circle r="17" fill="${coul}" ${T}/><circle cx="-5" cy="-5" r="6" fill="#fff" opacity=".45"/>`,[{transform:tr(x*.2,h,0,.2)},{transform:tr(x,h+y-8,0,1.05),offset:.4},{transform:tr(x*1.4,h+y-34,0,.3),opacity:0}],t+i*25,q)}},
   orbite(o,svg,n=3,R=40,t=900,q=0,h=-44,tours=1){for(let i=0;i<n;i++){const fr=[],s=Array.isArray(svg)?svg[i%svg.length]:svg;for(let j=0;j<=12;j++){const a=(i/n+tours*j/12)*2*Math.PI;fr.push({transform:tr(R*Math.cos(a),h+R*.38*Math.sin(a),0,(j?j>11?.3:1:.2)*(.85+.2*Math.sin(a))),opacity:j>11?0:1})}p(o,s,fr,t,q)}},
   dome(o,coul,svg='',t=760,q=0){p(o,`<ellipse rx="45" ry="54" fill="${coul}" fill-opacity=".28" stroke="#2b1b2e" stroke-width="7"/><ellipse rx="45" ry="54" fill="none" stroke="${coul}" stroke-width="4"/><path d="M-30 -22Q-24 -40 -8 -45" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,[{transform:tr(0,-44,0,.3)},{transform:tr(0,-44,0,1.1),offset:.25},{transform:tr(0,-44,0,1),offset:.75},{transform:tr(0,-44,0,1.1),opacity:0}],t,q);if(svg)e.signe(o,svg,t,q+60,-46)},
   signe(o,svg,t=780,q=0,h=-112,k=1){p(o,svg,[{transform:tr(0,h+22,-25,.1*k)},{transform:tr(0,h,8,1.3*k),offset:.28},{transform:tr(0,h,0,1.05*k),offset:.72},{transform:tr(0,h-14,0,.7*k),opacity:0}],t,q)},
   sol(o,svg,t=560,q=0,x=0,y=0){p(o,svg,[{transform:tr(x,y,0,1,.02)},{transform:tr(x,y,0,1.05,1.12),offset:.3},{transform:tr(x,y,0,1,1),offset:.65},{transform:tr(x,y,0,.9,.05),opacity:.6}],t,q)},
   ondes(coul,n=3,t=330){for(let i=0;i<n;i++)p('a',`<g transform="rotate(${ang})"><path d="M0 -26Q20 0 0 26" fill="none" stroke="#2b1b2e" stroke-width="11" stroke-linecap="round"/><path d="M0 -26Q20 0 0 26" fill="none" stroke="${coul}" stroke-width="6" stroke-linecap="round"/></g>`,[{transform:tr(dx*.12,dy*.12-44,0,.35)},{transform:tr(dx*.95,dy*.95-40,0,1.15),opacity:.9,offset:.9},{transform:tr(dx,dy-40,0,1.2),opacity:0}],t,c.d+i*80);return t+40},
   partout(f){(c.zone?.length?c.zone:[c.b]).forEach((z,i)=>f(z,i))},
  };
  return e;
 }
 const F='#8fdc4e',V='#5fbf46',O='#ffd84d',B='#7fd8ff',R='#ff5a4a',M='#b06cff';
 const cartes=[S.carte('♥','#d32a44'),S.carte('♠','#2b1b2e'),S.carte('♦','#d32a44'),S.carte('♣','#2b1b2e')];
 const colonne=(c1,c2)=>D('M-17 4L-20 -52 -10 -72 6 -78 18 -58 16 4Q0 13 -17 4Z',c1)+D('M-20 -52L-10 -72 6 -78 18 -58 2 -46Z',c2);
 const ronces='<path d="M-30 6Q-26 -30 -8 -26T8 -58M22 6Q30 -20 12 -30T18 -66" fill="none" stroke="#2b1b2e" stroke-width="10" stroke-linecap="round"/><path d="M-30 6Q-26 -30 -8 -26T8 -58M22 6Q30 -20 12 -30T18 -66" fill="none" stroke="#6d9e3a" stroke-width="5" stroke-linecap="round"/><path d="M-27 -12l-8 -5M-8 -26l-3 9M2 -42l9 2M24 -16l9 -2M14 -45l-9 -3" stroke="#e05b7e" stroke-width="4" stroke-linecap="round"/>';
 const vague=D('M-44 8C-46 -34 -8 -56 22 -40C34 -32 34 -18 24 -14C24 -26 10 -28 4 -18C-2 -4 18 4 44 8Z','#4cb8f0')+'<path d="M-30 2C-28 -22 -10 -38 14 -36" stroke="#e8fbff" stroke-width="5" fill="none" stroke-linecap="round"/>';
 const HAMECON=G(D('M-15 -5H-3C6 -3 13 -5 13 -12C13 -20 2 -23 -9 -15C-4 -31 24 -31 25 -11C26 6 8 9 -3 5H-15Z','#d6dcea')+'<path d="M2 1C14 2 21 -4 20 -13" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>',.68);
 const melee=(coul,r,extra)=>({v:()=>0,i:e=>{if(coul)e.coupe('b',coul,r);e.choc('b',O,.85,280,60);extra?.(e)}});
 // ---- un effet par sort, dans l'ordre des sorts de chaque classe
 const SORTS={
 0:[{v:e=>e.fleche(),i:e=>{e.choc('b',O,.9);e.plante('b');e.eclats('b',S.eclat('#fff6b8'),5,38)}},
  {v:e=>{for(let i=0;i<4;i++)e.vole(S.feuille([F,V][i%2]),{q:e.d+i*45,arc:10+i*14,spin:500,t:330,oriente:0});e.ondes('#e6fff0',3,320);return e.fleche('#c8ffd0',{trace:'#d9ffe6'})},i:e=>{e.choc('b','#d9ffe6',.8);e.plante('b','#c8ffd0');e.nuage('b','#e9fbf0',6,480)}},
  {v:e=>e.fleche('#ff5a4a',{arc:4,trace:'#ffb0a0'}),i:e=>{e.plante('b','#ff5a4a',e.ang,950);e.signe('b',S.cible('#ff4b4b'),950,60,-44,1.25);e.anneau('b','#ff4b4b',46)}},
  {v:e=>{return e.chaine(G(S.fleche('#ffb35a'),.75),'#e8c48b',300,.55)},i:e=>e.choc('b','#ffb35a',.8)},
  {v:e=>{e.nuage('a','#e9dcc0',6,460,e.d*.5,26,-6);return 0},i:e=>{e.nuage('b','#e9dcc0',6,420,0,30,-4);e.eclats('b',S.feuille(F),5,40,460)}},
  {v:e=>{for(let i=0;i<3;i++)e.p('a',G(S.fleche(),.7),[{transform:tr(26*e.dir,-62,-90+e.dir*(18+i*5))},{transform:tr((60+i*22)*e.dir,-340,-90+e.dir*(10+i*5)),opacity:.7}],300,e.d+i*50);e.partout((z,i)=>{for(let j=0;j<2;j++)e.tombe(z,G(S.fleche(),.68),260,e.d+330+j*110+i*30,-40*e.dir+j*26-13,-320,90-7*e.dir,-22)});return 580},i:e=>e.partout((z,i)=>{e.choc(z,O,.7);e.anneau(z,F,40);for(let j=0;j<2;j++)e.plante(z,'#e9f2ff',82+j*12,750,-20+j*6,j*26-13)})}],
 1:[melee(0,0,e=>e.eclats('b',S.goutte('#58b8ff'),8,50)),
  {v:()=>0,i:e=>{e.choc('b','#ffcf5c',1.4,380);e.anneau('b','#ffcf5c',50,420);e.signe('b',mot('CLANG !','#ffe27a'),640,0,-104)}},
  {v:e=>{e.nuage('a','#ddcdb6',6,440,e.d*.45,28,-4);return 0},i:e=>{e.anneau('b','#ffe4b0',58);e.nuage('b','#ddcdb6',8,480,0,40,-2)}},
  {v:()=>0,i:e=>e.dome('b','#cfe0ff',G(D('M-17 -20H17V2Q14 18 0 25Q-14 18 -17 2Z','#d8322f')+S.ancre('#ffd24a').replace('<path','<path transform="scale(.6)"'),1.1))},
  {v:e=>e.chaine(G(S.gant,1,180),'#cfd6e6'),i:e=>{e.choc('b','#ff8d5c',.8);e.signe('b',mot('!','#ff5a4a',40),600)}},
  {v:e=>{for(let i=0;i<3;i++)e.coupe('a','#eaf2ff',i*120,1.5,300,e.d-120+i*90);return 180},i:e=>e.partout(z=>{e.coupe(z,'#eaf2ff',0,1);e.eclats(z,S.goutte('#58b8ff'),4,36)})}],
 2:[{v:e=>{e.vole(G(S.epine,1.15),{t:230,arc:6});return e.vole(G(S.epine,1),{t:230,arc:-10,q:e.d+50})},i:e=>{e.choc('b',F,.85);e.eclats('b',S.feuille(V),5)}},
  {v:e=>{let r;for(let i=0;i<4;i++)r=e.vole(G(S.feuille(F),.9),{t:320,arc:20+i*16,spin:360,oriente:0,q:e.d+i*40});return r},i:e=>{e.sol('b',D('M0 0V-30','none','stroke="#4b8c3a" stroke-width="5"')+[0,72,144,216,288].map(a=>`<g transform="translate(0 -36) rotate(${a})">${D('M0 0Q-11 -12 0 -22Q11 -12 0 0Z','#ffc3e0')}</g>`).join('')+'<circle cy="-36" r="6" fill="#ffd84d"/>',900,0,-30);e.monte('b',S.croix('#b8ff8a'),4)}},
  {v:()=>0,i:e=>{e.dome('b','#c08a4e',S.feuille(F),850);e.orbite('b',G(D('M-9 -14Q0 -19 9 -14L7 14Q0 18 -7 14Z','#9a6638'),1),5,44,850)}},
  {v:e=>{e.anneau('a',V,40,300,e.d);return 160},i:e=>{e.sol('b',ronces,900);e.monte('b',S.bulle('#a6e34f'),4,40,800,200)}},
  {v:e=>{e.partout(z=>{for(let i=0;i<6;i++)e.tombe(z,S.goutte(B),260,e.d+i*45,0,-190,0,-60+i%3*20)});return 300},i:e=>{e.anneau('b',B,50,520);e.monte('b',[S.goutte(B),S.eclat('#fff')],6)}},
  {v:e=>{e.anneau('a',F,60,480,e.d*.4);return 120},i:e=>{e.sol('b',D('M-6 4Q-10 -30 -4 -60H6Q10 -30 7 4Z','#8a5a33')+D('M0 -118C36 -118 44 -66 20 -58H-20C-44 -66 -36 -118 0 -118Z',V),1150,0,34);e.monte('b',[S.coeur('#ff7d9d'),S.croix('#c5ff96')],7,80,950,120,44);e.anneau('b','#d9ff9c',62,650,100)}}],
 3:[{v:e=>{e.vole(G(S.flamme,.6),{t:300,arc:30,q:e.d+50,spin:200});return e.vole(G(S.boule,.75),{t:270,arc:16})},i:e=>{e.choc('b','#ff9a35',1.1);e.eclats('b',S.flamme,6,46)}},
  {v:e=>{e.anneau('a',R,70,380,e.d);return 170},i:e=>e.partout((z,i)=>{e.anneau(z,'#ff8a3c',54,480,i*45);e.monte(z,S.flamme,4,58,620,i*45)})},
  {v:e=>{e.p('a',`<circle r="40" fill="#2b1040" stroke="#ffb14a" stroke-width="5"/>`,[{transform:tr(0,-44,0,.1),opacity:.9},{transform:tr(0,-44,0,1),offset:.5},{transform:tr(0,-44,0,.05)}],480,e.d*.35);return 0},i:e=>{e.p('b',`<circle r="40" fill="#2b1040" stroke="#ffb14a" stroke-width="5"/>`,[{transform:tr(0,-44,0,1)},{transform:tr(0,-44,0,.05)}],320);e.eclats('b',S.etoile('#d9a6ff'),7,52)}},
  {v:e=>e.ondes('#b98cff',4,320),i:e=>{e.choc('b','#c99bff',.9);e.nuage('b','#dcc4ff',5,420)}},
  {v:e=>{e.p('a',G(S.eclair('#fff27a'),1),[{transform:tr(e.dx*.3,e.dy*.3-50,e.ang-90,1)},{transform:tr(e.dx*.6,e.dy*.6-40,e.ang-90,1.5)},{transform:tr(e.dx*.8,e.dy*.8-40,e.ang-90,.6),opacity:0}],190,e.d);return e.vole(S.etoile('#fff27a'),{t:160,arc:4,spin:360})},i:e=>e.eclats('b',S.eclat('#fff27a'),9,44)},
  {v:e=>{const t=e.tombe('b',G(S.boule.replace('#ff7a22','#e8502a'),1.7),430,e.d,-190,-400,64,-22)-e.d;e.partout(z=>e.p(z,'<ellipse rx="42" ry="20" fill="#2b1040" opacity=".35"/>',[{transform:'scale(.1)'},{transform:'scale(1)'}],430,e.d));return t},i:e=>{e.choc('b','#ff7a22',1.9,460);e.eclats('b',G(S.rocher,.5),7,80,620);e.partout((z,i)=>{e.anneau(z,'#ff9a35',54,480,i*40);e.nuage(z,'#6b5560',4,640,60)})}}],
 4:[melee('#f0e8ff',-12,e=>e.coupe('b','#f0e8ff',70,.9,240,90)),
  {v:e=>{const t=e.vole(S.dague,{t:210,arc:0});return t},i:e=>{e.choc('b','#ff4b6b',.8);for(let i=0;i<5;i++)e.chemin(S.goutte('#e0234f'),0,{inv:1,t:340,arc:16+i*9,q:70+i*50,oriente:0});e.monte('a',S.coeur('#ff5c7d'),3,60,600,380)}},
  {v:e=>e.vole(G(S.roue('#9aa0b5'),1),{t:260,arc:36,spin:540}),i:e=>{e.sol('b',D('M-30 4L-24 -14 -16 -2 -8 -16 0 -3 8 -16 16 -2 24 -14 30 4Q0 16 -30 4Z','#b9bfd0')+'<ellipse cy="6" rx="12" ry="5" fill="#d8322f"/>',1000);e.nuage('b','#8d7b98',4,420,0,30,0)}},
  {v:e=>{e.nuage('a','#75647f',9,620,e.d*.45,36,-34);return 0},i:e=>e.nuage('b','#75647f',9,560,0,38,-34)},
  {v:e=>e.vole(G(S.dague.replace('#e8ebf7','#4c3a66'),1.15),{t:180,arc:0}),i:e=>{e.coupe('b','#7d4ad0',20);e.coupe('b','#7d4ad0',-60,.9,240,80);e.monte('b',S.bulle('#7dd34a'),5,54,800,80)}},
  {v:e=>{e.p('b','<ellipse rx="44" ry="21" fill="#1c1024" opacity=".55"/>',[{transform:'scale(.1)'},{transform:'scale(1)'}],220,e.d-220);return 30},i:e=>{e.coupe('b','#ff3f63',45,1.6,320);e.coupe('b','#fff',-45,1.5,320,90);e.signe('b',G(S.crane,1.5),900,120)}}],
 5:[{v:e=>e.vole(G(S.etoile('#e4b5ff'),1.15),{t:260,arc:14,spin:540}),i:e=>{e.choc('b',M,.9);e.eclats('b',S.etoile('#e4b5ff'),5)}},
  {v:e=>e.vole(S.flamme.replace('#ff7a22','#d13fd6'),{t:320,arc:40,oriente:0}),i:e=>{e.anneau('b',M,52,600);e.monte('b',S.flamme.replace('#ff7a22','#d13fd6'),5,56,700)}},
  {v:e=>{e.orbite('a',S.etoile('#e4b5ff'),4,40,480,e.d*.3);e.orbite('b',S.etoile('#e4b5ff'),4,40,480,e.d*.3);return 0},i:e=>{for(const o of 'ab')e.anneau(o,M,54,460)}},
  {v:()=>0,i:e=>e.dome('b','#d79bff',S.lune,900)},
  {v:e=>{e.partout((z,i)=>e.tombe(z,G(S.etoile('#ffe27a'),i?1.1:2),320,e.d+i*50,-90,-330,30,-26));return 330},i:e=>e.partout((z,i)=>{e.choc(z,O,i?.7:1.1);e.eclats(z,S.etoile('#ffe27a'),4,40)})},
  {v:e=>e.vole(G(S.comete,.8),{t:320,arc:40}),i:e=>{e.choc('b','#c47bff',1.4,400);e.eclats('b',S.eclat('#f0d4ff'),8,58)}},
  {v:e=>{e.signe('a',S.lune,560,e.d*.4,-122);return 180},i:e=>{e.anneau('b','#9fc6ff',56,650);e.monte('b',S.patte('#cfe2ff'),4,60,800)}},
  {v:e=>{e.anneau('a','#c9a27a',50,340,e.d);return 200},i:e=>{e.nuage('b','#b89a80',8,700,0,42,-4);e.eclats('b',G(S.rocher,.55),7,58,640);e.anneau('b','#e0b57d',60,560)}}],
 7:[melee(0,0,e=>{e.choc('b','#ffe27a',1.25,380);e.eclats('b',S.eclat('#ffe27a'),7,52)}),
  {v:()=>0,i:e=>{e.dome('b','#5b8cff',G(S.ancre('#ffd24a'),1.4),950);e.anneau('b','#8fb4ff',56,560)}},
  {v:e=>e.vole(G(D('M-14 -24L10 -30 22 -12V14L8 30 -14 24Z','#3767d6')+S.ancre('#ffd24a').replace('<path','<path transform="translate(3 0) scale(.8)"'),.8),{t:200,arc:0,oriente:0}),i:e=>{e.choc('b','#ffe27a',1.35);e.signe('b',mot('BONG !','#ffe27a'),650,0,-104)}},
  {v:e=>{e.signe('a',mot('HÉ !','#ff8d5c',30),620,e.d*.6,-118);return e.ondes('#ffb35a',3,280)},i:e=>e.signe('b',mot('?!','#fff',30),640)},
  {v:e=>{e.anneau('a','#c9a27a',46,300,e.d);return 140},i:e=>{e.sol('b',colonne('#8b7a72','#c2ada0'),760);e.nuage('b','#c9b39a',7,560,0,40,0)}},
  {v:e=>{e.anneau('a','#e8b878',90,420,e.d);return 150},i:e=>e.partout((z,i)=>{e.sol(z,D('M-32 6L-22 -30 -10 -4 0 -48 12 -6 24 -26 34 6Q0 18 -32 6Z','#a08674'),640,i*55);e.eclats(z,G(S.rocher,.4),4,40,520,i*55)})}],
 8:[{v:e=>e.vole(G(S.roue('#ffcf5c'),1.05),{t:250,arc:12,spin:720}),i:e=>{e.choc('b',O,.85);e.eclats('b',G(S.roue('#ffcf5c'),.6),5)}},
  {v:e=>{e.p('a',S.cadran+'<path d="M0 3V-15M0 0H11" stroke="#2b1b2e" stroke-width="4"/>',[{transform:tr(0,-44,0,.2),opacity:.4},{transform:tr(0,-44,360,1.5),opacity:.9},{transform:tr(0,-44,720,.1)}],520,e.d*.3);return 0},i:e=>{e.anneau('b',B,54,500);e.p('b',S.cadran,[{transform:tr(0,-44,0,1.4),opacity:.9},{transform:tr(0,-44,-360,.1),opacity:0}],420)}},
  {v:e=>{e.p('b',S.cadran+'<path d="M0 0V-19" stroke="#c9264c" stroke-width="5"/><path d="M0 0V-13" stroke="#2b1b2e" stroke-width="5"/>',[{transform:tr(0,-120,0,.1)},{transform:tr(0,-120,0,1.5),offset:.5},{transform:tr(0,-120,0,1.4),offset:.8},{transform:tr(0,-40,0,2)}],420,e.d);return 420},i:e=>{e.signe('b',mot('DONG !','#ffd84d',30),800,0,-108);for(let i=0;i<3;i++)e.anneau('b',O,56,480,i*110);e.choc('b','#ffcf5c',1.3)}},
  {v:e=>e.chaine(G(S.cadran,.45),'#f0b63a'),i:e=>e.orbite('b',G(S.roue('#ffcf5c'),.7),3,38,560,0,-44,-1)},
  {v:()=>0,i:e=>e.dome('b',O,G(D('M-11 -17H11L2 0 11 17H-11L-2 0Z','#fff0b8')+'<path d="M-6 14H6L0 5Z" fill="#e8a53a"/>',1.3),900)},
  {v:()=>40,i:e=>{e.choc('b','#7fe3ff',1.3,380);e.p('b',D('M-4 -50L6 -28 -8 -12 8 6 -6 30','none','stroke="#2b1b2e" stroke-width="9" stroke-linejoin="round"')+D('M-4 -50L6 -28 -8 -12 8 6 -6 30','none','stroke="#c9f6ff" stroke-width="4" stroke-linejoin="round"'),[{transform:tr(0,-34,0,1,.1)},{transform:tr(0,-34),offset:.3},{transform:tr(0,-34),opacity:0}],560);e.eclats('b',[G(S.roue('#ffcf5c'),.7),D('M-6 6L0 -9 7 5Z','#c9f6ff')],8,60)}}],
 9:[{v:e=>{e.p('a',S.or,[{transform:tr(0,-60)},{transform:'translate(0px,-150px) rotate(0deg) scale(1.3,.1)',offset:.35},{transform:tr(0,-160,0,1.3),offset:.5},{transform:'translate(0px,-140px) scale(1.2,.1)',offset:.65},{transform:tr(e.dx,e.dy-40)}],420,e.d-60);return 330},i:e=>{e.choc('b',O,.9);e.eclats('b',S.or,5,42)}},
  {v:e=>{e.signe('a',S.de,640,e.d*.3,-118);return 80},i:e=>{e.monte('b',cartes,4,64,850);e.anneau('b','#ff8aac',50)}},
  {v:e=>e.vole(cartes[1],{t:220,arc:4,spin:720}),i:e=>{e.coupe('b','#fff');e.eclats('b',S.eclat('#ff8aac'),5)}},
  {v:e=>{let r;for(let i=0;i<3;i++)r=e.vole(cartes[i],{t:240,arc:-20+i*24,spin:600,q:e.d+i*45});return r},i:e=>{e.choc('b','#ff8aac',.9);e.signe('b',mot('?','#fff',36),640)}},
  {v:e=>{for(let i=0;i<2;i++)e.eclats('a',cartes,6,48+i*18,560,e.d*.4+i*60);return 0},i:e=>e.eclats('b',cartes,8,56,560)},
  {v:e=>{for(let i=0;i<3;i++)e.p('a',G([S.or,S.de,S.etoile(O)][i],1.1),[{transform:tr(-34+i*34,-190,0,.4)},{transform:tr(-34+i*34,-128,0,1.15),offset:.4},{transform:tr(-34+i*34,-128,0,1),offset:.8},{transform:tr(-34+i*34,-128,0,.1)}],560,e.d-250+i*70);return 260},i:e=>{e.signe('b',mot('JACKPOT !','#ffd84d',26),950,0,-116);for(let i=0;i<10;i++)e.tombe('b',S.or,420,i*45,-20+i%5*10,-240,i*60,-20+i%4*6);e.eclats('b',S.or,8,60,700,200)}}],
 10:[melee(0,0,e=>{e.eclats('b',S.eclat('#dfe6f2'),5);e.coupe('b','#fff',150,1.15,260,190);e.eclats('b',S.eclat('#ff9a5c'),6,50,420,210)}),
  {v:e=>e.chaine(S.grappin,'#c9a06a'),i:e=>e.choc('b','#cfd8e6',.8)},
  {v:e=>{e.p('a',G(vague,1,0).replace('scale(1)',`scale(${e.dir},1)`),[{transform:tr(e.dx*.1,e.dy*.1+4,0,.4)},{transform:tr(e.dx*.6,e.dy*.6+4,0,1.2),offset:.6},{transform:tr(e.dx,e.dy+4,0,1.3)}],330,e.d);return 310},i:e=>{e.eclats('b',S.goutte('#58c4ff'),10,60,600);e.anneau('b','#58c4ff',58)}},
  {v:e=>{e.p('a',`<path d="M0 -300Q${e.dx*.5} -60 0 -46" fill="none" stroke="#c9a06a" stroke-width="4"/>`,[{opacity:.9},{opacity:0}],420,e.d);return 0},i:e=>{e.anneau('b','#ffe4b0',54);e.nuage('b','#ddcdb6',6,440,0,34,-2);e.signe('b',mot('À L’ABORDAGE !','#ffd84d',19),800,0,-116)}},
  {v:e=>{const o=[e.a[0]+48*e.dir,e.a[1]-60];e.p(o,S.eclat('#fff6c8'),[{transform:tr(0,0,0,.4)},{transform:tr(0,0,40,1.5)},{transform:tr(0,0,60,.3),opacity:0}],170,e.d);return e.vole(HAMECON,{t:e.volant(),arc:4})},
   i:e=>{e.choc('b',O,.95);e.eclats('b',S.eclat('#dfe6f2'),5);const t0=e.volant()+448,q=90,t=1400*.84-t0-q,X=e.dx-48*e.dir,Y=e.dy+18,r=e.ang;         // puis il revient se remettre sur le bras
    e.p('b',HAMECON,[0,1,2,3,4,5,6].map(i=>{const k=i/6;return{transform:tr(-X*k,-40+(-Y-4)*k-26*4*k*(1-k)*.5,r+360*k*e.dir*(k<1?1:1),1)}}),t,q);
    e.p('a',S.eclat('#fff6c8'),[{transform:tr(48*e.dir,-60,0,.3)},{transform:tr(48*e.dir,-60,40,1.5)},{transform:tr(48*e.dir,-60,60,.3),opacity:0}],200,q+t-20)}},
  {v:e=>{e.anneau('b','#3aa8e8',60,420,e.d);return 200},i:e=>{for(let i=0;i<3;i++)e.p('b',`<g transform="scale(1 .5)"><path d="M0 0C14 -14 34 4 22 24C4 46 -36 34 -40 2C-42 -36 6 -58 42 -38" fill="none" stroke="#2b1b2e" stroke-width="12" stroke-linecap="round"/><path d="M0 0C14 -14 34 4 22 24C4 46 -36 34 -40 2C-42 -36 6 -58 42 -38" fill="none" stroke="#5cc8ff" stroke-width="6" stroke-linecap="round"/></g>`,[{transform:tr(0,-i*22,0,.4+.1*i)},{transform:tr(0,-i*22,0,1.4-.2*i),offset:.5},{transform:tr(0,-i*26,0,.3),opacity:0}],780,i*70);e.partout((z,i)=>e.eclats(z,S.goutte('#58c4ff'),6,46,600,i*50))}}],
 11:[{v:e=>e.vole(G(S.goutte('#a8ec3a'),1.35,-90),{t:250,arc:22}),i:e=>{e.eclats('b',S.goutte('#a8ec3a'),8,44);e.p('b','<path d="M-36 2Q-30 -14 -10 -8Q4 -20 18 -7Q40 -8 34 5Q18 17 0 12Q-26 16 -36 2Z" fill="#a8ec3a" stroke="#2b1b2e" stroke-width="2.5"/>',[{transform:'scale(.2)'},{transform:'scale(1)',offset:.3},{transform:'scale(1.05)',opacity:0}],900)}},
  {v:e=>e.vole(G(S.fiole('#9c4ad8'),1.1),{t:270,arc:34,spin:500,oriente:0}),i:e=>{e.nuage('b','#a45be0',6,700);e.signe('b',S.crane,850,80);e.monte('b',S.bulle('#b87af0'),4,50,800,150)}},
  {v:e=>e.vole(G(S.fiole('#7fe3ff'),1.1),{t:290,arc:30,oriente:0}),i:e=>{e.monte('b',[S.bulle('#bff4ff'),S.croix('#bfffb0')],7,66,850);e.anneau('b','#bff4ff',52,560)}},
  {v:e=>e.vole(G(S.fiole('#d6e86a'),1.1),{t:270,arc:40,spin:600,oriente:0}),i:e=>e.partout((z,i)=>e.nuage(z,['#d8ec8a','#b9d95a'][i%2],7,900,i*60,36,-22))},
  {v:e=>e.vole(G(S.fiole('#ff6fae'),1.2),{t:300,arc:34,oriente:0}),i:e=>{e.monte('b',S.coeur('#ff7db4'),6,74,900);e.orbite('b',S.eclat('#fff'),4,40,800)}},
  {v:e=>e.vole(G(S.fiole('#5ad05a'),1.25),{t:230,arc:20,spin:360,oriente:0}),i:e=>{e.choc('b','#b8ff4a',1.35,380);e.eclats('b',[S.goutte('#7fe03a'),D('M-6 6L0 -9 7 5Z','#dffcff')],10,62,600);e.nuage('b','#9fd86a',4,560,80)}}],
 12:[{v:e=>e.vole(G(S.note('#ffd84d'),1.15),{t:260,arc:20,oriente:0}),i:e=>{e.choc('b',O,.85);e.eclats('b',S.note('#ff9d5c'),4)}},
  {v:e=>{let r;for(let i=0;i<4;i++)r=e.vole(S.note([O,'#ff8aac',B,F][i]),{t:320,arc:10+i*18,q:e.d+i*60,oriente:0});return r},i:e=>{e.orbite('b',[O,'#ff8aac',B,F].map(S.note),4,42,950,0,-50);e.signe('b',D('M-12 4L0 -14 12 4H5V16H-5V4Z','#ff8d3c'),850)}},
  {v:()=>40,i:e=>{for(let i=0;i<4;i++)e.p('b',`<path d="M-30 0H30" stroke="${i%2?'#fff':B}" stroke-width="5" stroke-linecap="round"/>`,[{transform:tr(50,-10-i*20,0,.3)},{transform:tr(-20,-10-i*20,0,1.1)},{transform:tr(-60,-10-i*20,0,.2),opacity:0}],360,i*60);e.monte('b',S.note(B),4,66,650)}},
  {v:e=>e.vole(G(S.lune,.9),{t:340,arc:34,oriente:0}),i:e=>{for(let i=0;i<3;i++)e.p('b',G(S.z('#cfe6ff'),.7+i*.25),[{transform:tr(8,-60,0,.3),opacity:0},{transform:tr(20+i*8,-92-i*8,12),offset:.4},{transform:tr(34+i*10,-130-i*8,20),opacity:0}],950,i*180);e.monte('b',S.coeur('#ffb0c8'),4,60,900)}},
  {v:e=>e.ondes('#ff6a8a',4,300),i:e=>{e.eclats('b',[G(S.note('#6b4a7a'),1.1),S.eclair('#ff6a8a')],8,56,560);e.signe('b',mot('COUAC !','#ff8aac'),650,0,-106)}},
  {v:e=>{e.orbite('a',[O,'#ff8aac',B,F].map(S.note),6,54,620,e.d-240,-60);return 260},i:e=>e.partout((z,i)=>{e.eclats(z,[O,'#ff8aac',B,F].map(S.note),6,50,700,i*50);e.anneau(z,[O,'#ff8aac',B,F][i%4],52,520,i*50);if(!i)e.signe(z,mot('BRAVO !','#ffd84d'),850,0,-112)})}],
 13:[melee(0,0,e=>{e.choc('b','#ff9a5c',1.25,360,40);e.eclats('b',S.eclat('#ff9a5c'),7,52)}),
  {v:e=>{e.signe('a',mot('GRRR !','#ff5a4a',22),620,e.d*.25,-122);return 0},i:e=>{e.choc('b',R,1.3,400,50);e.choc('b',O,.8,320,130);e.eclats('b',S.eclat('#ff9a5c'),9,64,560);e.p('b',D('M-46 2L-20 -5 -8 5 6 -7 20 4 46 -3 18 12 4 6 -10 15 -22 5Z','#3a2430'),[{transform:'scale(.1)'},{transform:'scale(1)',offset:.25},{opacity:0}],720,40)}},
  {v:e=>{e.nuage('a','#d9b999',6,440,e.d*.4,30,-4);return 0},i:e=>{e.nuage('b','#d9b999',7,460,0,36,-2);e.choc('b','#ff8d5c',.8)}},
  {v:e=>e.chaine(S.crochet,'#8d8fa3'),i:e=>e.choc('b','#ff8d5c',.85)},
  {v:e=>{for(let i=0;i<3;i++)e.anneau('a','#ff8d3c',56+i*14,480,e.d+i*100,-44);e.signe('a',mot('GRAAAH !','#ff6a3c',28),900,e.d,-128);return 200},i:e=>{e.monte('b',S.flamme,5,66,750);e.signe('b',D('M-12 4L0 -14 12 4H5V16H-5V4Z','#ff5e3a'),800,100)}},
  {v:()=>30,i:e=>{e.coupe('b','#fff',55,1.8,340);e.choc('b','#ff5e3a',1.5,420,60);e.p('b',D('M-46 2L-20 -5 -8 5 6 -7 20 4 46 -3 18 12 4 6 -10 15 -22 5Z','#3a2430'),[{transform:'scale(.1)'},{transform:'scale(1.1)',offset:.25},{opacity:0}],800,60);e.eclats('b',G(S.rocher,.4),7,62,600,60)}}],
 14:[{v:e=>{e.nuage('a','#cfc8c0',4,440,e.d,18,-40);let r;for(let i=0;i<2;i++)r=e.vole(G(S.boulet,.75),{t:210,arc:12,q:e.d+i*70});return r},i:e=>{e.choc('b','#ffb14a',1.1);e.nuage('b','#cfc8c0',4,460)}},
  {v:e=>{e.nuage('a','#cfc8c0',5,480,e.d,20,-40);return e.vole(G(S.boulet,1.1),{t:180,arc:4})},i:e=>{e.choc('b','#ff7a3c',1.45,400);e.eclats('b',D('M-7 7L-3 -9 8 -4Z','#c9d4ea'),8,58,560)}},
  {v:e=>{e.nuage('a','#cfc8c0',5,480,e.d,20,-70);const t=e.vole(G(S.boulet,1.1),{t:420,arc:150,h:-70,h2:-16});return t},i:e=>{e.choc('b','#ff9a35',1.5,420);e.partout((z,i)=>{e.anneau(z,'#ffb35a',50,440,i*40);e.nuage(z,'#8d8380',3,560,i*40)})}},
  {v:e=>{e.nuage('a','#cfc8c0',7,520,e.d,24,-40);return e.ondes('#ffb35a',3,230)},i:e=>{e.choc('b','#ffb35a',1.2);e.signe('b',mot('BOUM !','#ffb35a'),620,0,-104)}},
  {v:e=>{e.chemin('<path d="M-50 0H0" stroke="#7dff6a" stroke-width="3" stroke-dasharray="7 6"/>',0,{t:260,arc:0,q:e.d-120});return 120},i:e=>{e.signe('b',S.cible('#8dff5c'),1000,0,-44,1.35);e.signe('b',mot('BIP','#b8ff9c',18),700,200,-108)}},
  {v:e=>{e.nuage('a','#cfc8c0',7,560,e.d,26,-70);e.partout(z=>e.p(z,'<ellipse rx="42" ry="20" fill="#2b1040" opacity=".4"/>',[{transform:'scale(.1)'},{transform:'scale(1)'}],520,e.d));return e.vole(G(S.boulet+'<path d="M4 -11q6 -8 12 -5" stroke="#2b1b2e" stroke-width="3" fill="none"/><circle cx="17" cy="-16" r="5" fill="#ffb14a"/>',1.35),{t:540,arc:210,h:-70,h2:-14,spin:420,oriente:0})},i:e=>{e.choc('b','#ff5e2a',2.3,560);e.choc('b','#ffd84d',1.4,460,90);e.partout((z,i)=>{e.anneau(z,'#ff7a22',56,520,i*45);e.nuage(z,'#6b5f60',6,820,60+i*30,42,-20);e.eclats(z,S.flamme,4,44,560,i*40)})}}],
 15:[{v:e=>e.rayon('#39b8ff',16),i:e=>{e.choc('b','#8fe0ff',1.05);e.eclats('b',S.eclat('#8fe0ff'),7)}},
  {v:e=>{e.signe('a',S.oeil('#5a7dff'),680,e.d*.5,-122,1.1);return 220},i:e=>{e.p('b',G(S.oeil('#5a7dff'),1.3),[{transform:'translate(0px,-108px) scale(1,.05)'},{transform:'translate(0px,-108px) scale(1.1,1.1)',offset:.3},{transform:'translate(0px,-108px) scale(1,1)',offset:.7},{transform:'translate(0px,-108px) scale(1,.05)',opacity:0}],900);e.monte('b',S.etoile('#cbb8ff'),5,64,850)}},
  {v:e=>{for(let i=0;i<3;i++)e.p('a',`<rect x="-12" y="-18" width="24" height="36" rx="3" fill="#4a3f9c" ${T}/><path d="M0 -9L3 -2 9 0 3 2 0 9 -3 2 -9 0 -3 -2Z" fill="#ffe27a"/>`,[{transform:tr(0,-60,0,.2)},{transform:tr(-34+i*34,-122,-14+i*14),offset:.45},{transform:tr(-34+i*34,-122,-14+i*14),offset:.8},{transform:tr(e.dx,e.dy-50,0,.3),opacity:.4}],620,e.d-300+i*50);return 300},i:e=>{e.orbite('b',S.etoile('#ffe27a'),4,42,800);e.anneau('b','#cbb8ff',52)}},
  {v:e=>{e.p('b','<path d="M-20 -330L-46 6Q0 24 46 6L20 -330Z" fill="#fff3b0" opacity=".55"/>',[{opacity:0},{opacity:1},{opacity:1},{opacity:0}],900,e.d-150);return 200},i:e=>{e.dome('b','#fff0a8',S.soleil,900);e.monte('b',S.plume('#fff'),4,60,900)}},
  {v:e=>e.vole(S.etoile('#8fd0ff'),{t:240,arc:30,spin:360}),i:e=>{e.signe('b',G(D('M0 -20L5 -6 20 -6 8 3 12 18 0 9 -12 18 -8 3 -20 -6 -5 -6Z','#8fd0ff')+'<circle r="4" fill="#fff"/>',1.4),1000,0,-46);e.anneau('b','#8fd0ff',50,620)}},
  {v:e=>{e.p('b',G(S.soleil,1.5),[{transform:tr(0,-260,0,.2)},{transform:tr(0,-170,90,1.2),offset:.6},{transform:tr(0,-60,180,.8)}],420,e.d);return 400},i:e=>{e.p('b','<path d="M-26 -330L-54 8Q0 28 54 8L26 -330Z" fill="#fff3b0" opacity=".6"/>',[{opacity:1},{opacity:1},{opacity:0}],900);e.eclats('b',S.etoile('#ffe27a'),9,64,800);e.monte('b',[S.etoile('#fff0a8'),S.coeur('#ff9dc0')],6,80,950,100);e.anneau('b','#fff0a8',64,620)}}],
 };
 const depart=(role,n)=>{const f=FICHES[role].sorts[n];return f.ms*f.depart};
 return {
  // Coups au contact : le personnage va jusqu'à sa cible.
  CONTACT:['frappe','lourd','double','estoc','assene','furie','poing','croche'],
  // Part du trajet parcourue vers une cible à la distance L ; les longues armes restent plus loin.
  elan:(role,L)=>Math.max(.12,1-({1:100,13:98,7:86,10:78}[role]||66)/L),
  // Premier temps : rend le moment (en ms depuis le début du geste) où le sort touche.
  part(c){const d=depart(c.role,c.n),e=outils({decal:0,...c,d});e.lueur();return d+(SORTS[c.role][c.n].v(e)||0)},
  arrive(c){SORTS[c.role][c.n].i(outils({decal:0,...c,d:0}))},
  // Étoiles qui tournent autour de la tête d'un K.-O.
  ko(c){const dos=[1,7,10,13,14].includes(c.role),a=dos?[c.a[0]-44*c.dir,c.a[1]]:[c.a[0]+8*c.dir,c.a[1]];outils({decal:0,d:0,...c,a,b:a}).orbite('a',G(S.etoile(O),.75),3,26,1300,c.q??500,dos?-66:-84,2)},
  nombre:r=>SORTS[r].length,
 };
})();
