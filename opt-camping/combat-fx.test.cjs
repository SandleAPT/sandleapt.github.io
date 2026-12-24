const a=require('node:assert/strict');
require('./world.js');require('./combat.js');require('./combat-fx.js');const W=OPTWorld,B=OPTCombat,FX=OPTCombatFX;
a.deepEqual(B.SWORDS.map(s=>s&&[s.cost,s.damage]),[null,[{wood:5},8],[{ingots:3,wood:2},15],[{ironIngots:3,wood:2},24]]);
a.deepEqual(Object.values(B.BOSSES).map(b=>[b.hp,b.damage]),[[80,12],[95,14],[110,16],[125,18]]);
a.equal(B.RANGE,3.2);a.equal(B.COOLDOWN,650);
W.setSeed(0);W.setCave(null);const p={x:10.5,y:-999.5,hp:100,swordTier:1,bossWins:{}},m={id:'test',kind:'slime',hostile:true,hp:999,x:11.5,y:-999.5,angle:0,step:0},battle=B.create();
for(let i=0;i<9;i++){
 const now=1000+i*650,before=m.hp,prev=JSON.stringify(p);
 const r=battle.attack(p,[m],W,now,'s');a.equal(r.status,'hit');a.equal(m.hp,before-8);a.equal(JSON.stringify(p),prev);
 a.equal(battle.swing.mode,FX.MODES[i%4]);a.equal(battle.swing.angle,0);a.equal(battle.swing.at,now);
 const contact=FX.contactAt(battle.swing);a.equal(m.hitVisual.at,contact);a.deepEqual(battle.advanceVisuals(contact-1),[]);a.deepEqual(battle.advanceVisuals(contact),[r]);a.equal(battle.hitEffect.at,contact);a.equal(battle.hitEffect.damage,8);a.equal(battle.hitEffect.x,m.x);a.equal(battle.hitEffect.y,m.y);
 a.equal(FX.pose(battle.swing,now+FX.DURATION[battle.swing.mode]),null);
 const last=battle.swing;a.equal(battle.attack(p,[m],W,now+1,'s').status,'cooldown');a.equal(battle.swing,last);a.equal(m.hp,before-8);
}
a.equal(battle.update(p,[m],W,.05,8000,true,true).damage,2);
a.equal(battle.playerImpact.guarded,true);a.equal(battle.playerImpact.damage,2);a.equal(m.attackVisual.at,8000);
a.equal(battle.update(p,[m],W,.05,8100,true,false),null);a.equal(p.hp,98);
battle.reset();a.equal(battle.swing,null);a.equal(battle.playerImpact,null);a.equal(battle.hitEffect,null);
p.swordTier=0;a.equal(battle.attack(p,[m],W,9000).status,'sword');a.equal(battle.swing,null);
p.swordTier=1;a.equal(battle.attack(p,[],W,9000,'n').status,'miss');a.equal(battle.swing.angle,-Math.PI/2);a.equal(battle.hitEffect,null);
p.x=100;p.y=100;a.equal(battle.attack(p,[],W,9700,'e').status,'land');a.equal(battle.swing.at,9000);
const poses=FX.MODES.map(mode=>FX.pose({mode,at:0,angle:0},FX.DURATION[mode]*.53));
a.equal(new Set(poses.map(q=>JSON.stringify([q.angle,q.reach,q.lift,q.lean]))).size,4);
for(const mode of FX.MODES){
 for(let t=0;t<FX.DURATION[mode];t+=8){
  const q=FX.pose({mode,at:0,angle:Math.PI/3},t);for(const k of ['angle','reach','lift','lean'])a(Number.isFinite(q[k]),mode+':'+k);
 }
}
let depth=0,arcs=0,strokes=0,paints=0;
const ctx={globalAlpha:1,save(){depth++;},restore(){depth--;a(depth>=0)},translate(){},rotate(){},scale(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){strokes++},arc(){arcs++},fillText(){}};
for(const mode of FX.MODES){
 for(let t=0;t<500;t+=17)FX.drawPlayer(ctx,()=>paints++,10,20,'e',1,3,false,{mode,at:0,angle:0},null,t);
}
a(paints>0);a(strokes>0);a(arcs>0);a.equal(depth,0);
const noGuard=arcs;FX.drawPlayer(ctx,()=>{},10,20,'e',0,0,false,null,null,0);a.equal(arcs,noGuard);
FX.drawPlayer(ctx,()=>{},10,20,'e',0,0,true,null,null,0);a.equal(arcs,noGuard+2);
const visualEntity={kind:'boss',id:'fleet',x:10,y:10,hp:50,hitVisual:{at:0,angle:0},attackVisual:{at:0,angle:Math.PI}};
const saved=JSON.stringify(visualEntity);FX.drawEnemy(ctx,visualEntity,30,40,120,()=>paints++);a.equal(JSON.stringify(visualEntity),saved);a.equal(depth,0);for(const id of ["fleet","lital","greply","ubol","slime","wisp"]){const e={...visualEntity,id,kind:id==="slime"||id==="wisp"?id:"boss"};FX.drawEnemy(ctx,e,30,40,120,()=>paints++);}a.equal(depth,0);
FX.impact(ctx,0,0,{at:0,damage:24,defeated:true,angle:0},170);FX.impact(ctx,0,0,{at:0,damage:3,guarded:true,angle:0},120,true);a.equal(depth,0);
const fs=require('node:fs'),src=fs.readFileSync(require.resolve('./game.js'),'utf8'),html=fs.readFileSync(require.resolve('./index.html'),'utf8');
a(html.search(/combat\.js\?v=\d+/)<html.search(/combat-fx\.js\?v=\d+/));a(html.search(/combat-fx\.js\?v=\d+/)<html.search(/game\.js\?v=\d+/));
a(src.includes('FX.drawPlayer'));a(src.includes('FX.drawEnemy'));a(src.includes('FX.impact'));a(src.includes('battle.update(p,wildlife,W,dt,now,canMove()&&canAct(),guard)'));
console.log('OPT combat FX: four alternating swings, cooldown unchanged, aim, damage/guard events, finite frames, no state/position mutation and balanced drawing passed');

