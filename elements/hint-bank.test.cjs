// IndexedDB transaction mock; does not replace real browser testing.
function mockStorage(){
 let record,tail=Promise.resolve();const data=new Map();
 const flags={read:false,write:false,legacy:false,open:false};
 const localStorage={getItem(k){if(flags.legacy)throw Error('legacy read');return data.get(k)??null;},setItem(k,v){data.set(k,v);}};
 const indexedDB={open(){
  if(flags.open)throw Error('open failure');
  const req={result:{close(){},transaction(){
   let read,staged,aborted=false;
   const tx={error:null,abort(){aborted=true;},objectStore(){return {get(){return read={};},put(v){staged={...v};}};}};
   tail=tail.then(()=>{
    if(flags.read){tx.error=Error('read failure');tx.onabort();return;}
    read.result=record===undefined?undefined:{...record};read.onsuccess();
    if(aborted||(staged!==undefined&&flags.write)){tx.error=Error('write/transaction failure');tx.onabort();return;}
    if(staged!==undefined)record=staged;
    tx.oncomplete();
   });
   return tx;
  }}};
  Promise.resolve().then(()=>req.onsuccess());return req;
 }};
 return {root:{localStorage,indexedDB,navigator:{}},flags,data,record:()=>record};
}
async function verify(hintDay,normalizeHints,createHintBank){
 const assert=(v,m)=>{if(!v)throw Error(m);};let passed=0;
 const check=(v,m)=>{assert(v,m);passed++;};
 const rejects=async(p,m)=>{let failed=false;try{await p;}catch{failed=true;}check(failed,m);};
 let now=new Date(2026,11,5,23,59).getTime();
 const m=mockStorage(),a=createHintBank(m.root,()=>now),b=createHintBank({...m.root},()=>now);
 check((await a.read()).count===5,'initial 5');
 const used=await Promise.all([a.spend(),b.spend(),a.spend(),b.spend(),a.spend(),b.spend()]);
 check(used.filter(x=>x.ok).length===5&&(await a.read()).count===0,'no Web Locks: concurrent exhaustion');
 check((await createHintBank(m.root,()=>now).read()).count===0,'reload');
 now=new Date(2026,11,6,0,0).getTime();check((await a.read()).count===2,'midnight');
 now=new Date(2026,11,5,23,59).getTime();check((await b.read()).count===2,'rollback after read');
 now=new Date(2026,11,6,0,0).getTime();check((await b.read()).count===2,'same day not recharged twice');
 check((await b.spend()).count===1,'spend one');
 const final=await Promise.all([a.spend(),b.spend()]);check(final.filter(x=>x.ok).length===1&&(await a.read()).count===0,'last hint exactly once');
 now=new Date(2026,11,9).getTime();check((await a.read()).count===5,'cap');
 m.flags.write=true;await rejects(a.spend(),'write abort rejects');m.flags.write=false;check((await a.read()).count===5,'write abort leaves balance');
 m.flags.read=true;await rejects(a.spend(),'read error rejects');m.flags.read=false;check((await a.read()).count===5,'read error leaves balance');
 m.flags.open=true;await rejects(a.read(),'open error');m.flags.open=false;
 m.root.localStorage.setItem('element-atlas:save:v1','{}');await a.spend();check((await b.read()).count===4,'game reset isolation');
 const old=mockStorage();old.root.localStorage.setItem(a.key,JSON.stringify({count:1,day:hintDay(now)}));const migrated=createHintBank(old.root,()=>now);
 check((await migrated.read()).count===1,'legacy migration');
 old.flags.legacy=true;check((await migrated.spend()).count===0,'migration only once');
 const bad=mockStorage();bad.flags.legacy=true;await rejects(createHintBank(bad.root,()=>now).spend(),'legacy read error');
 bad.flags.legacy=false;bad.root.localStorage.setItem(a.key,'{bad');await rejects(createHintBank(bad.root,()=>now).read(),'corrupt legacy record');
 await rejects(createHintBank({},()=>now).spend(),'missing IndexedDB');
 check(normalizeHints({count:0,day:hintDay(now)-2},now).count===4,'pure normalization');
 return passed;
}
const {hintDay,normalizeHints,createHintBank}=require('./hint-bank.js');verify(hintDay,normalizeHints,createHintBank).then(n=>console.log('PASS '+n+' hint checks'),e=>{console.error(e);process.exitCode=1;});
