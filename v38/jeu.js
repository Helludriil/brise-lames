"use strict";
const $=id=>document.getElementById(id),{roles,maps,start,x,y,at,active,flow,paths,preview,play}=Combat;
const colors=['#2ce6d0','#ff705a'],teams=['Turquoise','Corail'];
const vertical=matchMedia('(max-aspect-ratio: 4/5)');
// Téléphone debout : la même image que couché, à peine plus haute, assez large pour garder la taverne.
const ETIRE=1.3,LARGEUR=1300;
let depth=vertical.matches?ETIRE:1;
function cadrer(a,w,h){
 const repos=document.querySelector('main').classList.contains('repos'),k=repos?Math.max(w/1102,h*.8/(722*ETIRE)):w/LARGEUR,v=k*ETIRE,haut=h-722*v;
 Object.assign(a,{position:'absolute',margin:'0',width:1102*k+'px',height:685*v+'px',left:w/2-551*k+'px',top:haut+127*v+'px'});
}
// Hauteur d'une marche à l'écran, avant l'étirement du mode vertical.
const marche=21;
const xy=p=>[(x(p)-y(p))*59,((x(p)+y(p)-8)*30-Combat.height(s,p)*marche)*depth-4];
const tileOrder=Array.from({length:81},(_,i)=>i).sort((a,b)=>x(a)+y(a)-x(b)-y(b));
function ready(){
 return [[3,4,5],[0,1,2]].map(team=>team.map(role=>{
  const kit=Combat.blank();
  kit.spells=[true,true,true];kit.rune=[3,4,2,1,2,1][role];
  const item=[3,1,2,3,1,2][role];
  kit.items[Combat.allowed.findIndex(ids=>ids.includes(item))]=item;
  return {role,kit};
 }));
}
// Keep the strongest loadout per price, then allocate the shared budget across all three heroes.
function autoParty(rand=Math.random,forced){
 const {fees,allowed,gear,limit,skill,price}=Combat;
 const pick=list=>list.splice(Math.floor(rand()*list.length),1)[0];
 const pool=fees.flatMap((f,i)=>f?[i]:[]);
 function builds(role){
  const spells=roles[role].skills.map((_,n)=>n===0);
  const core={2:[1,4,5],5:[1,6,7],7:[1,3],8:[1],15:[1]};
  const first=pick(core[role]||[1,2,3,4,5]);
  spells[first]=true;
  spells[role===8?2:pick(spells.flatMap((on,n)=>on?[]:[n]))]=true;
  const rows=spells.flatMap((on,n)=>on?[skill({role},n)]:[]);
  const melee=rows[0][3]<=2,heal=rows.some(r=>r[4]<0);
  const ranged=rows.some(r=>r[3]>2&&r[4]);
  const combo=rows.some(r=>rows.some(q=>q[1]+r[1]===7));
  const weights=[0,melee?590:355,melee?445:390,ranged?470:0,combo?855:510,260,200,heal?415:0,425,545,145,145,340,rows.some(r=>r[5]>0)?570:0,390,400];
  const value=weights.map(w=>w*(.8+.4*rand()));
  const kit={spells,rune:rows[0][7],items:allowed.map(()=>0)},best=new Map();
  function visit(slot,cost,score){
   if(cost>2400)return;
   if(slot===allowed.length){
    if(score>0&&score>(best.get(cost)?.score??0))best.set(cost,{score,hero:{role,kit:{...kit,items:kit.items.slice()}}});
    return;
   }
   for(const g of allowed[slot]){
    if(g&&!value[g])continue;
    kit.items[slot]=g;
    visit(slot+1,cost+gear[g].cost,score+value[g]);
   }
  }
  visit(0,price(role,kit),0);
  return best;
 }
 let totals=new Map([[0,{score:0,party:[]}]]);
 for(let i=0;i<3;i++){
  const options=builds(forced?forced[i]:pick(pool)),next=new Map();
  for(const [spent,team] of totals)for(const [cost,b] of options){
   const sum=spent+cost,score=team.score+b.score;
   if(sum<=limit&&score>(next.get(sum)?.score??0))next.set(sum,{score,party:[...team.party,b.hero]});
  }
  totals=next;
 }
 return totals.get(Math.max(...totals.keys())).party;
}
function specialTeam(index){
 return [0,1,2].map(j=>{
  const role=7+3*index+j,kit=Combat.blank();
  kit.spells=[true,true,true];kit.rune=[4,1,1,4,1,3,4,1,2][role-7];
  if([7,9,11,15].includes(role))kit.items[2]=2;
  else if([10,13].includes(role))kit.items[3]=1;
  else kit.items[5]=3;
  return {role,kit};
 });
}
function champion(group,j){
 return group.map(({role,kit},i)=>{
  const k=Combat.blank();
  if(i===j){k.items=[6,8,9,1,11,12];k.rune=kit.rune;k.spells=[true,true,true]}
  else if(i===(j+1)%3)k.spells[1]=true;
  else k.items[3]=10;
  return {role,kit:k};
 });
}
const worn=u=>u.items.filter(Boolean).map(k=>Combat.gear[k].name).join(', ')||'Sans équipement';
let parties=ready(),busy=false;
const tideSeed=()=>1+Math.floor(Math.random()*1e8);
const openingMap=({givre:1,faille:2})[new URLSearchParams(location.search).get('arene')];
let s=Combat.duel(Number.isInteger(openingMap)?openingMap:0,parties,tideSeed()),mode='move',hover=-1,routes,tip;
const difficulties=[...Adversaire.levels,'Spectateur','Expert'];   // 4 reste le mode spectateur
const explanation=[
 'Chaque joueur contrôle son équipe sur cet écran.',
 'L’IA joue au plus deux actions par combattant et s’arrête après un tirage au sort.',
 'L’IA combine déplacements et sorts pour attaquer, soigner ou protéger.',
 'L’IA compare plus de séquences et évalue les menaces, les pièges et la marée.',
 'Auto compose et équipe les deux trios. Tu peux les modifier avant le duel.',
 'L’IA imagine les réponses des deux camps avant de jouer, avec un trio éprouvé. Même budget et mêmes tirages que toi.'
];
let level=2,planned=null,timer;
let replay=null;
let bots=[2,2],paused=false,rate=1,actionRate=1;
// Rythme du combat : vitesse des gestes, puis pause avant l'action suivante de l'ordinateur (en millisecondes).
const TEMPO=1.2,PAUSE={pas:260,sort:600,ko:950,tour:120};
let repit=PAUSE.pas;
const watching=()=>level===4;
const aiLevel=()=>watching()?bots[active(s).team]:level;
const auto=()=>s.winner===null&&(watching()||level>0&&active(s).team===1||Distance.attente());
function playback(){
 const on=watching();
 document.querySelector('main').classList.toggle('watching',on);
 $('stream').hidden=!on;
 if(!on)return;
 $('pause').textContent=paused?'▶ Lecture':'Ⅱ Pause';
 $('step').disabled=busy||!paused;
 for(const btn of $('rates').children)btn.setAttribute('aria-pressed',String(rate===Number(btn.dataset.rate)));
 $('score').innerHTML=(replay?'Replay · ':'')+teams.map((team,i)=>{
  const hp=s.units.slice(0,s.count).filter(u=>u.team===i).reduce((sum,u)=>sum+u.hp,0);
  return '<span style="color:'+colors[i]+'">'+team+' · '+difficulties[bots[i]]+' · '+hp+' PV</span>'
 }).join('　/　');
}
$('pause').onclick=()=>{
 if(!watching()||s.winner!==null)return;
 paused=!paused;clearTimeout(timer);playback();
 if(!paused&&!busy)schedule();
};
$('step').onclick=()=>{if(watching()&&paused&&!busy)runOpponent(true)};
for(const btn of $('rates').children)btn.onclick=()=>{
 rate=Number(btn.dataset.rate);playback();
 if(!busy)schedule();
};
$('difficulty').innerHTML=difficulties.map((name,i)=>`<option value="${i}">${i&&i!==4?'IA · ':''}${name}</option>`).join('');
$('difficulty').onchange=()=>{
 if(busy||auto())return;
 if($('difficulty').value==='4'){$('difficulty').value=level;atelier(false,4);return}
 level=Number($('difficulty').value);planned=null;mode='move';render();
};
function schedule(){
 if(window.patrouille?.enRue){clearTimeout(timer);return}
 clearTimeout(timer);
 playback();
 if(Pose.actif())return;
 const cpu=auto();
 $('difficulty').value=level;
 $('difficulty').disabled=cpu||Distance.enCombat();
 $('end').disabled=cpu;
 $('end').textContent=Distance.enCombat()&&cpu?'Tour adverse':cpu?'IA · '+difficulties[level]:'Fin du tour';
 $('arena').classList.toggle('auto',cpu);
 if(!cpu){planned=null;return}
 for(const btn of $('actions').children)btn.disabled=true;
 if(Distance.enCombat()){planned=null;return}   // les coups arrivent par la liaison
 if(!planned||planned.state!==s||planned.id!==s.i)planned={state:s,id:s.i,moves:null};
 if(!watching()||!paused)timer=setTimeout(runOpponent,(repit+(planned.moves?0:PAUSE.tour))/(watching()?rate:1)/(window.Debug?.vitesse||1));
}
async function runOpponent(single=false){
 if(window.patrouille?.enRue)return
 if(watching()&&paused&&!single)return;
 if(!auto()||busy||!planned||Distance.enCombat())return;
 if($('modal').open||document.hidden||Accueil.ouvert()){timer=setTimeout(runOpponent,300);return}
 if(!replay&&!planned.moves){
  if(aiLevel()!==5)planned.moves=Adversaire.plan(s,aiLevel());
  else{
   // L'expert réfléchit par petits morceaux : l'image continue de bouger, et un nouveau match annule sa réflexion
   const moi=planned;$('hint').textContent='IA · Expert · Il réfléchit…';
   let suite;try{suite=await (moi.pense??=Adversaire.penser(s))}catch{suite=Adversaire.plan(s,3)}
   moi.pense=null;
   if(planned!==moi||busy||!auto()||moi.moves)return;
   moi.moves=suite;
   if($('modal').open||Accueil.ouvert()||window.patrouille?.enRue){schedule();return}
  }
 }
 if(replay&&!replay.length){paused=true;planned=null;dialog('Replay incomplet','Ce combat ne peut pas être terminé. Lance une autre simulation.');return}
 const [n,p,roll]=replay?replay.shift():planned.moves.shift()||['end'];
 const actor=active(s);
 if(n==='end')planned=null;
 else{
  const label=n==='boots'?'Bottes d’écume':n==='move'?'Déplacement':n==='anchor'?'Amarrage':roles[actor.role].skills[n][0];
  $('hint').textContent='IA · '+Combat.unitName(actor)+' · '+label;
 }
 await execute(n,p,true,roll);
}
// Pictogrammes de Port-à-Faux, par classe et technique.
const marks=[[10,12,11,4,0,10],[5,12,0,7,11,5],[6,8,7,15,6,8],[1,2,3,12,1,2],[9,8,11,3,9,5],[1,2,3,7,2,1,9,7],[],[5,7,7,4,12,2],[13,3,13,4,7,2],[14,14,10,14,3,14],[5,4,12,0,10,12],[15,15,8,2,8,15],[2,1,0,8,12,2],[5,9,0,4,1,5],[1,5,2,12,11,2],[2,8,14,7,11,8]];
function icon(role,id){
 const i=id==='anchor'?4:typeof id==='number'?marks[role][id]:0;
 return '<i aria-hidden="true" class="talent" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>';
}
// Atlas de figurines, avec cadrage individuel des accessoires.
function bot(u,attack=false){
 if(u.role===6&&u.kind>=6)return `<g transform="scale(${u.team?-1:1} 1)"><svg x="-39" y="-75" width="78" height="78" overflow="hidden" viewBox="${u.kind===6?0:890} 0 885 885"><image href="familiers.png" width="1774" height="887" preserveAspectRatio="none"/></svg></g>`;
 const i=u.role,col=i%4,row=Math.floor(i/4);
 const left=(attack?[[0,317,629,940],[0,315,628,939],[0,311,624,938],[0,310,628,944]]:[[3,320,638,942],[0,310,630,936],[0,307,622,940],[0,307,628,950]])[row][col];
 const top=(attack?[0,318,625,936]:[4,318,627,940])[row];
 return `<g transform="scale(${u.team?-1:1} 1)"><svg x="-39" y="-77" width="78" height="78" overflow="hidden" viewBox="${left} ${top} 309 310"><image href="${attack?'abordage':'equipage'}.png" width="1254" height="1254"/></svg></g>`;
}
const face=(u,w)=>window.portraitsPort?.[u.id]&&u.role!==6?`<img width="${w}" height="${w}" style="border-radius:50%" alt="${u.team&&Combat.unitName(u)===roles[u.role].name?'Gobelin ':''}${Combat.unitName(u)}" src="${window.portraitsPort[u.id]}">`:`<svg width="${w}" height="${w}" viewBox="-30 -76 60 60" overflow="hidden">${bot(u)}</svg>`;
const diamond='M0 -29L57 0 0 29 -57 0Z';
const keg=`<g stroke="#281724" stroke-linejoin="round" stroke-width="3"><ellipse rx="33" ry="14" cy="-2" fill="#291925" opacity=".56" stroke="none"/><path fill="#98502a" d="M-23 -50Q-32 -28 -23 -5Q0 13 23 -5Q32 -28 23 -50Z"/><path d="M-12 -46Q-18 -24 -11 0M5 -46L6 2M17 -46L16 -2" fill="none" stroke="#572d22"/><path fill="#849497" d="M-26 -41Q0 -24 26 -41L27 -34Q0 -16 -27 -34ZM-27 -20Q0 -3 27 -20L26 -13Q0 5 -26 -13Z"/><ellipse rx="23" ry="10" cy="-51" fill="#f3b859"/><ellipse rx="17" ry="6" cy="-51" fill="#a86732" stroke="#67342a" stroke-width="2"/><path d="M-12 -50L10 -54" stroke="#67342a" stroke-width="2"/></g>`;
const post=`<g stroke="#313044" stroke-width="2.5"><path fill="#4a4659" d="M-33 -10V3L0 19 33 3V-10Z"/><path fill="#a4a19b" d="M-33 -10L0 -26 33 -10 0 6Z"/><path fill="#b98554" d="M-20 -9L-16 -52 -2 -69 17 -56 21 -10 0 0Z"/><path fill="#f5ca87" d="M-20 -9L-16 -52 -2 -69 1 -1Z"/><path fill="#ffe7b0" d="M-16 -52L-2 -69 17 -56 0 -46Z"/><path fill="none" class="rune17" stroke="#095367" stroke-width="4" stroke-linecap="round" d="M-4 -28c-12 -17 21 -20 14 -1q-2 7 -12 8l-1 6M-5 -29q8 6 9 -3"/><path fill="#6ba141" d="M-32 -6L-33 -20 -22 -12 -17 -23 -11 -7 -23 -3Z"/></g>`;
const sea=`<defs>
 <linearGradient id="stone" x2=".28" y2="1"><stop stop-color="#fff5c3" stop-opacity=".29"/><stop offset=".54" stop-color="#ffe9c9" stop-opacity=".04"/><stop offset="1" stop-color="#230e31" stop-opacity=".11"/></linearGradient>
 <radialGradient id="pool"><stop stop-color="#000" stop-opacity=".56"/><stop offset="1" stop-color="#071527" stop-opacity="0"/></radialGradient>
 <linearGradient id="edge" x2="0" y2="1"><stop stop-color="#ae8867"/><stop offset=".25" stop-color="#694944"/><stop offset="1" stop-color="#263242"/></linearGradient>
 </defs><ellipse rx="576" ry="305" cy="33" fill="url(#pool)"/>
 <path d="M-538 16L0 290 538 16" stroke="#88fff9" stroke-opacity=".48" transform="translate(0 6)" stroke-dasharray="31 7 11 8" stroke-width="3" fill="none" class="foam"/>`;
function paving(p,f){
 const patina=p%5===1?'<path d="M-34 -11l13 10 -7 2 12 4m-5 -6 6 -4" stroke="#433038" fill="none" stroke-width="1.8" opacity=".38"/>':p%4===0?'<path d="M19 -10l-7 6 8 4 8 -6z" fill="#fff9cd" opacity=".15"/>':'';
 return '<path d="'+diamond+'" fill="url(#stone)"/>'+(f?'<path class="foam" d="M-34 2q6 -4 12 0t12 0M11 3q6 -4 12 0t12 0" fill="none" stroke="#ccfaf5" stroke-dasharray="7 6" stroke-width="1.7" opacity=".6"/>':patina);
}
function pawn(u){
 const scale=u.role===6?1.03:1.29;
 if(Anime.a(u))return `<g class="body" style="--delay:-${u.id*.53}s"><g transform="scale(${scale})">${Anime.dessin(u)}</g></g>`;
 return `<g class="body" style="--delay:-${u.id*.53}s"><g transform="scale(${scale})"><g class="idle">${bot(u)}</g><g class="strike">${bot(u,true)}</g></g></g>`;
}
const effects={ward:'Bouclier de 15 PV, sans cumul · 1/tour',blink:'Téléportation · +14 à Minuit, 2 charges max.',bet:'Prochaine attaque alliée : +10 ou −4, 50/50 · 1/tour',boost:'Prochaine attaque alliée +8 · 1/tour',speed:'Gagne 2 PM · 1/tour',fate:'50 % bouclier 18, sinon −4 à la prochaine attaque alliée · 1/tour',relay:'Échange ta place avec une de tes invocations en vue',drain:'Vol de vie de 50 %',area:'16 dégâts aux ennemis en croix',trap:'18 dégâts à la première entrée ennemie · 2 pièges max.',summon:'Agit après son maître',jump:'Bond sur une case libre, même derrière un obstacle',mark:'Prochaine attaque reçue +8 dégâts',shield:'Absorbe 12 dégâts jusqu’à épuisement'};
function describe([name,cost,min,max,dmg,push,effect,el,rate,cd,chance,pet]){
 const head=name+(cd?' · recharge '+cd+' tour'+(cd>1?'s':''):'')+' · '+(el?Combat.elements[el]+' · ':'')+cost+' PA · '+min+'–'+max+' PO · ';
 if(pet)return head+pet.hp+' PV · '+pet.mp+' PM · '+pet.attack+' '+pet.damage+' dégâts à '+pet.range+' PO'+(pet===Combat.beasts[7]?' · tacle':'');
 const detail={bet:'Prochaine attaque +10 ('+chance+' %) ou −4',dice:chance+' % de doubler · '+Math.round(dmg/2)+' ou '+dmg*2+' dégâts',omen:'Soin 50/50 · '+(-dmg-8)+' ou '+(-dmg+8)+' PV',bash:dmg+' dégâts · bonus égal à la moitié du bouclier, max +10',burst:dmg+' dégâts · consomme les charges · 1/tour',rage:dmg+' dégâts · +1 par 4 PV perdus, max +14',venom:dmg+' dégâts, puis 6 en fin de manche ×2 · 1/tour',clean:'Soin '+(-dmg)+' · enlève poison, marque et malus de n’importe quelle classe · 1/tour',break:dmg+' dégâts après destruction du bouclier'};
 if(detail[effect])return head+detail[effect];
 return head+(effect==='area'?dmg+' dégâts en croix':effect==='drain'?dmg+' dégâts':effects[effect]||(dmg<0?'Soin +'+(-dmg):dmg+' dégâts')+(push<0?' · attire de 2 cases'+(name==='Grappin'&&Combat.options.hisser&&!s.flat?', même en montée':''):push?' • repousse de 2 cases':''))+(rate?' · vol de vie '+rate+' % · 1 fois par tour':'');
}
const linkNames={cross:'Tir croisé',pass:'Passe décisive',mend:'Raccommodage'};
function possibleLink(hit){
 if(!hit?.variants)return hit?.combo;
 const possibilities=hit.variants.map(h=>h.combo).filter(Boolean);
 if(!possibilities.length)return null;
 const strongest=possibilities.reduce((a,b)=>a.amount>=b.amount?a:b);
 return {...strongest,variable:hit.variants.some(h=>h.combo?.amount!==strongest.amount)};
}
function linkText(combo){
 const ally=Combat.unitName(s.units[combo.ally]);
 return linkNames[combo.type]+' · '+ally+' · +'+combo.amount+({cross:' dégâts',pass:' à sa prochaine attaque',mend:' soins'})[combo.type];
}
let bref=false; // vrai quand le détail ✓ / ✗ affiche déjà l'abri et la hauteur
function damageText(hit){
 const total=hit.delta+(hit.trapDelta||0),shield=(hit.absorbed||0)+(hit.trapAbsorbed||0);
 let msg=(total>0?'+':'')+total+' PV'+(shield?' · −'+shield+' bouclier':'');
 if(hit.cover&&!bref)msg+=' · abri −'+hit.cover;
 if(hit.high&&Combat.highland.power&&!bref)msg+=' · d’en haut +'+Combat.highland.power;
 if(hit.fall!=null)msg+=' · dont chute '+(hit.fall||0)+' PV';
 if(['step','push'].includes(hit.shock))msg+=' · dont choc '+hit.shockDelta+' PV'+(hit.shockAbsorbed?' et −'+hit.shockAbsorbed+' bouclier':'');
 if(hit.trapDelta!=null)msg+=' · piège inclus';
 return msg;
}
function result(hit){
 if(hit.pet)return hit.pet.hp+' PV · '+hit.pet.mp+' PM · '+hit.pet.attack+' '+hit.pet.damage+' dégâts';
 if(hit.variants)return (active(s).lucky?'30/70':'50/50')+' · '+hit.variants.map(damageText).join(' ou ');
 if(hit.zone)return hit.hits.map(h=>Combat.unitName(h.v)+' '+damageText(h)).join(' · ')+(hit.heal?' · +'+hit.heal+' PV volés':'');
 if(hit.effect==='drain'||hit.heal)return damageText(hit)+' · +'+hit.heal+' PV volés';
 if(hit.effect==='break'&&hit.v.shield)return damageText(hit)+' · bouclier détruit';
 return effects[hit.effect]||damageText(hit);
}
function rescueInfo(v){
 return 'Relève · '+Combat.unitName(v)+' · ◆ '+Math.max(12,v.shield)+' et +1 PA au prochain tour';
}
function anchorInfo(u){
 const ally=Combat.rescueTarget(s,u);
 if(ally)return rescueInfo(ally)+' · Amarrer pour 1 PA';
 const shelter=Combat.sheltered(s,u.p)?'Abri · −3 à distance. ':'';
 if(u.anchor)return shelter+'Amarré · immunisé aux poussées et au courant jusqu’à la fin de la manche.';
 if(u.resistFlow)return shelter+'Bottes d’écume · courant refusé, les poussées restent possibles.';
 const {hit,dest}=Combat.driftInfo(s,u);
 if(hit)return shelter+'Choc de marée prévu · '+damageText(hit)+' · Amarrer (1 PA) évite le choc.';
 if(dest!==u.p)return shelter+'Le courant te déplacera de 1 case en fin de manche. Amarrer (1 PA) bloque courant et poussées.';
 return shelter+'Pas de dérive prévue ici. Amarrer (1 PA) bloque les poussées et le courant jusqu’à la fin de la manche.';
}
function threats(p){
 // Check direct fire from current positions after the active hero vacates its old square.
 const view={...s,units:s.units.map(u=>u.id===s.i?{...u,p}:u)};
 return s.units.filter(u=>u.hp&&u.team!==active(s).team&&
  Combat.dist(u.p,p)<=(u.role===6?Combat.species(u).range+(Combat.species(u).range>1&&Combat.height(s,u.p)>Combat.height(s,p)?Combat.highland.range:0):Combat.reach(s,u,0,p))&&Combat.visible(view,u.p,p));
}
// L'expression survit au rafraîchissement du plateau et disparaît sans bloquer le tour.
let expression=null;
function syncExpression(){
 const e=expression;
 if(!e||s!==e.game||!s.units[e.id]?.hp)return;
 $('unit'+e.id)?.querySelector('.body')?.classList.add('attacking');
 for(const portrait of [$('order').children[e.id],s.i===e.id?$('portrait'):null]){
  if(!portrait)continue;
  portrait.style.setProperty('--visage',e.position);
  portrait.classList.add('expressif');
 }
}
function clearExpression(){
 if(!expression)return;
 clearTimeout(expression.timer);
 $('unit'+expression.id)?.querySelector('.body')?.classList.remove('attacking');
 document.querySelectorAll('.expressif').forEach(el=>el.classList.remove('expressif'));
 expression.panel.remove();expression=null;
}
function castExpression(u,name,animate){
 const panel=document.createElement('div');
 panel.className='caseBD';
 const position=(u.role%4)*100/3+'% '+Math.floor(u.role/4)*100/3+'%';
 panel.style.setProperty('--visage',position);
 panel.style.setProperty('--camp',colors[u.team]);
 panel.style.setProperty('--sens',u.team?-1:1);
 panel.setAttribute('aria-hidden','true');
 panel.innerHTML='<i></i><b></b>';
 if(u.team&&Combat.unitName(u)!==roles[u.role].name&&window.portraitsPort?.[u.id])panel.firstElementChild.style.background='center/cover url('+window.portraitsPort[u.id]+')';
 panel.lastElementChild.textContent=name;
 const duration=animate?Math.max(360,1080/actionRate):850;
 panel.style.setProperty('--duree',duration+'ms');
 if(animate)$('sea').append(panel);
 expression={game:s,id:u.id,panel,position,timer:setTimeout(clearExpression,duration)};
 syncExpression();
}
function board(){
 const avant=depth;depth=vertical.matches?ETIRE:1;if(avant!==depth)$('arena').innerHTML='';
 $('arena').setAttribute('viewBox','-551 '+-354*depth+' 1102 '+685*depth);
 const a=active(s),r=routes.get(hover),target=typeof mode==='number'&&hover>=0?preview(s,mode,hover):null;
 let base='',units='',tags='',hits='',msg=tip;
 // Un héros placé devant le héros actif ou visé devient translucide.
 const focus=[a,hover>=0?at(s,hover):null].filter(Boolean);
 const masque=(u,v)=>{if(v===u||!v.hp||!u.hp)return false;const [ux,uy]=xy(u.p),[vx,vy]=xy(v.p);return Math.abs(ux-vx)<=60&&uy>vy&&uy-vy<=62*depth};
 const hides=u=>focus.some(v=>masque(u,v));
 // Deux héros l'un derrière l'autre s'écartent un peu de côté, sans quitter leur case.
 const colle=(u,v)=>masque(u,v)&&Math.abs(xy(u.p)[0]-xy(v.p)[0])<30;
 const ecart=u=>17*(s.units.some(v=>colle(v,u))-s.units.some(v=>colle(u,v)));
 const spell=typeof mode==='number'?Combat.skill(a,mode):null;
 const blocked=p=>spell&&!['jump','blink'].includes(spell[6])&&Combat.dist(a.p,p)>=spell[2]&&Combat.dist(a.p,p)<=Combat.reach(s,a,mode,p)&&!Combat.visible(s,a.p,p);
 if(r&&mode==='move'){
  const danger=threats(hover);
  msg=(r.cost+Combat.tackle(s,a))+' PM · '+(s.flat?'':'Hauteur '+Combat.height(s,hover)+' · ')+(danger.length?'Tir de base possible depuis la position de '+danger.map(u=>Combat.unitName(u)).join(', '):'Hors des tirs de base actuels');
  let view=s,arrival={...a,p:hover};
  if(s.traps.some(t=>t.p===hover&&t.team!==a.team)){
   view=structuredClone(s);
   play(view,'move',hover);
   arrival=view.units[a.id];
   msg+=' · Piège '+damageText(view.events.find(e=>e.trap&&e.id===a.id));
  }
  if(arrival.hp&&Combat.sheltered(s,hover))msg+=' · Abri (−3 à distance)';
  const ally=Combat.rescueTarget(view,arrival);
  if(ally)msg=rescueInfo(ally)+' · après déplacement';
  if(arrival.hp&&flow(s,hover)&&!a.anchor&&!a.resistFlow){
   const {hit}=Combat.driftInfo(view,arrival);
   msg+=hit?' · Choc de marée prévu '+damageText(hit):' · Courant';
  }
 }
 if(hover>=0&&maps[s.map].walls.includes(hover))msg=(s.flat?'Obstacle':Paysage.name(s,hover))+' · bloque la marche et la vue · abri sur les cases voisines · choc de 8 si projeté contre lui';
 else if(hover>=0&&blocked(hover))msg='À portée, mais la ligne de vue est bloquée.';
 else if(hover>=0&&spell&&Combat.dist(a.p,hover)>Combat.reach(s,a,mode,hover))msg='Hors de portée · '+Combat.dist(a.p,hover)+' cases sur '+Combat.reach(s,a,mode,hover);
 else if(hover===a.p&&mode==='move')msg=anchorInfo(a);
 else if(hover>=0&&mode==='move'&&at(s,hover)?.team===a.team&&at(s,hover).role!==6){
  const ally=at(s,hover);
  msg=Combat.unitName(ally)+' · '+ally.hp+' PV · '+(ally.relayAP?'Relève · +1 PA au prochain tour':ally.rescued?'Relève déjà reçue':ally.hp*2<=Combat.maxHp(ally)?'Relève possible · Amarrer sur une case voisine':'Relève disponible à mi-vie');
 }
 if(hover>=0&&mode==='move'&&at(s,hover)?.role===6){
  const pet=at(s,hover),type=Combat.species(pet);
  msg=type.name+' · '+teams[pet.team]+' · '+pet.hp+'/'+type.hp+' PV · '+type.mp+' PM · '+type.attack+' '+type.damage+' dégâts · '+Combat.orders[pet.order];
 }
 if(hover>=0&&!r&&mode==='move'&&!at(s,hover)&&!maps[s.map].walls.includes(hover)&&!s.flat)msg='Hauteur '+Combat.height(s,hover)+' · hors de tes PM. '+(Combat.climb(active(s))?'Monter coûte 1 PM de plus, un niveau à la fois.':'Un niveau à la fois.');
 const raisons=target?.v?Aide.detail(s,mode,hover):null;
 if(spell&&hover>=0&&!target?.v&&!maps[s.map].walls.includes(hover))msg=Aide.refus(s,mode,hover)||msg;
 bref=!!raisons;
 if(target?.v)msg=(target.zone||['trap','summon','relay'].includes(target.effect)?target.name:Combat.unitName(target.v))+' · '+result(target)+(target.effect!=='relay'&&target.dest!==hover?' · déplacement de '+(Math.abs(x(target.dest)-x(hover))+Math.abs(y(target.dest)-y(hover)))+' case(s)':'');
 bref=false;
 if(hover>=0&&!s.flat&&!maps[s.map].walls.includes(hover)&&mode==='move'&&!at(s,hover))msg=Paysage.name(s,hover)+' · '+msg;
 for(const p of tileOrder){
  const H=Combat.height(s,p),L=H*marche;
  const [X,Y]=xy(p),tr='transform="translate('+X+' '+Y+')"',u=at(s,p),f=flow(s,p),wall=maps[s.map].walls.includes(p);
  const aim=typeof mode==='number'?preview(s,mode,p):null;
  let fill=f?'#008898':['#f5d69f','#ffebc5','#f5e1bd','#f2cea0'][(p*17+y(p)*2)%4],line=f?'#61c4c6':'#a47648';
  if(s.map===1){fill=f?'#487db1':p%2?'#b4d7ed':'#92bfd4';line='#d6efff'}
  if(s.map===2){fill=f?'#d85d32':p%2?'#ac7f76':'#95676c';line='#eaad89'}
  if(!auto()&&mode==='move'&&routes.has(p)){fill=f?'#18b9bc':'#69e7cd';line='#a2fff0'}
  if(aim){fill=[2,7,9,11,12,15].includes(a.role)&&Combat.skill(a,mode)[4]<=0?'#75ce9c':'#f1b58b';line='#fff0bb'}
  if(aim?.v||p===a.p||p===target?.dest||p===hover||mode==='move'&&r?.includes(p)){line='#fff4ae';fill=aim?.v&&Combat.skill(a,mode)[4]<=0?'#62e693':aim?.v?'#ff996a':'#efc465'}
  const link=possibleLink(aim);if(link){fill='#f8c65c';line='#fff4c4'}
  if(target?.zone?.includes(p)){fill='#ff6938';line='#fff3c9'}
  if(!s.flat){
   base+='<g '+tr+'><g transform="scale(1 '+depth+')"><use href="#land'+p+'"/>';
   const focusTile=aim?.v||p===a.p||p===target?.dest||p===hover||mode==='move'&&r?.includes(p)||target?.zone?.includes(p);
   const depart=Pose.actif()?Pose.camp(p):null;
   if(depart!==null)base+='<path d="'+diamond+'" fill="'+colors[depart]+'" fill-opacity="'+(p===hover&&Pose.ouverte(p)?.85:Pose.tour()===depart?.5:.24)+'" stroke="'+(p===hover&&Pose.ouverte(p)?'#fff4ae':colors[depart])+'" stroke-width="'+(p===hover?4:2)+'"/>';
   else if(focusTile||aim||!auto()&&mode==='move'&&routes.has(p)){
    base+='<path d="'+diamond+'" fill="'+fill+'" fill-opacity="'+(focusTile?.69:.53)+'" stroke="'+line+'" stroke-width="'+(focusTile?3:2)+'"/>';
   }
  }else base+=`<g ${tr}><g transform="scale(1 ${depth})"><path d="M-58 0V${17+L}L0 ${47+L} 58 ${17+L}V0" fill="url(#edge)" stroke="#321c1b" stroke-width="2"/><path d="M0 29V${46+L}L58 ${17+L}V0" fill="#86725c"/>${L?'<path d="M-57 '+(L+2)+'L0 '+(31+L)+' 57 '+(L+2)+'" fill="none" stroke="#2b1a1c" stroke-width="2" opacity=".55"/>':''}<path d="${diamond}" fill="${fill}" stroke="${line}" stroke-width="2"/>${s.flat?'':'<path d="'+diamond+'" fill="'+['#2b1533','#fff','#fff'][H]+'" opacity="'+(f?0:['.2','.06','.34'][H])+'"/>'}${paving(p,f)}<path d="M-50 0L0 -25 50 0" fill="none" stroke="#fff4b6" opacity=".42" stroke-width="2"/><path d="M-51 1L0 26 51 1" stroke="#392131" opacity=".25" fill="none" stroke-width="3"/>`;
  if(f&&!wall)base+=`<path transform="rotate(${f===1?153:-27})" stroke="white" opacity=".7" fill="none" stroke-width="4" d="M-12 -8L0 0 -12 8M2 -8L14 0 2 8"/>`;
  else if(!u&&!H&&mode==='move'&&routes.has(p))base+='<ellipse rx="5" ry="3" fill="#216d73"/>';
  else if(s.flat&&!u&&p%3===0)base+='<path d="M-25 1l8 4m4 2l4 2" stroke="#546f66" opacity=".35" stroke-width="2"/>';
  if(s.flat&&!f&&!wall&&!aim&&!routes.has(p)&&p%3!==0)base+='<path d="M-25 2l-4 -5 7 3 4 -6 -1 8Z" fill="#6a6738"/><circle cx="18" cy="3" r="2" fill="#ffe59e"/>';
  if(H&&!wall&&!u)base+='<g class="altitude'+(aim||p===hover||target?.zone?.includes(p)||!auto()&&mode==='move'&&routes.has(p)?' utile':'')+'" transform="translate(0 '+(x(p)<8&&y(p)<8&&maps[s.map].walls.includes(p+10)?-9:4)+')" pointer-events="none"><rect x="-9" y="-9" width="18" height="16" rx="5" fill="#0b2a38" stroke="'+(H===2?'#ffcd58':'#cfeee0')+'" stroke-width="1.2" opacity=".9"/><text y="4" text-anchor="middle" font-size="13" font-weight="900" fill="#ffe19c">'+H+'</text></g>';
  const trap=s.traps.find(t=>t.p===p);
  if(trap)base+='<path d="M-20 1L0 -12 20 1 0 13Z" stroke="'+colors[trap.team]+'" fill="#321a32" stroke-width="4"/><path d="M-6 -5L6 6M-6 6L6 -5" stroke="white" stroke-width="3"/>';
  if(!wall&&blocked(p))base+='<path d="'+diamond+'" fill="#20182e" opacity=".48"/><path d="M-9 -5L9 5M-9 5L9 -5" stroke="#ffe2ce" stroke-width="3"/>';
  if(p!==a.p&&p===Combat.drift(s,a)&&mode==='move')base+='<path d="'+diamond+'" fill="none" stroke="#fff9a3" stroke-width="4" stroke-dasharray="7 5"/>';
  base+='</g></g>';
  // Gué et Givre : obstacles et personnages passent derrière les cases plus hautes placées devant eux.
  let cache='';
  if((wall||u)&&!s.flat){
   for(const q of [x(p)<8?p+1:-1,y(p)<8?p+9:-1,x(p)<8&&y(p)<8?p+10:-1])if(q>=0&&Combat.height(s,q)>H){
    const [A,B]=xy(q),w=Combat.height(s,q)===2?.92:1;
    cache+='<path transform="translate('+(A-X)+' '+(B-Y)+') scale('+w+' '+w*depth+')" d="M-58 0L0 -29 58 0V60L0 89 -58 60Z"/>';
   }
   if(cache)units+='<mask id="cache'+p+'" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600"><path d="M-300 -300h600v600h-600Z" fill="#fff"/>'+cache+'</mask>';
  }
  if(wall)units+='<g '+tr+(cache?' mask="url(#cache'+p+')"':'')+' opacity="'+(x(p)&&y(p)&&(at(s,p-10)||hover===p-10||hover===p-1||hover===p-9)?.38:1)+'"><ellipse rx="39" ry="15" cy="3" fill="#180f27" opacity=".34"/>'+(s.flat?(p%3===1?keg:post):Paysage.obstruction(s.map,p))+'</g>';
  if(u){
   const c=colors[u.team];
   units+=`<g ${tr}${cache?` mask="url(#cache${p})"`:''}><g id="unit${u.id}" class="fighter"><ellipse rx="39" ry="17" fill="${c}" stroke="#271822" stroke-width="3"/><ellipse rx="33" ry="13" fill="#251622" stroke="${u===a?'#fff5b2':c}" stroke-width="3"/><g transform="scale(${depth>1?1.07:p===0?.83:1})">${u===a?'<ellipse class="halo" rx="45" ry="21" fill="none" stroke="#ffdf81" stroke-width="3" stroke-dasharray="14 5"/>':''}<g opacity="${hides(u)?.55:1}" transform="translate(${ecart(u)} 0)">${pawn(u)}</g></g></g></g>${cache?`<ellipse ${tr} rx="39" ry="17" fill="none" stroke="${c}" stroke-width="3" opacity=".85" pointer-events="none"/>`:''}`;
   tags+=`<g ${tr} pointer-events="none"><g id="tag${u.id}"><g transform="scale(${depth>1?1.07:p===0?.83:1})"><g transform="translate(${ecart(u)} ${u.role===6?-4:-23})">
   ${u.role===6&&u.owner===a.id?'<g transform="translate(-33 -51)"><circle r="13" fill="#241923" stroke="'+c+'" stroke-width="2"/><text y="6" fill="#fff1b7" text-anchor="middle" font-size="17" font-weight="bold">'+(Combat.summons(s,a.id).indexOf(u)+1)+'</text></g>':''}
   <g transform="translate(0 -85) scale(${depth>1?1.34:1}) translate(0 85)"><rect x="-31" y="-94" width="62" height="18" rx="6" fill="#091e29"/><rect x="-28" y="-91" height="12" rx="3" width="${56*u.hp/Combat.maxHp(u)}" fill="${c}"/>
   ${u.relayAP||u===Combat.rescueTarget(s,a)?'<g class="rescueBadge" transform="translate(57 -85)"><rect x="-24" y="-13" width="48" height="24" rx="9" fill="#0b2a38" stroke="#ffe19c" stroke-width="2"/><text y="4" text-anchor="middle" fill="#ffe19c" font-size="13" font-weight="900">'+(u.relayAP?'+1 PA':'SOS')+'</text></g>':''}
   <text y="-79" text-anchor="middle" fill="white" stroke="#102534" stroke-width="3" paint-order="stroke" font-size="17" font-weight="800">${u.hp}</text></g>
   ${H?'<g transform="translate(-43 -85)"><rect x="-10" y="-10" width="19" height="19" rx="6" fill="#0b2a38" stroke="#ffe19c" stroke-width="1.5"/><text y="5" text-anchor="middle" fill="#ffe19c" font-size="14" font-weight="900">'+H+'</text></g>':''}
   ${u===a?'<path d="M-12 -113H12L0 -99Z" stroke="#735122" stroke-width="2" fill="#ffd46a"/>':''}
   ${u.mark||u.shield?'<text x="0" y="-62" text-anchor="middle" fill="#fff5c3" stroke="#382241" stroke-width="5" paint-order="stroke" font-size="16" font-weight="bold">'+(u.mark?'◎ +8 ':'')+(u.shield?'◆ '+u.shield:'')+'</text>':''}
   ${u.pass||u.poison||u.boost||u.charges&&u===a?'<text x="0" y="12" text-anchor="middle" fill="#ffffcd" stroke="#291935" stroke-width="4" paint-order="stroke" font-size="15" font-weight="bold">'+[u.pass?'✦ +'+u.pass:'',u.poison?'Venin '+u.poison:'',u.boost?(u.boost>0?'+':'')+u.boost:'',u.charges&&u===a?'×'+u.charges:''].filter(Boolean).join(' ')+'</text>':''}
   ${u.anchor?'<circle cx="28" cy="-58" r="14" fill="#132542" stroke="#ffe478" stroke-width="2"/><text x="28" y="-52" text-anchor="middle" fill="#ffe478" font-size="19">⚓︎</text>':''}</g></g></g></g>`;
  }
  if(link)units+=`<g transform="translate(${X} ${Y-(depth>1?153:139)}) scale(${depth>1?1.35:1})" class="linkBadge"><rect x="-28" y="-13" width="56" height="25" rx="9" fill="#132836" stroke="#ffd679" stroke-width="2"/><text y="5" text-anchor="middle" fill="#ffdf91" font-size="16" font-weight="900">✦ +${link.amount}${link.variable?'?':''}</text></g>`;
  hits+=`<path transform="translate(${X} ${Y}) scale(1 ${depth})" data-p="${p}" d="${diamond}"/>`;
 }
 for(const u of s.units)if(u.hp){
  let [X,Y]=xy(u.p);
  const behind=u.p-10;
  const gap=x(u.p)&&y(u.p)?(Y-xy(behind)[1])/depth:130;
  const h=Math.min(Math.max(8,gap-10),x(u.p)&&y(u.p)?(at(s,behind)||mode==='move'&&routes.has(behind)||typeof mode==='number'&&preview(s,mode,behind)?.v?30:48):94)*depth;
  hits+=`<rect x="${X-27}" y="${Y-h}" width="54" height="${h}" data-p="${u.p}"/>`;
 }
 // Les zones de clic des silhouettes et des sommets peuvent recouvrir une case en contrebas.
 if(!s.flat)for(const p of tileOrder){
  const [X,Y]=xy(p);
  hits+='<ellipse cx="'+X+'" cy="'+Y+'" rx="19" ry="'+8*depth+'" data-p="'+p+'"/>';
  if(hover===p&&!at(s,p)&&!maps[s.map].walls.includes(p)){
   base+='<g transform="translate('+X+' '+Y+') scale(1 '+depth+')" pointer-events="none"><path d="'+diamond+'" fill="none" stroke="#fff4b1" stroke-width="3"/></g>';
  }
 }
 const chanceLink=possibleLink(target);if(chanceLink){
  const [ax,ay]=xy(a.p),[bx,by]=xy(s.units[chanceLink.ally].p);
  base+='<path d="M'+ax+' '+ay+' Q'+(ax+bx)/2+' '+(Math.min(ay,by)-70)+' '+bx+' '+by+'" class="linkArc"/>';
  if(!raisons)msg=(chanceLink.variable?linkNames[chanceLink.type]+' selon tirage':linkText(chanceLink))+' · '+msg;
 }
 if(!$('boardLayer'))$('arena').innerHTML='<g id="landscape" pointer-events="none"><g transform="scale(1 '+depth+')">'+sea+'</g>'+(s.flat?'':Paysage.draw(s,depth,marche))+'</g><g id="boardLayer"></g>';
 $('boardLayer').innerHTML=base+units+tags+'<g fill="transparent">'+hits+'</g>';
 if(Pose.actif())msg=Pose.conseil(hover);
 $('hint').textContent=msg;Aide.affiche($('hint'),raisons);
 if(!busy)Aide.conseille(s,target?.v?target:null,s.round+'/'+s.i,s.winner===null&&!auto()&&!$('modal').open&&!location.search.includes('demo=')&&!Accueil.ouvert()&&!Accueil.enTuto()&&!Pose.actif());
 syncExpression();
}

// Passifs affichés avant et pendant le combat. Les précisions complètent le texte du moteur.
const precisions={7:'Les sorts qui brisent le bouclier l’ignorent.',8:'Les charges se perdent à la fin du tour.',10:'Sans effet quand la marée est calme.'};
function passif(role){
 const [nom,...suite]=roles[role].passive.split(' · ');let effet=suite.join(' · ');
 effet=effet[0].toUpperCase()+effet.slice(1);
 if(precisions[role])effet+=' '+precisions[role];
 effet=effet.replace('Esquive le tacle.','Quitte le contact d’un ennemi sans payer de PM en plus.');
 if([1,7,13].includes(role))effet+=' Tacle : le quitter coûte 1 PM de plus aux ennemis.';
 if(!s.flat&&!Combat.climb({role}))effet+=' Monte d’un niveau pour 1 PM.';
 return {nom,effet};
}
function passivePanel(){
 const ligne=u=>{const p=passif(u.role);return `<div class="passifLigne${u===active(s)?' actif':''}${u.hp?'':' ko'}">${face(u,46)}<div><b>${Combat.unitName(u)}</b> · <strong>${p.nom}</strong><br>${p.effet}</div></div>`};
 dialog('Passifs des héros','<p>Un passif agit tout seul, sans coût.</p>'+[0,1].map(t=>`<h3 class="passifCamp" style="color:${colors[t]}">${teams[t]}</h3>`+s.units.slice(0,s.count).filter(u=>u.team===t).map(ligne).join('')).join(''));
 $('close').textContent='Retour au combat';
}
function petPanel(a,pets){
 if(auto()||busy||a!==active(s))return;
 dialog('Ordres des invocations',`<p>Chaque créature agit après toi. Son ordre reste actif jusqu’à ce que tu le changes, sans coût en PA.</p>
 ${pets.map((pet,i)=>{
  const t=Combat.species(pet);
  return `<section class="pet"><div class="row">${face(pet,60)}<div><strong>${i+1} · ${t.name} · ${pet.hp}/${t.hp} PV</strong><br>${t.mp} PM · ${t.attack} · ${t.damage} dégâts à ${t.range} PO${pet.kind===7?' · Tacle':''}</div></div>
  <div class="commands">${Combat.orders.map((label,order)=>`<button data-pet="${pet.id}" data-order="${order}" aria-pressed="${pet.order===order}">${label}</button>`).join('')}</div></section>`
 }).join('')}
 <p><b>Attaquer</b> · Poursuit les ennemis et frappe dès qu’une cible est accessible.</p>
 <p><b>Protéger</b> · Reste près de toi et vise les adversaires à trois cases ou moins de toi.</p>
 <p><b>Suivre</b> · Revient à tes côtés et attaque à portée sans partir en chasse.</p>`);
 const buttons=[...$('modal').querySelectorAll('[data-pet]')];
 for(const b of buttons)b.onclick=()=>{
  if(Combat.command(s,Number(b.dataset.pet),Number(b.dataset.order))){
   Distance.ordre(Number(b.dataset.pet),Number(b.dataset.order));
   for(const el of buttons)if(el.dataset.pet===b.dataset.pet)el.setAttribute('aria-pressed',String(el===b));
   board();
  }
 };
 $('close').textContent='Retour au combat';
}
function etatMedaille(id,pv,maximum,choc=false){
 const medal=$('order')?.children[id],barre=medal?.querySelector('.santeEquipe')
 if(!barre||!maximum)return
 const reste=Math.max(0,Math.min(1,pv/maximum))
 barre.hidden=reste>=1||reste===0
 barre.firstElementChild.style.transform='scaleX('+reste+')'
 barre.classList.toggle('critique',reste<=.3)
 if(choc&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  medal.animate([{filter:'brightness(1.75) saturate(.5)'},{filter:'none'}],{duration:270,easing:'ease-out'})
}
function render(note){
 if(Pose.actif()){$('end').classList.remove('pret');Pose.affiche();return}
 if(expression&&(expression.game!==s||!s.units[expression.id]?.hp))clearExpression();
 const a=active(s),role=roles[a.role],c=colors[a.team];
 hover=-1;routes=paths(s);
 $('arena').innerHTML='';
 $('sea').dataset.map=s.map;
 $('reliefLabels').hidden=s.flat;
 document.querySelector('#round small').textContent=window.patrouille?.quartierNom||maps[s.map].name;
 $('order').innerHTML=s.units.slice(0,s.count).map(u=>`<div class="medal ${u===a?'selected':''} ${!u.hp?'dead':''}" style="--team:${colors[u.team]}" title="${teams[u.team]} • ${Combat.unitName(u)} • ${u.hp} PV • ${worn(u)} • ${Combat.elements[u.rune]} • Passif ${passif(u.role).nom} : ${passif(u.role).effet}">${face(u,42)}<span class="santeEquipe" aria-hidden="true" hidden><i></i></span></div>`).join('');
 s.units.slice(0,s.count).forEach((u,i)=>etatMedaille(i,u.hp,Combat.maxHp(u)));
 $('order').classList.toggle('many',s.count>7);
 $('num').textContent='Manche '+s.round;
 const phase=['Descente','Calme','Montée'];
 $('water').parentElement.style.display='flex';
 $('water').parentElement.style.flexDirection='column-reverse';
 $('water').textContent=phase[Combat.tideAt(s)+1];
 $('water').previousElementSibling.style.display='block';
 $('water').previousElementSibling.textContent='Puis '+phase[Combat.tideAt(s,s.round+1)+1].toLowerCase();
 $('portrait').innerHTML=face(a,84);
 $('card').innerHTML=`<small style="color:${c}">${Distance.enCombat()?(a.team===Distance.camp()?'Vous':'Adversaire'):watching()?'IA':level?(a.team?'IA':'Vous'):'Équipe'} · ${teams[a.team]}${Combat.unitName(a)===role.name?'':' · '+role.name} </small><h2>${Combat.unitName(a)}</h2><p>${a.hp}/${Combat.maxHp(a)} PV${a.shield?' ◆'+a.shield:''}　<span style="color:#ffcf74">${a.ap} PA</span>　<span style="color:#70e1db">${a.mp} PM</span></p><div id="wear">${a.pass?'Passe +4':a.linked?'✦ Combo joué':a.role===8?'Charges '+a.charges+'/2':a.boost?'Attaque '+(a.boost>0?'+':'')+a.boost:a.items.filter(Boolean).length+' objet(s)'} · ${Combat.elements[a.rune]}</div><button id="passif" type="button" title="${passif(a.role).effet}">✦ ${passif(a.role).nom}</button>`;
 const pets=a.role===5?Combat.summons(s,a.id):[];
 const noSpirit=a.role===5&&!pets.length;
 if(pets.length&&!auto()&&s.winner===null){
  $('wear').innerHTML='<button id="orders">Ordres · '+pets.length+'/2 ▾</button>';
  $('orders').onclick=()=>petPanel(a,pets);
 }
 const unavailable=n=>pets.length===2&&role.skills[n][6]==='summon'?'2 sur 2':Combat.cooldown(a,n)?'Bloqué · '+Math.min(Combat.cooldown(a,n),Combat.skill(a,n)[9])+' t.':(a.used&(1<<n))?'Déjà lancé':a.drained&&n===1?'Déjà lancé':noSpirit&&n===2?'Invoque avant':'';
 const options=[['move','Marcher',(s.flat?'1 PM / case':Combat.climb(a)?'1 PM, 2 en montée':'1 PM, même en montée')+(Combat.tackle(s,a)?' +1 tacle':''),0,!a.mp],...role.skills.map(([name,cost],n)=>[n,name,a.spells[n]?unavailable(n)||cost+' PA':'Non appris',n>=3?[5,9,8,3,10][n-3]:a.role>=7?[[3,10,4],[8,9,2],[8,5,1],[3,7,2],[5,1,6],[1,8,0],[3,4,9],[1,4,8],[1,6,10]][a.role-7][n]:a.role>=3?[[1,8,9],[3,5,8],[1,8,5]][a.role-3][n]:n===2?8+a.role:1+2*a.role+n,cost>a.ap||!a.spells[n]||!!unavailable(n)]).filter(([id])=>a.spells[id]),['anchor',a.anchor?'Amarré':'Amarrer',a.anchor?'Protégé':'1 PA · Anti-poussée',7,a.anchor||!a.ap]];
 if(a.items.includes(14)&&flow(s,a.p)&&!a.anchor)options.splice(-1,0,['boots',a.resistFlow?'Suivre':'Résister','Courant · 0 PA',0,false]);
 $('actions').classList.toggle('manySpells',options.length>8);
 $('actions').classList.toggle('packed',options.length>5);
 $('passif').onclick=passivePanel;
 $('passif').onpointerenter=()=>{$('hint').textContent='Passif · '+passif(a.role).nom+' · '+passif(a.role).effet};
 $('passif').onpointerleave=()=>{$('hint').textContent=tip};
 for(const medal of $('order').children)medal.onclick=passivePanel;
 $('actions').innerHTML=options.map(([id,name,cost,i,off],n)=>`<button class="${id===mode?'on':''}" ${off?'disabled':''} title="${id==='boots'?'Bottes d’écume · choisir de suivre ou de refuser la dérive':id==='anchor'?anchorInfo(a):n?describe(Combat.skill(a,id)):name}"><kbd>${(n+1)%10}</kbd>${icon(a.role,id)}${name}<span>${cost}</span></button>`).join('');
 Array.from($('actions').children).forEach((el,i)=>el.onclick=()=>{
  if(auto())return;
  const id=options[i][0];
  if(id==='boots'){execute(id);return}
  if(id==='anchor'){
   const ally=Combat.rescueTarget(s,a);
   if(Accueil.refuse(id))return;
   Accueil.noter(structuredClone(s),id);Son.start();Son.fx('fer',.45);play(s,id);Distance.coup(id,null,0);mode='move';
   render(ally?rescueInfo(ally)+(demo==='releve'&&s.round===1?' · Clique deux fois sur Fin du tour.':''):anchorInfo(a));Accueil.apres(id);return;
  }
  Son.start();mode=mode===id?'move':id;render();
 });
 const anchorButton=$('actions').lastElementChild;
 const ally=Combat.rescueTarget(s,a);
 if(ally){
  anchorButton.classList.add('rescueReady');
  anchorButton.querySelector('span').textContent='1 PA · Relève';
 }
 anchorButton.onpointerenter=()=>{if(!auto())$('hint').textContent=anchorInfo(a)};
 anchorButton.onpointerleave=()=>{$('hint').textContent=tip};
 for(const [idx,[i]] of options.entries()){
  if(typeof i!=='number')continue;
  const button=$('actions').children[idx];
  button.onpointerenter=()=>{$('hint').textContent=describe(Combat.skill(a,i))};
  button.onpointerleave=()=>{$('hint').textContent=tip};
 }
 // Plus une case où aller, plus un sort qui trouve une cible
 $('end').classList.toggle('pret',!auto()&&s.winner===null&&!routes.size&&!options.some(([id,,,,off])=>typeof id==='number'&&!off&&tileOrder.some(p=>preview(s,id,p)?.v)));
 tip=note||(Distance.enCombat()&&auto()?'Ton adversaire joue avec '+role.name+'…':auto()?'IA · '+Combat.unitName(a)+' prépare son tour…':a.anchor||Combat.drift(s,a)!==a.p||Combat.driftInfo(s,a).hit?anchorInfo(a):null)||(routes.size?'Clique sur une case turquoise pour avancer ou choisis un sort puis une cible.':'Choisis une action ou termine ton tour.');
 if(typeof mode==='number'){
  tip=describe(Combat.skill(a,mode));
  if(!Array.from({length:81},(_,p)=>preview(s,mode,p)).some(h=>h?.v))tip+=' · Aucune cible';
 }
 if(typeof mode==='number'&&!a.linked){
  const options=new Set(tileOrder.map(p=>possibleLink(preview(s,mode,p))?.type).filter(Boolean));
  if(options.size)tip='✦ '+[...options].map(t=>linkNames[t]).join(' / ')+' · Vise une case dorée. '+tip;
 }
 board();schedule();Accueil.suit();
}
function point(e){return e.target.hasAttribute('data-p')?Number(e.target.dataset.p):-1}
$('arena').onpointermove=e=>{if(busy||auto()||e.pointerType==='touch')return;const p=point(e);if(p!==hover){hover=p;board()}};
$('arena').onpointerleave=e=>{if(busy||auto()||e.pointerType==='touch')return;hover=-1;board()};
async function execute(n,p,cpu=false,rollValue){
 if(Pose.actif())return;
 if(cpu!==auto()||busy||s.winner!==null)return;
 if(!cpu&&Accueil.refuse(n))return;
 if(n==='boots'){if(play(s,n)&&!cpu)Distance.coup(n,null,0);render(anchorInfo(active(s)));return}
 const difficulty=aiLevel();
 if(!cpu&&Distance.enCombat())rollValue=Math.random();
 const old=structuredClone(s),a=active(old),u=at(s,p),hit=typeof n==='number'?preview(s,n,p):null;
 if(!play(s,n,p,rollValue===undefined?Math.random:()=>rollValue)){
  if(cpu&&replay){paused=true;planned=null;dialog('Replay incompatible','Une action du combat enregistré est invalide.');return}
  if(cpu){planned.moves=[];schedule();return}
  $('hint').textContent=typeof n==='number'?Aide.refus(s,n,p)||'Cible impossible.':u?teams[u.team]+' · '+Combat.unitName(u)+' · '+u.hp+' PV':"Déplacement impossible.";
  return;
 }
 if(!cpu)Distance.coup(n,p,rollValue);
 Accueil.noter(old,n,p,hit);
 const jeu=s;
 Son.start();Son.before(a,n,hit);
 busy=true;
 actionRate=(watching()?rate:1)*TEMPO;
 const tombe=old.units.some((q,i)=>q.hp>0&&!(s.units[i]?.hp>0));
 repit=tombe?PAUSE.ko:typeof n==='number'||n==='end'&&s.events.length?PAUSE.sort:PAUSE.pas;
 if(watching()){
  $('step').disabled=true;
  document.querySelector('header').inert=true;
 }else document.querySelector('main').inert=true;
 const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{
  clearExpression();
  if(typeof n==='number')castExpression(a,s.combo?'✦ '+linkNames[s.combo.type]:hit.name,animate);
  if(animate&&n!=='anchor')await FX.run(old,n,p,hit,n==='move'?routes.get(p):null);
 }finally{
  busy=false;
  document.querySelector('header').inert=false;
  document.querySelector('main').inert=Accueil.ouvert();
  mode='move';
  if(s!==jeu){render();return}   // un autre combat a été lancé pendant l'animation
  const triggered=s.events.filter(e=>e.shock==='tide'||e.trap||e.venom||e.from!=null).map(e=>{
   const label=e.shock==='tide'?'Choc de marée sur '+Combat.unitName(s.units[e.id]):e.trap?'Piège':e.venom?'Venin':Combat.unitName(s.units[e.pet]);
   return label+' '+damageText(e);
  });
  const roll=s.roll;
  if(roll&&cpu&&difficulty>=2&&planned)planned.moves=null;
  const verdict=roll?({dice:(roll.high?'×2':'×½')+' · '+roll.delta+' PV',omen:'Soin +'+roll.delta+' PV',bet:roll.high?'Prochaine attaque +10':'Prochaine attaque −4',fate:roll.high?'Bouclier +18':'Prochaine attaque −4'})[roll.effect]:'';
  if(n==='end'&&!triggered.length&&s.petMoves.some(m=>m.path.length))triggered.push('Déplacement · '+s.petMoves.filter(m=>m.path.length).map(m=>Combat.unitName(s.units[m.id])).join(' et '));
  if(hit?.effect==='summon'&&!cpu)triggered.push(hit.name+' · Choisis son comportement avec Ordres, puis termine ton tour.');
  const saved=n==='anchor'&&Combat.rescueTarget(old,a);
  const bonus=n==='end'&&old.units[s.i]?.relayAP;
  render(demo==='releve'&&s.round===1&&n==='end'&&s.i===1&&s.units[2].relayAP?'Tour de l’Archer corail · Clique sur Fin du tour pour passer au Mage.':demo==='releve'&&bonus&&s.i===2?'7 PA · Lance Braise puis Nova sur l’Archer corail.':saved?rescueInfo(saved):bonus?'Relève · '+Combat.unitName(active(s))+' reçoit 1 PA supplémentaire.':roll?hit.name+' · '+verdict:n==='anchor'?'Amarré jusqu’à la fin de la manche.':triggered.length?triggered.join(' · '):hit?hit.name+' · '+result(hit):s.round!==old.round?'Nouvelle manche · vérifie la marée.':undefined);
  if(s.combo){
   tip='✦ '+linkText(s.combo)+' · '+(roll?verdict:result(hit))+(triggered.length?' · '+triggered.join(' · '):'');
   if(lessonGame===s&&demo==='passe'&&s.combo.type==='pass')tip='Passe décisive · Passe deux tours puis lance Estoc sur le Mage pour profiter du +4.';
   $('hint').textContent=tip;
  }else if(lessonGame===s&&demo==='soin'&&s.round===1&&s.units[0].shield&&s.i<=2){
   tip=s.i===2?'Lance Floraison sur le Bastion sous bouclier.':'Clique sur Fin du tour jusqu’au Druide.';
   $('hint').textContent=tip;
  }
  const quip=Reparties.check(old,s,n);
  if(Accueil.apres(n));
  else if(s.winner!==null&&window.patrouille?.enCombat){window.patrouille.fin(s.winner,quip)}
  else if(s.winner!==null){if(!replay)record();dialog(s.winner===2?'Match nul':'Victoire · '+teams[s.winner],quip+'<p>Fin du duel à la manche '+s.round+'.</p>','Nouveau match',true);Accueil.fin()}
  Son.after(a,n,hit,s.events);
  if(s.winner!==null)Son.finish();
  if(animate)FX.after(a,p,hit,old);
 }
}
// Au doigt, un premier appui montre l'aperçu du sort ; le second, sur la même case, le lance.
let doigt=false;
$('arena').addEventListener('pointerdown',e=>{doigt=e.pointerType==='touch'});
$('arena').onclick=e=>{
 const p=point(e);if(p<0)return;
 if(Pose.actif()){Pose.clic(p,doigt);return}
 if(doigt&&typeof mode==='number'&&!busy&&!auto()&&p!==hover){
  hover=p;board();
  if(preview(s,mode,p)?.v)$('hint').firstChild.textContent+=' · Touche encore pour lancer.';
  return;
 }
 execute(mode,p);
};
$('end').onclick=()=>Pose.actif()?Pose.confier():execute('end');
function dialog(title,content,action,locked=false){
 const m=$('modal');
 m.innerHTML='<h2>'+title+'</h2>'+content+'<div class="row">'+(locked?'':'<button id="close">Retour</button>')+(action?'<button id="new" class="primary">'+action+'</button>':'')+'</div>';
 m.oncancel=e=>{if(locked)e.preventDefault()};
 if(!locked)$('close').onclick=()=>m.close();
 if(action)$('new').onclick=()=>{m.close();atelier(true)};
 m.showModal();
}
const models='brise-lames.modeles.v2',journal='brise-lames.resultats.hauteurs';
function readList(key){
 try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))return a}catch{}
 return [];
}
function persist(key,a){
 try{localStorage.setItem(key,JSON.stringify(a));return true}catch{return false}
}
function record(){
 const history=readList(journal);
 history.unshift({time:Date.now(),winner:s.winner,round:s.round,map:s.map,level,bots:watching()?bots.slice():null,counts:parties.map(p=>p.length),...(s.abandon===undefined?{}:{abandon:s.abandon}),...(Distance.enCombat()?{distance:true}:{})});
 persist(journal,history);
}
const labPanel=`<details id="laboratory"><summary>Laboratoire d’équilibrage　·　Simuler et revoir</summary>
<div class="labControls">
<label>Équipes <select id="labMix"><option value="0">Mes deux trios</option><option value="1">Laboratoire · doublons possibles</option><option value="2">Auto · classes distinctes</option></select></label>
<label>Terrain <select id="labMap"><option value="all">Les trois cartes</option><option value="one">Arène choisie</option></select></label>
<label>Matchs <select id="labCount"><option>100</option><option>1000</option><option>10000</option></select></label>
<button id="simulate" class="primary">Simuler</button><button id="stopLab" disabled>Arrêter</button>
</div>
<p>Simulation libre avec les IA choisies ci-dessus. Chaque duel est rejoué en inversant les camps.</p>
<progress id="labProgress" value="0" max="100"></progress>
<div id="labTitle"></div><div id="labStatus" role="status"></div>
<button id="replay" hidden>▶ Revoir le duel le plus serré</button>
<section id="fairLab">
<h3>Essais à niveau égal</h3>
<p>Compare tes deux équipes contre les mêmes adversaires Auto. Les objets, les sorts, les runes et l’ordre des héros sont conservés. Le terrain suit le choix ci-dessus.</p>
<div class="labControls">
<label>IA commune <select id="fairLevel"><option value="1">Facile</option><option value="2" selected>Normal</option><option value="3">Difficile</option></select></label>
<label>Matchs par équipe <select id="fairCount"><option>100</option><option selected>1000</option></select></label>
<label>Graine <input type="number" required id="fairSeed" min="1" max="2147483646" value="8896"></label>
<button id="newSeed" type="button">🎲 Nouvelle graine</button>
<button id="compareTeams" class="primary">Comparer les deux équipes</button>
<button id="fairStop" hidden>Arrêter</button>
</div>
<p>Pour tester une seule équipe, utilise « Vérifier mon équipe » sous son trio. La même graine reproduit les duels à réglages identiques. Change-la pour tester d’autres adversaires.</p>
<div id="fairReport" role="status" aria-live="polite"></div>
</section>
<div id="ranking"></div>
<div id="analysis"></div></details>`;
function showTrios(data,check,fixed){
 const box=$('ranking');
 const entries=Object.entries(data).map(([key,[wins,count]])=>{
  const [map,keyId]=key.split(':');
  const side=fixed?Number(keyId.slice(4)):null;
  const ids=fixed?fixed[side].map(h=>h.role).join(','):keyId;
  return {map,keyId,side,ids,wins,count};
 });
 const arenas=[...new Set(entries.map(r=>r.map))].sort();
 box.innerHTML=`<h3>Classement des trios</h3>
 <div class="labControls">
 <label>Carte <select id="trioMap">${arenas.length>1?'<option value="all">Toutes les cartes</option>':''}${arenas.map(m=>'<option value="'+m+'">'+maps[m].name+'</option>').join('')}</select></label>
 <label>Classe <select id="trioRole"><option value="">Toutes les classes</option>${roles.map((r,i)=>Combat.fees[i]?'<option value="'+i+'">'+r.name+'</option>':'').join('')}</select></label>
 <label>Afficher <select id="trioMin"><option value="0">Tous les trios</option><option value="30">30 apparitions ou plus</option></select></label>
 </div><p id="trioInfo" role="status"></p><p id="trioCheck" role="status">${fixed?'Résultat direct des deux équipes au lancement, distinguées par leur camp de départ.':'Une composition regroupe les mêmes classes, quels que soient les achats et leur ordre.'}</p>
 <div class="trioScroll"><table><thead><tr><th>Rang</th><th>Composition</th><th>Victoires</th><th>Apparitions</th><th>Taux</th><th>Contrôle</th></tr></thead><tbody id="trioRows"></tbody></table></div>
 <p>Vérifier la composition renouvelle les achats et l’ordre des héros à chaque paire. Les nuls comptent dans le total.</p>`;
 function refresh(){
  const map=$('trioMap').value,role=$('trioRole').value,min=Number($('trioMin').value);
  const totals=new Map();
  for(const r of entries){
   if(map!=='all'&&map!==r.map||role&&!r.ids.split(',').includes(role))continue;
   const row=totals.get(r.keyId)||{ids:r.ids,name:(fixed?teams[r.side]+' · ':'')+r.ids.split(',').map(id=>roles[id].name).join(' · '),wins:0,count:0};
   row.wins+=r.wins;row.count+=r.count;totals.set(r.keyId,row);
  }
  // Classement prudent : score Wilson conservateur par paire, pour qu'un 4 sur 4 ne passe plus devant un 80 sur 100.
  const sure=r=>{const z=1.96,n=r.count/2,p=r.wins/r.count;return (p+z*z/(2*n)-z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/(1+z*z/n)};
  const rows=[...totals.values()].filter(r=>r.count>=min).sort((a,b)=>
   sure(b)-sure(a)||b.count-a.count||a.name.localeCompare(b.name,'fr'));
  $('trioInfo').textContent=rows.length+' trio'+(rows.length===1?'':'s')+' · '+(rows.length?'Classement prudent par paires. Un taux élevé sur peu de matchs descend.':'Aucun résultat avec ces filtres.')+
   (rows.length&&rows.every(r=>r.count<30)?' ⚠ Trop peu de combats pour désigner un trio fort : lance 10 000 combats.':rows.some(r=>r.count<30)?' ⚠ Moins de 30 apparitions, résultat fragile.':'');
  $('trioRows').innerHTML=rows.map(({ids,name,wins,count},i)=>{
   const rate=100*wins/count;
   return '<tr><td>'+(i+1)+'</td><td>'+name+'</td><td>'+wins+'</td><td>'+count+(count<30?' <span title="Moins de 30 apparitions">⚠</span>':'')+'</td><td><strong>'+rate.toFixed(1).replace('.',',')+' %</strong></td><td><button type="button" data-trio="'+ids+'">Vérifier la composition · '+difficulties[Number($('fairLevel').value)]+'</button></td></tr>';
  }).join('');
  box.querySelector('.trioScroll').scrollTop=0;
 }
 $('trioRows').onclick=e=>{
  const ids=e.target.dataset.trio;if(!ids)return;
  const map=$('trioMap').value;
  check(ids.split(',').map(Number),map==='all'?-1:Number(map));
 };
 for(const el of box.querySelectorAll('select'))el.onchange=refresh;
 refresh();
}
function bindLab(read){
 let worker,example;
 const panel=$('laboratory'),modal=$('modal');
 panel.ontoggle=()=>{if(panel.isConnected)$('bots').hidden=!panel.open&&$('opponent').lastElementChild.getAttribute('aria-pressed')!=='true'};
 function stop(){
  if(worker){worker.onmessage=null;worker.onerror=null}
  worker?.terminate();worker=null;
  if(panel.isConnected){
   $('simulate').disabled=false;$('stopLab').disabled=true;$('fairStop').hidden=true;
   for(const el of panel.querySelectorAll('select,input,[data-trio],#compareTeams,#newSeed,#replay'))el.disabled=false;
   for(const i of [0,1])$('verifyTeam'+i).disabled=false;
  }
 }
 modal.addEventListener('close',()=>{if(!modal.open||!panel.isConnected)stop();else modal.addEventListener('close',stop,{once:true})},{once:true});
 const out=$('fairReport');
 $('newSeed').onclick=()=>{
  const previous=Number($('fairSeed').value);
  let seed=1+Math.floor(Math.random()*2147483646);
  if(seed===previous)seed=seed%2147483646+1;
  $('fairSeed').value=seed;
  out.textContent='Nouvelle graine '+seed+' · Relance le test pour renouveler les adversaires.';
 };
 $('fairLevel').onchange=()=>{
  for(const button of panel.querySelectorAll('[data-trio]'))button.textContent='Vérifier la composition · '+difficulties[Number($('fairLevel').value)];
 };
 const score=v=>(100*v).toFixed(1).replace('.',',');
 const pct=v=>score(v)+' %';
 const range=(r,unit)=>r.range?'Intervalle à 95 % estimé entre '+score(r.range[0])+' et '+score(r.range[1])+unit:'Aucune variation observée entre les paires · marge non estimée';
 function details(team){
  return '<details><summary>Ordre et achats · '+team.reduce((v,h)=>v+Combat.price(h.role,h.kit),0)+' pièces</summary>'+team.map(({role,kit},i)=>
   '<p>'+(i+1)+'. '+roles[role].name+' · '+Combat.elements[kit.rune]+' · '+Combat.price(role,kit)+' pièces<br>'+roles[role].skills.filter((_,k)=>kit.spells[k]).map(s=>s[0]).join(' · ')+'<br>'+(kit.items.filter(Boolean).map(g=>Combat.gear[g].name).join(' · ')||'Sans objet')+'</p>').join('')+'</details>';
 }
 function control({teams:fixed,labels,roles:ids,random=false,arena}){
  if(worker)return;
  panel.open=true;
  const level=Number($('fairLevel').value),total=Number($('fairCount').value),seed=Number($('fairSeed').value);
  if(!$('fairSeed').checkValidity()||seed<1){$('fairSeed').focus();$('fairSeed').reportValidity();return}
  if(fixed){
   try{
    for(const team of fixed){
     Combat.duel(0,[team,team]);
     if(team.some(h=>h.role===5&&h.kit.spells[2]&&!Combat.hasSummon(h.kit)))throw Error();
    }
   }catch{out.textContent='Prépare trois héros valides par équipe, dans la limite de 6 000 pièces.';out.scrollIntoView({block:'nearest'});return}
  }
  const names=fixed?fixed.map((t,i)=>labels[i]+' · '+t.map(h=>roles[h.role].name+' ('+Combat.price(h.role,h.kit)+')').join(' → ')):[ids.map(id=>roles[id].name).join(' · ')];
  const title=fixed?(fixed.length===2?'Comparaison des équipes':'Équipe exacte'):'Composition · ordre et achats renouvelés';
  const context=title+' — IA '+difficulties[level]+' des deux côtés · '+(maps[arena]?.name||'3 cartes')+' · '+(random?'adversaires du laboratoire':'adversaires Auto')+' · graine '+seed;
  out.innerHTML='<strong>'+context+'</strong><p id="fairStatus">Préparation des duels…</p><progress id="fairProgress" max="'+total+'" value="0"></progress><div id="fairScores"></div>';
  $('fairLab').scrollIntoView({block:'start'});
  const status=$('fairStatus');
  function fail(){stop();status.textContent='Calcul interrompu. Vérifie les équipes et réessaie.'}
  try{
   const url=URL.createObjectURL(new Blob(['globalThis.reglages='+JSON.stringify(Combat.options)+';\n'+offlineLab],{type:'text/javascript'}));
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  }catch{fail();return}
  worker.onerror=fail;
  worker.onmessage=({data:m})=>{
   if(!panel.isConnected||!modal.open){stop();return}
   $('fairProgress').value=m.done;
   status.textContent=m.done+' / '+total+' matchs par équipe · '+m.done/2+' paires';
   if(!m.results)return;
   let html='<div class="fairCards">'+m.results.map((r,i)=>
    '<article><b>'+names[i]+'</b><h3>'+pct(r.mean)+'</h3>'+Math.round(total*r.mean)+' victoires sur '+total+' · '+m.draws[i]+' nuls<br>'+range(r,' %')+(fixed?details(fixed[i]):'')+'</article>').join('')+'</div>';
   const d=m.delta;
   if(d){
    const verdict=!d.range?'Marge non estimée':d.range[0]>0?'Avantage Turquoise':d.range[1]<0?'Avantage Corail':'Écart non concluant';
    html+='<p><b>'+verdict+'</b> · Turquoise − Corail　'+(d.mean>0?'+':'')+score(d.mean)+' points · '+range(d,' points')+'</p>';
   }
   html+='<div class="fairMaps">'+Object.entries(m.details).map(([map,row])=>'<p><b>'+maps[map].name+'</b> · '+row.games+' matchs par équipe<br>'+row.wins.map((n,i)=>(labels?.[i]||'Victoires')+' '+pct(n/row.games)).join('　')+'</p>').join('')+'</div>';
   $('fairScores').innerHTML=html+'<p>Chaque paire réunit deux matchs à camps inversés. Les marges sont approximatives et calculées sur les paires'+(d?', avec les mêmes adversaires, cartes et graines pour les deux équipes':'')+'. Nuls inclus, dont '+m.caps+' à la limite des 30 manches.</p>';
   stop();
  };
  busyLab(true);
  worker.postMessage({level,arena,total,verify:{teams:fixed,roles:ids,random},seed});
 }
 function current(sides){
  const cfg=structuredClone(read());
  control({teams:sides.map(i=>cfg.draft[i]),labels:sides.map(i=>teams[i]),arena:$('labMap').value==='all'?-1:cfg.arena});
 }
 $('compareTeams').onclick=()=>current([0,1]);
 for(const side of [0,1])$('verifyTeam'+side).onclick=()=>current([side]);
 function busyLab(fair){
  $('simulate').disabled=true;$('stopLab').disabled=false;
  $('fairStop').hidden=!fair;
  for(const el of panel.querySelectorAll('select,input,[data-trio],#compareTeams,#newSeed,#replay'))el.disabled=true;
  for(const i of [0,1])$('verifyTeam'+i).disabled=true;
 }
 $('fairStop').onclick=$('stopLab').onclick=()=>{
  const el=$('fairStop').hidden?$('labStatus'):$('fairStatus');
  stop();el.textContent+=' · Calcul arrêté';
 };
 $('simulate').onclick=()=>{
  const config=structuredClone(read()),total=Number($('labCount').value),mix=!!Number($('labMix').value);
  if(!mix){
   try{
    Combat.duel(config.arena,config.draft);
    if(config.draft.flat().some(h=>h.role===5&&h.kit.spells[2]&&!Combat.hasSummon(h.kit)))throw Error();
   }catch{$('labStatus').textContent='Prépare deux trios valides ou choisis les équipes aléatoires.';return}
  }
  if($('labMap').value==='all')config.arena=-1;
  busyLab(false);out.replaceChildren();
  $('labProgress').max=total;$('labProgress').value=0;
  $('ranking').replaceChildren();$('analysis').replaceChildren();$('replay').hidden=true;
  $('labTitle').textContent=(mix?'Équipes aléatoires':config.draft.map(t=>t.map(h=>roles[h.role].name).join(' + ')).join(' / '))+' · '+config.levels.map(i=>difficulties[i]).join(' / ')+' · '+(maps[config.arena]?.name||'3 cartes')+(config.levels[0]!==config.levels[1]?' · IA différentes, résultat influencé par la difficulté':'');
  $('labStatus').textContent='Simulation en cours…';
  function fail(){stop();$('labStatus').textContent='Simulation interrompue. Vérifie la présence de labo-local.js ou essaie un autre navigateur.'}
  try{
   const url=URL.createObjectURL(new Blob(['globalThis.reglages='+JSON.stringify(Combat.options)+';\n'+offlineLab],{type:'text/javascript'}));
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  }catch{fail();return}
  const mode=$('labMix').value;
  if(config.levels[0]===config.levels[1])$('fairLevel').value=String(config.levels[0]);
  else $('labTitle').textContent+=' · Pour vérifier, choisis une IA commune dans les essais à niveau égal.';
  function check(ids,arena){control({roles:ids,random:mode==='1',arena})}
  worker.onerror=fail;
  worker.onmessage=({data:m})=>{
   if(!panel.isConnected||!modal.open){stop();return}
   const pct=(n,d=m.done)=>(100*n/d).toFixed(1).replace('.',',')+' %';
   $('labProgress').value=m.done;
   $('labStatus').textContent=m.done+' / '+total+'　·　'+(mix?'Groupe A':'Trio turquoise')+' '+pct(m.wins[0])+'　·　'+(mix?'Groupe B':'Trio corail')+' '+pct(m.wins[1])+'　·　Nuls '+m.wins[2]+' (dont '+m.caps+' à la limite de 30 manches)　·　Premier camp '+pct(m.first)+' de victoires　·　'+(m.rounds/m.done).toFixed(1).replace('.',',')+' manches en moyenne';
   if(m.trios)showTrios(m.trios,check,mix?null:config.draft);
   if(m.example){
    example=m.example;$('replay').hidden=false;
    $('replay').textContent='▶ Revoir le duel le plus serré · '+example.hp+' PV restants · '+maps[example.map].name+(example.flip?' · Camps inversés':'');
   }
   function table(title,rows,labels){
    return '<div><strong>'+title+'</strong>'+Object.entries(rows).sort(([,a],[,b])=>b[0]/b[1]-a[0]/a[1]).map(([id,[n,d]])=>'<div class="stat"><span>'+labels[id].name+'</span><meter min="0" max="1" value="'+n/d+'"></meter><b>'+pct(n,d)+'</b><small>'+d+'</small></div>').join('')+'</div>';
   }
   $('analysis').innerHTML='<p>Victoires par présence · Le dernier nombre indique combien de fois la classe ou l’objet a été joué. Un taux élevé peut venir des alliés ou des adversaires rencontrés.</p>'+table('Classes',m.stats,roles)+table('Équipement',m.gear,Combat.gear);
   if(m.done===total){
    stop();
    if(panel.open)$('ranking').scrollIntoView({block:'start'});
   }
  };
  worker.postMessage({...config,total,mix,auto:$('labMix').value==='2',seed:1+Math.floor(Math.random()*1e8)});
 };
 $('replay').onclick=()=>{
  stop();Distance.quitter();clearTimeout(timer);level=4;planned=null;paused=false;
  parties=example.parties;bots=example.bots;replay=example.moves;
  s=Combat.duel(example.map,parties,example.key);Reparties.reset(s);mode='move';modal.close();Son.start(true);render();
 };
}
// ville : { equipe, rendre } quand la promenade ouvre l'écran pour la seule équipe du joueur.
function atelier(fresh=false,initial=level,ville=null){
 const {gear,elements,fees,price,budget,limit,stats,skill,slots,allowed}=Combat;
 const money=n=>n.toLocaleString('fr-FR');
 let choice=initial,t=0,i=0,draft=fresh?[[],[]]:structuredClone(parties);
 const triosVille=[[4,14,15],[0,1,2],[3,5,7],[8,9,10],[11,12,13]];
 const saved=readList(models).filter(m=>{
  try{Combat.duel(0,[m.party,m.party]);return typeof m.name==='string'}catch{return false}
 });
 const options=(list,label)=>list.map((v,j)=>`<option value="${j}">${label(v,j)}</option>`).join('');
 const history=readList(journal).filter(h=>maps[h.map]&&difficulties[h.level]&&[0,1,2].includes(h.winner));
 const tally=team=>history.filter(h=>h.winner===team).length;
 dialog(fresh?'Nouveau match · 3 contre 3':'Préparer un duel',`<div id="opponent">${difficulties.map((name,j)=>`<button>${j&&j!==4?'IA · ':''}${name}</button>`).join('')}</div>
 <div id="bots" hidden><button class="primary" id="autoTeams" title="Tirer deux trios et optimiser leur équipement">Auto</button>${teams.map((team,i)=>`<label style="color:${colors[i]}">${team}<select id="bot${i}">${[1,2,3].map(n=>`<option value="${n}">${difficulties[n]}</option>`).join('')}</select></label>`).join('')}</div>
 <div class="match"><span id="explain"></span><label>Arène <select id="mapChoice">${options(maps,m=>m.name)}</select></label></div>
 ${labPanel}
 <div id="workshop">
 ${[0,1].map(side=>`<section class="roster" style="--camp:${colors[side]}">
 <strong id="team${side}"></strong><div id="cost${side}"></div>
 <div class="meter"><div id="meter${side}"></div></div>
 <div id="list${side}"></div>${side?'<button class="primary" id="randomFoe" hidden>🎲 Équipe aléatoire pour le bot</button>':''}
 <button class="verifyExact" id="verifyTeam${side}">Vérifier mon équipe</button>
 <div class="pair"><button id="add${side}">+ Recruter</button><button id="clear${side}">Vider</button></div>
 <div class="pair"><select id="load${side}" aria-label="Modèles ${teams[side]}"></select><button id="apply${side}">Charger</button></div>
 <div class="pair"><input maxlength="32" id="name${side}" placeholder="Nom du modèle" aria-label="Nom du modèle ${teams[side]}"><button id="save${side}">Sauver</button></div>
 </section>`).join('')}
 <section id="editor"></section></div>
 <div class="match"><button id="sample">Duel équilibré</button><button id="pack">Meute de l’Invocateur</button><button id="special">Nouvelles classes</button><button id="duel">Mage renforcé contre trio équilibré</button><button id="swap">Inverser les camps</button><button id="zero">Tout remettre à zéro</button><span id="details" role="status"></span></div>
 <details id="history"><summary>Historique local · ${history.length} duels · Turquoise ${tally(0)} V · Corail ${tally(1)} V · Nuls ${tally(2)}</summary></details>`,'Lancer le duel');
 bindLab(()=>({draft,arena:Number($('mapChoice').value),levels:[0,1].map(n=>Number($('bot'+n).value))}));
 // À distance, chacun ne compose que son équipe ; le lieu est déjà choisi.
 const seulement=ville?0:Distance.salon()?Distance.camp():null;
 if(fresh&&initial===5)draft[1]=Adversaire.trio();
 if(seulement!==null){
  draft=ready();t=seulement;choice=0;
  if(ville)draft[0]=structuredClone(ville.equipe);
  for(const id of ['opponent','laboratory','history','randomFoe','sample','pack','special','duel','swap','zero'])$(id).style.display='none';
  $('mapChoice').parentElement.style.display='none';$('team'+(1-t)).parentElement.style.display='none';$('verifyTeam'+t).style.display='none';
  $('workshop').classList.add('seul');
  $('modal').querySelector('h2').textContent='Compose ton équipe';
 }
 $('mapChoice').value=s.map;
 bots.forEach((v,i)=>$('bot'+i).value=v);
 for(const h of history){
  const line=document.createElement('div');
  line.textContent=new Date(h.time).toLocaleDateString('fr-FR')+' · '+maps[h.map].name+' · '+h.counts.join(' v ')+' · '+(h.distance?'À distance':h.level===4&&Array.isArray(h.bots)?'Spectateur · '+h.bots.map(n=>difficulties[n]).join(' / '):difficulties[h.level])+' · '+(teams[h.winner]||'Nul')+' · '+h.round+' manches';
  $('history').append(line);
 }
 function lists(){
  for(const side of [0,1]){
   const select=$('load'+side);
   select.replaceChildren(new Option('Trio équilibré','-1'));
   ready()[side].forEach((h,j)=>select.add(new Option('Priorité '+roles[h.role].name,-2-j)));
   ['Bastion · Horloger · Flambeur','Corsaire · Alchimiste · Barde','Berserker · Artilleur · Oracle'].forEach((label,j)=>select.add(new Option(label,-5-j)));
   if(ville)triosVille.forEach((trio,j)=>select.add(new Option('Ville · '+trio.map(r=>roles[r].name).join(' · '),-10-j)));
   saved.forEach((m,j)=>select.add(new Option(m.name,j)));
  }
 }
 lists();
 function estimate(side){return budget(draft[side].map(h=>h.role),draft[side].map(h=>h.kit),0,draft[side].map(()=>0))}
 function edit(){
  const hero=draft[t][i],panel=$('editor');
  if(!hero){
   panel.innerHTML=`<div class="intro">${[3,1,2].map(role=>face({role,team:t},72)).join('')}<h2>6 000 pièces par camp</h2><p>Recrute trois héros parmi 15 classes, doublons et triplés autorisés. Le premier sort de chacun est inclus.</p><p>Pour comparer deux stratégies à 6 000 pièces, essaie le Mage renforcé face aux mêmes héros équipés de façon équilibrée.</p><button id="quick">Préparer les équipes types</button></div>`;
   $('quick').onclick=()=>$('sample').click();return;
  }
  const {role,kit}=hero,u={role,team:t,...stats(role,kit)};
  panel.innerHTML=`<div id="hero">${face(u,52)}<div><b style="color:${colors[t]}">${teams[t]} · ${money(price(role,kit))} pièces</b><br>${roles[role].hp}${u.extra?' → '+u.maxHp:''} PV　${u.maxAp>6?'6 → 7':6} PA　${u.maxMp>Combat.options.mp?Combat.options.mp+' → '+u.maxMp:u.maxMp} PM</div><button id="remove">Retirer</button></div><div class="trait"><b>Passif · ${passif(role).nom}</b>${passif(role).effet}</div>
  <div class="loadout"><label>Classe<select id="job">${roles.map((r,j)=>fees[j]?'<option value="'+j+'">'+r.name+' · '+fees[j]+'</option>':'').join('')}</select></label>
  <label>Rune<select id="rune">${options(elements,(e,j)=>j?e+' · 300':'Sans rune')}</select></label>
  ${slots.map((label,j)=>`<label>${label}<select id="gear${j}">${allowed[j].map(k=>`<option value="${k}">${k?gear[k].name+' · '+gear[k].cost+' · '+gear[k].bonus:'Aucun'}</option>`).join('')}</select></label>`).join('')}</div>
  <div id="bonus">${kit.items.filter(Boolean).map(k=>gear[k].bonus).concat(kit.rune?[elements[kit.rune]+' +3 puissance et résistance']:[]).join(' · ')||'Choisis un objet pour voir ses bonus.'}</div>
  <div id="spells">${roles[role].skills.map((_,n)=>`<label><input type="checkbox" id="buy${n}" ${kit.spells[n]?'checked':''} ${n?'':'disabled'}><span>${describe(skill(u,n))}</span><b>${n?'250':'Inclus'}</b></label>`).join('')}</div>`;
  $('job').value=role;$('rune').value=kit.rune;
  $('job').onchange=()=>{hero.role=Number($('job').value);kit.spells=[true,false,false];refresh('Nouvelle classe · les sorts optionnels sont remboursés.')};
  $('remove').onclick=()=>{draft[t].splice(i,1);i=Math.max(0,i-1);refresh()};
  $('rune').onchange=()=>{kit.rune=Number($('rune').value);refresh()};
  slots.forEach((_,j)=>{
   const el=$('gear'+j);el.value=kit.items[j];
   for(const option of el.options)option.title=gear[option.value].bonus||'Sans bonus';
   el.onchange=()=>{kit.items[j]=Number(el.value);refresh()};
  });
  for(let n=1;n<roles[role].skills.length;n++)$('buy'+n).onchange=()=>{while(kit.spells.length<roles[role].skills.length)kit.spells.push(false);kit.spells[n]=$('buy'+n).checked;refresh()};
 }
 function refresh(note=''){
  Array.from($('opponent').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(choice===j)));
  $('autoTeams').hidden=choice!==4;
  $('randomFoe').hidden=!(choice>0&&choice<4);
  $('bots').hidden=choice!==4&&!$('laboratory').open;
  $('new').textContent=seulement!==null?'Prendre cette équipe':choice===4?'Regarder le duel':'Lancer le duel';
  $('explain').textContent=seulement!==null?'Trois héros, dans la limite du budget.':explanation[choice];
  const errors=[];
  for(const side of [0,1]){
   const b=estimate(side),team=teams[side],group=draft[side];
   $('team'+side).textContent=(choice===4?'IA · ':choice?(side?'IA · ':'Vous · '):'')+team+' ('+group.length+'/3)';
   $('cost'+side).textContent=money(limit-b.spent)+' / 6 000 pièces libres';
   $('meter'+side).style.width=Math.min(100,b.spent/limit*100)+'%';
   $('cost'+side).parentNode.classList.toggle('over',b.spent>limit);
   if(b.spent>limit)errors.push(team+' · '+money(b.spent-limit)+' pièces en trop');
   if(group.some(h=>h.role===5&&h.kit.spells[2]&&!Combat.hasSummon(h.kit)))errors.push(team+' · Relais nécessite une invocation');
   if(group.length!==3)errors.push(team+' · 3 héros requis');
   $('add'+side).disabled=group.length===3;
   $('save'+side).disabled=!b.valid||group.some(h=>h.role===5&&h.kit.spells[2]&&!Combat.hasSummon(h.kit));
   const list=$('list'+side);
   list.innerHTML=group.map(({role,kit},j)=>`<button class="recruit" aria-pressed="${side===t&&i===j}">${face({role,team:side},43)}<span><b>${roles[role].name}</b> <em>${money(price(role,kit))}</em><br>${kit.items.filter(Boolean).length} obj. · ${kit.spells.filter(Boolean).length} sorts · ${elements[kit.rune]}<br><i class="passifNom">✦ ${passif(role).nom}</i></span></button>`).join('');
   Array.from(list.children).forEach((btn,j)=>btn.onclick=()=>{t=side;i=j;refresh()});
  }
  edit();
  $('new').disabled=!!errors.length;
  $('details').textContent=[note,errors.join(' / ')].filter(Boolean).join(' · ')||(ville?'Le premier héros marche devant. Ton équipe est gardée pour la prochaine fois.':'')||'Pile ou face au début, puis chaque équipe place ses héros. L’ordre de pose est l’ordre de jeu.';
  $('details').classList.toggle('warn',!!errors.length);
 }
 Array.from($('opponent').children).forEach((btn,j)=>btn.onclick=()=>{choice=j;refresh()});
 for(const side of [0,1]){
  $('add'+side).onclick=()=>{
   t=side;i=draft[t].length;
   const role=fees.findIndex((cost,r)=>cost&&!draft[t].some(h=>h.role===r));
   draft[t].push({role,kit:Combat.blank()});refresh();
  };
  $('clear'+side).onclick=()=>{draft[side]=[];t=side;i=0;refresh()};
  $('apply'+side).onclick=()=>{
   const entry=saved[Number($('load'+side).value)];
   t=side;i=0;const preset=Number($('load'+side).value),base=ready()[t];
   draft[t]=entry?structuredClone(entry.party):ville&&preset<=-10?autoParty(()=>.35,triosVille[-10-preset]):preset<=-5?specialTeam(-5-preset):preset===-1?base:champion(base,-2-preset);i=preset<=-2&&preset>=-4?-2-preset:0;refresh();
  };
  $('save'+side).onclick=()=>{
   const name=$('name'+side).value.trim();
   if(!name||saved.some(m=>m.name===name)){refresh('Choisis un nom de modèle inédit.');return}
   saved.push({name,party:structuredClone(draft[side])});
   const ok=persist(models,saved);
   lists();$('load'+side).value=saved.length-1;
   refresh(ok?'Modèle enregistré.':'Stockage indisponible. Modèle temporaire.');
  };
 }
 $('autoTeams').onclick=()=>{
  draft=[autoParty(),autoParty()];t=i=0;
  refresh('Deux trios équipés · Clique sur un héros pour voir ses objets ou sur Auto pour relancer.');
 };
 // Contre le bot : compose seulement son équipe, la tienne ne bouge pas.
 $('randomFoe').onclick=()=>{draft[1]=choice===5?Adversaire.trio():autoParty();t=0;i=0;refresh('Équipe du bot tirée au hasard · Clique encore pour en changer.')};
 $('zero').onclick=()=>{draft=[[],[]];t=i=0;refresh()};
 $('pack').onclick=()=>{
  draft=ready();draft[0].reverse();t=i=0;
  draft[0][0].kit={...Combat.blank(),spells:[true,true,true,false,false,false,true,true]};
  draft[0][1].kit.items[3]=0;draft[0][1].kit.items[4]=11;
  draft[0][0].kit.items[4]=11;
  refresh('Deux créatures à la fois · Ouvre Ordres après une invocation.');
 };
 $('special').onclick=()=>{draft=[specialTeam(0),specialTeam(2)];t=i=0;refresh('Le troisième trio est aussi disponible via Charger.')};
 $('duel').onclick=()=>{const base=ready()[0];draft=[champion(base,0),base];t=i=0;refresh('Même trio, mêmes 6 000 pièces par camp.')};
 $('swap').onclick=()=>{draft.reverse();t=1-t;refresh('Camps inversés.')};
 $('sample').onclick=()=>{draft=ready();t=i=0;refresh()};
 $('new').onclick=()=>{
  if(ville){$('modal').close();ville.rendre(draft[0]);return}
  if(seulement!==null){$('modal').close();Distance.choisi(draft[seulement]);return}
  const carte=Number($('mapChoice').value);
  if(choice===4)bots=[0,1].map(n=>Number($('bot'+n).value));
  launch();
  function launch(){
  Accueil.combat();paused=false;clearTimeout(timer);
  replay=null;level=choice;planned=null;$('modal').close();Son.start(true);Pose.commencer({carte,equipes:draft});
  }
 };
 refresh();
}
$('volume').onclick=()=>Son.panel();
// Abandon : contre l'ordinateur, c'est toujours le joueur ; à deux, c'est l'équipe dont c'est le tour.
const peutAbandonner=()=>!watching()&&s.winner===null&&!Pose.actif()&&!Accueil.enTuto();
function abandonner(){
 if(!peutAbandonner()||busy)return;
 const jeu=s,camp=Distance.enCombat()?Distance.camp():level?0:active(s).team;
 dialog(level||Distance.enCombat()?'Abandonner le combat ?':teams[camp]+' abandonne ?','<p>L’équipe '+teams[1-camp]+' gagnera ce combat tout de suite.</p>','Abandonner');
 $('close').textContent='Continuer le combat';
 $('new').onclick=()=>{
  $('modal').close();
  if(s!==jeu||busy||!peutAbandonner())return;
  Distance.abandon();capituler(camp);
 };
}
function capituler(camp){
 clearTimeout(timer);planned=null;clearExpression();mode='move';
 s.winner=1-camp;s.abandon=camp;
 render();record();
 dialog('Victoire · '+teams[s.winner],'<p>L’équipe '+teams[camp]+' abandonne à la manche '+s.round+'.</p>','Nouveau match',true);
 Accueil.fin();Son.finish();
}
$('abandon').onclick=abandonner;
$('setup').onclick=()=>atelier(true);
$('reset').onclick=()=>dialog('Préparer un nouveau match ?','<p>Chaque camp repart avec 6 000 pièces. Les modèles enregistrés restent disponibles.</p>','Nouveau match');
$('reliefLabels').onclick=()=>{
 // utiles : cases où l'on peut agir et case survolée ; tous ; aucun.
 const suite={utiles:'tous',tous:'aucun',aucun:'utiles'},v=suite[$('arena').dataset.niveaux||'utiles'];
 $('arena').dataset.niveaux=v;$('reliefLabels').textContent='Niveaux : '+v;
};
$('help').onclick=()=>dialog(maps[s.map].name,`${s.flat?'<p>Terrain plat · Aucun bonus de hauteur.</p>':'<p><b>Hauteurs '+Combat.options.bonus+' · '+Combat.options.mp+' PM de base</b></p><p>Les niveaux vont de 0 à 2. Le bouton sous le compteur de manches montre les niveaux utiles (cases où tu peux agir et case survolée), tous, ou aucun. Avancer ou descendre coûte 1 PM. Monter coûte 2 PM, ou 1 PM pour l’Assassin, le Bastion et le Berserker, et demande une marche intermédiaire pour passer de 0 à 2. Le Grappin du Corsaire peut tirer un ennemi vers le haut, un niveau par case. Le relief ne bloque ni la vue ni les bonds.</p><p>Depuis une case plus haute, héros et créatures gagnent '+(Combat.highland.power?'2 dégâts directs':'')+(Combat.highland.range?(Combat.highland.power?' et ':'')+'1 case de portée sur les attaques à distance':'')+'. Le bonus reste le même pour un ou deux niveaux.</p><p>Poussée ou attraction vers le bas · 6 dégâts par niveau, absorbables par le bouclier. Une marche bloque le déplacement'+(Combat.options.step?' et inflige 4 dégâts en cas de poussée.':' sans choc.')+'</p>'}<p><b>Objets du rivage.</b> L’Anneau du ressac pousse une case plus loin. Les Bottes d’écume permettent de refuser le courant sans dépenser de PA, sans protéger des poussées. L’Amulette du guetteur ajoute 4 dégâts directs si un allié a posé la marque.</p><p><b>Choc.</b> Une poussée ou la marée contre un rocher inflige 8 dégâts une seule fois par effet. Le bouclier absorbe ces dégâts. Aucun choc contre une unité ou le bord, en cas d’attirance, pour les héros amarrés ou le Golem. La marée ne déplace pas les invocations.</p>
<p><b>Abri.</b> Juste à côté d’un rocher, hors diagonale, tu subis 3 dégâts directs de moins à partir de 2 cases du lanceur (minimum 1 avant bouclier). Les abris ne se cumulent pas. La distance se mesure pour chaque cible, même en zone. Pièges, venin et chocs ignorent l’abri.</p>
<p><b>Tacle.</b> Quitter le contact d’un Chevalier, Bastion ou Berserker ennemi, ou d’un Golem hostile, coûte 1 PM de plus par déplacement. L’Assassin esquive ce surcoût. Les sauts restent libres.</p><p><b>Techniques.</b> Les trois derniers sorts bloquent leur réutilisation pendant un ou deux tours complets. Le passif de chaque héros apparaît dans l’atelier, puis sous son nom pendant le combat. Clique dessus ou sur un portrait en haut pour voir les six.</p><p><b>Spectateur.</b> Dans Nouveau match, choisis Spectateur et règle chaque IA. Auto tire deux trios et répartit les 6 000 pièces de chaque camp entre héros, sorts, runes et objets. Espace suspend la lecture après l’action en cours. En pause, la flèche droite avance d’une action. Les vitesses modifient aussi les animations. Les PV affichés par équipe excluent boucliers et invocations.</p><p>Éliminez tous les héros adverses. La flèche dorée indique qui joue. En solo, vous contrôlez les Turquoises. L’IA joue les Corail automatiquement. Le menu sous le titre permet de changer de niveau pendant votre tour. Pour jouer à deux, choisissez « Deux joueurs » dans Nouveau match.</p>
<p><b>Équipement.</b> Chaque camp dispose de 6 000 pièces pour trois héros, doublons et triplés autorisés. Le premier sort est inclus, puis chaque sort supplémentaire coûte 250 pièces. Chaque héros peut porter six objets et une rune. La lame solaire ajoute 3 dégâts directs. Les runes ajoutent 3 aux dégâts directs ou aux soins de leur élément et réduisent de 3 les dégâts directs reçus de cet élément avant bouclier. Les pièges et les attaques des invocations sont neutres. La lunette augmente les portées supérieures à 1, sauf les sauts.</p>
<p><b>1 · Marcher.</b> Chaque case coûte 1 PM. Choisissez une case en surbrillance. Les piliers et les unités bloquent la marche et les tirs.</p>
<p><b>2, 3 et 4 · Sorts.</b> Choisissez une action puis une cible. Le Druide peut se soigner ou soigner un allié. PO indique la portée autour du lanceur. Une croix sur une case sombre signale une ligne de vue bloquée. Les sauts passent au-dessus des obstacles. En survolant une destination, tu peux vérifier les attaques de base ennemies avant tout déplacement adverse. Échap annule la sélection.</p>
<p><b>Sorts spéciaux (4).</b> Marque ◎ ajoute 8 dégâts à la prochaine attaque reçue. Bond franchit les obstacles. Écorce ◆ absorbe 12 dégâts. Marque et Écorce persistent jusqu’à utilisation et ne se cumulent pas avec elles-mêmes.</p>
<p><b>Bastion.</b> Égide place 15 PV de bouclier ◆, même à pleine vie. Les dégâts le consomment en premier. Les boucliers ne se cumulent pas.</p>
<p><b>Horloger.</b> Chaque Décalage charge Minuit jusqu’à deux fois pendant le tour. Deux sauts puis Minuit coûtent 6 PA et infligent 35 dégâts de base.</p>
<p><b>Hasard.</b> Le Flambeur peut doubler ou diviser ses dégâts par deux. L’Oracle tente un soin variable ou mise sur un bouclier. Un bonus ou malus d’attaque est consommé au prochain coup direct.</p>
<p><b>Mage.</b> Nova frappe uniquement les ennemis dans la croix orange. L’Éclipse permet de traverser un obstacle.</p>
<p><b>Assassin.</b> Les pièges sont visibles et arrêtent le premier ennemi qui y entre, même par poussée ou marée. Seul l’Assassin peut voler de la vie. Sangsue rend 50 % des PV retirés après bouclier, arrondis en dessous, une fois par tour.</p>
<p><b>Invocateur.</b> Deux créatures vivantes au maximum par maître. Elles agissent dès la fin de son tour, dans l’ordre d’apparition. Le bouton Ordres permet de choisir gratuitement leur comportement individuel. Elles disparaissent avec leur maître et ne comptent pas pour la victoire. Relais échange ta position avec une de tes créatures visible et à portée. Une poussée ou une attirance déplace le Loup et le Feu follet, avec les mêmes chocs et chutes qu’un héros. Le Golem est trop lourd : il ne bouge pas.</p>
<p><b>✦ Synergies · une par héros et par tour.</b> La première occasion jouée déclenche le bonus. Une étoile dorée indique la cible avant validation. Les invocations ne participent pas.</p>
<p><b>Tir croisé.</b> À 3 cases ou plus, un sort offensif sur une seule cible, sans poussée ni attraction, gagne 3 dégâts si un autre héros allié touche la case ennemie par un côté.</p>
<p><b>Passe décisive.</b> Pousse ou attire un héros ennemi à côté d’un coéquipier. Si l’ennemi survit, le premier allié adjacent disponible dans l’ordre du tour gagne +4 à sa prochaine attaque. Une seule passe en attente par héros.</p>
<p><b>Raccommodage.</b> Soigne un coéquipier sous bouclier pour rendre jusqu’à 5 PV supplémentaires. Un soin qui suffit déjà à le remettre au maximum laisse la synergie disponible.</p>
<p><b>La Relève.</b> Amarre-toi à côté d’un héros allié à mi-vie ou moins. Pour le même PA, son bouclier passe à 12 s’il est plus faible et il gagne 1 PA au prochain tour. Chaque héros peut recevoir cette aide une fois par match. La priorité va au plus faible en PV, puis au premier dans l’ordre de jeu. Le symbole SOS indique la cible. Seul le lanceur est amarré.</p>
<p><b>5 · Amarrer.</b> Pour 1 PA, bloquez les poussées et la marée jusqu’à la fin de la manche. Le contour jaune pointillé indique la destination prévue du courant. L’amarrage évite le choc. Les dégâts directs et vos déplacements volontaires restent possibles.</p>
<p><b>Placement.</b> Un pile ou face choisit qui joue en premier. Chaque équipe pose ensuite un héros à son tour dans sa zone colorée ; l&#8217;autre équipe pose le dernier. Le premier héros posé joue en premier.</p>
<p><b>Fin du tour · Espace.</b> Le premier héros du match commence avec 1 PA de moins. Chaque unité récupère ses PA et PM à son tour. Après le dernier combattant, les flèches des canaux déplacent les unités d’une case si elle est libre, selon la marée annoncée. Par temps calme, aucune dérive. La petite ligne « Puis » annonce la manche suivante.</p>`);
$('help').addEventListener('click',()=>{const b=document.createElement('button');b.textContent='Revoir les conseils';b.onclick=()=>{Aide.recommencer();$('modal').close();board()};$('modal').querySelector('.row:last-child').append(b)});
document.addEventListener('keydown',e=>{
 if(Accueil.ouvert())return;
 const bilan=$('rueResultat');if(bilan&&!bilan.hidden){if(e.key==='Escape')$('rueRetour').click();return}
 if(watching()&&!$('modal').open&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  if(e.code==='Space'){e.preventDefault();$('pause').click()}
  if(e.code==='ArrowRight'){e.preventDefault();$('step').click()}
  return;
 }
 if(busy||auto()||$('modal').open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Space'){e.preventDefault();$('end').click()}
 if(e.key==='Escape'){mode='move';render()}
 const chiffre=/^(?:Digit|Numpad)([0-9])$/.exec(e.code);
 if(chiffre)$('actions').children[(Number(chiffre[1])||10)-1]?.click();
 const touche={r:'recadre3d',n:'reliefLabels',h:'help',o:'reglages3d'}[e.key.toLowerCase()];
 if(touche&&$(touche)?.offsetParent)$(touche).click();
});
const demo=new URLSearchParams(location.search).get('demo');
// Les leçons et les anciens replays gardent le terrain plat de la V27.
if(demo==='oracle'){
 level=0;
 parties=ready();
 parties[0][0].role=15;parties[0][0].kit.rune=3;
 s=Combat.duel(0,parties,3);s.flat=true;
 s.units[1].p=30;
 Reparties.reset(s);
}
if(['0','1','2'].includes(demo)){
 const ex=exemples[Number(demo)];
 level=4;parties=ex.parties;bots=ex.bots;replay=ex.moves.slice();rate=2;
 s=Combat.duel(ex.map,parties,ex.key);s.flat=true;Reparties.reset(s);
}
let lessonGame=null,lessonTip='';
if(demo==='chute'&&Combat.options.relief){
 level=0;parties=ready().reverse();
 parties[0][0].kit=Combat.blank();parties[0][0].kit.spells[1]=true;
 parties[1][0].kit=Combat.blank();
 s=Combat.duel(0,parties,3);
 [39,40,27,53,63,17].forEach((p,i)=>s.units[i].p=p);
 Reparties.reset(s);
 lessonTip='Choisis Bourrasque puis vise le Mage corail au sommet. Sa chute de deux niveaux lui coûtera 12 PV.';
}
if(['tir','passe','soin'].includes(demo)){
 level=0;
 const ids=demo==='soin'?[7,2,0]:[0,1,2];
 parties=[ids,[3,4,5]].map(team=>team.map(role=>({role,kit:{...Combat.blank(),spells:[true,true,true]}})));
 s=Combat.duel(0,parties,3);s.flat=true;lessonGame=s;
 const positions={tir:[27,31,40,53,63,17],passe:[27,29,32,53,63,17],soin:[27,31,28,53,63,17]};
 positions[demo].forEach((p,i)=>s.units[i].p=p);
 if(demo==='soin')s.units[0].hp=95;
 lessonTip={tir:'Choisis Tir précis et vise le Mage au contact du Chevalier.',passe:'Lance Bourrasque sur le Mage pour le pousser vers le Chevalier.',soin:'Lance Égide sur ton Bastion puis passe deux tours pour jouer le Druide.'}[demo];
 Reparties.reset(s);
}
if(demo==='releve'){
 level=0;parties=ready();parties[0].unshift(parties[0].pop());
 s=Combat.duel(0,parties,3);s.flat=true;
 [27,30,28,53,41,17].forEach((p,i)=>s.units[i].p=p);
 s.units[2].hp=42;
 Reparties.reset(s);
}
if(demo==='combo'){
 level=0;
 const lineup=[[0,10,4],[11,1,2]];
 parties=lineup.map(team=>team.map(role=>({role,kit:{...Combat.blank(),spells:[true,true,true]}})));
 parties[0][1].kit.items[5]=15;parties[0][1].kit.items[4]=13;
 parties[1][0].kit.items[3]=14;
 s=Combat.duel(0,parties,3);s.flat=true;
 [27,31,33,53,41,17].forEach((p,i)=>s.units[i].p=p);
 Reparties.reset(s);
}
// ?bots=1 lance tout de suite un combat entre deux équipes de bots.
if(!demo&&new URLSearchParams(location.search).get('bots')==='1'){
 level=4;bots=[3,3];parties=[autoParty(),autoParty()];
 s=Combat.duel(s.map,parties,tideSeed());Reparties.reset(s);
}
render(lessonTip||(demo==='releve'?'Amarre-toi pour secourir le Mage. Clique deux fois sur Fin du tour. Essaie Braise et Nova sur l’Archer.':demo==='oracle'?'Oracle · Choisis Rayon et vise l’Archer corail à trois cases. Essaie aussi Augure sur toi.':demo==='combo'?'Archer · Marque l’Alchimiste, puis passe. Essaie Antidote, Amarrer ou laisse le Corsaire jouer.':undefined));
vertical.addEventListener('change',()=>{if(!busy){$('arena').innerHTML='';board()}});
if(demo==='comparaison'){
 atelier(true);
 $('duel').click();
 $('laboratory').open=true;
 $('fairCount').value='100';
 requestAnimationFrame(()=>$('fairLab')?.scrollIntoView({block:'start'}));
}
Accueil.demarre();
