// node chess/beast-rules.test.cjs
const assert=require('node:assert/strict');
(async()=>{
 const R=await import('./beast-rules.js'),{createBeastGame,legalActions,playBeastAction,wallBetween,edgeKey,ANIMALS,chooseBeastAI,baseLineup}=R;
 let count=0;const test=(name,f)=>{f();console.log('PASS',name);count++;};
 const empty=(cols=4)=>{const s=createBeastGame(cols);s.board.fill(null);s.repeats={};return s;};
 const put=(s,side,type,i)=>{s.board[i]={side,type};};
 const find=(s,kind,from,to,promote)=>legalActions(s).find(a=>a.kind===kind&&a.from===from&&a.to===to&&a.promote===promote);
 const act=(s,kind,from,to,promote)=>{const a=find(s,kind,from,to,promote);assert.ok(a,kind+' '+from+' '+to);return playBeastAction(s,a);};
 test('3x4 four animals per side; 4x4 adds builder with rotational symmetry',()=>{
  for(const cols of [3,4]){const s=createBeastGame(cols);assert.equal(s.board.length,cols*4);for(const side of [0,1])assert.equal(s.board.filter(p=>p?.side===side).length,cols+1);
   assert.equal(s.board.filter(p=>p?.type==='builder').length,cols===4?2:0);
   for(let i=0;i<s.board.length;i++)assert.equal(s.board[i]?.type,s.board[s.board.length-1-i]?.type);
  }
 });
 test('rhino moves orthogonally, captures but is immune to every capture including allied tiger',()=>{
  const s=empty();put(s,0,'rhino',9);put(s,1,'turtle',5);assert.ok(find(s,'move',9,5));assert.ok(!find(s,'move',9,6));
  put(s,1,'rhino',5);assert.ok(!find(s,'move',9,5));
  s.board[9]={side:0,type:'tiger'};assert.ok(!find(s,'tiger',9,5));
  s.board[5]={side:0,type:'rhino'};assert.ok(!find(s,'tiger',9,5));
  s.board[9]={side:0,type:'assassin'};s.board[5]={side:1,type:'rhino'};assert.ok(!legalActions(s).some(a=>a.kind==='assassinate'));
 });
 test('tiger diagonal move-only, front captures enemy or ally without spending turn, once per turn',()=>{
  let s=empty();put(s,0,'tiger',9);put(s,1,'turtle',5);put(s,1,'builder',6);put(s,1,'king',0);put(s,0,'king',15);
  assert.ok(find(s,'move',9,4));assert.ok(!find(s,'move',9,6));const old=JSON.stringify(s);
  const n=act(s,'tiger',9,5);assert.equal(n.turn,0);assert.equal(n.ply,0);assert.equal(n.board[9].type,'tiger');assert.equal(n.board[5],null);assert.deepEqual(n.hands[0],['turtle']);assert.equal(JSON.stringify(s),old);
  assert.equal(n.tigerUsed,true);assert.ok(!legalActions(n).some(a=>a.kind==='tiger'));const next=act(n,'move',9,4);assert.equal(next.turn,1);assert.equal(next.ply,1);assert.equal(next.tigerUsed,false);
  s.board[5]={side:0,type:'builder'};const ally=act(s,'tiger',9,5);assert.deepEqual(ally.hands[0],['builder']);assert.equal(ally.board[5],null);
 });
 test('king 8-direction noncapture, loses on capture and wins on far rank; friendly king capture also loses',()=>{
  let s=empty();put(s,0,'king',5);put(s,1,'turtle',1);put(s,1,'king',15);
  assert.ok(!find(s,'move',5,1));assert.ok(find(s,'move',5,0));assert.equal(act(s,'move',5,0).result.winner,0);
  s=empty();put(s,0,'rhino',5);put(s,1,'king',1);assert.equal(act(s,'move',5,1).result.winner,0);
  s=empty();put(s,0,'tiger',5);put(s,0,'king',1);assert.equal(act(s,'tiger',5,1).result.winner,1);
 });
 test('captured pieces can be placed in empty squares with side changed, consuming turn',()=>{
  let s=empty();put(s,0,'rhino',9);put(s,1,'owl',5);put(s,0,'king',15);put(s,1,'king',0);
  s=act(s,'move',9,5);assert.deepEqual(s.hands[0],['owl']);s=act(s,'move',0,1);
  assert.equal(s.turn,0);assert.ok(!legalActions(s).some(a=>a.kind==='drop'&&a.to===5));
  const a=legalActions(s).find(a=>a.kind==='drop'&&a.type==='owl'&&a.to===10);assert.ok(a);const n=playBeastAction(s,a);
  assert.deepEqual(n.board[10],{side:0,type:'owl'});assert.deepEqual(n.hands[0],[]);assert.equal(n.turn,1);
  s.hands[0].push('turtle');assert.ok(!legalActions(s).some(a=>a.kind==='drop'&&a.type==='turtle'&&a.to<4));
 });
 test('turtle only moves/captures forward and cannot overlap an ally; allies can hop over it',()=>{
  const s=empty();put(s,0,'turtle',9);put(s,1,'tiger',5);put(s,1,'king',0);put(s,0,'king',14);
  assert.ok(find(s,'move',9,5));assert.ok(!find(s,'move',9,8));assert.ok(!find(s,'move',9,13));
  s.board[5]={side:0,type:'tiger'};assert.ok(!find(s,'move',9,5));assert.ok(!find(s,'move',9,1));
  s.board[9]={side:0,type:'rhino'};s.board[5]={side:0,type:'turtle'};assert.ok(!find(s,'move',9,5));assert.ok(find(s,'move',9,1));
  s.walls=[edgeKey(5,1)];assert.ok(!find(s,'move',9,1));
 });
 test('all three promotions on enemy endpoint and no unpromoted arrival',()=>{
  const s=empty();put(s,0,'turtle',5);put(s,0,'king',15);put(s,1,'king',3);
  for(const p of ['owl','assassin','boar']){const n=act(s,'move',5,1,p);assert.equal(n.board[1].type,p);assert.equal(n.turn,1);}
  assert.equal(playBeastAction(s,{kind:'move',from:5,to:1}),null);
  s.turn=1;s.board[5]=null;put(s,1,'turtle',9);put(s,1,'king',0);put(s,0,'king',12);assert.ok(find(s,'move',9,13,'owl'));
 });
 test('owl and boar maximum two squares, blocked by normal pieces but not friendly turtle',()=>{
  const s=empty();put(s,0,'owl',10);assert.ok(find(s,'move',10,0));assert.ok(!find(s,'move',10,2));
  put(s,0,'rhino',5);assert.ok(!find(s,'move',10,0));s.board[5].type='turtle';assert.ok(find(s,'move',10,0));
  s.board[10].type='boar';assert.ok(find(s,'move',10,2));assert.ok(!find(s,'move',10,0));s.walls=[edgeKey(6,2)];assert.ok(!find(s,'move',10,2));
 });
 test('assassin cannot move; required stationary adjacent capture before normal turn, once per assassin',()=>{
  const s=empty();put(s,0,'assassin',5);put(s,1,'turtle',0);put(s,1,'owl',6);put(s,1,'rhino',9);put(s,0,'king',15);put(s,1,'king',3);
  assert.ok(legalActions(s).every(a=>a.kind==='assassinate'));assert.ok(!find(s,'assassinate',5,9));const n=act(s,'assassinate',5,0);
  assert.equal(n.board[5].type,'assassin');assert.equal(n.board[0],null);assert.equal(n.turn,0);assert.equal(n.ply,0);assert.deepEqual(n.hands[0],['turtle']);assert.ok(!legalActions(n).some(a=>a.kind==='assassinate'));
 });
 test('builder installs between adjacent cells, blocks both directions; turns consumed and total four shared',()=>{
  let s=createBeastGame(4);const a=find(s,'wall',15,14);assert.ok(a);s=playBeastAction(s,a);assert.equal(s.turn,1);assert.equal(s.walls.length,1);assert.ok(wallBetween(s,14,15));assert.ok(wallBetween(s,15,14));assert.equal(s.ply,1);
  s=act(s,'wall',0,1);s=act(s,'wall',15,11);s=act(s,'wall',0,4);assert.equal(s.walls.length,4);assert.equal(s.turn,0);assert.ok(!legalActions(s).some(a=>a.kind==='wall'));
  s.turn=1;assert.ok(!legalActions(s).some(a=>a.kind==='wall'));
  const t=empty(3);put(t,0,'builder',7);assert.ok(!legalActions(t).some(a=>a.kind==='wall'));
 });
 test('no duplicate or nonadjacent walls; wall blocks straight attack, move, free capture, both directions',()=>{
  const s=empty();put(s,0,'builder',5);put(s,1,'king',15);s.walls=[edgeKey(5,6)];assert.ok(!find(s,'wall',5,6));assert.ok(!find(s,'wall',5,10));assert.ok(!find(s,'move',5,6));
  s.board[5]=null;put(s,1,'rhino',6);s.turn=1;assert.ok(!find(s,'move',6,5));
  s.turn=0;s.board[6]=null;put(s,0,'tiger',9);put(s,1,'turtle',5);s.walls=[edgeKey(9,5)];assert.ok(!find(s,'tiger',9,5));
  s.board[9].type='assassin';assert.ok(!find(s,'assassinate',9,5));
 });
 test('diagonal corner cannot cross two blocked routes, can use open alternate route',()=>{
  const s=empty();put(s,0,'tiger',9);s.walls=[edgeKey(9,5)];assert.ok(find(s,'move',9,4));s.walls.push(edgeKey(9,8));assert.ok(!find(s,'move',9,4));
 });
 test('custom saved definitions work in place of a nonking; original rules stay unchanged',()=>{
  const p={id:'custom-star',name:'별',icon:'✦',color:'#f6bd62',jump:true,moves:[{x:0,y:-2,mode:'both'}]};
  const s=createBeastGame(4,[p.id,...baseLineup(4).slice(1)],[p]);p.moves[0].y=-1;assert.equal(s.custom[p.id].moves[0].y,-2);assert.ok(find(s,'move',12,4));s.walls.push(edgeKey(12,8));assert.ok(!find(s,'move',12,4));
  assert.throws(()=>createBeastGame(3,['king','tiger','turtle']));
 });
 test('AI legal in both sizes, all difficulties and free/capture/wall/drop states; immediate winning action',()=>{
  for(const cols of [3,4])for(const d of ['easy','normal','hard']){
   let s=createBeastGame(cols);for(let i=0;i<16&&!s.result;i++){const a=chooseBeastAI(s,d,()=>.4);assert.ok(a);const n=playBeastAction(s,a);assert.ok(n);s=n;}
  }
  const s=empty();s.turn=1;put(s,1,'tiger',5);put(s,0,'king',9);assert.equal(chooseBeastAI(s,'hard').kind,'tiger');assert.equal(playBeastAction(s,chooseBeastAI(s,'hard')).result.winner,1);
 });
 test('invalid action does not mutate state and terminal state ignores further actions',()=>{
  const s=createBeastGame(3),raw=JSON.stringify(s);assert.equal(playBeastAction(s,{kind:'wall',from:9,to:10}),null);assert.equal(JSON.stringify(s),raw);
  s.result={winner:0,reason:'끝'};assert.deepEqual(legalActions(s),[]);assert.equal(chooseBeastAI(s),null);
 });
 console.log(count+' beast rule checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
