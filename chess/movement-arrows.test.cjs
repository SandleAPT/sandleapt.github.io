const a=require('node:assert/strict');
(async()=>{
 const {ANIMALS}=await import('./beast-rules.js'),{CORE,DEFAULTS}=await import('./dragon-rules.js'),{movementMarks}=await import('./movement-arrows.js');
 const m=(type,side=0)=>movementMarks(ANIMALS[type],side,type),find=(list,x,y)=>list.find(v=>v.x===x&&v.y===y);
 a.equal(m('rhino').length,4);
 for(const type of ['parrot','lion']){a.equal(m(type).length,4);a.ok(m(type).every(v=>v.count===1&&v.mode==='both'));}
 a.ok(m('parrot').every(v=>Math.abs(v.x)===1&&Math.abs(v.y)===1));a.ok(m('lion').every(v=>Math.abs(v.x)+Math.abs(v.y)===1));a.ok(m('rhino').every(v=>v.count===1&&v.mode==='both'));
 a.equal(m('king').length,8);a.ok(m('king').every(v=>v.mode==='move'));
 a.equal(m('tiger').length,5);a.equal(find(m('tiger'),0,-1).mode,'special');a.equal(find(m('tiger',1),0,1).mode,'special');
 a.ok(m('tiger').filter(v=>v.mode==='move').every(v=>Math.abs(v.x)===1&&Math.abs(v.y)===1));
 a.deepEqual(m('turtle').map(v=>[v.x,v.y]),[[0,-1]]);a.deepEqual(m('turtle',1).map(v=>[v.x,v.y]),[[0,1]]);
 a.equal(m('builder').length,4);
 for(const type of ['owl','boar']){a.equal(m(type).length,4);a.ok(m(type).every(v=>v.count===2&&!v.exact));}
 a.equal(m('assassin').length,8);a.ok(m('assassin').every(v=>v.mode==='special'&&v.count===1));
 a.equal(movementMarks(CORE,0).length,4);
 const lance=movementMarks(DEFAULTS[0],0);a.equal(find(lance,0,-2).exact,false);a.equal(find(lance,0,-2).count,2);
 const orbit=movementMarks(DEFAULTS[1],0);a.equal(find(orbit,2,0).exact,true);a.equal(find(orbit,2,0).count,2);
 const custom={moves:[{x:0,y:-1,mode:'move'},{x:0,y:-2,mode:'capture'},{x:2,y:1,mode:'both'}]};
 const cm=movementMarks(custom,1);a.equal(cm.length,3);a.equal(find(cm,0,1).mode,'move');a.equal(find(cm,0,2).mode,'capture');a.equal(find(cm,0,2).exact,true);a.ok(find(cm,0,1).top<find(cm,0,2).top);a.equal(find(cm,-2,-1).mode,'both');
 for(const type of Object.keys(ANIMALS)){const x=m(type),y=m(type,1);for(const v of x){const opp=find(y,-v.x,-v.y);a.ok(opp);a.equal(opp.count,v.count);a.equal(opp.mode,v.mode);a.ok(Math.abs(v.left+opp.left-100)<0.001);a.ok(Math.abs(v.top+opp.top-100)<0.001);}}
 // Each glyph's angle must follow its board displacement, including diagonals.
 const expected=[[-1,-1,-135],[0,-1,-90],[1,-1,-45],[-1,0,180],[1,0,0],[-1,1,135],[0,1,90],[1,1,45]];
 for(const [x,y,angle] of expected){
  a.equal(find(m('king'),x,y).left,50+x*34);a.equal(find(m('king'),x,y).top,50+y*34);
  a.equal(find(m('king'),x,y).angle,angle);
  a.equal(find(m('king',1),x,y).angle,angle);
 }
 for(const type of ['owl','boar'])for(const mark of m(type))a.equal(mark.angle,find(m('king'),mark.x/2,mark.y/2).angle);
 console.log('Movement arrow PASS: eight beast types, 180° orientation, special captures, 1/2-step and exact-only, mixed custom modes and jumps');
})().catch(e=>{console.error(e);process.exitCode=1});
