require("./world.js");require("./mining.js");require("./forge.js");
const a=require("node:assert/strict"),W=OPTWorld,M=OPTMining,F=OPTForge;
const kinds=["bench","furnace","cauldron"],land={x:8.5,y:-990.5};
const make=s=>{const p=M.restore({...land,wood:80,stone:80,berry:3,used:{}},s);F.restore(p,s);return p;};
const snapshot=p=>JSON.stringify(p);
const balances=p=>[p.wood,p.stone,p.ironIngots,p.copper,p.coal,p.gold,p.ingots,p.liquidGold];
const sameFailure=(p,fn,expected)=>{const b=snapshot(p);a.equal(fn(),expected);a.equal(snapshot(p),b);};
const setup=()=>{const p=make(null);p.ironIngots=20;p.copper=12;p.coal=10;p.iron=5;p.gold=4;
 for(const k of kinds){a.equal(F.make(p,k),"ok");a.equal(F.place(p,k,W),"ok");}return p;};
const p=setup(),paid=balances(p),original=JSON.parse(JSON.stringify(p.facilities));
for(const k of kinds){sameFailure(p,()=>F.make(p,k),"already");sameFailure(p,()=>F.place(p,k,W),"invalid");}
for(const k of ["cauldron","furnace","bench"]){a.equal(F.recoverStatus(p,k),"ok");a.equal(F.recover(p,k),"ok");a.equal(p[k],true);a.equal(p.facilities[k],null);a.deepEqual(balances(p),paid);sameFailure(p,()=>F.recover(p,k),"invalid");sameFailure(p,()=>F.make(p,k),"already");}
a.equal(F.start(p,1000,"wood"),"furnace");a.equal(F.meltGold(p,1000),"cauldron");
sameFailure(p,()=>F.place(p,"furnace",W),"bench");sameFailure(p,()=>F.place(p,"cauldron",W),"bench");
Object.assign(p,{x:20.5,y:-980.5});
for(const k of kinds){a.equal(F.place(p,k,W),"ok");a(p.facilities[k]);a(JSON.stringify(p.facilities[k])!==JSON.stringify(original[k]));sameFailure(p,()=>F.place(p,k,W),"invalid");a.deepEqual(balances(p),paid);}
a.equal(new Set(kinds.map(k=>JSON.stringify(p.facilities[k]))).size,3);
for(let i=0;i<10;i++){for(const k of ["cauldron","furnace","bench"])a.equal(F.recover(p,k),"ok");for(const k of kinds)a.equal(F.place(p,k,W),"ok");a.deepEqual(balances(p),paid);}
const moved={x:p.x,y:p.y};p.x+=50;for(const k of kinds)sameFailure(p,()=>F.recover(p,k),"far");Object.assign(p,moved);
for(const [metal,fuel] of [["copper","wood"],["copper","coal"],["iron","coal"],["gold",null]]){
 const now=10000, result=metal==="gold"?F.meltGold(p,now):F.start(p,now,fuel,metal);a.equal(result,"ok");
 const job={...p.forgeJob},b=balances(p);
 for(const k of kinds){a.equal(F.recoverStatus(p,k),"busy");sameFailure(p,()=>F.recover(p,k),"busy");}
 a.deepEqual(balances(p),b);a.deepEqual(p.forgeJob,job);
 // Restoring an active job preserves the lock and yields exactly one completion.
 const q=make(JSON.parse(snapshot(p)));a.deepEqual(q.forgeJob,job);for(const k of kinds)sameFailure(q,()=>F.recover(q,k),"busy");
 a(!F.finish(p,job.end-1));a(F.finish(p,job.end));a(!F.finish(p,job.end));a.equal(F.recoverStatus(p,metal==="gold"?"cauldron":"furnace"),"ok");
 const prop=metal==="gold"?"liquidGold":metal==="iron"?"ironIngots":"ingots";const old=q[prop];a(F.finish(q,job.end));a.equal(q[prop],old+job.count);a(!F.finish(q,job.end));
}
// Saved positions and ownership remain compatible with all previous formats.
const legacy=make({furnace:true,ingots:7,ironIngots:2,forgeJob:{end:50}});
a.equal(legacy.furnace,true);a.equal(legacy.facilities.furnace,null);a(F.finish(legacy,50));a.equal(legacy.ingots,8);
const oldPlaced=make({bench:false,facilities:{bench:{x:8,y:-990}}});a(oldPlaced.bench);a.equal(F.recover(oldPlaced,"bench"),"ok");a.equal(oldPlaced.bench,true);a.equal(oldPlaced.facilities.bench,null);
const r=setup();const installed=make(JSON.parse(snapshot(r)));a.deepEqual(installed.facilities,r.facilities);
for(const k of ["cauldron","furnace","bench"])a.equal(F.recover(r,k),"ok");
const carried=make(JSON.parse(snapshot(r)));for(const k of kinds){a.equal(carried[k],true);a.equal(carried.facilities[k],null);sameFailure(carried,()=>F.make(carried,k),"already");}
const beforePlace=balances(carried);for(const k of kinds)a.equal(F.place(carried,k,W),"ok");a.deepEqual(balances(carried),beforePlace);
const water=make({bench:true});water.x=3000;water.y=3000;sameFailure(water,()=>F.place(water,"bench",W),"land");
const noSpace=make({bench:true});sameFailure(noSpace,()=>F.place(noSpace,"bench",{tile:()=>({kind:"grass",node:"wood"}),islands:()=>[]}),"space");
const empty=make(null);sameFailure(empty,()=>F.recover(empty,"bench"),"invalid");sameFailure(empty,()=>F.recover(empty,"suit"),"invalid");
console.log("OPT facility recovery, relocation and save compatibility passed");