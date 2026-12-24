const a=require('node:assert/strict'),fs=require('node:fs');
require('./controls.js');require('./world.js');require('./combat.js');
const C=OPTControls,W=OPTWorld,B=OPTCombat;
for(const fps of [30,60,120,240]){
 const j=C.createJump(),dt=1/fps;let peak=0,frames=0;
 a(j.start('grass'));a(!j.start('grass'),'no double jump');
 while(j.active&&frames<fps*2){
  const f=j.step(dt,'grass');peak=Math.max(peak,f.height);frames++;
  if(j.active)a(!j.start('grass'));
 }
 a(Math.abs(frames*dt-C.JUMP.duration)<=dt+1e-9);
 a(peak>C.JUMP.height-.1&&peak<=C.JUMP.height);
 a.equal(j.sample().height,0);a(j.sample().landing>0);
 j.step(.2,'grass');a.equal(j.sample().landing,0);
 a(j.start('grass'),'new press after landing starts a jump');
 j.reset();a(!j.active);
 console.log(`OPT jump ${fps} FPS: ${frames} frames, peak ${peak.toFixed(2)}px`);
}
const j=C.createJump();
for(const k of ['water','wall',null,undefined])a(!j.start(k));
for(const k of ['grass','sand','core','cavefloor']){a(j.start(k));j.reset();}
a(!j.start('grass',false));a(j.start('grass'));j.step(.2,'grass');a(j.sample().height>0);j.step(.01,'water');a(!j.active);a.equal(j.sample().landing,0);
a(j.start('cavefloor'));j.step(.1,'cavefloor',false);a(!j.active);
const p={x:.5,y:-999.5,st:100,hp:100,wood:20,swordTier:3,bossWins:{fleet:true},boat:false};
W.setSeed(0);W.setCave(null);
const before=JSON.stringify(p);a(j.start(W.tile(p.x,p.y).kind));j.step(.33,W.tile(p.x,p.y).kind);a.equal(JSON.stringify(p),before);
// Movement on the ground remains possible while airborne and cannot cross sea or wall.
W.step(p,1,0,false);a(p.x>0.5);a(j.active);
W.step(p,100,0,false);a.notEqual(W.tile(p.x,p.y).kind,'water');
const cave=W.CAVES[0];W.setCave(cave.id);j.reset();p.x=cave.x+.5;p.y=cave.y+.5;
a(j.start(W.tile(p.x,p.y).kind));W.step(p,100,0,false);a.equal(W.tile(p.x,p.y).kind,'cavefloor');j.reset();W.setCave(null);
// Jumping does not grant invulnerability or change sword/boss/inventory state.
p.x=10.5;p.y=-999.5;p.hp=100;a(j.start(W.tile(p.x,p.y).kind));j.step(.33,'grass');
const monster={kind:'slime',hostile:true,hp:20,x:p.x,y:p.y,attackAt:0};
const b=B.create();a.equal(b.update(p,[monster],W,.05,1000,true,false).damage,6);a.equal(p.hp,94);a.equal(p.wood,20);a.equal(p.swordTier,3);a.deepEqual(p.bossWins,{fleet:true});
const src=fs.readFileSync(require.resolve('./game.js'),'utf8'),html=fs.readFileSync(require.resolve('./index.html'),'utf8');
a(src.includes('if(!e.repeat)tryJump()'));a(src.includes('jump.start(W.tile(p.x,p.y).kind,canMove())'));
a(src.includes('$("jump").addEventListener("pointerdown"'));a(src.includes('joystick.reset();jump.reset()'));
a(src.includes('function applyState(s){jump.reset()'));a(src.includes('A.drawJumpGround(ctx,s.x,s.y,jumpFrame)'));
a(src.includes('s.y-jumpFrame.height'));a(src.includes('W.step(p,dx*speed*dt,dy*speed*dt,p.boat||p.diving)'));
a(html.includes('id="jump"'));a(html.includes('K 점프'));a(/controls\.js\?v=023/.test(html));a(/sprites\.js\?v=\d+/.test(html));a(/game\.js\?v=\d+/.test(html));
console.log('OPT jump: single press, frame independence, land collision, live damage, state preservation, input and render integration passed');
