const a=require('node:assert/strict');require('./world.js');require('./forge.js');require('./mining.js');require('./wildlife.js');require('./combat.js');
const W=OPTWorld,F=OPTForge,B=OPTCombat;
const p={x:.5,y:-999.5,wood:20,ingots:10,ironIngots:10,hp:100,facilities:{bench:null},crystals:{fleet:true}};
B.restore(p,null);a.equal(p.swordTier,0);a.deepEqual(p.bossWins,{});a.equal(B.craft(p,1,F),'bench');a.equal(p.wood,20);
p.facilities.bench={x:1,y:-1000};a.equal(B.craft(p,1,F),'ok');a.equal(p.wood,15);a.equal(B.craft(p,1,F),'already');a.equal(p.wood,15);
a.equal(B.craft(p,2,F),'ok');a.equal(p.ingots,7);a.equal(p.wood,13);a.equal(B.craft(p,3,F),'ok');a.equal(p.ironIngots,7);a.equal(p.wood,11);
a.equal(B.craft(p,1,F),'already');a.equal(p.swordTier,3);
const snapshot=JSON.parse(JSON.stringify(p));B.restore(p,snapshot);a.equal(p.swordTier,3);a.equal(p.crystals.fleet,true);
for(const seed of [0,17,1234567,4294967295]){
 W.setSeed(seed);W.setCave(null);
 for(const i of W.ISLANDS.slice(1)){
  p.bossWins={};p.x=i.x;p.y=i.y;p.cave=null;p.hp=100;
  const game=B.create();a.equal(game.update(p,[],W,.05,0,true,false),null);let boss=game.boss;a(boss);a.equal(boss.hp,B.BOSSES[i.id].hp);a.equal(boss.engaged,false);
  p.x=boss.x;p.y=boss.y;a.equal(game.update(p,[],W,.05,1000,true,false),null);a.equal(p.hp,100);
  const first=game.attack(p,[],W,1000);a.equal(first.status,'hit');a.equal(boss.engaged,true);a.equal(game.attack(p,[],W,1100).status,'cooldown');
  const hit=game.update(p,[],W,.05,1100,true,true);a.equal(hit.damage,Math.ceil(B.BOSSES[i.id].damage*.25));a.equal(p.hp,100-hit.damage);
  let now=1700,r;for(let k=0;k<12;k++){r=game.attack(p,[],W,now);now+=700;if(r.status==='bossWin')break;}
  a.equal(r.status,'bossWin');a.equal(p.bossWins[i.id],true);a.equal(game.boss,null);a.equal(p.crystals.fleet,true);
  let restored={};B.restore(restored,JSON.parse(JSON.stringify(p)));a.equal(restored.bossWins[i.id],true);a.equal(restored.swordTier,3);
  game.reset();game.update(p,[],W,.05,now,true,false);a.equal(game.boss,null);
 }
}
W.setSeed(0);p.x=10.5;p.y=-999.5;p.hp=100;p.bossWins={};p.swordTier=1;
let monster={id:'test',kind:'slime',hostile:true,hp:20,x:p.x,y:p.y,angle:0,step:0};let animal={id:'deer',kind:'deer',hostile:false,hp:0,x:p.x,y:p.y,angle:0,step:0};
const game=B.create();a.equal(game.update(p,[animal],W,.05,1000,true,false),null);a.equal(game.attack(p,[animal],W,1000).status,'miss');a.equal(animal.hp,0);
a.equal(game.attack(p,[monster],W,2000).status,'hit');a.equal(monster.hp,12);a.equal(game.update(p,[monster],W,.05,2000,false,false),null);a.equal(p.hp,100);a.equal(game.update(p,[monster],W,.05,2001,true,false).damage,6);
p.hp=1;monster.attackAt=0;a.equal(game.update(p,[monster],W,.05,5000,true,false).retreat,true);a.equal(p.hp,0);a.equal(p.wood,11);
p.x=.5;p.y=-1001.5;p.hp=50;monster.x=p.x;monster.y=p.y;monster.attackAt=0;a.equal(game.update(p,[monster],W,.05,8000,true,false),null);a.equal(p.hp,50);
p.swordTier=0;a.equal(game.attack(p,[monster],W,9000).status,'sword');
const ctx={save(){},restore(){},translate(){},fillRect(){}};for(const i of W.ISLANDS.slice(1)){const b=B.bossSpawn(W,i);B.drawBoss(ctx,b,10,10);}
const fs=require('node:fs'),html=fs.readFileSync(require.resolve('./index.html'),'utf8'),src=fs.readFileSync(require.resolve('./game.js'),'utf8');for(const id of ['woodSword','copperSword','ironSword','attack','swordInfo','bossStatus','locationText'])a(html.includes('id="'+id+'"'));
a(src.includes('if(hit.retreat)retreat()'));a(src.includes('B.restore(p,s)'));a(src.includes('if(r.status==="bossWin")'));a(src.includes('p.hp=50;p.st=100;'));a(src.includes('p.cave=null;p.diving=false;W.setCave(null)'));
console.log('OPT combat: sword recipes and ownership, four bosses/4 seeds, guard, cooldown, defeat restores, innocent wildlife and safe camp passed');
