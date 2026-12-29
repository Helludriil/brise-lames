(async()=>{
 const $r=x=>document.getElementById(x),affiche=e=>{$r('rueMessage').textContent='Ouverture interrompue. '+(e.message||e);console.error(e)}
 const octets=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 window.extrairePort=s=>new Response(new Blob([octets(s)]).stream().pipeThrough(new DecompressionStream('gzip')))
 window.librairiePort=n=>new Promise((ok,ko)=>{const a=document.createElement('script');a.onload=ok;a.onerror=()=>ko(Error('Fichier absent '+n));a.src=n;document.body.appendChild(a)})
 try{
  const lib=await extrairePort(C3D).json(),imports={}
  C3D=null
  for(const k in lib)imports[k]=URL.createObjectURL(new Blob([lib[k]],{type:'text/javascript'}))
  const im=document.createElement('script');im.type='importmap';im.textContent=JSON.stringify({imports});document.head.append(im)
  $r('rueProgres').value=2
  const T=await import('m2-three.module')
  await ouvrirPort(T)
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
  await Promise.all(['vue3d/modeles.js','vue3d/sons.js'].map(librairiePort))
  const url=(b,t)=>URL.createObjectURL(new Blob([b],{type:t}))
  window.MODELES={};window.SONS={}
  await Promise.all(Object.entries(M3D).map(async([k,v])=>{MODELES[k]=url(await extrairePort(v).arrayBuffer(),'model/gltf-binary')}))
  for(const k in S3D)SONS[k]=url(octets(S3D[k]),'audio/mpeg')
  M3D=S3D=null
  await import('m0-branche')
  await JEU3D.montage
  window.patrouille.armer()
 } catch(e){affiche(e);window.patrouille?.souci(e)}
})()
