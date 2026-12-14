/* CREL daily hint allowance: one IndexedDB transaction for all tabs. */
(function(root){
function hintDay(now){const d=new Date(now);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);}
function normalizeHints(raw,now){
 const day=hintDay(now);
 if(!Number.isSafeInteger(day))throw Error('Invalid hint date');
 if(raw==null)return {count:5,day};
 if(!Number.isSafeInteger(raw.day)||!Number.isSafeInteger(raw.count))throw Error('Invalid hint record');
 const last=raw.day,count=Math.max(0,Math.min(5,raw.count));
 return {count:Math.min(5,count+Math.max(0,day-last)*2),day:Math.max(day,last),...(Array.isArray(raw.revealed)?{revealed:raw.revealed}: {})};
}
function createHintBank(root,clock=()=>Date.now()){
 const key='crel:hints:v1',dbName='crel-hint-bank-v2',storeName='hints';
 function open(){return new Promise((resolve,reject)=>{
  const req=root.indexedDB.open(dbName,1);let blocked=false;
  req.onupgradeneeded=()=>req.result.createObjectStore(storeName);
  req.onerror=()=>reject(req.error);
  req.onblocked=()=>{blocked=true;reject(Error('Hint database blocked'));};
  req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};
 });}
 function legacy(){const s=root.localStorage.getItem(key);if(s===null)return null;const v=JSON.parse(s);if(v==null)throw Error('Invalid legacy hints');return v;}
 async function transact(spend,candidates=null){
  const db=await open();
  try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction(storeName,'readwrite'),store=tx.objectStore(storeName);let result,problem;
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(problem||tx.error||Error('Hint transaction aborted'));
   const req=store.get(key);
   req.onsuccess=()=>{try{
    const old=req.result,raw=old===undefined?legacy():old,current=normalizeHints(raw,clock());
    const revealed=Array.isArray(current.revealed)?current.revealed:[],route=candidates?.find(k=>!revealed.includes(k)),ok=spend&&current.count>0&&(candidates===null||!!route),next=ok?{...current,count:current.count-1,...(route?{revealed:[...revealed,route]}:{})}:current;
    result=spend?{ok,...next,...(candidates!==null?{route:ok?route:null,reason:!route?'no-route':!ok?'empty':null}:{})}:next;
    if(old===undefined||old.day!==next.day||old.count!==next.count||old.revealed!==next.revealed)store.put(next,key);
   }catch(e){problem=e;try{tx.abort();}catch{reject(e);}}};
  });}finally{db.close();}
 }
 return {key,read:()=>transact(false),spend:()=>transact(true),reveal:candidates=>transact(true,candidates)};
}
const api={hintDay,normalizeHints,createHintBank};if(typeof module==='object'&&module.exports)module.exports=api;else root.CrelHintBank=api;
})(globalThis);
