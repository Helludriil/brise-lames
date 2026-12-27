// Visual timeline. Combat has already resolved when the presentation starts.
const FX=(()=>{
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms/actionRate));
 const shift=(x,y)=>'translate('+x+'px,'+y+'px)';
 const tint=['#ffda79','#fff6bf','#a5ff77','#ff813f','#fa4e8d','#bb9bff','#bb9bff','#ffdb83','#80ebff','#ff8aac','#5ad0ff','#b4fa52','#ffd768','#ff5e3a','#ffc082','#edaaff'];
 function piece(p,markup,frames,duration,delay=0){
  const [X,Y]=xy(p),layer=$('arena');
  layer.insertAdjacentHTML('beforeend','<g pointer-events="none" transform="translate('+X+' '+Y+')"><g>'+markup+'</g></g>');
  const wrap=layer.lastElementChild;
  const anim=wrap.firstChild.animate(frames,{duration:duration/actionRate,delay:delay/actionRate,fill:'both',easing:'ease-out'});
  anim.onfinish=()=>wrap.remove();
 }
 // Pose un dessin d'effet, invisible jusqu'à son départ.
 function poser(x,y,markup,frames,duration,delay){
  $('arena').insertAdjacentHTML('beforeend','<g pointer-events="none" transform="translate('+x+' '+y+')"><g style="opacity:0">'+markup+'</g></g>');
  const wrap=$('arena').lastElementChild;
  wrap.firstChild.animate(frames,{duration:duration/actionRate,delay:Math.max(0,delay)/actionRate,easing:'linear'}).onfinish=()=>wrap.remove();
 }
 let dernier=null;                                   // sort en cours, pour jouer son arrivée après la mise à jour du plateau
 // Sort d'un personnage animé : son geste, ce qui part, puis le moment où cela touche.
 async function lance(old,u,n,p,hit){
  const A=xy(u.p),B=xy(p),k=hit.effect,dir=Math.sign(B[0]-A[0])||(u.team?-1:1),f=Anime.sort(u,n,dir,actionRate);
  dernier={role:u.role,n,a:A,b:B,dir,dist:Combat.dist(u.p,p),zone:(hit.zone||[]).map(xy),poser};
  const touche=Effets.part(dernier);
  if(f.geste==='passe'){await wait(f.ms*.5);return}  // il a disparu : le plateau le replace, puis il reparaît
  if(k==='jump'){await wait(f.ms*.2);move(u,[p],true);await wait(420);return}
  const long=Math.hypot(B[0]-A[0],B[1]-A[1])||1;
  if(hit.delta<0&&(Effets.CONTACT.includes(f.geste)||f.geste==='tourne'&&dernier.dist===1)){       // il va au contact, même à deux cases
   const q=Effets.elan(u.role,long),x=(B[0]-A[0])*q,y=(B[1]-A[1])*q;
   $('unit'+u.id)?.animate([{transform:shift(0,0)},{transform:shift(-x*.3,-y*.3),offset:f.depart*.7},{transform:shift(x,y),offset:f.depart},{transform:shift(x,y),offset:Math.min(.9,f.depart+.2)},{transform:shift(0,0)}],{duration:f.ms/actionRate});
  }
  await wait(touche);
  if(hit.dest!==p&&hit.v){move(old.units[hit.v.id],[hit.dest],false,true);await wait(170)}
 }
 function burst(p,c,leaves=false){
  piece(p,`<ellipse rx="51" ry="25" fill="none" stroke="${c}" stroke-width="5"/><ellipse rx="40" ry="19" fill="${c}" fill-opacity=".26"/>`,[{transform:'scale(.15)',opacity:1},{transform:'scale(1.35)',opacity:0}],440);
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6,dx=52*Math.cos(angle),dy=30*Math.sin(angle);
   piece(p,leaves?`<path fill="${i%2?c:'#faffba'}" d="M-4 3Q-10 -10 6 -12Q11 -2 -4 3"/>`:`<path fill="${i%2?c:'#fff8cb'}" d="M0 -10L3 -2 7 0 2 2 0 10 -2 2 -7 0 -3 -2Z"/>`,
   [{transform:shift(0,-24)+' scale(.2)'},{transform:shift(dx,dy-46)+' rotate('+i*43+'deg)',opacity:1,offset:.55},{transform:shift(dx*1.25,dy-72)+' rotate(250deg) scale(.3)',opacity:0}],435+i*13,i%3*35);
  }
 }
 function sigil(p,c){
  const rune='<circle r="42" stroke-width="2"/><circle r="52"/><path d="M0 -46L40 23H-40ZM0 46L40 -23H-40Z"/>';
  piece(p,`<g transform="scale(1 .52)" stroke="${c}" stroke-width="3" fill="none">${rune}</g>`,
    [{transform:'scale(.25)',opacity:0},{transform:'scale(1.3)',opacity:1,offset:.4},{transform:shift(0,-50)+' scale(.9)',opacity:0}],650);
  for(let i=0;i<7;i++){
   const x=42*Math.sin(i*2),y=18*Math.cos(i*2);
   piece(p,`<path d="M0 0L-3 -28 0 -80 3 -28Z" fill="${c}"/>`,
    [{transform:shift(x,y)+' scaleY(.1)',opacity:0},{transform:shift(x,y),opacity:.85},{transform:shift(x,y-48)+' scaleY(.4)',opacity:0}],480,35*i);
  }
 }
 function grove(p,heal){
  for(let i=-1;i<=1;i++){
   const dx=i*31;
   const stem=`<path d="M0 0Q-16 -23 2 -41T0 -85" stroke="#bcff88" stroke-width="5" fill="none"/>
   <path fill="#66d765" stroke="#d8ff88" stroke-width="2" d="M-5 -14Q-31 -14 -26 -35Q-5 -35 -5 -14M1 -40Q27 -43 23 -62Q-1 -60 1 -40"/>`;
   piece(p,stem,[{transform:shift(dx,0)+' scaleY(.02)'},{transform:shift(dx,0)+' scaleY(1)',opacity:1,offset:.54},{transform:shift(dx,-24)+' scaleY(.65)',opacity:0}],640,Math.abs(i)*85);
   if(heal)piece(p,'<path fill="#dcff9d" stroke="#438f64" stroke-width="2" d="M-4 -14H4V-4H14V4H4V14H-4V4H-14V-4H-4Z"/>',
    [{transform:shift(dx,-36)+' scale(.1)'},{transform:shift(dx,-76),opacity:1},{transform:shift(dx,-124),opacity:0}],670,(i+1)*105);
  }
 }
 function jaws(p){
  for(const side of [-1,1])piece(p,'<path d="M-22 12L-17 -23L-6 2L5 -32L13 0L23 -14L23 10Z" fill="#e24f77" stroke="#ffdfaa" stroke-width="3"/>',
   [{transform:shift(38*side,0)+' rotate('+side*36+'deg)'},{transform:shift(side*12,-20),opacity:1,offset:.4},{transform:shift(0,-43)+' scale(.7)',opacity:0}],440);
 }
 function missile(from,to,c,arrow=false){
  const [X,Y]=xy(from),[x2,y2]=xy(to),dx=x2-X,dy=y2-Y;
  const angle=' rotate('+Math.atan2(dy,dx)+'rad)';
  const frames=[shift(0,-38)+angle,shift(dx/2,dy/2-61)+angle,shift(dx,dy-32)+angle];
  for(let i=0;i<6;i++)piece(from,i===0&&arrow?'<path stroke="#fff4b4" stroke-width="4" d="M-38 0H0M-12 -7L0 0 -12 7"/>':`<circle r="${10-i}" fill="${c}"/><circle r="${6-i}" fill="white"/>`,
   frames.map(transform=>({transform,opacity:1-i*.15})),245,i*12);
 }
 function pose(u,p,melee){
  const node=$('unit'+u.id)?.querySelector('.body');
  if(!node)return;
  const [X,Y]=xy(u.p),[A,B]=xy(p),dir=Math.sign(A-X)||(u.team?-1:1);
  
  node.classList.add('attacking');
  const face='scaleX('+(dir===(u.team?-1:1)?1:-1)+')';
  const hit=melee ? .47 : .09;
  node.animate([{transform:face},{offset:.24,transform:shift(-dir*9,2)+' rotate('+(-dir*12)+'deg) '+face},
   {offset:.57,transform:shift((A-X)*hit,(B-Y)*hit-7)+' rotate('+dir*7+'deg) '+face},
   {transform:face}],{duration:(melee?235:355)/actionRate,fill:'forwards'});
 }
 function reaction(u,prev,actor,damage){

  const face=Math.sign(xy(actor.p)[0]-xy(u.p)[0])||(u.team?-1:1);      // il regarde celui qui le frappe
  if(!u.hp&&prev&&Anime.a(u)){
   Anime.joue(u,'ko',1700/actionRate,face,actionRate);
   piece(u.p,'<g transform="scale(1.29)">'+Anime.dessin(prev)+'</g>',[{opacity:1},{opacity:1,offset:.7},{opacity:0}],1500);
   Effets.ko({role:u.role,dir:face,a:xy(u.p),poser});
  }else if(!u.hp){
   piece(u.p,'<g transform="scale(1.16)">'+bot(prev)+'</g>',[
    {transform:'translateY(0)'},{transform:'translateY(-21px) rotate(13deg)',offset:.28},
    {transform:'translateY(1px) rotate(-65deg) scale(.7)',opacity:.78,offset:.7},
    {transform:'translateY(-24px) rotate(-80deg) scale(.16)',opacity:0}],490);
  }
  if(!u.hp){
   piece(u.p,'<path fill="#fff5ce" stroke="#483544" stroke-width="2" d="M-20 1V-27a20 20 0 1 1 40 0V1L10 -6 0 1 -10 -6Z"/><path stroke="#412843" stroke-width="4" d="M-11 -29l6 7m0 -7 -6 7m15 -7 6 7m0 -7 -6 7"/>',
    [{transform:shift(0,-32),opacity:0},{transform:shift(0,-61),opacity:1,offset:.38},{transform:shift(5,-125),opacity:0}],930,Anime.a(u)?850:220);
   return;
  }
  const b=$('unit'+u.id)?.querySelector('.body');
  if(!b)return;
  if(!prev){
   b.animate([{transform:'scale(.1)',opacity:0},{transform:'translateY(-20px) scale(1.06)',offset:.6},{transform:'none'}],380/actionRate);return;
  }
  if(!damage)return;
  if(Anime.a(u)){Anime.joue(u,'touche',Anime.TOUCHE/actionRate,face,actionRate);b.animate([{filter:'brightness(2)'},{filter:'none'}],220/actionRate);return}
  const dx=Math.sign(xy(u.p)[0]-xy(actor.p)[0])||(u.team?1:-1);
  b.animate([{transform:'none',filter:'brightness(2)'},{transform:shift(dx*13,-7)+' rotate('+dx*14+'deg)',offset:.26},{transform:shift(-dx*3,1)+' rotate('+(-dx*4)+'deg)',offset:.71},{transform:'none',filter:'none'}],300/actionRate);
 }
 function move(u,path,jump,pousse=false){
  const [X,Y]=xy(u.p),frames=[{transform:shift(0,0)}];
  let prev=[X,Y];
  const body=$('unit'+u.id)?.querySelector('.body');
  const marche=Anime.a(u)&&!jump&&!pousse,pas=marche?Anime.PAS:145;
  if(marche){const fin=xy(path.at(-1))[0];Anime.joue(u,'marche',pas*path.length/actionRate,Math.sign(fin-X)||(u.team?-1:1),actionRate)}
  if(body&&!jump&&!marche&&!pousse)body.animate([{transform:'rotate(-5deg)'},{transform:'rotate(6deg)'},{transform:'rotate(-5deg)'}],{iterations:path.length,duration:145/actionRate});
  for(const p of path){
   const [a,b]=xy(p);
   frames.push({transform:shift((prev[0]+a)/2-X,(prev[1]+b)/2-Y-(jump?87:marche?0:12))+' rotate('+(marche?0:a>X?6:-6)+'deg)'},{transform:shift(a-X,b-Y)});
   if(!jump)piece(p,'<path d="M-22 0q20 13 44 0" fill="none" stroke="'+(flow(s,p)?'#9effff':'#ffe1a3')+'" stroke-width="4" stroke-linecap="round"/>',[{opacity:.9,transform:'scale(.45)'},{opacity:0,transform:'scale(1.65) translateY(-4px)'}],225,pas*(frames.length-1)/2-36);
   prev=[a,b];
  }
  for(const id of ['unit','tag'])$(id+u.id)?.animate(frames,{duration:(jump?420:pas*path.length)/actionRate,fill:'forwards'});
 }
 async function run(old,n,p,hit,path){
  const u=old.units[old.i],k=hit?.effect,c=tint[u.role];
  dernier=null;
  if(typeof n==='number'&&hit&&Anime.a(u)){await lance(old,u,n,p,hit);return}
  if(k==='relay'){
   sigil(u.p,c);sigil(p,c);
   move(u,[p],true);move(old.units[hit.v.id],[u.p],true);
   await wait(420);return;
  }
  if(k==='blink'){
   sigil(u.p,c);sigil(p,c);
   for(const id of ['unit','tag'])$(id+u.id)?.animate([{opacity:1},{opacity:0,transform:'scale(.25)'}],180/actionRate);
   await wait(185);return;
  }
  if(n==='move'||k==='jump'){
   const route=path||[p];
   if(k)burst(u.p,c);
   move(u,route,k);
   await wait(k?420:(Anime.a(u)?Anime.PAS:145)*route.length);
  }else if(n==='end'){
   for(const action of s.petMoves){
    const pet=old.units[action.id],type=Combat.species(pet),origin=action.path.at(-1)??action.origin;
    if(action.path.length){
     Son.fx('pas',.45,pet.kind===7?.82:1.18);
     move(pet,action.path,false);
     await wait(145*action.path.length);
    }
    if(action.target!=null){
     $('hint').textContent=type.name+' · '+type.attack;
     if(pet.kind===1){$('unit'+pet.id)?.querySelector('.body')?.classList.add('attacking');missile(origin,action.target,tint[6])}
     else{
      const [x0,y0]=xy(origin),[x1,y1]=xy(action.target),[x2,y2]=xy(action.origin);
      const home=shift(x0-x2,y0-y2);
      $('tag'+pet.id)?.animate([{transform:home},{transform:shift(x0-x2+(x1-x0)*.62,y0-y2+(y1-y0)*.62-9)},{transform:home}],{duration:270/actionRate,fill:'forwards'});
      $('unit'+pet.id)?.animate([{transform:home},{transform:shift(x0-x2+(x1-x0)*.62,y0-y2+(y1-y0)*.62-9)},{transform:home}],{duration:270/actionRate,fill:'forwards'});
      burst(action.target,pet.kind===7?'#ffc770':'#9ae2ff');
     }
     await wait(275);
    }
   }
   let changed=false;
   for(const a of old.units){
    const dest=s.units[a.id].p;
    if(a.hp&&a.role!==6&&a.p!==dest){move(a,[dest],false);changed=true}
   }
   if(changed)await wait(150);

  }else{
   const melee=[1,4,7,10,13].includes(u.role)&&Combat.dist(u.p,p)===1&&hit.delta<0;
   pose(u,p,melee);
   await wait(105);
   if(k==='relay')sigil(hit.origin,c);
   if(u.role===5||k==='trap')sigil(p,c);
   if(u.role===2)sigil(u.p,c);
   if(melee){
    if(u.role===4)piece(p,'<path d="M40 -73Q32 -17 -44 -5Q15 -29 40 -73" fill="#ff89aa"/>',[{transform:'scale(.1)'},{transform:'scale(1.3)'},{opacity:0}],255,70);
    piece(p,'<path d="M-47 -78Q-33 -15 53 -12Q-28 -29 -47 -78" fill="#ffffdb" stroke="#ffce6b" stroke-width="3"/>',[{transform:'scale(.2)'},{transform:'scale(1.2)'},{opacity:0}],250);
    await wait(125);
   }else if(k==='area'){
    piece(p,'<path fill="#ff9931" d="M-18 0L0 -145 18 0Z"/><circle r="19" fill="#ffeca0"/>',[{transform:shift(0,-320)},{transform:shift(0,0)}],295);
    await wait(295);
   }else if(k==='trap'||k==='summon'||u.p===p){
    burst(p,c,u.role===2);await wait(235);
   }else{missile(u.p,p,c,u.role===0);await wait(265)}
   if(hit.dest!==p){move(old.units[hit.v.id],[hit.dest]);await wait(145)}
   if(k==='drain'&&hit.heal){missile(p,u.p,'#ef397c');await wait(260)}
  }
 }
 function after(u,p,hit,old){
  for(const a of s.units){
   const prev=old.units[a.id];
   if(!prev||prev.hp)reaction(a,prev,u,prev&&a.hp<prev.hp);
  }
  if(hit){
   const fait=dernier;dernier=null;
   if(fait){
    if(hit.dest!=null&&hit.effect!=='area')fait.b=xy(hit.dest);
    Effets.arrive(fait);
   }
   if(!fait)for(const tile of hit.zone||[hit.dest])burst(tile,tint[u.role],u.role===2);
   if(!fait&&u.role===2)grove(p,hit.delta>0);
   if(!fait&&(hit.effect==='relay'||hit.effect==='summon'||hit.effect==='jump'))sigil(p,tint[u.role]);
   if(!fait&&hit.effect==='burst')sigil(p,tint[u.role]);
   if(s.roll)piece(p,`<text fill="#fff6cb" text-anchor="middle" stroke="#321846" stroke-width="4" paint-order="stroke" font-size="22" font-weight="bold">${s.roll.effect==='dice'?(s.roll.high?'×2':'×½'):s.roll.high?'Chance !':'Revers'}</text>`,[{transform:shift(0,-95)},{transform:shift(0,-135),opacity:0}],1040);
   if(!fait&&(hit.effect==='shield'||hit.effect==='ward'||hit.effect==='fate'&&s.roll?.high))piece(p,'<ellipse cy="-36" rx="39" ry="46" stroke="#bdff8b" fill="#97ff71" fill-opacity=".26" stroke-width="3"/>',[{transform:'scale(.4)'},{transform:'scale(1)'},{opacity:0}],650);
  }
  s.events.forEach((e,i)=>{
   if(e.trap)jaws(e.p);
   if(e.trap||e.from!=null)burst(e.p,e.trap?tint[4]:tint[6]);
   const pos=s.units[e.id].p;
   piece(pos,`<text text-anchor="middle" fill="${e.delta>0?'#abff95':'#fff4cd'}" stroke="#372037" stroke-width="5" paint-order="stroke" font-size="27" font-weight="800">${e.delta>0?'+':''}${e.delta||'Bloqué'}</text>`,[{transform:shift(0,-58)},{transform:shift(0,-99),opacity:1,offset:.62},{transform:shift(0,-119),opacity:0}],820,i*90);
  });
 }
 return {run,after};
})();
