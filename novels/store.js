(function(root){
"use strict";
const KEY="jiho-novels-library-v1", copy=x=>JSON.parse(JSON.stringify(x)), str=x=>typeof x==="string", id=x=>str(x)&&x.length>0&&x.length<200, title=x=>str(x)&&x.trim().length>0&&x.length<=300, fail=m=>{throw new Error(m)};
function validate(data){
 if(!data||data.version!==1||!Array.isArray(data.folders)||!Array.isArray(data.docs)) fail("지원하지 않는 백업 형식입니다.");
 const map=new Map(), used=new Set();
 for(const f of data.folders){if(!f||!id(f.id)||!title(f.name)||!(f.parent===null||id(f.parent))||used.has(f.id)) fail("폴더 정보가 올바르지 않습니다.");used.add(f.id);map.set(f.id,f);}
 for(const f of data.folders){const seen=new Set([f.id]);let p=f.parent;while(p!==null){if(seen.has(p)||!map.has(p))fail("폴더 연결이 올바르지 않습니다.");seen.add(p);p=map.get(p).parent;}}
 for(const d of data.docs){if(!d||!id(d.id)||used.has(d.id)||!title(d.title)||!str(d.body)||!(d.folder===null||map.has(d.folder))||!str(d.updated)||!Number.isFinite(Date.parse(d.updated))||!Number.isSafeInteger(d.rev)||d.rev<0)fail("원고 정보가 올바르지 않습니다.");used.add(d.id);}
 return copy(data);
}
function create(storage,seed,uuid=()=>root.crypto.randomUUID()){
 function read(){const raw=storage.getItem(KEY);return raw===null?validate(seed):validate(JSON.parse(raw));}
 function write(data){const checked=validate(data);storage.setItem(KEY,JSON.stringify(checked));return checked;}
 function update(fn){const data=read();const result=fn(data);write(data);return result;}
 function folderExists(data,x){if(x!==null&&!data.folders.some(f=>f.id===x))fail("폴더가 없습니다.");}
 function getDoc(data,x){return data.docs.find(d=>d.id===x)||fail("원고가 없습니다.");}
 function getFolder(data,x){return data.folders.find(f=>f.id===x)||fail("폴더가 없습니다.");}
 const clean=x=>String(x).trim();
 return {read,init(){const data=read();if(storage.getItem(KEY)===null)write(data);return data;},
 addFolder(parent,name){return update(data=>{folderExists(data,parent);const f={id:uuid(),parent,name:clean(name)};data.folders.push(f);return f;});},
 renameFolder(folder,name){return update(data=>{const f=getFolder(data,folder);f.name=clean(name);return f;});},
 removeFolder(folder){return update(data=>{getFolder(data,folder);if(data.folders.some(f=>f.parent===folder)||data.docs.some(d=>d.folder===folder))fail("빈 폴더만 삭제할 수 있습니다. 안의 글과 폴더를 먼저 옮겨 주세요.");data.folders=data.folders.filter(f=>f.id!==folder);});},
 moveFolder(folder,parent){return update(data=>{folderExists(data,parent);const f=getFolder(data,folder);f.parent=parent;return f;});},
 addDoc(folder,name="제목 없는 글",body=""){return update(data=>{folderExists(data,folder);const d={id:uuid(),folder,title:clean(name),body,updated:new Date().toISOString(),rev:0};data.docs.push(d);return d;});},
 saveDoc(id,expected,name,body){return update(data=>{const d=getDoc(data,id);if(d.rev!==expected)fail("다른 탭에서 원고가 변경됐습니다. 현재 글을 새 원고로 저장해 주세요.");d.title=clean(name)||"제목 없는 글";d.body=body;d.rev++;d.updated=new Date().toISOString();return d;});},
 moveDoc(id,folder){return update(data=>{folderExists(data,folder);const d=getDoc(data,id);d.folder=folder;d.rev++;d.updated=new Date().toISOString();return d;});},
 removeDoc(id){return update(data=>{getDoc(data,id);data.docs=data.docs.filter(d=>d.id!==id);});},
 mergeBackup(raw){const incoming=validate(typeof raw==="string"?JSON.parse(raw):raw);return update(data=>{const ids=new Map(incoming.folders.map(f=>[f.id,uuid()]));const box={id:uuid(),parent:null,name:"가져온 백업 "+new Date().toISOString().slice(0,10)};data.folders.push(box);for(const f of incoming.folders)data.folders.push({id:ids.get(f.id),parent:f.parent===null?box.id:ids.get(f.parent),name:f.name});for(const d of incoming.docs)data.docs.push({...d,id:uuid(),folder:d.folder===null?box.id:ids.get(d.folder),rev:0});return box;});}
 };
}
root.NovelStore={KEY,create,validate};
})(globalThis);