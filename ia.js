"use strict";
const Adversaire=(()=>{
 const {active,paths,preview,play,roles,x,y,visible,flow,maps}=Combat;
 const levels=['Deux joueurs','Facile','Normal','Difficile'];
 const dist=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b));
 const tiles=Array.from({length:81},(_,i)=>i);
 const near=tiles.map(p=>tiles.filter(t=>dist(t,p)===1));
 const copy=s=>({...s,units:s.units.map(u=>({...u})),traps:s.traps.slice(),events:[]});

 // Distance to a living hero by walkable squares, even around a wall.
 function distances(s,a){
  const goals=[],blocked=new Set(maps[s.map].walls);
  for(const u of s.units)if(u.hp&&u!==a){
   if(u.team!==a.team&&u.role!==6)goals.push(u.p);
   else blocked.add(u.p);
  }
  return Combat.field(s,goals,t=>!blocked.has(t),30,Combat.climb(a));
 } function choices(s,steps,level){
  const u=active(s),out=[];
  if(u.mp&&steps.at(-1)?.[0]!=='move')for(const [p] of paths(s))out.push(['move',p]);
  if(u.items.includes(14)&&!u.resistFlow&&!u.anchor&&flow(s,u.p))out.push(['boots']);
  if(level>=2&&u.ap&&!u.anchor&&(Combat.rescueTarget(s,u)||flow(s,u.p)||s.units.some(v=>v.hp&&v.team!==u.team&&v.id>u.id&&[0,1,10].includes(v.role)&&dist(v.p,u.p)<=4)))out.push(['anchor']);
  const occupied=s.units.filter(v=>v.hp).map(v=>v.p);
  roles[u.role].skills.forEach((skill,n)=>{
   if(Combat.cooldown(u,n)||!u.spells[n]||skill[1]>u.ap)return;
   const ground=['blink','jump','area','trap','summon'].includes(skill[6]);
   for(const p of ground?tiles:occupied)if(preview(s,n,p)?.v)out.push([n,p]);
  });
  return out;
 }
 function value(s,id,d,level){
  const a=s.units[id],hard=level===3;
  if(s.winner!==null)return s.winner===a.team?10000:-10000;
  if(!a.hp)return -9000;
  // Favour attacks in long duels to break repeated healing cycles.
  let score=0,pressure=0,focus=0;
  const foes=s.units.filter(u=>u.hp&&u.team!==a.team&&u.role!==6);
  for(const u of s.units){
   const ally=u.team===a.team;
   if(!u.hp)continue;
   if(u.role===6){
    const pet=Combat.species(u),gap=Math.min(...s.units.filter(v=>v.hp&&v.team!==u.team&&v.role!==6).map(v=>dist(v.p,u.p)));
    const ready=gap<=pet.range+pet.mp;
    score+=(ally?1:-1)*(Math.min(16,u.hp*.47)+(ready?pet.damage*(hard?1.9:1.55):3)-gap*.4+(u.kind===7&&gap===1?6:0));continue;
   }
   score+=(ally?1:-1)*(u.hp*(ally ? (s.round>9 ? .45 : .9) : 1)+42+u.shield*(ally&&s.round>9 ? .3 : .76)-(u.mark?6:0));
   score+=(ally?1:-1)*(((u.boost||0)+(u.pass||0))*.8-(u.poison||0)*5);
   if(u.relayAP)score+=ally?4:-4;
   if(level>=2)score+=(ally?1:-1)*Combat.height(s,u.p)*1.5;
   if(!ally){
    const range=dist(a.p,u.p),los=visible(s,a.p,u.p);
    if(range<=Combat.reach(s,a,0,u.p)&&los)focus=3;
    if(hard){
     const reach=Combat.reach(s,u,0,a.p);
     if(range<=reach&&los)pressure+=u.role===1?10:4;
     else if(range<=reach+3)pressure+=2;
     score+=Math.max(0,20-u.hp)*.24;
    }
   }
  }
  for(const t of s.traps)if(t.team===a.team){
   const gap=Math.min(...foes.map(v=>dist(v.p,t.p)));
   score+=gap===1?5:gap===2?2:0;
  }
  const {dest:drift,hit}=Combat.driftInfo(s,a);
  const willDrift=drift!==a.p;
  if(level>=2&&hit)score-=a.hp+hit.delta===0?100: -hit.delta+hit.absorbed*.76;
  if(hard&&willDrift&&s.traps.some(t=>t.team!==a.team&&t.p===drift))score-=23;
  const position=level>=2&&willDrift?drift:a.p;
  if(level>=2&&Combat.sheltered(s,position)&&foes.some(v=>{
   const range=dist(v.p,position);
   return range>=2&&range<=Combat.skill(v,0)[3]+v.mp;
  }))score+=1.2;
  if(level>=2&&willDrift){
   if(s.traps.some(t=>t.team!==a.team&&t.p===drift))score-=15;
   if(foes.some(v=>dist(v.p,a.p)>1&&dist(v.p,drift)===1)&&a.role!==1)score-=4;
  }
  if(a.anchor&&foes.some(v=>v.id>id&&[0,1,10].includes(v.role)&&dist(a.p,v.p)<=3&&visible(s,v.p,a.p)))score+=1.2;
  if(a.role===8&&a.ap>=2&&a.spells[2])score+=a.charges*4;
  const gap=d[position]===30?Math.min(...foes.map(v=>dist(v.p,position))):d[position];
  const melee=a.role===1||a.role===4;
  score-=gap*(melee?2.3:1.35);
  if(hard&&!melee)score-=Math.max(0,3-gap)*2;
  return score+focus-pressure+(a.ap+a.mp)*.035;
 }
 const randomEffects=new Set(['dice','bet','omen','fate']);
 const isRoll=(state,n)=>randomEffects.has(roles[active(state).role].skills[n]?.[6]);
 // Évaluer les deux tirages sans consommer la graine du vrai combat.
 // Anticiper au plus une suite par issue, puis rendre la main au jeu au tirage.
 function rollValue(state,action,steps,id,d,level,follow){
  const chance=active(state).lucky?.7:.5;
  function outcome(high){
   const next=copy(state);
   if(!play(next,...action,()=>high?1:0))return -Infinity;
   let score=value(next,id,d,level);
   if(follow&&next.winner===null&&next.units[id].hp){
    for(const move of choices(next,steps,level)){
     if(isRoll(next,move[0])){
      score=Math.max(score,rollValue(next,move,steps,id,d,level,false));
     }else{
      const after=copy(next);
      if(play(after,move[0],move[1],null))score=Math.max(score,value(after,id,d,level));
     }
    }
   }
   return score;
  }
  return (1-chance)*outcome(false)+chance*outcome(true);
 }
 // Beam search over one activation. Every branch uses the game's own rules.
 function plan(s,level){
  if(!level||s.winner!==null)return [];
  const id=s.i,d=distances(s,active(s)),width=[0,3,7,18][level];
  const root={state:s,steps:[],score:value(s,id,d,level)};
  let best=root,front=[root];
  const seen=new Set();
  for(let depth=0;depth<[0,2,3,5][level]&&front.length;depth++){
   const pending=[];
   for(const {state,steps} of front){
    for(const action of choices(state,steps,level)){
     if(isRoll(state,action[0])){
      const path=[...steps,action];
      const score=rollValue(state,action,path,id,d,level,level>=2&&depth+1<[0,2,3,5][level]);
      if(score>best.score+.001)best={steps:path,score,roll:true};
      continue;
     }
     const next=copy(state);
     if(!play(next,action[0],action[1],null)||!next.units[id].hp)continue;
     const key=next.units.map(u=>[u.p,u.hp,u.kind,u.owner,u.shield,u.relayAP,u.used,+!!u.walked,u.waits?.join('-'),u.charges,u.boost,u.pass,+!!u.linked,u.poison,+!!u.resistFlow,u.marker,+!!u.mark,+!!u.drained].join('.')).join('/')+':'+
      [next.units[id].ap,next.units[id].mp,next.units[id].anchor,...next.traps.map(t=>t.p)].join(',');
     if(seen.has(key))continue;
     seen.add(key);
     const node={state:next,steps:[...steps,action],score:value(next,id,d,level)};
     if(node.score>best.score+.001||(best.roll&&Math.abs(node.score-best.score)<.001))best=node;
     if(next.winner===null&&(active(next).ap||active(next).mp))pending.push(node);
    }
   }
   front=pending.sort((a,b)=>b.score-a.score).slice(0,width);
  }
  return best.steps;
 }
 // ---------- Expert : garder les meilleures suites, jouer dans sa tête les réponses des deux camps, puis choisir.
 // Mêmes règles, mêmes équipes et mêmes tirages que le joueur : il ne regarde ni la graine, ni les marées qui ne sont pas affichées.
 const EXPERT={largeur:26,fond:6,idees:18,finale:7,court:2,long:6,riposte:2};
 function bilan(s,team){
  if(s.winner!==null)return s.winner===team?10000-s.round:s.winner===2?0:-10000+s.round;
  let n=0;const usure=s.round>9;
  for(const u of s.units){
   if(!u.hp)continue;
   const k=u.team===team?1:-1;
   if(u.role===6){n+=k*(4+u.hp*.4+Combat.species(u).damage*.7);continue}
   n+=k*(48+u.hp*(usure&&k>0?.6:1)+u.shield*.6-(u.poison||0)*5-(u.mark?6:0)+((u.boost||0)+(u.pass||0))*.6+Combat.height(s,u.p)*1.5+(u.relayAP?3:0));
   // Un blessé qu'on peut finir compte double : on le protège chez soi, on le vise en face
   n-=k*Math.max(0,26-u.hp)*.5;
   let gap=30;for(const v of s.units)if(v.hp&&v.team!==u.team&&v.role!==6)gap=Math.min(gap,dist(u.p,v.p));
   n-=k*Math.max(0,gap-(u.role===1||u.role===4?1:3))*1.1;
  }
  for(const p of s.traps)n+=(p.team===team?1:-1)*3;
  return n;
 }
 // Toutes les bonnes suites d'un tour, de la meilleure à la moins bonne, une seule par position finale
 function suites(s){
  const id=s.i,d=distances(s,active(s)),tout=[],seen=new Set();
  let front=[{state:s,steps:[],score:value(s,id,d,3)}];tout.push(front[0]);
  for(let depth=0;depth<EXPERT.fond&&front.length;depth++){
   const pending=[];
   for(const {state,steps} of front)for(const action of choices(state,steps,3)){
    const path=[...steps,action];
    if(isRoll(state,action[0])){tout.push({steps:path,avant:state,score:rollValue(state,action,path,id,d,3,true),roll:true});continue}
    const next=copy(state);
    if(!play(next,action[0],action[1],null)||!next.units[id].hp)continue;
    const a=next.units[id],key=next.units.map(u=>[u.p,u.hp,u.kind,u.shield,u.relayAP,u.used,u.waits?.join('-'),u.charges,u.boost,u.pass,+!!u.linked,u.poison,+!!u.resistFlow,+!!u.mark].join('.')).join('/')+':'+[a.ap,a.mp,a.anchor,...next.traps.map(t=>t.p)].join(',');
    if(seen.has(key))continue;seen.add(key);
    const node={state:next,steps:path,score:value(next,id,d,3)};
    tout.push(node);if(next.winner===null&&(a.ap||a.mp))pending.push(node);
   }
   front=pending.sort((a,b)=>b.score-a.score).slice(0,EXPERT.largeur);
  }
  return tout.sort((a,b)=>b.score-a.score);
 }
 // Finir ce tour, puis laisser jouer les n combattants suivants, chacun pour son camp
 function* suivre(state,n,team){
  const s=copy(state);
  if(s.winner===null)play(s,'end',0,null);
  for(let k=0;k<n&&s.winner===null;k++){
   const id=s.i,tour=s.round;
   for(const [a,p] of plan(s,EXPERT.riposte)){if(s.winner!==null||s.i!==id||s.round!==tour)break;if(!play(s,a,p,null))break}
   if(s.winner===null&&s.i===id&&s.round===tour)play(s,'end',0,null);
   yield;
  }
  return bilan(s,team);
 }
 function* juger(c,n,team){
  if(!c.roll)return yield* suivre(c.state,n,team);
  const u=active(c.avant),chance=u.lucky?.7:.5;let total=0;
  for(const [haut,poids] of [[1,chance],[0,1-chance]]){
   const s=copy(c.avant);
   if(!play(s,...c.steps.at(-1),()=>haut))return -Infinity;
   // Après le tirage, le jeu lui redonne la main : il finit son tour en connaissance du résultat
   if(s.winner===null&&s.i===c.avant.i)for(const [a,p] of plan(s,EXPERT.riposte)){if(s.winner!==null||s.i!==c.avant.i)break;if(!play(s,a,p,null))break}
   total+=poids*(yield* suivre(s,n,team));
  }
  return total;
 }
 function* expert(s){
  if(s.winner!==null)return [];
  const team=active(s).team,l=suites(s);yield;
  const vus=new Set(),idees=[];
  for(const c of l){
   // Une même fin de tour atteinte dans un autre ordre n'apporte rien
   const fin=c.roll?c.steps.join('|'):c.state.units.map(u=>[u.p,u.hp,u.shield,u.boost,u.poison,+!!u.mark,+!!u.anchor].join()).join('/')+c.state.traps.map(t=>t.p);
   if(vus.has(fin))continue;vus.add(fin);idees.push(c);
   if(idees.length>=EXPERT.idees)break;
  }
  const sur=idees[0].score;
  for(const c of idees)c.note=(yield* juger(c,EXPERT.court,team))+(c.score-sur)*.12;
  idees.sort((a,b)=>b.note-a.note);
  const finale=idees.slice(0,EXPERT.finale);
  for(const c of finale)c.note=(yield* juger(c,EXPERT.long,team))+(c.score-sur)*.12;
  return finale.sort((a,b)=>b.note-a.note)[0].steps;
 }
 // D'une traite, pour les essais
 function reflechir(s){const g=expert(s);let r;do r=g.next();while(!r.done);return r.value}
 // Par petits morceaux, pour que l'image reste fluide pendant qu'il réfléchit
 function penser(s){
  const g=expert(copy(s));
  return new Promise((ok,non)=>{(function suite(){
   try{const t=performance.now();let r;do r=g.next();while(!r.done&&performance.now()-t<7);if(r.done)ok(r.value);else setTimeout(suite,4)}catch(e){non(e)}
  })()});
 }
 // Dix trios sortis d’un tournoi entre 90 équipes tirées au sort, au même budget que le joueur
 const trios=[[{"role":12,"kit":{"spells":[true,true,false,false,false,true],"rune":3,"items":[0,0,0,0,4,0]}},{"role":7,"kit":{"spells":[true,true,false,false,true,false],"rune":4,"items":[6,0,0,0,0,0]}},{"role":8,"kit":{"spells":[true,true,true,false,false,false],"rune":3,"items":[6,0,0,0,0,0]}}],[{"role":5,"kit":{"spells":[true,false,true,false,false,false,false,true],"rune":1,"items":[0,5,0,0,0,0]}},{"role":11,"kit":{"spells":[true,false,false,true,false,true],"rune":4,"items":[0,5,0,0,0,0]}},{"role":14,"kit":{"spells":[true,false,true,false,false,true],"rune":1,"items":[0,0,0,0,4,0]}}],[{"role":14,"kit":{"spells":[true,false,false,true,false,true],"rune":1,"items":[0,0,0,10,0,12]}},{"role":11,"kit":{"spells":[true,true,false,false,false,true],"rune":4,"items":[0,0,0,0,0,3]}},{"role":4,"kit":{"spells":[true,true,false,true,false,false],"rune":3,"items":[0,0,0,1,0,0]}}],[{"role":14,"kit":{"spells":[true,false,true,false,false,true],"rune":1,"items":[0,0,0,10,0,0]}},{"role":13,"kit":{"spells":[true,true,false,true,false,false],"rune":4,"items":[0,0,0,1,0,0]}},{"role":8,"kit":{"spells":[true,true,true,false,false,false],"rune":3,"items":[0,0,0,10,0,3]}}],[{"role":2,"kit":{"spells":[true,false,true,false,false,true],"rune":4,"items":[7,0,0,0,0,3]}},{"role":3,"kit":{"spells":[true,true,false,false,true,false],"rune":1,"items":[0,0,0,10,0,0]}},{"role":14,"kit":{"spells":[true,false,false,true,false,true],"rune":1,"items":[0,0,0,0,0,12]}}],[{"role":14,"kit":{"spells":[true,false,true,false,false,true],"rune":1,"items":[0,0,0,0,0,3]}},{"role":4,"kit":{"spells":[true,true,false,false,false,true],"rune":3,"items":[0,0,0,1,0,0]}},{"role":3,"kit":{"spells":[true,true,false,false,false,true],"rune":1,"items":[0,0,0,0,0,15]}}],[{"role":12,"kit":{"spells":[true,true,false,true,false,false],"rune":3,"items":[7,0,0,0,0,3]}},{"role":5,"kit":{"spells":[true,false,false,true,false,false,true,false],"rune":1,"items":[6,0,0,0,0,0]}},{"role":4,"kit":{"spells":[true,false,false,true,false,true],"rune":3,"items":[0,0,0,1,0,0]}}],[{"role":12,"kit":{"spells":[true,true,false,false,true,false],"rune":3,"items":[0,0,0,0,13,0]}},{"role":4,"kit":{"spells":[true,true,true,false,false,false],"rune":3,"items":[6,0,0,1,0,0]}},{"role":3,"kit":{"spells":[true,false,false,true,false,true],"rune":1,"items":[0,5,0,0,0,0]}}],[{"role":10,"kit":{"spells":[true,false,false,true,false,true],"rune":4,"items":[6,0,0,1,0,0]}},{"role":4,"kit":{"spells":[true,false,false,true,false,true],"rune":3,"items":[0,0,0,1,0,0]}},{"role":14,"kit":{"spells":[true,false,true,true,false,false],"rune":1,"items":[0,5,0,0,0,0]}}],[{"role":13,"kit":{"spells":[true,true,false,false,true,false],"rune":4,"items":[0,5,0,1,0,0]}},{"role":14,"kit":{"spells":[true,false,true,false,false,true],"rune":1,"items":[0,0,0,10,0,0]}},{"role":12,"kit":{"spells":[true,false,true,false,true,false],"rune":3,"items":[0,0,0,0,13,0]}}]];
 const trio=(rand=Math.random)=>JSON.parse(JSON.stringify(trios[Math.floor(rand()*trios.length)]));
 return {levels,plan,penser,reflechir,trio,EXPERT};
})();
