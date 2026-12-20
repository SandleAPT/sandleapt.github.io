// node chess/beast-rules.test.cjs
const assert=require('node:assert/strict');
(async()=>{
 const R=await import('./beast-rules.js'),{createBeastGame,legalActions,playBeastAction,wallBetween,edgeKey,ANIMALS,chooseBeastAI,baseLineup,cellPieces,positionKey}=R;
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
 test('tiger moves diagonally and captures the original front in the same turn, not diagonally',()=>{
  const s=empty();put(s,0,'tiger',9);put(s,1,'turtle',5);put(s,1,'builder',6);put(s,1,'king',0);put(s,0,'king',15);
  assert.ok(find(s,'move',9,4));assert.ok(!find(s,'move',9,6));assert.ok(!legalActions(s).some(a=>a.kind==='tiger'));
  const old=JSON.stringify(s),a=find(s,'move',9,4);assert.equal(a.capture,5);
  const n=playBeastAction(s,a);assert.equal(n.turn,1);assert.equal(n.ply,1);assert.equal(n.board[4].type,'tiger');assert.equal(n.board[9],null);assert.equal(n.board[5],null);assert.deepEqual(n.hands[0],['turtle']);assert.equal(JSON.stringify(s),old);
  s.board[5]={side:0,type:'builder'};const ally=act(s,'move',9,4);assert.deepEqual(ally.hands[0],['builder']);assert.equal(ally.board[5],null);
  s.board[5]={side:0,type:'rhino'};assert.equal(find(s,'move',9,4).capture,null);
  s.turn=1;s.board.fill(null);put(s,1,'tiger',6);put(s,0,'turtle',10);assert.equal(find(s,'move',6,9).capture,10);assert.equal(act(s,'move',6,9).board[10],null);
 });
 test('king diagonal to tiger stays safe; front can be captured; king may not capture and wins at far rank',()=>{
  let s=empty();put(s,0,'king',5);put(s,1,'turtle',1);put(s,1,'king',15);
  assert.ok(!find(s,'move',5,1));assert.ok(find(s,'move',5,0));assert.equal(act(s,'move',5,0).result.winner,0);
  s=empty();put(s,0,'rhino',5);put(s,1,'king',1);assert.equal(act(s,'move',5,1).result.winner,0);
  s=empty();put(s,0,'tiger',5);put(s,1,'king',0);put(s,0,'king',15);assert.ok(!find(s,'move',5,0));assert.ok(find(s,'move',5,2));const n=act(s,'move',5,2);assert.equal(n.board[0].type,'king');
  s.board[0]=null;put(s,0,'king',1);assert.equal(act(s,'move',5,2).result.winner,1);
  s.board[1]={side:1,type:'king'};assert.equal(act(s,'move',5,2).result.winner,0);
 });
 test('captured pieces can be placed in empty squares with side changed, consuming turn',()=>{
  let s=empty();put(s,0,'rhino',9);put(s,1,'owl',5);put(s,0,'king',15);put(s,1,'king',0);
  s=act(s,'move',9,5);assert.deepEqual(s.hands[0],['owl']);s=act(s,'move',0,1);
  assert.equal(s.turn,0);assert.ok(!legalActions(s).some(a=>a.kind==='drop'&&a.to===5));
  const a=legalActions(s).find(a=>a.kind==='drop'&&a.type==='owl'&&a.to===10);assert.ok(a);const n=playBeastAction(s,a);
  assert.deepEqual(n.board[10],{side:0,type:'owl'});assert.deepEqual(n.hands[0],[]);assert.equal(n.turn,1);
  s.hands[0].push('turtle');assert.ok(!legalActions(s).some(a=>a.kind==='drop'&&a.type==='turtle'&&a.to<4));
 });
 test('turtle moves forward; allies can share its square but one-step movers cannot jump two',()=>{
  const s=empty();put(s,0,'turtle',9);put(s,1,'tiger',5);put(s,1,'king',0);put(s,0,'king',14);
  assert.ok(find(s,'move',9,5));assert.ok(!find(s,'move',9,8));assert.ok(!find(s,'move',9,13));
  s.board[5]={side:0,type:'tiger'};assert.ok(!find(s,'move',9,5));assert.ok(!find(s,'move',9,1));
  s.board[9]={side:0,type:'rhino'};s.board[5]={side:0,type:'turtle'};assert.ok(find(s,'move',9,5));assert.ok(!find(s,'move',9,1));
  const n=act(s,'move',9,5);assert.deepEqual(cellPieces(n.board[5]).map(p=>p.type),['rhino','turtle']);assert.equal(n.board[9],null);assert.equal(n.hands[0].length,0);assert.notEqual(positionKey(n),positionKey({...n,board:n.board.map(p=>p?{side:p.side,type:p.type}:null)}));
  n.turn=0;n.board[1]=null;const bottom=legalActions(n).filter(a=>a.from===5&&a.layer===1&&a.to===1);assert.equal(bottom.length,3);const promoted=playBeastAction(n,bottom[0]);assert.equal(promoted.board[5].type,'rhino');assert.equal(promoted.board[1].type,'owl');
  const top=act(n,'move',5,4);assert.equal(top.board[5].type,'turtle');assert.equal(top.board[4].type,'rhino');
  s.walls=[edgeKey(9,5)];assert.ok(!find(s,'move',9,5));
 });
 test('stealth turtle alone is captured, hidden piece revealed, attacker remains at source',()=>{
  let s=empty();put(s,0,'rhino',9);s.board[5]={side:1,type:'tiger',under:{side:1,type:'turtle'}};put(s,0,'king',15);put(s,1,'king',0);
  const old=JSON.stringify(s),n=act(s,'move',9,5);assert.deepEqual(n.hands[0],['turtle']);assert.equal(n.board[5].type,'tiger');assert.equal(n.board[5].under,undefined);assert.equal(n.board[9].type,'rhino');assert.equal(n.turn,1);assert.equal(n.ply,1);assert.equal(JSON.stringify(s),old);
  s.board[5]={side:1,type:'king',under:{side:1,type:'turtle'}};const hiddenKing=act(s,'move',9,5);assert.equal(hiddenKing.result,null);assert.equal(hiddenKing.board[5].type,'king');assert.equal(hiddenKing.board[9].type,'rhino');
  s.board[5]={side:1,type:'rhino',under:{side:1,type:'turtle'}};const hiddenRhino=act(s,'move',9,5);assert.equal(hiddenRhino.board[5].type,'rhino');assert.deepEqual(hiddenRhino.hands[0],['turtle']);assert.equal(hiddenRhino.board[9].type,'rhino');
  s.board[9]={side:0,type:'tiger'};assert.equal(find(s,'move',9,4).capture,5);assert.equal(act(s,'move',9,4).board[5].type,'rhino');
  s.board[5]={side:0,type:'builder',under:{side:0,type:'turtle'}};const ally=act(s,'move',9,4);assert.deepEqual(ally.hands[0],['turtle']);assert.equal(ally.board[5].type,'builder');
  s.board[9]={side:0,type:'assassin'};s.board[5]={side:1,type:'builder',under:{side:1,type:'turtle'}};const ass=act(s,'assassinate',9,5);assert.deepEqual(ass.hands[0],['turtle']);assert.equal(ass.board[5].type,'builder');
 });
 test('hidden target on last row prevents turtle promotion and does not mutate origin stack',()=>{
  const s=empty();s.board[5]={side:0,type:'turtle',under:{side:0,type:'turtle'}};s.board[1]={side:1,type:'king',under:{side:1,type:'turtle'}};put(s,0,'king',15);const n=act(s,'move',5,1,'owl');assert.equal(n.board[1].type,'king');assert.equal(cellPieces(n.board[5]).length,2);assert.deepEqual(n.hands[0],['turtle']);assert.equal(n.result,null);
 });
 test('stealth projection hides enemy identity, own stack remains visible; AI only uses visible information',()=>{
  const {visibleCell,visibleBeastState}=R,s=empty();s.board[5]={side:1,type:'king',under:{side:1,type:'turtle'}};put(s,0,'lion',9);put(s,0,'king',15);
  assert.deepEqual(visibleCell(s.board[5],0),{side:1,type:'turtle'});assert.equal(visibleCell(s.board[5],1),s.board[5]);assert.equal(visibleBeastState(s,0).board[5].type,'turtle');
  const alt={...s,board:s.board.slice()};alt.board[5]={side:1,type:'parrot',under:{side:1,type:'turtle'}};
  assert.equal(R.actionKey(chooseBeastAI(s,'hard',()=>.2)),R.actionKey(chooseBeastAI(alt,'hard',()=>.2)));
 });
 test('land mode is only 3x4 with parrot, lion, king and turtle; normal captures and directions',()=>{
  const s=createBeastGame(3,null,[],'land');assert.equal(s.variant,'land');for(const side of [0,1])assert.deepEqual(s.board.filter(p=>p?.side===side).map(p=>p.type).sort(),['king','lion','parrot','turtle']);
  assert.throws(()=>createBeastGame(4,null,[],'land'));assert.throws(()=>createBeastGame(3,['rhino','parrot','turtle'],[],'land'));
  s.board.fill(null);put(s,0,'parrot',7);put(s,1,'lion',3);put(s,0,'king',11);put(s,1,'king',0);assert.ok(find(s,'move',7,3));assert.ok(!find(s,'move',7,4));const n=act(s,'move',7,3);assert.equal(n.board[3].type,'parrot');assert.deepEqual(n.hands[0],['lion']);
  put(s,0,'lion',7);put(s,1,'parrot',4);assert.ok(find(s,'move',7,4));assert.ok(!find(s,'move',7,3));assert.deepEqual(act(s,'move',7,4).hands[0],['parrot']);
  for(const difficulty of ['easy','normal','hard']){const game=createBeastGame(3,null,[],'land');assert.ok(playBeastAction(game,chooseBeastAI(game,difficulty,()=>.2)));}
 });
 test('drop and custom movement can land on friendly turtle; already occupied stack blocks another non-turtle',()=>{
  const s=empty();put(s,0,'turtle',5);put(s,0,'king',15);put(s,1,'king',0);s.hands[0]=['boar'];
  const drop=legalActions(s).find(a=>a.kind==='drop'&&a.to===5);assert.ok(drop);const n=playBeastAction(s,drop);assert.equal(n.board[5].type,'boar');assert.equal(n.board[5].under.type,'turtle');
  n.turn=0;n.hands[0]=['owl'];assert.ok(!legalActions(n).some(a=>a.kind==='drop'&&a.to===5));
  const c=createBeastGame(4,['custom-step','tiger','turtle','builder'],[{id:'custom-step',name:'한칸',icon:'✦',color:'#f6bd62',jump:false,moves:[{x:0,y:-1,mode:'both'}]}]);c.board.fill(null);put(c,0,'custom-step',9);put(c,0,'turtle',5);put(c,0,'king',15);put(c,1,'king',0);
  assert.ok(find(c,'move',9,5));assert.ok(!find(c,'move',9,1));const stacked=act(c,'move',9,5);assert.equal(stacked.board[5].under.type,'turtle');assert.equal(stacked.board[5].type,'custom-step');
  const ai=chooseBeastAI(stacked,'normal');assert.ok(ai&&playBeastAction(stacked,ai));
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
  s.turn=0;s.board[6]=null;put(s,0,'tiger',9);put(s,1,'turtle',5);s.walls=[edgeKey(9,5)];assert.equal(find(s,'move',9,4).capture,null);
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
  const s=empty();s.turn=1;put(s,1,'tiger',5);put(s,0,'king',9);assert.equal(chooseBeastAI(s,'hard').kind,'move');assert.equal(chooseBeastAI(s,'hard').capture,9);assert.equal(playBeastAction(s,chooseBeastAI(s,'hard')).result.winner,1);
 });
 test('invalid action does not mutate state and terminal state ignores further actions',()=>{
  const s=createBeastGame(3),raw=JSON.stringify(s);assert.equal(playBeastAction(s,{kind:'wall',from:9,to:10}),null);assert.equal(JSON.stringify(s),raw);
  s.result={winner:0,reason:'끝'};assert.deepEqual(legalActions(s),[]);assert.equal(chooseBeastAI(s),null);
 });
 console.log(count+' beast rule checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
