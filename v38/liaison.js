"use strict";
// Liaison directe entre deux navigateurs (WebRTC). Le service public de PeerJS sert seulement à les mettre en contact ;
// les coups passent ensuite d'un joueur à l'autre. Aucune règle du jeu ici.
const Liaison=(()=>{
 const SERVICE='wss://0.peerjs.com/peerjs?key=peerjs',PREFIXE='brise-lames-',ICE=[{urls:'stun:stun.l.google.com:19302'}];
 const LETTRES='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 const hasard=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>LETTRES[v%LETTRES.length]).join('');
 const propre=code=>String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
 const possible=()=>typeof RTCPeerConnection==='function'&&typeof WebSocket==='function';
 /* suivi : {message(m), etat(nom, detail)}. États : attente (code prêt), relie, perdu, refus (motif).
    Les messages du jeu sont numérotés : après une coupure, chacun renvoie ce que l'autre n'a pas reçu. */
 function ouvrir({code,hote,presentation,accepte},suivi){
  const jeton=hasard(12).toLowerCase(),moi=hote?PREFIXE+code.toLowerCase():'joueur-'+hasard(14).toLowerCase(),chez=PREFIXE+code.toLowerCase();
  const envoyes=[];let recu=0,ws=null,pc=null,canal=null,ami=null,fini=false,salue=false,dernier=0,essai=0,debut=Date.now(),dejaRelie=false,cote=null,prochain=0,battements=0;
  const dit=(nom,detail)=>{if(!fini)suivi.etat(nom,detail)};
  const brut=m=>{if(canal?.readyState==='open')try{canal.send(JSON.stringify(m))}catch{}};
  function service(){
   if(fini||ws&&ws.readyState<2)return;
   const w=ws=new WebSocket(SERVICE+'&id='+moi+'&token='+jeton+'&version=1.5.5');
   w.onmessage=e=>{
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(fini||w!==ws)return;
    if(m.type==='OPEN'){if(hote)dit(dejaRelie?'service':'attente');else if(!salue)appeler()}
    else if(m.type==='ID-TAKEN')refuser(hote?'code':'service');
    else if(m.type==='OFFER'&&hote)repondre(m);
    else if(m.type==='ANSWER'&&!hote&&pc&&m.payload?.connectionId===cote&&pc.signalingState==='have-local-offer')pc.setRemoteDescription(m.payload.sdp).catch(()=>{});
   };
   w.onclose=()=>{if(w===ws)ws=null};
  }
  function emettre(type,dst,payload){if(ws?.readyState===1)ws.send(JSON.stringify({type,payload,dst}))}
  // On attend les adresses de connexion avant d'envoyer : un seul message par joueur.
  const complet=p=>new Promise(ok=>{if(p.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
  function neuf(){
   const vieux=pc;pc=null;canal=null;salue=false;try{vieux?.close()}catch{}
   const p=pc=new RTCPeerConnection({iceServers:ICE});
   p.onconnectionstatechange=()=>{if(p===pc&&p.connectionState==='failed')perdre()};
   return p;
  }
  async function appeler(){
   if(fini||hote||ws?.readyState!==1||Date.now()<prochain)return;
   prochain=Date.now()+9000;essai++;
   const p=neuf(),id=cote='dc_'+hasard(10).toLowerCase();brancher(p.createDataChannel(id),p);
   try{
    await p.setLocalDescription(await p.createOffer());await complet(p);
    if(p===pc&&!fini)emettre('OFFER',chez,{sdp:p.localDescription.toJSON(),type:'data',connectionId:id,label:id,reliable:true,serialization:'json'});
   }catch{perdre()}
  }
  async function repondre({src,payload}){
   if(typeof src!=='string'||payload?.type!=='data'||!payload.sdp)return;
   // Le combat est pour deux : un troisième joueur est prévenu puis laissé dehors.
   const intrus=ami&&src!==ami,p=intrus?new RTCPeerConnection({iceServers:ICE}):neuf();
   if(intrus){p.ondatachannel=({channel:c})=>{c.onopen=()=>{c.send(JSON.stringify({t:'plein'}));setTimeout(()=>p.close(),1500)}};setTimeout(()=>p.close(),20000)}
   else p.ondatachannel=({channel})=>{if(p===pc){ami=src;brancher(channel,p)}};
   try{
    await p.setRemoteDescription(payload.sdp);await p.setLocalDescription(await p.createAnswer());await complet(p);
    if(!fini)emettre('ANSWER',src,{sdp:p.localDescription.toJSON(),type:'data',connectionId:payload.connectionId});
   }catch{}
  }
  function brancher(c,p){
   canal=c;
   c.onopen=()=>{if(c===canal){dernier=Date.now();brut({t:'salut',...presentation,recu})}};
   c.onclose=()=>{if(c===canal&&p===pc)perdre()};
   c.onmessage=e=>{
    if(c!==canal||fini||typeof e.data!=='string'||e.data.length>20000)return;
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(!m||typeof m!=='object')return;
    dernier=Date.now();
    if(m.t==='vie')return;
    if(m.t==='plein'){refuser('plein');return}
    if(m.t==='adieu'){dit('parti');fermer(false);return}
    if(m.t==='salut'){
     const motif=accepte(m);if(motif){setTimeout(()=>refuser(motif),400);return}
     if(!Number.isInteger(m.recu)||m.recu<0||m.recu>envoyes.length){refuser('version');return}
     salue=true;essai=0;const retour=dejaRelie;dejaRelie=true;
     envoyes.slice(m.recu).forEach((x,i)=>brut({i:m.recu+i+1,...x}));
     dit('relie',retour);return;
    }
    if(!salue||!Number.isInteger(m.i)||m.i<=recu)return;
    if(m.i!==recu+1){perdre();return}
    recu++;suivi.message(m);
   };
  }
  function perdre(){
   const avant=salue,p=pc;pc=null;canal=null;salue=false;try{p?.close()}catch{}
   if(!fini&&avant){debut=Date.now();prochain=Date.now()+500;dit('perdu')}
  }
  function refuser(motif){dit('refus',motif);fermer(false)}
  const pouls=setInterval(()=>{
   if(fini)return;
   if(ws?.readyState===1&&!(++battements%2))ws.send('{"type":"HEARTBEAT"}');
   if(!ws)service();
   if(salue){brut({t:'vie'});if(Date.now()-dernier>15000)perdre()}
   else if(!hote){
    if(!dejaRelie&&Date.now()-debut>32000){refuser('injoignable');return}
    appeler();
   }
  },3000);
  function fermer(prevenir=true){
   if(fini)return;
   if(prevenir)brut({t:'adieu'});
   fini=true;clearInterval(pouls);
   const p=pc,w=ws;setTimeout(()=>{try{p?.close()}catch{}try{w?.close()}catch{}},prevenir?400:0);
  }
  service();
  return {envoyer(m){envoyes.push(m);if(salue)brut({i:envoyes.length,...m})},fermer,reliee:()=>salue,
   // Pour les essais : coupe la liaison comme une panne de réseau.
   couper(){perdre()}};
 }
 return {ouvrir,hasard,propre,possible};
})();
