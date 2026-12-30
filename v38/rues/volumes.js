// Victor • Brise-Lames • formes primaires, mètres du jeu. Avant de chaque façade vers +Z.
window.volumePort=function(T,id,enVille=false){
const g=new T.Group(),murs=0xeedebc,cal=0xfff0d7,bleu=0x38677a,tuile=0xc75c41,ocre=0xe9a453,vert=0x237e7c,socle=0xa98b72,eau=0x53babe,noir=0x293f4c,vert2=0x719269
const mats=new Map()
function mesh(geo,x,y,z,c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.93,flatShading:true,side:T.DoubleSide}));const o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const b=(x,y,z,w,h,d,c=murs)=>mesh(new T.BoxGeometry(w,h,d),x,y+h/2,z,c)
const cyl=(x,y,z,r,h,c,r2=r,n=12)=>mesh(new T.CylinderGeometry(r2,r,h,n),x,y+h/2,z,c)
const fruit=(x,y,z,w,h,d,c)=>{const a=mesh(new T.IcosahedronGeometry(1,0),x,y,z,c);a.scale.set(w,h,d);return a}
function toit(x,y,z,w,h,d,c=tuile){
 const f=new T.Shape();f.moveTo(-w/2,0);f.lineTo(0,h);f.lineTo(w/2,0);f.closePath()
 return mesh(new T.ExtrudeGeometry(f,{depth:d,bevelEnabled:false}),x,y,z-d/2,c)
}
function maison(x,y,z,w,h,d,c){b(x,y,z,w,h,d);toit(x,y+h,z,w+.45,w*.32,d+.42,c)}
const perron=(x,y,z,w,d,n,h=.26)=>{for(let k=0;k<n;k++)b(x,y,z+(k+.5)*d/n,w,h*(n-k),d/n+.008,cal)}
const front=(x,y,z,w,h,c=noir)=>b(x,y,z,w,h,.14,c)
const ombre=(x,y,z,w,d,c)=>{const t=b(x,y,z,w,.16,d,c);t.rotation.x=.18}
function puits(x,z){const r=mesh(new T.TorusGeometry(1.13,.2,6,16),x,.84,z,ocre);r.rotation.x=Math.PI/2;cyl(x,0,z,1.14,.83,socle);cyl(x,.82,z,.99,.02,noir)}
switch(String(id)){
case '2':
 b(0,-3.65,0,8,3.65,6,socle);maison(0,0,0,8,4.35,6,tuile);b(0,-3.46,4.3,8,3.21,2.6,socle)
 b(0,-.25,4.35,8.35,.25,2.7,murs);ombre(0,3.02,4,8.36,2.38,tuile)
 front(-1.85,0,3,1.64,2.62);front(1.9,1,3,2.8,1.41,vert)
 if(enVille)b(1.75,-.26,8.44,2.78,.25,5.6,murs);else perron(-1.8,-3.65,5.65,2.48,5.45,14,3.65/14)
 break
case '6':
 b(0,-4.4,0,7,4.4,6,socle);b(0,0,0,7,7.65,6,cal);toit(0,7.65,0,7.62,2.01,6.6,bleu)
 b(0,4.03,5.28,5.5,.38,4.56,ocre);b(0,4.4,7.45,5.5,.8,.23,tuile)
 for(let s of [-1,1]){b(s*2.65,4.4,5.28,.2,.8,4.5,tuile);b(s*2.65,0,3.19,.47,4.1,.38,socle)}
 front(0,4.4,3,3,2.54);front(0,0,3,2,2.98,vert)
 if(!enVille){b(0,-1.7,5.24,5.2,1.7,4.42,0xceba97);ombre(0,2.68,5.24,5.44,4.38,vert)}
 break
case '7':
 b(0,-3.4,0,5,3.18,4,socle);b(0,-.22,.55,5.48,.22,5.28,cal)
 b(0,0,-1.84,5,2.92,.32,murs);b(0,0,.92,3.95,.96,1.21,vert)
 for(let x of [-2.32,2.32])b(x,0,1.87,.21,2.6,.21,socle)
 ombre(0,2.93,.12,5.43,4.25,0x297ea2)
 if(enVille)b(-.85,-.26,6.13,2.48,.25,5.97,cal);else perron(0,-3.4,3.16,3,4.76,13,3.4/13)
 break
case '4':
 if(!enVille){cyl(-2.2,-1.8,0,4,1.8,socle);cyl(-2.2,0,0,2.97,11.8,murs,1.96);cyl(-2.2,11.78,0,2.5,.49,tuile);cyl(-2.2,12.25,0,1.59,2.34,ocre);cyl(-2.2,14.58,0,2,1.34,bleu,.06);front(-2.2,0,2.86,1.45,2.4);b(3,-1.78,1.6,6,1.78,4.2,socle);puits(4,1.8)}
 else{cyl(0,-3.8,0,2.02,3.765,socle);b(.4,-.37,2.92,2.46,.37,4.6,murs);puits(0,0)}
 break
case '8':
 maison(0,0,0,5.3,3.54,4.72,vert);b(0,-1.31,0,5.4,1.31,4.84,socle);front(1.06,0,2.37,1.48,2.31);front(-1.28,.84,2.37,1.77,1.31,vert);perron(1.06,-1.3,2.42,2.5,2.33,5);break
case '9':cyl(0,-3,0,2.4,3,socle,4,10);cyl(0,0,0,4,.27,cal,4,10);b(0,.27,-.55,3.35,.55,.72,tuile);b(0,.73,-.84,3.35,.61,.18,tuile);b(0,-.32,-5,2.75,.59,3.7,murs);break
case '10':
 for(let s of [-1,1])for(let i=0;i<3;i++){let x=s*5.15,y=1.44*i,z=5-5*i;maison(x,y,z,4.43,4.32+(i%2),4.47,[vert,tuile,bleu][i]);b(x,-.95,z,4.43,y+.95,4.47,socle)}
 perron(0,-.72,-7.5,5.64,15,15,.24);perron(2.45,-.66,-7.5,.5,15,15,.24);break
case '11':
 b(0,-1.05,0,13,1.05,6,socle);maison(-3.33,0,-.51,4.3,3.4,3.56,bleu);front(-3.3,.82,1.28,2.3,1.47,vert)
 b(3.2,-.54,5.6,3,.54,6,ocre);b(2.42,0,-1.37,4.86,1.2,1.2,vert)
 for(let k of [-1,1])cyl(3.2+1.25*k,-2.36,8,.27,2.67,socle);break
case 'F':
 for(let i=0;i<4;i++){const o=b(0,-3+i*2,-i*.58,8.5,2.02,2.1,[bleu,socle,bleu,socle][i]);o.rotation.z=-.09}
 for(let i=0;i<9;i++){let x=(i%3-1)*2.1,y=(i/3|0)*1.8-1.6,z=.9-(i/3|0)*.57;const c=cyl(x,y,z,.82,1,cal,.39,7);c.rotation.x=1.2}
 b(0,4.94,-1.3,9,.36,4.8,ocre);break
case '5':
 b(0,-1,0,8,1,5,socle);b(0,0,0,7.94,.08,4.93,eau)
 for(let s of [-1,1]){b(3.62*s,0,0,.74,.57,5,cal);b(s*2.5,0,2.34,2.6,.56,.47,cal)}
 b(0,0,-2.34,7.2,.56,.47,cal);b(0,-2.4,2.6,2.34,2.5,.41,eau);b(0,-2.6,3.74,4.5,.2,2.68,eau);break
case '12':
 b(0,-.8,0,16,.8,3.4,murs);b(-6.43,-.5,-4,2.3,.5,5.6,ocre).rotation.y=.34
 b(0,-.68,2.66,16,.52,1.86,socle);for(let z of [2.14,3.23])b(0,-.16,z,18,.16,.13,bleu)
 b(-2,0,-.56,3.81,.59,.78,tuile);cyl(5,0,0,.18,3.45,bleu);cyl(5,3.64,0,.84,.39,ocre).rotation.x=Math.PI/2;break
case '13':
 b(0,-.52,0,6.3,.52,5.4,socle);b(0,0,0,6,3.74,5,murs);toit(0,3.74,0,6.4,1.58,5.51,bleu);front(-1,0,2.51,2.44,2.91,noir)
 for(let i of [-1.6,-1,-.4])front(i,0,2.61,.12,2.91,ocre);front(1.61,1.35,2.5,1.37,1.05,vert);break
case '14':
 b(0,-.42,0,8.5,.42,7.8,socle);b(0,0,-3.65,8.5,4,.57,socle)
 for(let i=0;i<9;i++){const a=i*Math.PI/8;b(4*Math.cos(a),1.81+3.75*Math.sin(a),-.81,.62,1.6,5.97,murs).rotation.z=a}
 for(let s of [-1,1])b(s*4,0,0,.62,2,6.8,socle)
 b(0,0,1.3,1.67,.88,1.33,tuile);b(0,.88,1.3,2.21,.36,1.14,bleu);perron(-2,0,2.42,2,4,8);break
case '15':
 for(let j=-1;j<2;j++){let x=j*4.52;maison(x,0,0,4.47,6.95,4.67,[tuile,bleu,vert][j+1]);front(x-.38,0,2.35,1.49,2.52);front(x+.38,4.46,2.35,1.49,2.46,tuile);b(x+.38,6.84,2.63,1.97,.2,.61,ocre)}break
case '16':
 for(let i=0;i<3;i++){b(0,-1,i*-3,10,1+i*1.35,3.02,socle);b(0,i*1.35,-i*3,10,.27,3,vert2);for(let x of [-3.6,-1.92,2,3.73])b(x,.25+i*1.35,-3*i,.9,1.38,.36,cal).rotation.z=.22*i-.14}
 perron(0,.25,-4.5,2.06,6,10,.27);break
case '17':
 cyl(0,-1.41,0,6.14,2.1,murs,3.87);for(let [x,z,h] of [[-2.57,.1,4],[.18,-1.2,6.15],[2.65,1,3.32]]){cyl(x,.64,z,.26,h,socle,.18,7);for(let i=0;i<5;i++){const a=i*1.2566;fruit(x+Math.sin(a),h+.77,z+Math.cos(a),.77,.44,1.8,vert).rotation.y=a}}break
case '19':
 for(let i=0;i<5;i++){const c=b(0,i*.73,-i*.28,9,.73,3.1,i===2?ocre:bleu);c.rotation.z=.14}
 cyl(-2.17,.1,2.6,.21,1.98,socle);cyl(-2.17,2.12,2.6,.29,1.89,ocre,1.13).rotation.x=-1.24;break
case '18':
 cyl(0,-1.5,0,7.3,1.5,socle,6.53,9);cyl(0,0,0,6.52,.23,murs,6.48,9)
 for(let i=-3;i<=3;i++){let d=(4.63-.23*i*i);b(i*1.35,.23,-.35,1.32,.42,d,bleu);for(let s of [-1,1])b(i*1.35,.57,-.35+s*d*.48,1.33,1.35,.28,tuile).rotation.x=s*.29}
 b(0,1.91,-.64,6,.22,4.14,vert);b(-3.25,.25,3,2,1.32,1.3,ocre);break
default:throw Error('Lieu absent '+id)
}
return g
}
