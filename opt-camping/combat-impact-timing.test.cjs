const a=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
// Run against a different checkout to prove that the regression fails on the old code.
const dir=process.env.OPT_COMBAT_SOURCE||__dirname;
require(path.join(dir,'combat.js'));require(path.join(dir,'combat-fx.js'));
const B=OPTCombat,FX=OPTCombatFX;
const modes=['slash','backslash','thrust','overhead'];
const world={ISLANDS:[{id:'start',x:0,y:0}],getSeed:()=>0,tile:()=>({kind:'grass',biome:'start'})};
const player=()=>({x:10,y:0,hp:100,st:63,swordTier:1,bossWins:{},cave:null});
const monster=(hp=20)=>({id:'monster',kind:'slime',hostile:true,x:12,y:0,homeX:12,homeY:0,angle:0,step:0,hp,maxHp:hp});
function nthSwing(game,p,w,modeIndex,start){
 for(let i=0;i<modeIndex;i++)a.equal(game.attack(p,[],w,start-(modeIndex-i)*B.COOLDOWN).status,'miss');
}
function canvas(){
 const stack=[],records={arcs:0,lines:0,text:[],paints:[]};
 const ctx={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){a(stack.length);this.globalAlpha=stack.pop()},
  translate(){},rotate(){},scale(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},
  stroke(){records.lines++},arc(){records.arcs++},fillText(s){records.text.push(s)}};
 return {ctx,records,stack};
}
const zero=(v)=>a(Math.abs(v)<1e-8);
for(let i=0;i<modes.length;i++){
 const mode=modes[i],start=5000,p=player(),e=monster(),game=B.create();
 nthSwing(game,p,world,i,start);
 const before=JSON.stringify(p),r=game.attack(p,[e],world,start,'e');
 a.equal(game.swing.mode,mode);a.equal(r.status,'hit');a.equal(e.hp,12);a.equal(JSON.stringify(p),before);
 // The original bug: after 50ms the sword is still in windup but the enemy moves ~3px.
 a.equal(FX.pose(game.swing,start+50).trail,false);
 const pre=FX.enemyPose(e,start+50);zero(pre.dx);zero(pre.dy);a.equal(pre.hit,null);
 const at=FX.contactAt(game.swing);a.equal(at,e.hitVisual.at);
 a(at>start+FX.DURATION[mode]*.23 && at<start+FX.DURATION[mode]);
 const contactPose=FX.pose(game.swing,at);
 a.equal(contactPose.trail,true);
 if(i<2)zero(contactPose.angle-contactPose.base);
 else if(i===2)a(Math.abs(contactPose.reach-13)<1e-8);
 else zero(contactPose.lift);
 for(const now of [start,start+50,at-.001]){
  a.deepEqual(game.advanceVisuals(now),[]);a.equal(game.hitEffect,null);
  a.equal(game.visibleEnemy(e,now).hp,20);zero(FX.enemyPose(e,now).dx);
  const {ctx,records}=canvas();FX.impact(ctx,0,0,game.hitEffect,now);a.deepEqual(records.text,[]);a.equal(records.lines,0);
 }
 a.equal(game.attack(p,[e],world,start+649).status,'cooldown');
 a.equal(e.hp,12);
 // Use updated target coordinates from the contact frame, not the input frame.
 e.x=12.25;
 a.deepEqual(game.advanceVisuals(at),[r]);a.equal(game.hitEffect.at,at);
 a.equal(game.hitEffect.x,12.25);a.equal(game.hitEffect.damage,8);a.equal(game.visibleEnemy(e,at).hp,12);
 const q=FX.enemyPose(e,at);a.equal(q.hit,0);zero(q.dx);
 a(FX.enemyPose(e,at+50).dx>0);
 const {ctx,records,stack}=canvas();
 FX.impact(ctx,0,0,game.hitEffect,at);a.deepEqual(records.text,['-8','-8']);a.equal(records.lines,4);
 a.deepEqual(game.advanceVisuals(at+1),[]);a.equal(e.hp,12);a.equal(stack.length,0);
 const next=game.attack(p,[e],world,start+650);a.equal(next.status,'hit');a.equal(e.hp,4);
 console.log(mode+': prep '+(FX.DURATION[mode]*.23).toFixed(1)+'ms / contact '+(at-start).toFixed(1)+'ms; no early recoil, HP/number/FX aligned');
 // Lethal hit: immediately out of simulation, presentation persists through contact.
 const killer=B.create(),kp=player(),dead=monster(8);nthSwing(killer,kp,world,i,start);
 a.equal(killer.attack(kp,[dead],world,start).status,'win');a.equal(dead.hp,0);
 const kat=FX.contactAt(killer.swing),ghost=killer.defeatedEnemy(kat-1);
 a.equal(ghost.hp,8);a.equal(ghost.defeatedAt,undefined);a.notEqual(ghost,dead);
 kp.x=dead.x; a.equal(killer.update(kp,[dead],world,0,kat-1,true,false),null);a.equal(kp.hp,100);
 a.deepEqual(killer.advanceVisuals(kat-1),[]);a.deepEqual(killer.advanceVisuals(kat).map(r=>r.status),['win']);
 const fading=killer.defeatedEnemy(kat);a.equal(fading.hp,0);a.equal(fading.defeatedAt,kat);a.equal(killer.hitEffect.defeated,true);
 const fadeCanvas=canvas();FX.drawEnemy(fadeCanvas.ctx,killer.defeatedEnemy(kat+120),0,0,kat+120,()=>fadeCanvas.records.paints.push(fadeCanvas.ctx.globalAlpha));
 a.deepEqual(fadeCanvas.records.paints,[.5]);a.equal(fadeCanvas.ctx.globalAlpha,1);
 FX.impact(fadeCanvas.ctx,0,0,killer.hitEffect,kat);a.equal(fadeCanvas.records.lines>=8,true);
 a.equal(killer.defeatedEnemy(kat+B.TIMING.DEFEAT_FADE),null);a.equal(killer.attack(kp,[dead],world,start+650).status,'miss');
 // Boss defeat: saved progress is synchronous; only presentation/notification is held.
 const bossWorld={ISLANDS:[world.ISLANDS[0],{id:'fleet',x:0,y:0}],getSeed:()=>0,tile:()=>({kind:'sand',biome:'fleet'})};
 const bp={...player(),x:0,y:0},bossGame=B.create();
 nthSwing(bossGame,bp,bossWorld,i,start);
 bossGame.update(bp,[],bossWorld,0,start-1,true,false);
 const boss=bossGame.boss;boss.hp=8;bp.x=boss.x-1;bp.y=boss.y;
 a.equal(bossGame.attack(bp,[],bossWorld,start).status,'bossWin');
 a.equal(bossGame.boss,null);a.equal(bp.bossWins.fleet,true);a.equal(boss.hp,0);
 const bt=FX.contactAt(bossGame.swing);
 a.equal(bossGame.visibleBoss(bt-1).hp,8);a.equal(bossGame.visibleBossWins(bp,bt-1),0);
 a.equal(bossGame.update(bp,[],bossWorld,0,bt-1,true,false),null);
 a.deepEqual(bossGame.advanceVisuals(bt).map(r=>r.status),['bossWin']);
 a.equal(bossGame.visibleBoss(bt).hp,0);a.equal(bossGame.visibleBossWins(bp,bt),1);
 a.equal(bossGame.visibleBoss(bt+B.TIMING.DEFEAT_FADE),null);
 a.equal(B.restore({},JSON.parse(JSON.stringify(bp))).bossWins.fleet,true);
 // FPS-independent trigger; skipping across contact still delivers exactly once.
 for(const fps of [30,60,120,240]){
  const sim=B.create(),pp=player(),ee=monster();nthSwing(sim,pp,world,i,start);
  sim.attack(pp,[ee],world,start);
  const contact=FX.contactAt(sim.swing),dt=1000/fps;let delivered=0,first=null;
  for(let n=0;n<fps;n++){
   const now=start+n*dt,events=sim.advanceVisuals(now);
   if(events.length){delivered+=events.length;first=now;a.equal(sim.hitEffect.at,contact);}
   if(now<contact){a.equal(events.length,0);zero(FX.enemyPose(ee,now).dx)}
  }
  a.equal(delivered,1);a(first>=contact&&first-contact<dt+1e-8);a.equal(ee.hp,12);
 }
}
// Reset cancels only pending visual feedback, not already-earned boss progress.
const reset=B.create(),rp=player(),re=monster(8);
reset.attack(rp,[re],world,5000);reset.reset();
a.deepEqual(reset.advanceVisuals(7000),[]);a.equal(reset.hitEffect,null);a.equal(reset.defeatedEnemy(7000),null);a.equal(re.hp,0);
const empty=B.create();a.equal(empty.attack(player(),[],world,5000).status,'miss');a.deepEqual(empty.advanceVisuals(6000),[]);a.equal(empty.hitEffect,null);
// Validate the actual game integration (which is a browser script rather than a Node module).
const src=fs.readFileSync(path.join(dir,'game.js'),'utf8'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
a(src.includes('const attackResults=battle.advanceVisuals(now);'));
a(src.includes('battle.defeatedEnemy(now)'));a(src.includes('battle.visibleBoss(now)'));
a(src.includes('battle.visibleEnemy(e,now)'));a(src.includes('if(attackResults.length||now-hudTime>100)'));
a(src.includes('else if(r.status==="bossWin")save();'));
a(src.includes('battle.update(p,wildlife,W,dt,now,canMove()&&canAct(),guard)'));
a(html.indexOf('combat.js?v=027')<html.indexOf('combat-fx.js?v=027'));
a(html.indexOf('combat-fx.js?v=027')<html.indexOf('game.js?v=027'));
console.log('Impact timing: 4 motions x 4 frame rates, nonlethal/lethal hits, boss save, cooldown, miss, reset, rendering and integration passed.');
