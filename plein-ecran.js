// Telephone : plein ecran au premier toucher (les navigateurs refusent sans geste). Charge par la ville, le duel et le film.
// Si le joueur en sort, on ne le force plus jusqu'a la prochaine visite ; Options > Plein ecran le remet.
window.PleinEcran=(()=>{
 let doc=document;try{if(top.document.documentElement)doc=top.document}catch{}
 const racine=doc.documentElement,entrer=racine.requestFullscreen||racine.webkitRequestFullscreen
 const actif=()=>doc.fullscreenElement||doc.webkitFullscreenElement
 const possible=!!entrer&&(doc.fullscreenEnabled??doc.webkitFullscreenEnabled??true)
 const doigt=matchMedia('(pointer:coarse)').matches,seul=matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches||navigator.standalone
 const lire=k=>{try{return sessionStorage.getItem(k)}catch{}},noter=(k,v)=>{try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch{}}
 const CLE='brise-lames.sortiEcran';let part=false,vu=false
 async function ouvrir(){try{await entrer.call(racine,{navigationUI:'hide'});return true}catch{return false}}
 function conseil(){
  if(window!==top||lire('brise-lames.conseilEcran'))return
  noter('brise-lames.conseilEcran','1')
  const appli=/FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(navigator.userAgent),b=document.createElement('div')
  b.id='conseilEcran';b.setAttribute('role','status')
  b.innerHTML='<span></span><button type="button">Compris</button>'
  b.firstChild.textContent=appli?'Pour jouer en plein écran, touche ••• en haut puis « Ouvrir dans le navigateur ».':/iPhone|iPod/.test(navigator.userAgent)?'Pour jouer en plein écran : Partager, puis « Sur l’écran d’accueil ».':'Ton navigateur ne permet pas le plein écran. Essaie avec Chrome.'
  b.lastChild.onclick=()=>b.remove();document.body.append(b)
 }
 async function toucher(e){
  if(navigator.userActivation?.isActive===false||actif()||lire(CLE)||e.target?.closest?.('button')?.textContent.includes('Plein écran'))return
  if(possible)await ouvrir()
 }
 if(doigt&&!seul){
  if(possible){
   // Selon le navigateur, l'autorisation arrive au pointerup, au touchend ou au click
   for(const n of ['pointerup','touchend','click'])addEventListener(n,toucher,{capture:true,passive:true})
   if(window===top){
    addEventListener('beforeunload',()=>{part=true})
    doc.addEventListener('fullscreenchange',()=>{if(actif())vu=true;else if(vu&&!part)noter(CLE,'1')})
   }
  }else if(window===top)addEventListener('pointerup',()=>setTimeout(conseil,400),{once:true,capture:true})
 }
 return {possible,ouvrir,conseil,basculer(){if(actif()){(doc.exitFullscreen||doc.webkitExitFullscreen).call(doc);return}noter(CLE,'');if(possible)ouvrir();else{noter('brise-lames.conseilEcran','');conseil()}}}
})()
