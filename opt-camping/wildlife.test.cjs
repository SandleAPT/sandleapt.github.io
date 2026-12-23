const a=require('node:assert/strict');require('./world.js');require('./wildlife.js');
const W=OPTWorld,E=OPTWildlife;a.equal(E.dayTime(),0);a.equal(E.dayTime({dayTime:121}),1);a.equal(E.night(79.99),false);a.equal(E.night(80),true);a.equal(E.night(120),false);
for(const seed of [0,123,456,4294967295]){
 W.setSeed(seed);W.setIronMap(true);W.setCave(null);
 for(const island of W.islands()){
  for(const n of [false,true]){
   const arr=E.spawn(W,island,n);a(arr.length>=3);a.deepEqual(arr,E.spawn(W,island,n));
   for(const e of arr){a(E.land(W,e.x,e.y,island.id));a.equal(e.hostile,n);a(!W.tile(e.x,e.y).node);}
  }
  const eco=E.create(),p={x:island.x,y:island.y,dayTime:0};
  a(eco.update(p,.05,W).every(e=>!e.hostile));p.dayTime=81;
  a(eco.update(p,.05,W).some(e=>e.hostile));a(eco.actors.some(e=>!e.hostile));
  for(let i=0;i<500;i++)eco.update(p,.05,W);
  a(eco.actors.every(e=>E.land(W,e.x,e.y,island.id)));
  p.cave='normal';a.equal(eco.update(p,.05,W).length,0);
 }
}
const canvas={save(){},restore(){},translate(){},scale(){},fillRect(){}};
for(const kind of ['rabbit','deer','bird','fox','lizard','slime','wisp'])E.draw(canvas,{kind,step:1,angle:1},0,0);
console.log('OPT wildlife: seed-stable spawning, land bounds, day/night transition, cave exclusion and drawing passed');
