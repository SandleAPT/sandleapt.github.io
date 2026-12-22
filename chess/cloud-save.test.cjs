const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const root=process.env.CHESS_BASELINE||__dirname;
const load=name=>import(pathToFileURL(path.join(root,name)).href);
const MARCH='jiho-march-2027-v1:tester',FEB='jiho-february-camping-v1:tester',PROFILE='jiho-event-attributes-2027-v1:tester';
const progress={stage:3,win:true,puzzle:false,gameIds:['battle-'+'a'.repeat(32)],breakClear:true,school:2,skin:true};
const user={id:'tester',name:'test'};
let passed=0,failed=0;
async function test(name,fn){try{await fn();passed++;console.log('PASS',name);}catch(e){failed++;console.error('FAIL',name,e.message);}}
(async()=>{
 const api=await load('cloud-save.js'),{Chess}=await load('chess-lib.js'),{bombPosition}=await load('bomb-item.js');
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const updated=html.includes('function prepareGameRestore');
 let map,failKey,ctx,events,activeUser,busy,confirms,profileWrites,accept,notice,handler;
 function init(){
  map=new Map();failKey=null;events=[];activeUser=user;busy=false;confirms=0;profileWrites=0;accept=true;notice='';
  global.localStorage={getItem:k=>map.get(k)??null,setItem(k,v){if(k===failKey){failKey=null;throw Error('quota');}map.set(k,String(v));},removeItem:k=>map.delete(k)};
  global.window={dispatchEvent:e=>events.push(e.type)};
  const message={textContent:'old message'};
  ctx=vm.createContext({Chess,bombPosition,bombEffectShown:true,bombSelecting:true,battle:{stop(){ctx.stops++;}},stops:0,customFen:null,clearRvcForNewGame(){ctx.rvcResets++;},rvcResets:0,flipped:true,moves:[{uci:'d2d4'}],cursor:1,selected:'d4',scores:{1:42},bombUsedThisGame:false,bombRewardClaimed:false,closePromotion(){},$:()=>message,settingsController:{resetBack(){}},draw(){},schedule(){},
   member:()=>activeUser,ongoingBattle:()=>busy,storyEngineActive:false,
   window:{confirm(){confirms++;return accept;}},
   notice:s=>{notice=s;},el:()=>handler,importChessBackup:api.importChessBackup,importChessBackupFile:api.importChessBackupFile,
   restoreChessBackupProfile(){profileWrites++;return true;}
  });
  handler={};
  const a=html.indexOf(updated?'function prepareGameRestore(':'function restoreGame('),b=html.indexOf('function setupShareMenu()',a);
  vm.runInContext(html.slice(a,b),ctx);
  const c=html.indexOf("el('chessBackupImport').onchange=async event=>"),d=html.indexOf("window.addEventListener('jiho-cloudsave-open'",c);
  vm.runInContext(html.slice(c,d),ctx);
 }
 function options(profile=()=>true){return updated?{prepareMoves:ctx.prepareGameRestore,restoreProfile:profile}:{restoreMoves:ctx.restoreGame,restoreProfile:profile};}
 function backup(moves=['e2e4','e7e5']){
  const data=JSON.parse(api.createChessBackup(user,moves).content);
  return JSON.stringify(data);
 }
 function file(content){return {size:content.length,text:async()=>content};}
 const open=f=>handler.onchange({target:{files:[f],value:'selected'}});
 await test('March progression exported and restored, private event attributes excluded',()=>{
  init();map.set(MARCH,JSON.stringify(progress));map.set(PROFILE,JSON.stringify({under18March:true,zodiac:'양자리'}));
  const text=backup(),data=JSON.parse(text);
  assert.deepEqual(data.progress.marchEvent,progress);assert.ok(!text.includes('under18March'));assert.ok(!text.includes('양자리'));
  map.delete(MARCH);map.delete(PROFILE);api.importChessBackup(text,user,options());
  assert.deepEqual(JSON.parse(map.get(MARCH)),progress);assert.ok(!map.has(PROFILE));assert.equal(ctx.moves.length,2);
 });
 await test('old v1 backup without March preserves existing March progress',()=>{
  init();map.set(MARCH,JSON.stringify(progress));const data=JSON.parse(backup());delete data.progress.marchEvent;
  api.importChessBackup(JSON.stringify(data),user,options());assert.equal(map.get(MARCH),JSON.stringify(progress));
 });
 await test('corrupt March data cannot overwrite good progress',()=>{
  init();map.set(MARCH,JSON.stringify(progress));const data=JSON.parse(backup());data.progress.marchEvent={...progress,stage:99};
  assert.throws(()=>api.importChessBackup(JSON.stringify(data),user,options()));assert.equal(map.get(MARCH),JSON.stringify(progress));assert.equal(ctx.stops,0);
 });
 await test('storage failure leaves old board, review and saved progress untouched',()=>{
  init();map.set(FEB,'{"chapter":1}');const data=JSON.parse(backup());data.progress.februaryEvent={chapter:3};
  failKey=FEB;assert.throws(()=>api.importChessBackup(JSON.stringify(data),user,options()),/quota/);
  assert.equal(map.get(FEB),'{"chapter":1}');assert.equal(ctx.moves[0].uci,'d2d4');assert.equal(ctx.stops,0);assert.equal(ctx.rvcResets,0);assert.equal(ctx.bombSelecting,true);assert.deepEqual(events,[]);
 });
 await test('profile write failure rolls back progression and leaves old board',()=>{
  init();map.set(FEB,'{"chapter":1}');const data=JSON.parse(backup());data.progress.februaryEvent={chapter:3};
  assert.throws(()=>api.importChessBackup(JSON.stringify(data),user,options(()=>false)));
  assert.equal(map.get(FEB),'{"chapter":1}');assert.equal(ctx.moves[0].uci,'d2d4');assert.equal(ctx.stops,0);assert.deepEqual(events,[]);
 });
 await test('illegal moves do not clear item selection or alter storage',()=>{
  init();assert.throws(()=>api.importChessBackup(backup(['e2e5']),user,options()));assert.equal(ctx.bombSelecting,true);assert.equal(ctx.moves[0].uci,'d2d4');assert.equal(map.size,0);
 });
 await test('successful ordinary restoration and existing flipped setting',()=>{
  init();map.set(FEB,'{"chapter":2}');const data=backup();map.clear();
  api.importChessBackup(data,user,options());assert.equal(ctx.moves.map(m=>m.uci).join(','),'e2e4,e7e5');assert.equal(ctx.flipped,true);assert.equal(ctx.stops,1);assert.equal(map.get(FEB),'{"chapter":2}');
  assert.equal(ctx.restoreGame(['d2d4'],{flipped:false}),true);assert.equal(ctx.flipped,false);
 });
 await test('bomb variant restores a legal sequence without charging inventory',()=>{
  init();api.importChessBackup(backup(['e2e4','e7e5','bomb:a7']),user,options());
  assert.equal(ctx.moves[2].bomb,true);assert.equal(ctx.bombUsedThisGame,true);assert.equal(map.size,0);
 });
 await test('already active match blocks file restore before reading',async()=>{
  init();busy=true;let read=false;await open({size:1,text:async()=>{read=true;return backup();}});
  assert.equal(read,false);assert.equal(ctx.stops,0);assert.equal(confirms,0);assert.match(notice,/대국/);
 });
 await test('a match started while a file is reading blocks restoration',async()=>{
  init();let finish;const content=backup();const result=open({size:content.length,text:()=>new Promise(r=>{finish=r;})});
  busy=true;finish(content);await result;assert.equal(ctx.stops,0);assert.equal(profileWrites,0);assert.match(notice,/상태/);
 });
 await test('account switch while reading cannot restore into the new account',async()=>{
  init();let finish;const data=JSON.parse(backup());data.accountId='other';const content=JSON.stringify(data);
  const result=open({size:content.length,text:()=>new Promise(r=>{finish=r;})});
  activeUser={id:'other'};finish(content);await result;assert.equal(ctx.stops,0);assert.equal(profileWrites,0);assert.match(notice,/상태/);
 });
 await test('normal file restore and cancel',async()=>{
  init();const content=backup();accept=false;await open(file(content));assert.equal(ctx.stops,0);assert.equal(profileWrites,0);
  accept=true;await open(file(content));assert.equal(ctx.stops,1);assert.equal(profileWrites,1);assert.match(notice,/불러왔어/);
 });
 await test('wrong account rejected before board mutation',()=>{
  init();const data=JSON.parse(backup());data.accountId='other';assert.throws(()=>api.importChessBackup(JSON.stringify(data),user,options()));assert.equal(ctx.stops,0);
 });
 console.log(passed+' passed, '+failed+' failed');process.exitCode=failed?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;});
