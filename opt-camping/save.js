/* OPT Camping: transactional, revision-checked single authoritative save.
   Legacy localStorage is migration input only. It is intentionally not deleted or overwritten. */
globalThis.OPTSave=(()=>{
 const DB="opt-camping-save-v2", STORE="snapshots", CURRENT="current", PREVIOUS="previous";
 function decode(raw){if(raw===null)return null;if(typeof raw!=="string")throw Error("invalid_save");const s=JSON.parse(raw);if(!s||typeof s!=="object"||Array.isArray(s)||!Number.isFinite(s.x)||!Number.isFinite(s.y)||Math.abs(s.x)>=1e7||Math.abs(s.y)>=1e7)throw Error("invalid_save");return s;}
 function validate(rec){if(!rec||!Number.isSafeInteger(rec.rev)||rec.rev<0)throw Error("invalid_revision");decode(rec.raw);if(rec.raw===null&&rec.rev!==0)throw Error("invalid_save");return rec;}
 function openDB(idb,name=DB){return new Promise((resolve,reject)=>{if(!idb){reject(Error("indexeddb_unavailable"));return;}let req;try{req=idb.open(name,1);}catch(e){reject(e);return;}let settled=false;req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};req.onsuccess=()=>{if(settled){req.result.close();return;}settled=true;const db=req.result;db.onversionchange=()=>db.close();resolve(db);};req.onerror=()=>{settled=true;reject(req.error||Error("open_failed"));};req.onblocked=()=>{settled=true;reject(Error("open_blocked"));};});}
 function transaction(db,fn){return new Promise((resolve,reject)=>{let tx;try{try{tx=db.transaction(STORE,"readwrite",{durability:"strict"});}catch(e){tx=db.transaction(STORE,"readwrite");}}catch(e){reject(e);return;}let value,err;tx.oncomplete=()=>resolve(value);tx.onabort=()=>reject(err||tx.error||Error("transaction_aborted"));tx.onerror=()=>{};const store=tx.objectStore(STORE);const req=store.get(CURRENT);req.onsuccess=()=>{try{value=fn(req.result,store);}catch(e){err=e;try{tx.abort();}catch(_){};}};});}
 async function open(idb,readLegacy,slot=null){if(slot!==null&&(!Number.isInteger(slot)||slot<1||slot>4294967295))throw Error("invalid_slot");const db=await openDB(idb,slot===null?DB:DB+"-seed-"+slot);let record;try{record=await transaction(db,(current,store)=>{if(current!==undefined)return validate(current);const raw=readLegacy();decode(raw);const rec={rev:0,raw};store.put(rec,CURRENT);return rec;});}catch(e){db.close();throw e;}let pending=false;
 return {get revision(){return record.rev;},get raw(){return record.raw;},get busy(){return pending;},
 async commit(raw){decode(raw);if(raw===null)throw Error("invalid_save");if(pending)return {status:"busy"};pending=true;try{const result=await transaction(db,(current,store)=>{const latest=validate(current);if(latest.rev!==record.rev||latest.raw!==record.raw)return {status:"conflict",revision:latest.rev};if(latest.raw===raw)return {status:"unchanged",record:latest};if(latest.rev===Number.MAX_SAFE_INTEGER)throw Error("revision_exhausted");const next={rev:latest.rev+1,raw};store.put(latest,PREVIOUS);store.put(next,CURRENT);return {status:"ok",record:next};});if(result.record)record=result.record;return {status:result.status,revision:result.revision??record.rev};}finally{pending=false;}},
 close(){db.close();}
 };
 }
 // A synchronous recovery journal protects an in-flight mutation if the page
 // is killed before IndexedDB commits. It is never an authoritative save.
 function recovery(storage,slot,tabId){
  const prefix="opt-camping:recovery:v1:"+(slot===null?"main":String(slot))+":",key=prefix+tabId;
  function parse(raw){try{const rec=JSON.parse(raw);if(!rec||!Number.isSafeInteger(rec.base)||rec.base<0||!Number.isFinite(rec.at)||!Object.prototype.hasOwnProperty.call(rec,"baseRaw")||!decode(rec.raw))return null;decode(rec.baseRaw);if(rec.afterRaw!==undefined&&(!decode(rec.afterRaw)||rec.afterRaw===rec.baseRaw))return null;return rec;}catch{return null;}}
  function stage(raw,base,baseRaw,afterRaw){try{if(!decode(raw)||!Number.isSafeInteger(base)||base<0)return false;decode(baseRaw);if(afterRaw!==undefined&&(!decode(afterRaw)||afterRaw===baseRaw))return false;storage.setItem(key,JSON.stringify({base,baseRaw,afterRaw,raw,at:Date.now()}));return true;}catch{return false;}}
  function discard(k,expectedRaw){try{const rec=parse(storage.getItem(k));if(k.startsWith(prefix)&&rec?.raw===expectedRaw)storage.removeItem(k);}catch{}}
  function list(revision,authoritativeRaw){const out=[];try{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(!k?.startsWith(prefix))continue;const rec=parse(storage.getItem(k));if(!rec)continue;if(rec.raw===authoritativeRaw&&(revision>rec.base||(revision===rec.base&&rec.baseRaw===authoritativeRaw))){discard(k,rec.raw);continue;}out.push({...rec,key:k,restorable:canRestore(rec,revision,authoritativeRaw)});}}catch{}return out.sort((a,b)=>b.at-a.at);}
  return {stage,discard,list,key};
 }
 // A successor checkpoint is safe only against the exact original or exact intermediate commit.
 function canRestore(rec,revision,raw){return (rec.base===revision&&rec.baseRaw===raw)||(rec.afterRaw!==undefined&&rec.base+1===revision&&rec.afterRaw===raw);}
 return {open,decode,recovery,canRestore,DB,STORE,CURRENT,PREVIOUS};
})();