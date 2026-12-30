'use strict';
const Son=(()=>{
 const key='brise-lames.son.1',button=document.getElementById('volume');
 let settings={music:22,effects:48,mute:false},running=false;
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&[saved.music,saved.effects].every(n=>Number.isFinite(n)&&n>=0&&n<=100))settings=saved}catch{}
 const morceaux={jour:'musiques/jour.mp3',nuit:'musiques/nuit.mp3',gue:'musiques/gue.mp3',quai:'musiques/quai.mp3'}
 let piste='jour',attendue='jour',choix='auto',contexte='rue',secteur=8,transition=0,coef=1
 const position={},track=new Audio(morceaux[piste]),pool={}
 track.preload='auto'
 const boutonSon=document.getElementById('rueSon')
 const niveau=()=>Math.min(.86,settings.music/100*(speaking?.37:1)*(contexte==='alerte'?.37:.81)*coef)
 function indiquer(){
  boutonSon.setAttribute('aria-pressed',String(!settings.mute&&!!settings.music&&running))
  boutonSon.title=(boutonSon.getAttribute('aria-pressed')==='true'?'Couper':'Activer')+' la musique du port'
 }
 function phase(nom,q=secteur){
  contexte=nom;secteur=q
  const auto=nom==='alerte'||nom==='combat'?(q===2?'quai':'gue'):[3,6,7].includes(q)?'nuit':'jour'
  const suivante=choix==='auto'?auto:choix
  if(suivante===attendue){track.volume=niveau();return}
  attendue=suivante
  cancelAnimationFrame(transition)
  const depart=performance.now(),aCouper=!!running&&!track.paused&&piste!==suivante
  const precedent=coef
  function fondre(t){
   const f=Math.max(0,t-depart)
   if(aCouper&&f<280){coef=precedent*(1-f/280);track.volume=niveau();transition=requestAnimationFrame(fondre);return}
   if(piste!==suivante){
    position[piste]=track.currentTime||0;track.pause();piste=suivante
    track.src=morceaux[piste];track.currentTime=position[piste]||0;track.volume=0
    if(running&&!settings.mute&&settings.music&&!document.hidden)track.play().catch(()=>{})
   }
   coef=Math.min(1,(f-(aCouper?280:0))/570)
   track.volume=niveau()
   if(coef<1)transition=requestAnimationFrame(fondre)
  }
  fondre(depart)
 }
 function ecouter(e){
  if(!document.getElementById('filmPort').hidden||e.target.closest?.('#rueSon')||!window.patrouille?.enRue||!window.patrouille?.pret)return
  if(!running||track.paused&&!settings.mute&&settings.music)start()
 }
 document.addEventListener('keydown',ecouter,true)
 document.addEventListener('pointerdown',ecouter,true)
 let ancienVolume=settings.music||22
 boutonSon.onclick=()=>{
  if(!running||!settings.music||settings.mute){settings.mute=false;settings.music=ancienVolume;start()}
  else{ancienVolume=settings.music;settings.music=0;update()}
  try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
 }

 track.loop=true;
 for(const name of ['tir','fer','feu','soin','pas'])pool[name]=new Audio(name+'.mp3');
 // Bruits du décor vivant : ils suivent le réglage des effets.
 for(const name of ['pioche','cloche','pince','mouette','pecherie','forge','volcan'])pool[name]=new Audio(name+'.wav');
 const mer=new Audio('mer.wav');mer.loop=true;
 function update(){
  const silent=settings.mute||document.hidden;
  button.classList.toggle('muted',settings.mute||!settings.music&&!settings.effects&&(!settings.speech||!settings.readAloud||!quips()));
  document.getElementById('waves').setAttribute('d',button.classList.contains('muted')?'M17 9l6 6m0-6l-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14');
  indiquer();track.volume=niveau();
  if(silent||!running||!settings.music)track.pause();
  else if(track.paused)track.play().catch(()=>{});
  mer.volume=Math.min(1,settings.effects/100*.3);
  if(silent||!running||!settings.effects)mer.pause();else if(mer.paused)mer.play().catch(()=>{});
  if(silent||!settings.speech)silenceVoice();
  if(silent||!settings.effects)Object.values(pool).forEach(a=>a.pause());
 }
 function start(reset=false){
  if(reset)track.currentTime=0;
  running=true;update();
 }
 function finish(){if(window.patrouille?.pret){phase('repos');return}running=false;update()}
 function fx(name,gain=1,speed=1){
  if(settings.mute||!settings.effects||document.hidden)return;
  const sound=pool[name];
  sound.currentTime=0;sound.playbackRate=speed;
  sound.volume=settings.effects/100*gain;
  sound.play().catch(()=>{});
 }
 function before(a,n,h){
  if(n==='move')fx('pas',.65);
  if(n==='anchor')fx('fer',.4);
  if(!h)return;
  if(['jump','blink','relay'].includes(h.effect))fx('tir',.55,1.3);
  else if(h.attack&&[0,5,8,9,10,11,14,15].includes(a.role))fx('tir',.6);
 }
 function after(a,n,h,events){
  if(events.some(e=>e.trap))fx('feu',.65,1.2);
  if(events.some(e=>e.from!=null))fx('tir',.6);
  if(!h)return;
  if(h.effect==='area'||a.role===3&&h.attack||a.role===14&&h.attack)fx('feu',.75);
  else if(h.effect==='ward'||[1,4,7,10,13].includes(a.role)&&h.attack)fx('fer',.58);
  else if(h.delta>0||['boost','clean','shield','bet','speed','fate','summon','blink','mark'].includes(h.effect))fx('soin',.86);
  else if(h.attack&&![0,5,8,9,11,15].includes(a.role))fx('tir',.7);
  if(h.heal)fx('soin',.65,1.25);
 }
 const synth=window.speechSynthesis;
 // Trait, débit et priorité de timbre, sans appel à un service distant.
 const cast=[
  ['Tireuse un peu trop sûre d’elle',1.049,1],
  ['Héros de sa propre légende',0.976,2],
  ['Jardinière très pragmatique',0.990,0],
  ['Génie incompris, surtout par vous',0.979,2],
  ['Professionnel entouré d’amateurs',1.032,1],
  ['Dresseuse débordée',1.042,1],null,
  ['Impassible et indéboulonnable',0.951,2],
  ['Toujours en avance sur la chute',1.059,0],
  ['Bonimenteur à découvert',1.070,1],
  ['Capitaine sans bateau',1.021,2],
  ['Savant sans protocole',1.056,0],
  ['En tournée, malgré le public',1.007,1],
  ['À deux doigts de craquer',1.028,2],
  ['Un peu dur de la feuille',1.045,0],
  ['Prophétesse blasée',0.969,0]
 ];
 const quality=v=>/natural|naturel|neural|premium|enhanced|amélior/i.test(v.name)?2:/compact|legacy/i.test(v.name)?0:1;
 const voices=()=>synth?.getVoices().filter(v=>v.localService&&/^fr([-_]|$)/i.test(v.lang))
  .sort((a,b)=>quality(b)-quality(a)||Number(b.lang==='fr-FR')-Number(a.lang==='fr-FR')||a.name.localeCompare(b.name))||[];
 const quips=()=>settings.banter!==false;
 const dialogues=()=>settings.dialogues!==false;
 if(!Number.isFinite(settings.speech)||settings.speech<0||settings.speech>100)settings.speech=65;
 if(typeof settings.readAloud!=='boolean')settings.readAloud=true;
 if(!settings.cast||typeof settings.cast!=='object')settings.cast={};
 let speaking=null,timeout;
 function choose(role,list){
  return list.find(v=>v.voiceURI===settings.cast[role])||automatic(role,list);
 }
 function automatic(role,list){
  const best=list.filter(v=>quality(v)===quality(list[0])&&v.lang===list[0].lang);
  return best[cast[role][2]%best.length];
 }
 function silenceVoice(){
  const previous=speaking;
  speaking=null;
  clearTimeout(timeout);
  if(previous instanceof HTMLAudioElement)previous.pause();
  else if(previous)synth?.cancel();
  track.volume=niveau();
 }
 function prepare(line,role,preview){
  if(settings.dub===false||settings.mute||!settings.speech||(!preview&&!settings.readAloud))return;
  const url=Reparties.recording(role,line);
  if(!url)return;
  const clip=new Audio(url);
  clip.preload='auto';
  return clip;
 }
 function say(line,role,preview=false,local=false,prepared){
  if((!preview&&(!settings.readAloud||!quips()))||settings.mute||!settings.speech||document.hidden||!cast[role])return;
  const source=!local&&settings.dub!==false&&Reparties.recording(role,line);
  if(source){
   silenceVoice();
   const clip=prepared||new Audio(source);
   speaking=clip;clip.volume=settings.speech/100;
   track.volume=niveau();
   const finish=failed=>{
    if(speaking!==clip)return;
    silenceVoice();
    if(failed)say(line,role,preview,true);
   };
   clip.onended=()=>finish(false);clip.onerror=()=>finish(true);
   timeout=setTimeout(()=>finish(true),8000);
   clip.play().catch(()=>finish(true));
   return true;
  }
  const list=voices();
  if(!list.length)return;
  silenceVoice();
  const [,speed]=cast[role];
  // Give the punchline a separate beat. Leave short clauses to the native voice.
  const parts=line.split(/…\s*|(?<=[.!?])\s+(?=[^.!?…]{4,}[.!?]$)/u).filter(Boolean);
  const voice=choose(role,list);
  function speakPart(i){
   const plain=parts[i].replace(/«|»/g,'').replace(/\s+/g,' ').trim();
   const spoken=plain.replace(/[A-ZÀ-ÖØ-ÞŒ]{2,}/gu,m=>m.toLocaleLowerCase('fr')).replace(/’/g,"'").replace(/\s+([!?.,])/g,'$1');
   const phrase=new SpeechSynthesisUtterance(spoken.charAt(0).toUpperCase()+spoken.slice(1));
   phrase.voice=voice;phrase.lang=voice.lang;
   const shout=/[A-ZÀ-Ü]{3}/.test(parts[i]);
   const beat=shout? .035:i>0?-.045:plain.endsWith('?')? .015:0;
   phrase.rate=Math.min(1.10,Math.max(.9,speed+beat));
   phrase.pitch=1;
   phrase.volume=settings.speech/100;
   speaking=phrase;
   track.volume=niveau();
   function done(error){
    if(speaking!==phrase)return;
    clearTimeout(timeout);
    if(!error&&i+1<parts.length){
     timeout=setTimeout(()=>speakPart(i+1),line.includes('…')?310:plain.endsWith('?')?180:110);return;
    }
    speaking=null;track.volume=niveau();
    if(error&&preview&&$('voiceInfo'))$('voiceInfo').textContent='Cette voix n’a pas pu lire la réplique. Essaie un autre timbre local.';
   }
   phrase.onend=()=>done(false);
   phrase.onerror=()=>done(true);
   timeout=setTimeout(silenceVoice,12000);
   try{synth.speak(phrase)}catch{done(true)}
  }
  speakPart(0);
 }
 voices();
 function panel(){
  Reparties.stop();
  dialog('Son et répliques',`<label for="playlist">Ambiance <select id="playlist"><option value="auto">Selon le lieu</option><option value="jour">Bernard · jour</option><option value="nuit">Bernard · nuit</option><option value="gue">Le Gué · combat</option><option value="quai">Le Quai · même thème</option></select></label><label for="music">Musique <output id="musicValue"></output><input type="range" min="0" max="100" id="music"></label>
  <label for="effects">Bruitages <output id="effectsValue"></output><input type="range" min="0" max="100" id="effects"></label>
  <label for="speech">Voix des héros <output id="speechValue"></output><input type="range" min="0" max="100" id="speech"></label>
  <button id="mute"></button> <button id="testFx">Tester un bruitage</button>
  <fieldset id="jokes"><legend>Répliques de combat</legend>
  <label><input id="showJokes" type="checkbox"> Afficher les répliques</label>
  <label><input id="sayJokes" type="checkbox"> Lire les répliques en combat</label>
  <label><input id="duos" type="checkbox"> Les héros se répondent</label>
  <label><input id="dub" type="checkbox"> Doublage expressif · 14 classes sur 15</label>
  <div id="casting">
   <div id="actorPortrait"></div>
   <div><select id="actor" aria-label="Personnage">${cast.map((c,r)=>c?`<option value="${r}">${roles[r].name}</option>`:'').join('')}</select>
   <div id="trait"></div></div>
   <select id="timbre" aria-label="Voix française locale"></select>
   <button id="audition">▶ Écouter</button>
   <button id="demoChat">Jouer la scène du tir de sommation</button>
   <div id="excerpt"></div>
  </div>
  <p id="voiceInfo"></p></fieldset>`);
  const modal=$('modal');modal.classList.add('audio');
  modal.addEventListener('close',()=>{Reparties.stop();modal.classList.remove('audio')},{once:true});
  let cursor=0;
  $('actor').value=cast[active(s).role]?active(s).role:13;
  const actor=()=>Number($('actor').value);
  function card(){
   const role=actor();
   $('trait').textContent=cast[role][0];
   $('actorPortrait').innerHTML=face({role,team:0},52);
   $('excerpt').textContent=Reparties.sample(role);
   cursor=0;
  }
  function voiceControls(){
   if(!$('sayJokes'))return;
   const list=voices(),role=actor(),available=list.length>0;
   const dub=settings.dub!==false;
   $('dub').checked=dub;
   const recorded=dub&&!!Reparties.recording(role,Reparties.sample(role));
   $('duos').checked=dialogues();
   $('duos').disabled=!quips();
   $('showJokes').checked=quips();
   $('sayJokes').checked=(available||dub)&&settings.readAloud;
   $('sayJokes').disabled=(!available&&!dub)||!quips();
   const menu=$('timbre');
   menu.replaceChildren(new Option(available?'Auto · '+automatic(role,list).name:'Voix indisponible',''));
   for(const v of list)menu.add(new Option(v.name+' · '+v.lang,v.voiceURI));
   menu.disabled=!available;
   menu.value=list.some(v=>v.voiceURI===settings.cast[role])?settings.cast[role]:'';
   $('audition').disabled=(!available&&!recorded)||settings.mute||!settings.speech;
   $('voiceInfo').textContent=recorded&&!settings.mute&&settings.speech?Reparties.count(role)+' répliques doublées'+([3,4,13].includes(role)?' et la scène du tir de sommation':'')+'. '+(available?'Les autres textes utilisent la voix locale.':'Les autres textes restent à l’écran.'):!available?'Aucune voix française locale détectée. Les répliques restent disponibles à l’écran.':
    settings.mute||!settings.speech?'Réactive le son et monte le volume des voix pour écouter.':
    dub&&role===0?'Archer · Répliques lues par la voix locale.':(list.length===1?'Un seul timbre français local.':list.length+' timbres français locaux.')+' Timbre d’origine, avec des pauses avant les chutes.';
  }
  card();
  $('actor').onchange=()=>{Reparties.stop();card();voiceControls()};
  $('timbre').onchange=()=>{settings.cast[actor()]=$('timbre').value;Reparties.stop();card();refresh();cursor=0};
  $('dub').onchange=()=>{Reparties.stop();settings.dub=$('dub').checked;card();refresh()};
  $('duos').onchange=()=>{settings.dialogues=$('duos').checked;Reparties.stop();card();refresh()};
  $('demoChat').onclick=()=>Reparties.demo();
  $('audition').onclick=()=>{
   Reparties.stop();
   const line=Reparties.sample(actor(),cursor++);
   $('excerpt').textContent=line;
   say(line,actor(),true);
  };
  synth?.addEventListener('voiceschanged',voiceControls);
  modal.addEventListener('close',()=>synth?.removeEventListener('voiceschanged',voiceControls),{once:true});
  $('showJokes').onchange=()=>{
   settings.banter=$('showJokes').checked;
   if(!quips()){Reparties.stop();card()}
   refresh();
  };
  $('sayJokes').onchange=()=>{
   Reparties.stop();card();settings.readAloud=$('sayJokes').checked;
   refresh();
   if(settings.readAloud)say($('excerpt').textContent,actor());
   else silenceVoice();
  };
  function refresh(){
   voiceControls();
   for(const k of ['music','effects','speech']){$(k).value=settings[k];$(k+'Value').textContent=settings[k]+' %'}
   $('mute').textContent=settings.mute?'Réactiver le son':'Couper le son';
   $('testFx').disabled=settings.mute||!settings.effects;
   try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
   update();
  }
  for(const k of ['music','effects','speech'])$(k).oninput=()=>{
   settings[k]=Number($(k).value);settings.mute=false;if(k==='music')running=true;refresh()
  };
  $('effects').onchange=()=>fx('fer',.58);
  $('mute').onclick=()=>{settings.mute=!settings.mute;if(!settings.mute)running=true;refresh()};
  $('playlist').value=choix;$('playlist').onchange=()=>{choix=$('playlist').value;phase(contexte);start()}
  $('testFx').onclick=()=>fx('soin');
  refresh();
 }
 document.addEventListener('visibilitychange',update);
 document.addEventListener('pointerdown',()=>{if(running&&track.paused)update()});
 update();
 return {suspendre(){running=false;update()},phase,etat:()=>({piste,choix,contexte,volume:track.volume,joue:!track.paused,temps:track.currentTime}),start,finish,before,after,fx,panel,quips,dialogues,prepare,say,silenceVoice,talking:()=>!!speaking}
})();
