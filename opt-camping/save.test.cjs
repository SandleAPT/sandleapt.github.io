const assert=require("node:assert/strict");require("./save.js");
// IndexedDB model: serial readwrite transactions, atomic staged writes, abort discards all writes.
function fakeIDB(){const data=new Map(),queue=[];let active=false,fail=false,opens=0;
 function pump(){if(active||!queue.length)return;active=true;const t=queue.shift();queueMicrotask(()=>{const staged=new Map(data);t._stage=staged;try{t._req.result=staged.get("current");t._req.onsuccess();if(!t._abort&&!fail){data.clear();for(const [k,v] of staged)data.set(k,JSON.parse(JSON.stringify(v)));t.oncomplete();}else{fail=false;t.onabort();}}finally{active=false;pump();}});}
 const db={objectStoreNames:{contains:()=>true},close(){},transaction(){const tx={_abort:false,abort(){this._abort=true;},objectStore(){return {get(){tx._req={};queue.push(tx);pump();return tx._req;},put(v,k){tx._stage.set(k,v);}}}};return tx;}};
 return {data,failNext(){fail=true;},get opens(){return opens;},open(){opens++;const req={result:db};queueMicrotask(()=>req.onsuccess());return req;}};
}
const state=(wood=0,extra={})=>JSON.stringify({x:1,y:-1000,wood,stone:2,...extra});
(async()=>{const idb=fakeIDB();let migration=0;const read=()=>{migration++;return state(10,{diamonds:3,forgeJob:{metal:"diamond",count:1,end:100}});};
 const [a,b]=await Promise.all([OPTSave.open(idb,read),OPTSave.open(idb,read)]);assert.equal(migration,1);assert.equal(a.revision,0);assert.equal(b.raw,a.raw);
 const next=state(12,{diamonds:3,forgeJob:{metal:"diamond",count:1,end:100},mined:{"1,2":true}});const [r1,r2]=await Promise.all([a.commit(next),b.commit(state(10,{diamonds:4,forgeJob:null}))]);assert.equal(r1.status,"ok");assert.equal(r2.status,"conflict");assert.equal(idb.data.get("current").raw,next);assert.equal(idb.data.get("previous").rev,0);
 const c=await OPTSave.open(idb,()=>{throw Error("legacy must not be read");});assert.equal(c.revision,1);assert.equal(c.raw,next);assert.equal((await c.commit(next)).status,"unchanged");assert.equal(c.revision,1);
 const completed=state(12,{diamonds:4,forgeJob:null,mined:{"1,2":true}});idb.failNext();await assert.rejects(c.commit(completed));assert.equal(c.raw,next);assert.equal(c.revision,1);assert.equal(idb.data.get("current").raw,next);assert.equal(idb.data.get("previous").rev,0);
 assert.equal((await c.commit(completed)).status,"ok");assert.equal(c.revision,2);assert.equal(idb.data.get("previous").raw,next);assert.equal((await b.commit(state(99))).status,"conflict");
 const d=await OPTSave.open(idb,read);assert.equal(d.raw,completed);assert.equal(JSON.parse(d.raw).diamonds,4);const inflight=d.commit(state(13,{diamonds:4}));assert.equal((await d.commit(state(14))).status,"busy");assert.equal((await inflight).status,"ok");
 const empty=fakeIDB(),e=await OPTSave.open(empty,()=>null);assert.equal(e.raw,null);assert.equal((await e.commit(state(1))).status,"ok");
 const corrupt=fakeIDB();await assert.rejects(OPTSave.open(corrupt,()=>"{"));assert.equal(corrupt.data.has("current"),false);await assert.rejects(OPTSave.open(undefined,()=>null));await assert.rejects(d.commit('{"x":1}'));assert.equal(d.revision,3);
 const bad=fakeIDB();bad.data.set("current",{rev:2,raw:"{"});await assert.rejects(OPTSave.open(bad,()=>state(100)));assert.equal(bad.data.get("current").raw,"{");
 // Recovery survives page close both before and after the in-flight commit.
 const storage=()=>{const data=new Map();return {get length(){return data.size;},key(i){return [...data.keys()][i]??null;},getItem(k){return data.get(k)??null;},setItem(k,v){data.set(k,v);},removeItem(k){data.delete(k);}};};
 const ls=storage(),journal=OPTSave.recovery(ls,null,"test-tab"),other=OPTSave.recovery(ls,123,"test-tab");
 const base=state(10),middle=state(11),last=state(11,{x:8});
 assert.equal(journal.stage(middle,5,base),true);
 assert.equal(journal.stage(last,5,base,middle),true);
 assert.equal(journal.list(5,base)[0].restorable,true);
 assert.equal(journal.list(6,middle)[0].restorable,true);
 assert.equal(journal.list(6,state(99))[0].restorable,false);
 assert.equal(journal.list(7,middle)[0].restorable,false);
 journal.discard(journal.key,middle);assert.equal(journal.list(6,middle)[0].raw,last);
 assert.equal(other.list(5,base).length,0);
 assert.equal(journal.list(7,last).length,0);
 assert.equal(journal.stage(last,5,base,base),false);
 assert.equal(journal.stage(last,5,"{"),false);
 assert.equal(journal.stage(last,5,base),true);
 assert.equal(journal.list(5,base)[0].restorable,true);
 const fs=require("node:fs"),game=fs.readFileSync(require.resolve("./game.js"),"utf8"),css=fs.readFileSync(require.resolve("./style.css"),"utf8");
 assert(game.includes('window.addEventListener("pagehide",saveOnExit)'));
 assert(game.includes('journal?.stage(raw,base,baseRaw,afterRaw)'));
 assert(game.indexOf('refreshRecovery();ready=true;tickForge()')>game.indexOf('recoveryEntries().some'));
 assert(css.includes('#savePanel:has(#recoveryPanel:not([hidden])){max-height:min(42dvh,240px);overflow:auto;flex-wrap:wrap'));
 console.log("OPT recovery successor, conflict isolation, and recovery panel checks passed");
 console.log("OPT atomic saves: migration, stale-tab collision, rollback, one-writer transaction, no-op, invalid saves passed");
})().catch(e=>{console.error(e);process.exitCode=1;});