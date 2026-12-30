// Le relief dessiné suit les données du moteur. La grille de ciblage reste indépendante.
const Paysage=(()=>{
 const ink='#192a3d',top='M0 -30L59 0 0 30 -59 0Z';
 const path=(d,c='none',s='none',w=1,o=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" opacity="${o}"/>`;
 const line=(d,s,w=1,o=1)=>path(d,'none',s,w,o);
 const oval=(x,y,a,b,c,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 const group=(t,v)=>'<g transform="'+t+'">'+v+'</g>';
 const grad=(id,a,b)=>`<linearGradient id="${id}" x2=".22" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
 const paint=id=>'url(#'+id+')';
 const defs='<defs>'+grad('lagon','#69e3cb','#1394a7')+grad('bois','#ffdb84','#c07638')+grad('neige','#ffffff','#92dafa')+grad('glace','#66e4ff','#3262ac')+grad('braise','#feed74','#fc4718')+grad('basalte','#a28385','#46344b')+grad('cuivre','#ffd67d','#9c4920')+'</defs>';
 // Coordonnées locales sur une face verticale ou sur le plat du ponton.
 function flange(sign,body){return group('matrix('+sign+' -.5085 0 1 0 30)',body)}
 function planks(p){
  let b='';
  for(let j=0;j<4;j++){
   const h=j*14.75,pale=(p+j)%3===1;
   b+=path('M0 '+h+'h59v14.75H0Z',pale?'#e7a65a':paint('bois'),'#844528',1.45)
    +line('M1 '+(h+2)+'H57','#ffe7a0',1.8)
    +line('M7 '+(h+7)+'q10 -3 19 0t21 -1m-28 4h16','#954824',1.2,.65);
   if(j===p%4)b+=oval(35,h+7,4,2,'#9b532a')+oval(35,h+7,1.8,.8,'#ffdb87');
  }
  return group((Math.floor(p/18)+Math.floor(p%9/3))%2?'matrix(-1 .5085 1 .5085 0 -30)':'matrix(1 .5085 -1 .5085 0 -30)',b);
 }
 function barrel(){
  let b=oval(0,8,47,22,'#1c323d');
  b+=path('M-42 0Q-48 12 -42 22Q0 57 42 22Q48 12 42 0Z','#a14e26',ink,2.6);
  for(const x of [-36,-24,-9,8,23,36]){
   const h=Math.round(Math.sqrt(1-(x/42)**2)*20);
   b+=line('M'+x+' '+h+'v17','#5d3025',2);
  }
  b+=path('M-44 10C-43 38 43 38 44 10L43 17C36 44 -36 44 -43 17Z','#618591',ink,2)
    +line('M-40 16Q0 45 40 16','#b2ddd5',1.6)
    +oval(0,1,44,22,'#526776',ink,2.7)+oval(0,-1,41,20,'#f8bc5c','#ffe19d',2)
    +oval(0,-1,35,16,'#b76731','#693221',2)+oval(0,1,34,14,'#dc9140')
    +line('M-28 9L5 -13M-10 14L25 -10M10 14L31 0M-32 0L-14 -11','#844124',1.8)
    +line('M-28 7L4 -14M-9 12L24 -10','#ffc96d',1.6)
    +oval(-19,-3,4,2.5,'#613223','#ffd380',1);
  for(const x of [-34,0,34])b+=oval(x,x?25:32,2,1.6,'#ffe294',ink);
  return b;
 }
 const kegTop=barrel();
 function face(k,p,H,drop,sign){
  const dark=sign===1,sea=k===0,ice=k===1;
  let c=sea?(H?dark?'#6a3728':'#924a28':'#086878'):ice?(dark?'#2762a0':'#439ccb'):(dark?'#302638':'#52344a');
  let art=path('M0 0H59V'+drop+'H0Z',c,ink,1.8);
  if(sea&&H){
   art+=path('M0 0H59V7H0Z','#864328',ink,1.6)+line('M2 2H58','#ffb44d',2);
   if(drop>9)art+=line('M3 9L53 '+(drop-1),'#d3853b',3);
   for(const x of [3,49])art+=group('translate('+x+' 0)',path('M0 0H8V'+drop+'H0Z','#ad6330',ink,1.4)+line('M2 1V'+(drop-2),'#fbba5e',1.7)+line('M0 5H8M0 8H8','#3a2a27',1.6)+oval(4,3,1.6,1.4,'#ffde84'));
  }else if(sea){
   art+=line('M1 4q6 2 11 0t12 0m7 4h12m4 -4h9','#4de3d5',2);
  }else{
   const edge=ice?'#c2fffe':'#c08661';
   for(let j=0;j<4;j++){
    const x=j*14.7,h=drop*(.52+((p+j*17)%5)*.09);
    art+=path('M'+x+' 0l4 '+h+' 7 '+(drop-h)+' 3 -'+drop+'Z',ice?(j%2?'#80effb':'#9bcbff'):(j%2?'#966065':'#75526a'),'none',1,dark?.42:.72);
    art+=line('M'+x+' 1l4 '+(h*.8)+' -1 '+(drop-h*.8-2),ice?'#185083':'#261f32',1.3);
   }
   art+=path('M0 0H59V3L51 6 46 3 26 5 19 3 9 6 0 4Z',edge);
   if(ice)art+=path('M7 3L12 '+(drop*.85)+' 15 3M39 2L42 '+(drop*.68)+' 46 3','#e6ffff');
   else art+=line('M0 '+(drop-2)+'L23 '+(drop-4)+'l5 -3 6 3H58','#ff6b20',2);
  }
  return flange(sign,art);
 }
 function shore(p,wet){
  let b=path(top,paint('lagon'))+line('M-48 0q5 -5 11 -1t11 -1M9 13l14 -7m-2 -18l7 3M-14 17l8 3','#beffea',1.8,.8);
  if(wet)return b;
  const bank=p%3===0?'M-41 -1L-14 -16 0 -15 12 -19 44 0 33 8 21 9 4 20 -29 9Z':'M-43 1L-28 -9 -18 -9 0 -20 36 -5 41 2 10 18 -6 19 -16 13Z';
  b+=path(bank,'#e1ac68','#bffff0',5)+path(bank,'#eec176','#92744c',1.5)
    +group('translate(0 -3) scale(.93 .91)',path(bank,'#ffe0a2'))
    +line('M-21 -5l9 -3 7 2M8 11l9 -4','#cb8d50',1.6);
  if(p%2)b+=path('M17 0l-3 -9 6 6 6 -9 -2 9 9 -3 -9 7Z','#409467','#256455',1.2);
  else b+=oval(-22,3,5,2.8,'#c98b57')+oval(-23,2,4,2,'#fff2bf');
  return b;
 }
 function rock(k,p,H,wet){
  const ice=k===1;
  if(wet)return path(top,paint(ice?'glace':'braise'))+line('M-35 5l8 3m4 2l6 3M5 -17l12 6',ice?'#ceffff':'#ffee7c',2)+line('M-44 -1l12 -5 8 1 15 -7M-9 18l19 -10 8 2 23 -12',ice?'#b3ffff':'#fff79d',2.6);
  const base=ice?['#489ac6','#a2ddee','#efffff']:['#fa651c','#85565b','#d28a59'];
  let b=path(top,base[H]);
  const slab=H===2?'M-58 0L-34 -11 -25 -12 -17 -21 0 -29 29 -15 36 -14 58 0 42 6 34 13 7 23 0 29 -37 11Z':'M-55 1L-30 -12 -19 -15 -3 -27 20 -17 30 -15 54 -1 34 11 23 12 1 27 -32 10Z';
  b+=path(slab,ice?(H===0?'#84c9e6':paint('neige')):(H===2?'#b97d61':paint('basalte')),ice?'#efffff':H===0?'#ffc354':'#412b3a',2)
    +line('M-42 1L-13 13 -6 12 1 18 23 8',ice?'#fff':'#edd5ad',2,.52);
  b+=group('scale('+(p%2?1:-1)+' 1)',line('M-30 -13l12 10 -6 3 12 5M-18 -3l7 -4m33 20l-5 -8 12 -6',ice?'#4487b0':'#402735',1.6,.64)
    +line('M-27 -12l12 9 -6 3',ice?'#fff':'#ffb74b',1.3));
  if(!ice&&p%3===0)b+=line('M7 -21l-5 8 9 4 -8 7', '#ff9e38',2);
  return b;
 }
 // Une calotte jouable prolonge chaque groupe de rochers. Le centre reste libre pour le héros.
 function summit(k,p){
  const ice=k===1;
  const ledge='M-48 0L-35 -10 -14 -15 -3 -20 11 -18 27 -9 36 -9 46 0 30 8 19 9 10 16 -5 19 -31 8Z';
  let b=path('M-54 1L-44 -9 -27 -12 -17 -21 3 -24 27 -16 34 -9 49 -6 55 4 43 12 38 22 17 23 0 34 -9 30 -25 28 -37 18 -53 14Z',ice?'#4c94c9':'#522735',ink,2)
  +path('M-52 2L-46 11 -37 13 -34 4 -27 24 -14 26 -18 12 -5 20 -1 32 6 16 22 22 26 10 38 19 43 5Z',ice?'#90f3fc':'#c7512c')
  +path('M-37 10L-32 19 -27 6 -29 5M-22 8L-11 27 -9 12M10 15L13 24 23 6M30 7L38 15 39 3',ice?'#defdff':'#fe872d')
  +path(ledge,ice?'#f8ffff':'#e99355',ice?'#ecffff':'#ffc257',2)
  +group('scale(.84 .76)',path(ledge,ice?'#cbf3f5':'#895052'))
  +line('M-28 4l16 7 6 -1 4 4 11 -6M12 -11l7 6 7 -1',ice?'#fff':'#ffb461',2.2);
  if(!ice)b+=line('M-46 6l12 1 4 8 8 2 7 9M24 13l7 -4 5 2 12 -5','#ffdb4f',2.5);
  return group('scale('+(p%2?1:-1)+' 1)',b);
 }
 function bankDetail(k,p){
  if(k===1)return group('translate(-26 -2)',path('M-8 2L-6 -5 0 -11 4 -4 9 -6 12 2 6 5Z','#57c2ec','#2b749d',1.1)+path('M-6 -4L0 -10 1 3M5 -4L9 -6 7 2','#fff'));
  if(k===2)return group('translate(23 0)',path('M-9 4L-7 -4 1 -7 4 1 10 -1 12 5 7 6Z','#44293a',ink)+path('M-7 -4L1 -7 3 -2 -5 -1M4 1L10 -1 8 3','#f69b4c'));
  return group('translate(-21 -1)',oval(0,0,10,5,'#9b5429','#683d25',2)+oval(0,0,8,4,'none','#edc066',2)+oval(0,0,4,2,'none','#edc066',1.7)+line('M6 4l5 4 6 1','#774523',2));
 }
 function crag(k,p){
  const ice=k===1;
  function peak(x,y,w,h){
   return group('translate('+x+' '+y+') scale('+w+' '+h+')',
    path('M-25 -5L-18 -51 -4 -68 17 -54 24 -7 5 5Z',ice?'#2874ae':'#402738',ink,3)
    +path('M-24 -6L-18 -51 -4 -68 0 -43 4 3Z',ice?'#9dfbff':'#8c5056')
    +path('M-18 -51L-4 -68 17 -54 0 -42Z',ice?'#fff':'#eb9e63')
    +path('M0 -42L16 -54 8 -34 4 2Z',ice?'#60d4f7':'#643c4e')
    +line('M-15 -47L-19 -12M-11 -43L-14 -26',ice?'#fff':'#be8062',2.4)
    +line('M-7 -31L1 -24 -2 -17 10 -12',ice?'#d7ffff':'#ff8033',3));
  }
  let stack=peak(-16,-4,.79,p%3===0?.97:.66)+peak(9,-3,.96,p%4===0?.71:1.09)+peak(-7,10,.64,.5);
  if(p%3)stack+=peak(27,4,.4,.36);
  stack+=ice?path('M-34 2Q-22 -8 -16 0L-9 -4 5 7 19 3 28 11 8 15 -18 13Z','#eefeff','#75bcd7',1.2):line('M-28 1l14 5 12 -3 8 8 12 -5 5 2','#ffc045',2.8);
  return group('scale('+(p%2?1:-1)+' 1)',stack);
 }
 function obstruction(k,p){
  if(k===1)return '<image href="glace-tonneau.png" x="-31" y="-65" width="61" height="79"/>';
  if(k===2)return '<image href="faille-borne.png" x="-34" y="-60" width="68" height="70"/>';
  return '<image href="gue-tonneau.png" x="-32" y="-60" width="65" height="75.5"/>';
  return p%3===1?group('scale(.94)',path('M-29 -48L0 -62 29 -48V-9L0 6 -29 -9Z','#92452a',ink,3)
   +path('M-29 -48L0 -62 29 -48 0 -34Z','#ffb54e',ink,2.4)
   +path('M-29 -48L0 -34V6L-29 -9Z','#ca7537',ink,2)
   +line('M-25 -42L-5 -3M-25 -12L-4 -30M5 -31L24 -12M5 -2L25 -42',ink,7)
   +line('M-25 -42L-5 -3M-25 -12L-4 -30M5 -31L24 -12M5 -2L25 -42','#ffc163',4)
   +line('M-16 -54L11 -41M14 -54L-13 -41','#613727',3)):post;
 }
 const cache=new Map();
 function draw(s,depth,step){
  const k=s.map,map=Combat.maps[k],key=k+'-'+depth+'-'+step;
  if(cache.has(key))return cache.get(key);
  // Les trois arènes : plateau rendu dans Blender sur les mêmes cases, posé d'un seul bloc sous la grille.
  if(k<3){
   const b='<defs>'+tileOrder.map(p=>'<g id="land'+p+'"/>').join('')+'</defs><g transform="translate(0 -4) scale(1 '+depth+')"><image id="solDos" href="'+['gue','glace','faille'][k]+'-dos.png" x="-620" y="-420" width="1240" height="800"/></g>';
   cache.set(key,b);return b;
  }
  let b='<defs>';
  for(const p of tileOrder){
   const H=Combat.height(s,p),channel=map.channels.includes(x(p)),dock=k===0&&H>0;

   let t='',rim='';
   for(const sign of [-1,1]){
    const q=sign===1?(x(p)<8?p+1:-1):(y(p)<8?p+9:-1);
    const diff=q<0?H*step+13:(H-Combat.height(s,q))*step;
    if(diff>0){
     t+=face(k,p,H,diff,sign);
     rim+=flange(sign,line('M0 0H59',ink,3)+line('M2 -1H56',k===1?'#fff':k===2?'#ffae46':'#ffe796',1.8));
    }
   }
   t+=k===0?(dock?planks(p):shore(p,channel)):rock(k,p,H,channel);
   t+=path(top,'none',k===1?'#276592':ink,1.65,.5)+rim;
   if(dock){
    for(const sign of [-1,1]){
     const edge=sign===1?x(p)===8||!map.levels[p+1]:y(p)===8||!map.levels[p+9];
     if(edge)t+=flange(sign,oval(9,-3,3.8,3,'#462c2b',ink)+oval(9,-4,2,1.4,'#ffe490'));
    }
    if(H===2){
     const under=map.levels[p-1]===0&&map.levels[p+1]===0;
     t=group('translate(0 21)',face(k,p,1,under?21:8,-1)+face(k,p,1,under?21:8,1)+planks(p))+kegTop;
    }
   }
   if(k===1&&H>0&&p%4===0)t+=line('M-31 2l6 -9 5 6 8 -13','#fff',2,.95);
   if(k===2&&H===2)t+=path('M-39 1L0 -20 38 0 0 19Z','#825063','#f8c071',1.7,.67);
   if(H===2&&k===1&&!map.walls.includes(p))t+=summit(k,p);
   if(H===2&&k===2){
    // Le même plateau basaltique se poursuit chez les voisins de même niveau.
    t=faceRidge(t,p,map);
   }
   if(H===1&&!map.walls.includes(p)&&p%5===1)t+=bankDetail(k,p);
   b+='<g id="land'+p+'" stroke-linejoin="round" stroke-linecap="round">'+t+'</g>';
  }
  b=defs+b+'</defs>';
  cache.set(key,b);return b;
 }
 function faceRidge(art,p,map){
  art+=path(top,'#a7614c','#603146',1.8);
  art+=path('M-54 1L-16 -20 -6 -18 6 -23 37 -9 24 -4 42 3 19 14 2 14 -16 21Z','#b97c58','none',1,.6);
  for(const [sx,sy,offset] of [[1,1,1],[-1,1,9],[-1,-1,-1],[1,-1,-9]]){
   if(map.levels[p+offset]===2)continue;
   const seam=(p+offset)%3===0?'M0 29L18 20 24 11 31 14 41 6 50 6 59 0':'M0 29L6 21 24 17 26 11 49 6 59 0';
   art+=group('scale('+sx+' '+sy+')',line(seam,'#572b35',6)+line(seam,'#ff9348',3.6)+line(seam,'#ffdd76',1.5));
  }
  art+=group('scale('+(p%2?1:-1)+' 1)',line('M-33 -5l15 2 5 -4 7 2M29 5l-8 -3 -6 6 -7 2','#623b42',1.6)+line('M19 6l-4 5 -5 1','#f5b668',1.7));
  return art;
 }
 function name(s,p){
  const k=s.map,h=Combat.height(s,p);
  if(Combat.maps[k].walls.includes(p))return k===0?'Tonneau':k===1?'Tonneau enneigé':'Borne de basalte';
  if(Combat.maps[k].channels.includes(x(p)))return ['Chenal','Eau glacée','Coulée'][k];
  return [['Coquille','Dalle','Dalle haute'],['Coquille gelée','Dalle de glace','Dalle haute'],['Coquille brûlée','Dalle de coquille','Dalle haute']][k][h];
 }
 return {draw,obstruction,name};
})();
