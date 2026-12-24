/* Fantasy combat. Boss wins and equipment are saved; wandering creatures and
   uncompleted encounters are local. Retreat never spends or drops inventory. */
globalThis.OPTCombat=(()=>{
 const SWORDS=[null,{name:"나무 검",cost:{wood:5},damage:8},{name:"구리 검",cost:{ingots:3,wood:2},damage:15},{name:"철 검",cost:{ironIngots:3,wood:2},damage:24}];
 const BOSSES={fleet:{name:"모래 수호자",hp:80,damage:12,color:"#c4a36a",accent:"#ffde91"},lital:{name:"서리 수호자",hp:95,damage:14,color:"#78b4cb",accent:"#e1f7ff"},greply:{name:"덩굴 수호자",hp:110,damage:16,color:"#538b60",accent:"#b9ec92"},ubol:{name:"수정 수호자",hp:125,damage:18,color:"#9a7fc4",accent:"#f4bcff"}};
 const RANGE=3.2,COOLDOWN=650;
 // One clock for the sword pose and presentation events. Gameplay still resolves on input.
 const MODES=Object.freeze(["slash","backslash","thrust","overhead"]);
 const DURATION=Object.freeze({slash:380,backslash:380,thrust:330,overhead:440});
 const WINDUP=.23,FOLLOW_THROUGH=.74,DEFEAT_FADE=240;
 const SWEEP_START=-1.4,SWEEP_END=1.32;
 const CONTACT=Object.freeze({
  slash:WINDUP+(FOLLOW_THROUGH-WINDUP)*(-SWEEP_START)/(SWEEP_END-SWEEP_START),
  backslash:WINDUP+(FOLLOW_THROUGH-WINDUP)*(-SWEEP_START)/(SWEEP_END-SWEEP_START),
  thrust:FOLLOW_THROUGH,overhead:FOLLOW_THROUGH
 });
 const contactAt=swing=>swing.at+DURATION[swing.mode]*CONTACT[swing.mode];
 const TIMING=Object.freeze({MODES,DURATION,WINDUP,FOLLOW_THROUGH,SWEEP_START,SWEEP_END,CONTACT,DEFEAT_FADE,contactAt});
 function restore(p,s){p.swordTier=Number.isInteger(s?.swordTier)&&s.swordTier>=1&&s.swordTier<=3?s.swordTier:0;p.bossWins={};for(const id of Object.keys(BOSSES))if(s?.bossWins?.[id]===true)p.bossWins[id]=true;return p;}
 function craft(p,tier,forge){const item=SWORDS[tier];if(!item)return "invalid";if(p.swordTier>=tier)return "already";if(!forge.near(p,"bench"))return "bench";if(!forge.affordable(p,item.cost))return "materials";for(const [k,n] of Object.entries(item.cost))p[k]-=n;p.swordTier=tier;return "ok";}
 const land=(w,x,y,id)=>{const t=w.tile(x,y);return (t.kind==="grass"||t.kind==="sand")&&t.biome===id;};
 function bossSpawn(w,island){const d=BOSSES[island.id];if(!d)return null;
  for(let k=0;k<36;k++){const a=k*Math.PI/6,r=7+Math.floor(k/12)*2,x=island.x+Math.cos(a)*r,y=island.y+Math.sin(a)*r;
   if(land(w,x,y,island.id)&&!w.tile(x,y).node)return {id:island.id,kind:"boss",hostile:true,engaged:false,x,y,homeX:x,homeY:y,angle:0,step:0,hp:d.hp,maxHp:d.hp,name:d.name,attackAt:0};
  }return null;
 }
 function move(w,e,tx,ty,dt,speed,biome,avoidCamp=false){
  const dx=tx-e.x,dy=ty-e.y,len=Math.hypot(dx,dy);if(len<.03)return;
  const d=Math.min(len,speed*dt),x=e.x+dx/len*d,y=e.y+dy/len*d;
  if(avoidCamp&&Math.hypot(x-.5,y+999.5)<7)return;
  if(land(w,x,y,biome)&&!w.tile(x,y).node){e.x=x;e.y=y;e.angle=Math.atan2(dy,dx);e.step+=dt*9;}
 }
 function create(){
  let boss=null,zone="",nextAttack=0,invulnerable=0,slashAt=-99999,swing=null,playerImpact=null,hitEffect=null,sequence=0,visualEvents=[],defeatVisual=null;
  function reset(){boss=null;zone="";nextAttack=0;invulnerable=0;slashAt=-99999;swing=null;playerImpact=null;hitEffect=null;sequence=0;visualEvents=[];defeatVisual=null;}
  // Consume presentation events on the render clock, never on a timer or a second damage path.
  function advanceVisuals(now){
   const results=[];
   while(visualEvents.length&&now>=visualEvents[0].at){
    const event=visualEvents.shift();
    hitEffect={at:event.at,angle:event.angle,x:event.target.x,y:event.target.y,damage:event.result.damage,defeated:event.defeated};
    results.push(event.result);
   }
   if(defeatVisual&&now>=defeatVisual.at+DEFEAT_FADE)defeatVisual=null;
   return results;
  }
  function visibleEnemy(e,now){
   const event=visualEvents.find(v=>v.target===e&&now<v.at);
   return event?{...e,hp:event.beforeHp}:e;
  }
  function defeatedEnemy(now){
   if(!defeatVisual||now>=defeatVisual.at+DEFEAT_FADE)return null;
   const {snapshot,at,beforeHp}=defeatVisual;
   return now<at?{...snapshot,hp:beforeHp}:{...snapshot,hp:0,attackVisual:null,defeatedAt:at};
  }
  function visibleBoss(now){
   const ghost=defeatedEnemy(now);
   return boss?visibleEnemy(boss,now):ghost?.kind==="boss"?ghost:null;
  }
  function visibleBossWins(p,now){
   return Object.keys(p.bossWins).length-visualEvents.filter(v=>v.result.status==="bossWin"&&now<v.at).length;
  }
  function update(p,animals,w,dt,now,enabled,guard){
   const island=!p.cave?w.ISLANDS.slice(1).find(a=>Math.hypot(p.x-a.x,p.y-a.y)<46):null;
   const key=island?[w.getSeed(),island.id].join(":"):"";
   if(key!==zone){zone=key;boss=island&&!p.bossWins[island.id]?bossSpawn(w,island):null;}
   if(boss&&p.bossWins[boss.id])boss=null;
   if(!enabled||p.cave)return null;
   const t=w.tile(p.x,p.y);if(!["grass","sand"].includes(t.kind))return null;
   const inCamp=t.biome==="start"&&Math.hypot(p.x-.5,p.y+999.5)<7;
   const enemies=animals.filter(e=>e.hostile&&e.hp>0);
   if(boss?.engaged)enemies.push(boss);
   for(const e of enemies){
    const distance=Math.hypot(p.x-e.x,p.y-e.y),isBoss=e.kind==="boss";
    if(isBoss&&distance>18){e.engaged=false;e.hp=e.maxHp;e.x=e.homeX;e.y=e.homeY;continue;}
    if(inCamp||!land(w,e.x,e.y,t.biome))continue;
    if((isBoss||distance<8)&&distance>1.4)move(w,e,p.x,p.y,dt,isBoss?2.5:2.15,t.biome,!isBoss&&t.biome==="start");
    if(distance<=1.7&&now>=invulnerable&&now>=(e.attackAt||0)){
     const base=isBoss?BOSSES[e.id].damage:6,damage=guard?Math.max(1,Math.ceil(base*.25)):base;
     e.attackAt=now+(isBoss?1700:1500);invulnerable=now+950;p.hp=Math.max(0,p.hp-damage);
     const angle=Math.atan2(e.y-p.y,p.x-e.x);e.attackVisual={at:now,angle};playerImpact={at:now,angle,damage,guarded:!!guard};
     return {damage,name:isBoss?e.name:"밤 몬스터",retreat:p.hp===0};
    }
   }
   return null;
  }
  function attack(p,animals,w,now,facing="s"){
   if(!SWORDS[p.swordTier])return {status:"sword"};
   if(p.cave||!["grass","sand"].includes(w.tile(p.x,p.y).kind))return {status:"land"};
   if(now<nextAttack)return {status:"cooldown"};
   nextAttack=now+COOLDOWN;slashAt=now;
   const enemies=animals.filter(e=>e.hostile&&e.hp>0);if(boss&&!p.bossWins[boss.id])enemies.push(boss);
   const target=enemies.map(e=>({e,d:Math.hypot(p.x-e.x,p.y-e.y)})).filter(a=>a.d<=RANGE).sort((a,b)=>a.d-b.d)[0]?.e;
   const facingAngle={e:0,s:Math.PI/2,w:Math.PI,n:-Math.PI/2};
   const angle=target&&Math.hypot(target.x-p.x,target.y-p.y)>.001?Math.atan2(p.y-target.y,target.x-p.x):(facingAngle[facing]??0);
   swing={at:now,mode:MODES[sequence++%MODES.length],angle};
   if(!target)return {status:"miss"};
   const damage=SWORDS[p.swordTier].damage;
   if(target.kind==="boss")target.engaged=true;
   const beforeHp=target.hp;
   target.hp=Math.max(0,target.hp-damage);
   const at=contactAt(swing),defeated=target.hp===0;
   target.hitVisual={at,angle};
   // A defeated enemy leaves the simulation immediately, but its render-only snapshot
   // stays visible until the strike, then recoils and fades. It cannot attack or be hit.
   if(defeated)defeatVisual={at,beforeHp,snapshot:{...target}};
   let result;
   if(defeated&&target.kind==="boss"){p.bossWins[target.id]=true;result={status:"bossWin",name:target.name,damage};boss=null;}
   else result={status:target.hp?"hit":"win",name:target.name||"밤 몬스터",damage,hp:target.hp};
   visualEvents.push({at,angle,target,beforeHp,defeated,result});
   return result;
  }
  return {reset,update,attack,advanceVisuals,visibleEnemy,defeatedEnemy,visibleBoss,visibleBossWins,get boss(){return boss;},get slashAt(){return slashAt;},get swing(){return swing;},get playerImpact(){return playerImpact;},get hitEffect(){return hitEffect;}};
 }
 function drawBoss(ctx,e,x,y){const d=BOSSES[e.id],r=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  ctx.save();ctx.translate(Math.round(x),Math.round(y));r("#10263666",-17,-2,34,4);r(d.color,-12,-29,24,25);r(d.color,-17,-23,5,14);r(d.color,12,-23,5,14);r(d.color,-11,-5,8,5);r(d.color,3,-5,8,5);r(d.accent,-9,-34,18,11);r("#23343f",-6,-30,3,3);r("#23343f",3,-30,3,3);r(d.accent,-4,-19,8,8);r("#1b292f",-19,-42,38,5);r("#e8a95e",-18,-41,36*e.hp/e.maxHp,3);ctx.restore();
 }
 return {SWORDS,BOSSES,RANGE,COOLDOWN,TIMING,restore,craft,bossSpawn,create,drawBoss};
})();
