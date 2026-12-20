// node chess/march-event.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
const Chess=new Function(read('chess-lib.js').replace(/export\s*\{[^}]*\};/,'')+';return Chess;')();
const table=new Function(clean(read('march-mate-table.js'))+';return {MATE_MOVES,matePositionKey};')();
const names=['MARCH_START','MARCH_END','MARCH_RANKS','SCHOOL_PUZZLES','BREAK_PUZZLE','marchSeason','deriveEventAttributes','eventAttributes','saveEventAttributes','removeEventAttributes','marchProgress','marchBot','recordMarchWin','puzzleStep','puzzleReply','submitMarchPuzzle','setMarchSkin'];
const solver=new Function(clean(read('march-mate-solver.js'))+';return {canForceMate};')();
const core=new Function(...Object.keys(solver),clean(read('march-event.js'))+';return {'+names.join(',')+'};')(...Object.values(solver));
const {MARCH_START:START,MARCH_END:END,MARCH_RANKS:RANKS,SCHOOL_PUZZLES:SCHOOL,marchSeason,deriveEventAttributes,eventAttributes,saveEventAttributes,removeEventAttributes,marchProgress,marchBot,recordMarchWin,puzzleStep,puzzleReply,submitMarchPuzzle,setMarchSkin}=core;
const makeStorage=()=>{const map=new Map();return {map,getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};};
const active=new Date(START),before=new Date(START-1),after=new Date(END);
const moveCode=m=>m.from+m.to+(m.promotion||'');
const answer=p=>p.line||[moveCode(new Chess(p.fen).moves({verbose:true}).find(m=>m.san.endsWith('#')))];
const match=(stage,id='u',extra={})=>({gameId:'battle-'+stage.toString(16).padStart(32,'0'),accountId:id,botId:RANKS[stage].id,player:'w',result:'w',official:true,checkmate:true,practice:false,resigned:false,...extra});
let count=0;function test(n,f){f();count++;console.log('PASS',n);}
test('KST midnight boundaries exactly',()=>{assert.equal(new Date(START).toISOString(),'2027-02-28T15:00:00.000Z');assert.equal(marchSeason(before),'upcoming');assert.equal(marchSeason(active),'active');assert.equal(marchSeason(new Date(END-1)),'active');assert.equal(marchSeason(after),'ended');});
test('before and after start cannot play or write even with forged results',()=>{const storage=makeStorage();for(const date of [before,after]){assert.equal(marchBot('u',date,storage),null);assert.equal(recordMarchWin('u',match(0),{date,storage}).ok,false);assert.equal(submitMarchPuzzle('u',Chess,'poomsae',answer(RANKS[0].puzzle),{date,storage,stage:0}).ok,false);}assert.equal(storage.map.size,0);});
test('eight ranks and correct night belt',()=>{assert.deepEqual(RANKS.map(r=>r.name),['흰띠','노란띠','초록띠','파란띠','밤띠','빨간띠','품띠','검은띠']);assert.equal(RANKS[7].elo,3000);});
test('all puzzle lines are legal and mate lines really checkmate',()=>{for(const [i,r] of RANKS.entries()){const a=answer(r.puzzle),v=puzzleStep(Chess,r.puzzle,a);assert.ok(v?.complete,r.name);if([0,3,4,5,7].includes(i))assert.ok(v.game.isCheckmate(),r.name);}});
const alternates=[
 [3,['f6f7','h8h7','e5g7'],'Qg7#'],
 [3,['f6f7','h8h7','e5h2'],'Qh2#'],
 [5,['d4d7','h8g8','e5f6','g8f8','d7c8'],'Qc8#'],
 [5,['d4d7','h8g8','e5f6','g8f8','d7d8'],'Qd8#']
];
test('all four reported alternatives are real checkmates and accepted',()=>{
 for(const [stage,codes,san] of alternates){
  const puzzle=RANKS[stage].puzzle,g=new Chess(puzzle.fen);
  let move;for(const c of codes)move=g.move({from:c.slice(0,2),to:c.slice(2,4)});
  assert.equal(move.san,san);assert.ok(g.isCheckmate());
  assert.ok(puzzleStep(Chess,puzzle,codes)?.complete,san);
 }
});
test('mate goals accept alternate first moves and every legal defense; no non-winning move passes',()=>{
 // Exercise every reachable bounded-mate position with the actual public engine.
 const seen=new Set(),checked=new Set();
 for(const stage of [3,5,7]){
  const p=RANKS[stage].puzzle;
  const walk=codes=>{
   const v=puzzleStep(Chess,p,codes);assert.ok(v);
   if(v.complete){assert.ok(v.game.isCheckmate());return;}
   const key=table.matePositionKey(v.game,2*p.mateIn-1-codes.length);
   if(seen.has(key))return;seen.add(key);
   const attack=v.game.turn()==='w',winning=table.MATE_MOVES[key];
   if(attack){assert.ok(winning?.length);checked.add(key);}
   else assert.ok(puzzleReply(Chess,p,codes));
   for(const m of v.game.moves({verbose:true})){
    const c=moveCode(m),next=[...codes,c],allowed=!attack||winning.includes(c);
    const result=puzzleStep(Chess,p,next);
    assert.equal(!!result,allowed,key+' '+m.san);
    if(allowed)walk(next);
   }
  };
  walk([]);
 }assert.equal(checked.size,Object.keys(table.MATE_MOVES).length);
});
test('each multi-mate accepts a different first move, rejecting legal non-winning moves',()=>{
 for(const [stage,first] of [[3,'e5c7'],[5,'d4a7'],[7,'c5a7']]){
  const p=RANKS[stage].puzzle;
  assert.notEqual(first,p.line[0]);const codes=[first];
  while(!puzzleStep(Chess,p,codes)?.complete){
   const v=puzzleStep(Chess,p,codes);assert.ok(v);
   if(v.game.turn()==='b')codes.push(puzzleReply(Chess,p,codes));
   else codes.push(table.MATE_MOVES[table.matePositionKey(v.game,2*p.mateIn-1-codes.length)][0]);
   assert.ok(codes.length<=2*p.mateIn-1);
  }
 }
 const p=RANKS[3].puzzle;
 const g=new Chess(p.fen);const bad=g.moves({verbose:true}).find(m=>!puzzleStep(Chess,p,[moveCode(m)]));
 assert.ok(bad);assert.equal(puzzleStep(Chess,p,[moveCode(bad)]),null);
 assert.equal(puzzleStep(Chess,p,['f6f7','h8h7','e5e4']),null);
 assert.equal(puzzleStep(Chess,p,['f6f7','h8h7','e5g7','h7h8']),null);
 assert.equal(puzzleStep(Chess,p,['a1a2']),null);
});
test('mate solver accepts genuine mates outside the old lookup table',()=>{
 // A different position and a black-to-move mirror were never in the table.
 const puzzles=[
  {fen:'7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',mateIn:2},
  {fen:'8/8/8/8/8/6k1/5q2/7K b - - 0 1',mateIn:3},
  {fen:'7k/8/5K2/4Q3/8/8/8/8 w - - 0 1',mateIn:3},
 ];
 for(const p of puzzles){
  const g=new Chess(p.fen);
  assert.equal(table.MATE_MOVES[table.matePositionKey(g,2*p.mateIn-1)],undefined);
  const moves=g.moves({verbose:true});
  for(const m of moves.filter(v=>v.san.endsWith('#')))assert.ok(puzzleStep(Chess,p,[moveCode(m)])?.complete,m.san);
  let found=0;
  for(const m of moves){
   const first=[moveCode(m)],v=puzzleStep(Chess,p,first);if(!v||v.complete)continue;
   found++;
   const reply=puzzleReply(Chess,p,first);assert.ok(reply);
   const codes=[...first,reply];
   while(!puzzleStep(Chess,p,codes)?.complete){
    const v=puzzleStep(Chess,p,codes);assert.ok(v);
    if(v.game.turn()!==g.turn())codes.push(puzzleReply(Chess,p,codes));
    else{const good=v.game.moves({verbose:true}).find(m=>puzzleStep(Chess,p,[...codes,moveCode(m)]));assert.ok(good);codes.push(moveCode(good));}
    assert.ok(codes.length<=2*p.mateIn-1);
   }
   assert.ok(puzzleStep(Chess,p,codes)?.game.isCheckmate());
   break;
  }
  assert.ok(found,'a non-immediate forced mate must be accepted');
 }
});
test('solver rejects stalemate, insufficient material and wrong attacker; board is unchanged',()=>{
 const mate=new Chess('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1');
 const fen=mate.fen(),history=mate.history();
 assert.equal(solver.canForceMate(Chess,mate,'w',1),true);
 assert.equal(mate.fen(),fen);assert.deepEqual(mate.history(),history);
 assert.equal(solver.canForceMate(Chess,mate,'b',1),false);
 const bare=new Chess('7k/8/6K1/8/8/8/8/8 w - - 0 1');assert.equal(solver.canForceMate(Chess,bare,'w',7),false);
 const stale=mate.moves({verbose:true}).find(m=>{mate.move(m);const v=mate.isStalemate();mate.undo();return v;});
 assert.ok(stale);assert.equal(puzzleStep(Chess,{fen,mateIn:4},[moveCode(stale)]),null);
 assert.equal(puzzleStep(Chess,{fen,mateIn:4},['f7f8q']),null);
});
test('public engine fallback without optimized hooks gives identical short-mate verdict',()=>{
 const game=new Chess('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1');
 // Hide one private helper solely from the adapter; public move/check methods still work.
 const proxy=new Proxy(game,{get(target,key){if(key==='hash')return undefined;const v=target[key];return typeof v==='function'?v.bind(target):v;}});
 assert.equal(solver.canForceMate(Chess,proxy,'w',1),true);
 assert.equal(game.fen(),'7k/5Q2/6K1/8/8/8/8/8 w - - 0 1');
});
test('white belt accepts every mate in one, rejects stalemate and nonmate',()=>{
 const p=RANKS[0].puzzle,g=new Chess(p.fen);let mates=0,stalemates=0;
 for(const m of g.moves({verbose:true})){
  g.move(m);const mate=g.isCheckmate(),stalemate=g.isStalemate();g.undo();
  assert.equal(!!puzzleStep(Chess,p,[moveCode(m)])?.complete,mate);
  if(mate)mates++;if(stalemate)stalemates++;
 }assert.ok(mates>1);assert.ok(stalemates>0);
});
test('fork, pin, queen sacrifice and Stockfish five-move training remain constrained',()=>{
 for(const stage of [1,2,4,6]){
  const p=RANKS[stage].puzzle,g=new Chess(p.fen);
  for(const [i,c] of p.line.entries()){
   const other=g.moves({verbose:true}).find(m=>moveCode(m)!==c);
   if(other)assert.equal(puzzleStep(Chess,p,[...p.line.slice(0,i),moveCode(other)]),null);
   g.move({from:c.slice(0,2),to:c.slice(2,4)});
  }
  assert.ok(puzzleStep(Chess,p,p.line)?.complete);
 }
 assert.ok(puzzleStep(Chess,RANKS[4].puzzle,RANKS[4].puzzle.line)?.game.isCheckmate());
});
test('alternate submission advances only the eligible stage and preserves existing rewards',()=>{
 for(const [stage,codes] of alternates){
  const storage=makeStorage(),key='jiho-march-2027-v1:u';
  const previous={stage,win:true,puzzle:false,gameIds:[match(0).gameId],school:2,breakClear:true,skin:true};
  storage.setItem(key,JSON.stringify(previous));
  for(const date of [before,after])assert.equal(submitMarchPuzzle('u',Chess,'poomsae',codes,{date,storage,stage}).ok,false);
  assert.equal(submitMarchPuzzle('u',Chess,'poomsae',codes.slice(0,-1),{date:active,storage,stage}).ok,false);
  assert.equal(submitMarchPuzzle('u',Chess,'poomsae',codes,{date:active,storage,stage:stage-1}).ok,false);
  assert.deepEqual(JSON.parse(storage.getItem(key)),previous);
  assert.equal(submitMarchPuzzle('u',Chess,'poomsae',codes,{date:active,storage,stage}).ok,true);
  assert.deepEqual(marchProgress('u',storage),{...previous,stage:stage+1,win:false,puzzle:false});
  assert.equal(submitMarchPuzzle('u',Chess,'poomsae',codes,{date:active,storage,stage}).ok,false);
 }
});
test('all eight ranks require two completed tasks; no replay or duplicate rewards',()=>{
 const storage=makeStorage();for(let i=0;i<8;i++){
  assert.equal(marchBot('u',active,storage).id,RANKS[i].id);
  assert.ok(recordMarchWin('u',match(i),{date:active,storage}).ok);
  assert.equal(marchProgress('u',storage).stage,i);assert.equal(marchBot('u',active,storage),null);
  assert.equal(recordMarchWin('u',match(i),{date:active,storage}).ok,false);
  assert.ok(submitMarchPuzzle('u',Chess,'poomsae',answer(RANKS[i].puzzle),{date:active,storage,stage:i}).ok);
  assert.equal(marchProgress('u',storage).stage,i+1);
 }assert.equal(marchBot('u',active,storage),null);assert.equal(marchProgress('u',storage).gameIds.length,8);
 assert.equal(setMarchSkin('u',true,{date:after,storage}).ok,true);assert.equal(marchProgress('u',storage).skin,true);
});
test('reject wrong bot, wrong account, practice, draw, resignation, non-checkmate',()=>{const storage=makeStorage();for(const extra of [{botId:RANKS[1].id},{accountId:'another'},{official:false},{practice:true},{result:'draw'},{resigned:true},{checkmate:false}])assert.equal(recordMarchWin('u',match(0,'u',extra),{date:active,storage}).ok,false);assert.equal(storage.map.size,0);});
test('wrong move does not advance; puzzle-first pathway works',()=>{const storage=makeStorage();assert.equal(submitMarchPuzzle('u',Chess,'poomsae',['f7f6'],{date:active,storage,stage:0}).ok,false);assert.equal(submitMarchPuzzle('u',Chess,'poomsae',answer(RANKS[0].puzzle),{date:active,storage,stage:0}).ok,true);assert.equal(marchProgress('u',storage).stage,0);assert.equal(recordMarchWin('u',match(0),{date:active,storage}).state.stage,1);});
test('break timed reward once only',()=>{const storage=makeStorage(),codes=answer(core.BREAK_PUZZLE);assert.equal(submitMarchPuzzle('u',Chess,'break',codes,{date:active,storage,elapsedMs:30001}).ok,false);assert.equal(submitMarchPuzzle('u',Chess,'break',codes,{date:active,storage,elapsedMs:30000}).ok,true);assert.equal(submitMarchPuzzle('u',Chess,'break',codes,{date:active,storage,elapsedMs:1}).ok,false);});
test('age exactly 18 on opening day excluded; younger eligible',()=>{assert.equal(deriveEventAttributes('2009-03-01').under18March,false);assert.equal(deriveEventAttributes('2009-03-02').under18March,true);assert.equal(deriveEventAttributes('2009-02-28').under18March,false);assert.equal(deriveEventAttributes('2010-03-01').under18March,true);});
test('zodiac boundary and invalid date',()=>{assert.equal(deriveEventAttributes('2000-01-19').zodiac,'염소자리');assert.equal(deriveEventAttributes('2000-01-20').zodiac,'물병자리');assert.equal(deriveEventAttributes('2000-12-22').zodiac,'염소자리');assert.equal(deriveEventAttributes('2011-02-29'),null);assert.equal(deriveEventAttributes('2012-02-29').zodiac,'물고기자리');assert.equal(deriveEventAttributes('2099-01-01'),null);});
test('only age flag and zodiac saved, not raw date; optional deletion',()=>{const storage=makeStorage(),value='2010-11-03';assert.ok(saveEventAttributes('u',value,storage).ok);const raw=[...storage.map.values()][0];assert.ok(!raw.includes(value));assert.deepEqual(Object.keys(JSON.parse(raw)).sort(),['under18March','zodiac']);assert.equal(eventAttributes('other',storage),null);assert.ok(removeEventAttributes('u',storage));assert.equal(eventAttributes('u',storage),null);});
test('school is only unlocked for eligible account in March',()=>{const storage=makeStorage();saveEventAttributes('kid','2010-01-01',storage);saveEventAttributes('adult','2008-01-01',storage);for(const [id,date] of [['kid',before],['kid',after],['adult',active],['unknown',active]])assert.equal(submitMarchPuzzle(id,Chess,'school',answer(SCHOOL[0]),{date,storage,stage:0}).ok,false);for(let i=0;i<3;i++)assert.ok(submitMarchPuzzle('kid',Chess,'school',answer(SCHOOL[i]),{date:active,storage,stage:i}).ok);assert.equal(marchProgress('kid',storage).school,3);});
test('no data lost if storage write fails or progress corrupt',()=>{const storage=makeStorage();storage.setItem('jiho-march-2027-v1:u','corrupt');assert.equal(recordMarchWin('u',match(0),{date:active,storage}).ok,false);assert.equal(storage.getItem('jiho-march-2027-v1:u'),'corrupt');const bad={...storage,setItem(){throw Error('full');}};assert.equal(saveEventAttributes('x','2010-01-01',bad).ok,false);});
const html=read('index.html');
test('initial event and profile hidden, birth field optional and no name or action',()=>{assert.match(html,/<section id="marchEvent" hidden/);assert.match(html,/<section id="marchProfile" hidden/);assert.match(html,/<form id="marchBirthForm" autocomplete="off">/);assert.match(html,/<input id="marchBirthDate" type="date" autocomplete="off" required>/);assert.ok(html.includes("battle.showDialog(true,'march')"));assert.ok(html.includes("battle.js?v=20261219-march"));});
function battleFixture(){
 const storage=makeStorage(),nodes=new Map(),workers=[],events=new Map();let date=before,account='u',game=new Chess(),results=[],ordinary=0;
 const node=()=>({style:{},dataset:{},children:[],hidden:false,disabled:false,value:'',textContent:'',setAttribute(){},append(...c){this.children.push(...c);},replaceChildren(...c){this.children=c;},addEventListener(){},focus(){}});
 const $=key=>{if(!nodes.has(key))nodes.set(key,node());return nodes.get(key);};$('battleColor').value='w';
 const document={getElementById:$,createElement:node,addEventListener(){}},window={addEventListener(k,f){events.set(k,f);},confirm:()=>true},crypto={getRandomValues:a=>a.fill(1)};
 class Worker{constructor(){this.sent=[];workers.push(this);}postMessage(m){this.sent.push(m);}terminate(){this.terminated=true;}emit(data){this.onmessage?.({data});}}
 const aliens=new Function(clean(read('aliens-event.js'))+';return {ALIENS,aliensSeason,aliensAccess,isAliens,aliensSearchCommand,chooseAliensMove};')();
 const deps={document,window,crypto,Worker,setTimeout:()=>1,clearTimeout:()=>{},...aliens};
 const init=new Function(...Object.keys(deps),clean(read('battle.js'))+';return initBattle;')(...Object.values(deps));
 let b;const move=code=>{game.move({from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]});b.afterMove();return true;};
 b=init({getFen:()=>game.fen(),getTurn:()=>game.turn(),getLegalMoves:()=>game.moves({verbose:true}).map(moveCode),isGameOver:()=>game.isGameOver(),getOutcome:()=>game.isCheckmate()?'w':'draw',getAssessmentElo:()=>1250,getPlyCount:()=>game.history().length,hasPlayerAccount:()=>!!account,canUseStockfish:()=>true,hasPremium:()=>true,getMarchBot:()=>marchBot(account,date,storage),getAccountId:()=>account,isCheckmate:()=>game.isCheckmate(),makeMove:move,onStart:()=>{game=new Chess();},onEventGameFinished:m=>{results.push(m);recordMarchWin(account,m,{date,storage});},onFinished:()=>ordinary++});
 return {b,$,storage,workers,results,move,ordinary:()=>ordinary,date:d=>date=d,load:fen=>game.load(fen),account:id=>{account=id;events.get('jiho-account-change')?.();}};
}
test('battle mode unavailable before date and guarded if dialog opened at cutoff',()=>{const f=battleFixture();assert.equal(f.b.showDialog(true,'march'),false);assert.equal(f.workers.length,0);f.date(active);f.b.showDialog(true,'march');f.date(after);f.b.start();assert.equal(f.workers.length,0);});
test('actual dedicated battle uses selected rank, credits event only and scopes account',()=>{const f=battleFixture();f.date(active);f.b.showDialog(true,'march');assert.match(f.$('battleModeLabel').textContent,/흰띠 · 250 Elo/);f.b.start();const w=f.workers[0];w.emit('uciok');w.emit('readyok');f.load(RANKS[0].puzzle.fen);f.move(answer(RANKS[0].puzzle)[0]);assert.equal(f.ordinary(),0);assert.equal(f.results[0].accountId,'u');assert.equal(marchProgress('u',f.storage).win,true);});
test('switching account stops active event match',()=>{const f=battleFixture();f.date(active);f.b.showDialog(true,'march');f.b.start();f.account('other');assert.equal(f.b.isActive(),false);assert.equal(f.workers[0].terminated,true);assert.equal(f.results.length,0);});
// Test the actual UI initializer and midnight refresh with a fake clock.
function uiFixture(){
 const storage=makeStorage(),nodes=new Map(),listeners=new Map(),ticks=[];let date=before,account='u',opened=0;
 const node=()=>({style:{setProperty(){}},children:[],hidden:true,disabled:false,value:'',textContent:'',append(...n){this.children.push(...n);},replaceChildren(...n){this.children=n;},setAttribute(){}});
 const $=k=>{if(!nodes.has(k))nodes.set(k,node());return nodes.get(k);};
 const document={getElementById:$,createElement:node,addEventListener(){},hidden:false};
 const window={addEventListener(k,f){listeners.set(k,f);}};
 const d={...core,document,window,setInterval:f=>ticks.push(f),performance:{now:()=>0},
  marchSeason:()=>marchSeason(date),marchProgress:id=>marchProgress(id,storage),marchBot:id=>marchBot(id,date,storage),
  eventAttributes:id=>eventAttributes(id,storage),saveEventAttributes:(id,birth)=>saveEventAttributes(id,birth,storage),
  removeEventAttributes:id=>removeEventAttributes(id,storage),
  submitMarchPuzzle:(id,C,kind,codes,opts)=>submitMarchPuzzle(id,C,kind,codes,{...opts,date,storage})};
 const init=new Function(...Object.keys(d),clean(read('march-ui.js'))+';return initMarch;')(...Object.values(d));
 const ui=init({Chess,member:()=>account?{id:account}:null,openAccount(){},challenge:()=>opened++,isBattleActive:()=>false,draw(){}});
 return {$,storage,ui,opened:()=>opened,date:d=>{date=d;ticks.forEach(f=>f());},account:id=>{account=id;listeners.get('jiho-account-change')();}};
}
test('upcoming UI hides event and switches automatically at exact midnight',()=>{
 const f=uiFixture();assert.equal(f.$('marchEvent').hidden,true);
 assert.equal(f.$('marchProfile').hidden,false);
 f.$('marchFight').onclick();assert.equal(f.opened(),0);
 f.date(active);assert.equal(f.$('marchEvent').hidden,false);assert.equal(f.$('marchSchool').hidden,true);
 f.$('marchFight').onclick();assert.equal(f.opened(),1);
 f.date(after);assert.equal(f.$('marchEvent').hidden,true);
});
test('age form clears raw input, unlocks school only for selected member',()=>{
 const f=uiFixture();f.$('marchBirthDate').value='2010-01-01';
 f.$('marchBirthForm').onsubmit({preventDefault(){}});assert.equal(f.$('marchBirthDate').value,'');
 assert.equal(f.$('marchBirthForm').hidden,true);assert.equal(f.$('marchEvent').hidden,true);
 f.date(active);assert.equal(f.$('marchSchool').hidden,false);
 f.account('adult');assert.equal(f.$('marchSchool').hidden,true);
 f.$('marchBirthDate').value='2000-05-21';f.$('marchBirthForm').onsubmit({preventDefault(){}});
 assert.equal(f.$('marchSchool').hidden,true);assert.equal(eventAttributes('adult',f.storage).zodiac,'쌍둥이자리');
 f.account('u');assert.equal(f.$('marchSchool').hidden,false);
 f.$('marchProfileClear').onclick();assert.equal(f.$('marchSchool').hidden,true);
});
test('UI automatically plays legal defense and accepts each reported alternate final move',()=>{
 for(const [stage,codes] of alternates){
  const f=uiFixture(),key='jiho-march-2027-v1:u';
  f.storage.setItem(key,JSON.stringify({stage,win:true,puzzle:false,gameIds:[],school:0,breakClear:false,skin:false}));
  f.date(active);f.$('marchPoomsae').onclick();
  const click=sq=>f.$('marchPuzzleBoard').children[(8-Number(sq[1]))*8+'abcdefgh'.indexOf(sq[0])].onclick();
  for(let i=0;i<codes.length;i+=2){click(codes[i].slice(0,2));click(codes[i].slice(2,4));}
  assert.match(f.$('marchMessage').textContent,/목표 달성/);
  assert.equal(marchProgress('u',f.storage).stage,stage+1);
  assert.equal(f.$('marchPuzzleBoard').hidden,true);
 }
});
test('UI can solve an alternate branch using dynamic legal replies',()=>{
 const f=uiFixture(),stage=3,p=RANKS[stage].puzzle;
 f.storage.setItem('jiho-march-2027-v1:u',JSON.stringify({stage,win:false,puzzle:false,gameIds:[],school:0,breakClear:false,skin:false}));
 f.date(active);f.$('marchPoomsae').onclick();
 const click=sq=>f.$('marchPuzzleBoard').children[(8-Number(sq[1]))*8+'abcdefgh'.indexOf(sq[0])].onclick();
 click('e5');click('c7');
 const codes=['e5c7'];codes.push(puzzleReply(Chess,p,codes));
 const v=puzzleStep(Chess,p,codes);
 const final=table.MATE_MOVES[table.matePositionKey(v.game,1)][0];
 click(final.slice(0,2));click(final.slice(2,4));
 assert.match(f.$('marchMessage').textContent,/목표 달성/);assert.equal(marchProgress('u',f.storage).puzzle,true);
});
console.log(count+' March checks passed');
