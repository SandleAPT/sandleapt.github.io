// node chess/coach-consistency.test.cjs [--engine]
// Real Bomb Opening position; synthetic score conflicts and optional bundled
// Stockfish WASM searches using the same uncapped depth-20 search as the web app.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const clean=s=>s.replace(/\bexport /g,'');
const Chess=new Function(read('chess-lib.js').replace(/export\s*\{[^}]*\};/,'')+';return Chess;')();
const {moveReport,accuracyFor}=new Function(clean(read('analysis.js'))+';return {moveReport,accuracyFor};')();
const {parseReviewInfo,finalizeReviewInfo,explainReview}=new Function(clean(read('rvc-coach.js'))+';return {parseReviewInfo,finalizeReviewInfo,explainReview};')();
const html=read('index.html'),bomb=new Chess();
for(const san of 'e4 a5 a4 b5 b4 c5 c4 d5 d4 e5 f4 f5 g4 g5 h4 h5'.split(' '))bomb.move(san);
const fen=bomb.fen(),score=(best,cp,depth=20,extra={})=>({best,cp,depth,pv:[best],...extra});
const run=(start,u,b,a)=>{
 const g=new Chess(start),m={...g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),uci:u};
 const moves=[m],scores=[b,a],board=i=>new Chess(i?g.fen():start);
 const report=moveReport(0,moves,scores,board);
 return {report,accuracy:accuracyFor(m.color,moves,scores,board),
  explain:explainReview({Chess,beforeFen:start,afterFen:g.fen(),move:m,report,beforeScore:b,afterScore:a})};
};
let passed=0;
function test(name,fn){fn();passed++;console.log('PASS',name);}
test('actual opening has all 16 legal plies',()=>assert.equal(fen,'rnbqkbnr/8/8/pppppppp/PPPPPPPP/8/8/RNBQKBNR w KQkq - 0 9'));
test('accurate matched root with minor score drift has zero estimated loss',()=>{
 const r=run(fen,'c4d5',score('c4d5',176,18),score('c5d4',150,17));
 assert.equal(r.report.category,'great');assert.equal(r.report.loss,0);assert.equal(r.accuracy.percent,100);
});
for(const [name,cp,extra] of [['mistake',20,{}],['blunder',-300,{}],['forced mate',-9990,{mate:-1}]]){
 test('matched root with apparent '+name+' is not penalized or counted',()=>{
  const r=run(fen,'c4d5',score('c4d5',200,20),score('c5d4',cp,16,extra));
  assert.equal(r.report.title,'추천 일치 · 평가 보류');assert.equal(r.report.loss,null);
  assert.equal(r.report.exact,true);assert.equal(r.report.analysisConflict,true);assert.equal(r.accuracy,null);
  assert.match(r.explain,/코치와 같은 cxd5/);assert.match(r.explain,/확정하지 않을게/);
 });
}
test('black recommendation conflict is also neutral',()=>{
 const g=new Chess(fen);g.move('cxd5');
 const r=run(g.fen(),'c5d4',score('c5d4',100,20),score('f4e5',400,18));
 assert.equal(r.report.analysisConflict,true);assert.equal(r.report.loss,null);
});
test('different non-recommended losing move still receives a blunder',()=>{
 const r=run(fen,'g1h3',score('c4d5',200),score('h5g4',-300));
 assert.equal(r.report.category,'blunder');assert.equal(r.report.exact,false);assert.equal(r.report.loss,500);
});
test('new forced mate after different move still receives collapse',()=>{
 const g=new Chess();g.move('f3');g.move('e5');
 const r=run(g.fen(),'g2g4',score('g1h3',0),score('d8h4',-9990,20,{mate:-1}));
 assert.equal(r.report.category,'collapse');
});
test('real completed PV cannot be paired with a different time-cutoff bestmove',()=>{
 const g=new Chess(fen);g.move('cxd5');
 const exact=parseReviewInfo('info depth 16 seldepth 32 multipv 1 score cp -156 pv c5d4 f4e5 f8b4',g.fen());
 const final=finalizeReviewInfo(exact,'c5c4');
 assert.equal(final.cp,156);assert.equal(final.best,'c5d4');assert.equal(final.finalBest,'c5c4');
 assert.deepEqual(final.pv,['c5d4','f4e5','f8b4']);assert.equal(final.depth,16);
 assert.equal(parseReviewInfo('info depth 17 score cp -50 upperbound pv c5c4',g.fen()),null);
 assert.equal(finalizeReviewInfo({...exact,best:'',pv:[]},'c5c4'),null);
});
test('UI keeps matching module versions and shows actual depth and both move squares',()=>{
 for(const f of ['rvc-review.js','rvc-coach.js','analysis.js'])assert.ok(html.includes(f+'?v=20261218-coach-consistency'));
 assert.ok(read('rvc-review.js').includes('rvc-coach.js?v=20261218-coach-consistency'));
 assert.ok(html.includes("analysis.depth+'/'+depth"));
 assert.ok(html.includes("[coachMove.slice(0,2),coachMove.slice(2,4)].includes(sq)"));
 assert.ok(html.includes('!report.analysisConflict&&!moves[i]?.bomb'));
});
test('branch invalidation happens before appending the replacement move',()=>{
 const source=html.slice(html.indexOf('function move(from,to'),html.indexOf('function refreshDepthOptions()'));
 const start=source.indexOf('for(const i of Object.keys(scores))');
 const end=source.indexOf(' moves.push',start);
 assert.ok(start>=0&&end>start);
 const scores={0:{cp:0},1:{cp:1},2:{cp:2},3:{cp:3}};
 const out=new Function('scores','cursor','moves',source.slice(start,end)+';return {scores,moves};')(scores,1,[1,2,3]);
 assert.deepEqual(out.scores,{0:{cp:0},1:{cp:1}});assert.deepEqual(out.moves,[1]);
});
test('old queued position is skipped instead of populating the new branch',()=>{
 const source=html.slice(html.indexOf('function pump(){'),html.indexOf('function startEngine(){'));
 const scores={},cache=new Map([['old#20',{best:'a2a3'}]]),commands=[];
 new Function('engine','ready','busy','pending','cache','depth','scores','moves','fenAt','$',source+';pump();')(
  {postMessage:m=>commands.push(m)},true,null,[{i:1,fen:'old'}],cache,20,scores,[{}],()=> 'new',()=>({}));
 assert.deepEqual(scores,{});assert.deepEqual(commands,[]);
});
// Actual main-page scheduling/worker handlers, with deterministic UCI messages.
function workerFixture(level=20){
 const nodes={status:{textContent:''},message:{textContent:''},depthInfo:{textContent:''}};
 const workers=[];
 class Worker{
  constructor(){this.sent=[];this.terminated=false;workers.push(this);}
  postMessage(msg){this.sent.push(msg);}
  terminate(){this.terminated=true;}
  emit(line){this.onmessage?.({data:line});}
 }
 const g=new Chess(),start=g.fen();g.move('e4');const first=g.fen();g.move('e5');const second=g.fen();
 const code=html.slice(html.indexOf('function applyAnalysisLevel(){'),html.indexOf("$('back').onclick"));
 const f=new Function('Chess','Worker','nodes','parseReviewInfo','finalizeReviewInfo','level','start','first','second',`
 let engine=null,ready=false,busy=null,pending=[],scores={},depth=level,
  moves=[{fen:first},{fen:second}],cursor=2,customFen=start,storyEngineActive=false,liveReview=false,battle=null,standardDepth=level;
 const cache=new Map(),$=id=>nodes[id],ongoingBattle=()=>false,accountIsAdmin=()=>true,
  getAdminTools=()=>({power:'normal'}),maxAnalysisDepth=()=>20,refreshDepthOptions=()=>{},
  rvcSheetController=null,bombFoulAt=()=>null,fenAt=i=>i?moves[i-1].fen:customFen,draw=()=>{};
 ${code}
 return {startEngine,schedule,applyAnalysisLevel,reset:()=>{moves=[];cursor=0;scores={};schedule();},
  changeDepth:d=>{standardDepth=d;applyAnalysisLevel();},
  terminal:f=>{moves=[];cursor=0;customFen=f;scores={};schedule();},
  snapshot:()=>({scores:{...scores},cache:[...cache],busy,depth,engine,ready,pending:[...pending]})};
 `)(Chess,Worker,nodes,parseReviewInfo,finalizeReviewInfo,level,start,first,second);
 return {...f,nodes,workers,start,first,second};
}
const uciScore=(d,move='g1f3')=>'info depth '+d+' score cp 25 pv '+move;
test('depth 20 sends only an uncapped depth command',()=>{
 const f=workerFixture();f.startEngine();const w=f.workers[0];w.emit('readyok');
 assert.equal(w.sent.at(-1),'go depth 20');assert.ok(!w.sent.some(s=>s.includes('movetime')));
});
test('lower depth keeps the existing time-cap policy',()=>{
 for(const [d,wanted] of [[17,'go depth 17 movetime 850'],[6,'go depth 6']]){
  const f=workerFixture(d);f.startEngine();const w=f.workers[0];w.emit('readyok');assert.equal(w.sent.at(-1),wanted);
 }
});
test('unfinished depth 19 is only progress, never a coach or RVC score',()=>{
 const f=workerFixture();f.startEngine();const w=f.workers[0];w.emit('readyok');w.emit(uciScore(19));
 assert.match(f.nodes.depthInfo.textContent,/19\/20/);assert.deepEqual(f.snapshot().scores,{});
 w.emit('bestmove g1f3');assert.deepEqual(f.snapshot().scores,{});assert.equal(f.snapshot().cache.length,0);
 assert.equal(f.snapshot().busy.retried,true);assert.equal(w.sent.at(-1),'go depth 20');
 w.emit(uciScore(20));w.emit('bestmove g1f3');
 assert.equal(f.snapshot().scores[2].depth,20);assert.equal(f.snapshot().cache[0][1].depth,20);
});
test('two unexpected early exits do not fake completion or retry forever',()=>{
 const f=workerFixture();f.startEngine();const w=f.workers[0];w.emit('readyok');
 for(let i=0;i<2;i++){w.emit(uciScore(18));w.emit('bestmove g1f3');}
 assert.equal(f.snapshot().scores[2],undefined);assert.equal(f.snapshot().cache.length,0);
 assert.notEqual(f.snapshot().busy?.fen,f.second);
});
test('new game cancels an obsolete full-depth search and ignores late replies',()=>{
 const f=workerFixture();f.startEngine();const old=f.workers[0];old.emit('readyok');old.emit(uciScore(19));
 f.reset();assert.equal(old.terminated,true);assert.equal(f.workers.length,2);
 old.emit(uciScore(20));old.emit('bestmove g1f3');assert.deepEqual(f.snapshot().scores,{});
 const w=f.workers[1];w.emit('readyok');assert.equal(w.sent.at(-2),'position fen '+f.start);
 assert.equal(w.sent.at(-1),'go depth 20');
});
test('depth change safely cancels old worker, clears old scores and uses new depth',()=>{
 const f=workerFixture();f.startEngine();const old=f.workers[0];old.emit('readyok');old.emit(uciScore(19));
 f.changeDepth(17);assert.equal(old.terminated,true);assert.equal(f.snapshot().depth,17);
 old.emit(uciScore(20));old.emit('bestmove g1f3');assert.deepEqual(f.snapshot().scores,{});
 const w=f.workers[1];w.emit('readyok');assert.equal(w.sent.at(-1),'go depth 17 movetime 850');
});
test('terminal board does not retry trying to reach unreachable depth 20',()=>{
 const f=workerFixture();f.terminal('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1');f.startEngine();const w=f.workers[0];w.emit('readyok');
 w.emit('info depth 0 score mate 0');w.emit('bestmove (none)');
 assert.equal(f.snapshot().busy,null);assert.equal(f.snapshot().cache.length,1);assert.equal(w.sent.filter(x=>x==='go depth 20').length,1);
});
async function engineRun(){
 const g=new Chess(fen),engine=spawn(process.execPath,[path.join(__dirname,'stockfish-19-lite-single.js')],{stdio:['pipe','pipe','inherit']});
 let buf='',last=null,prior=null,steps=0;
 function search(){last=null;engine.stdin.write('position fen '+g.fen()+'\ngo depth 20\n');}
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{engine.kill();reject(Error('engine timeout'));},180000);
  engine.on('error',reject);engine.on('exit',code=>{clearTimeout(timer);if(code===0&&steps>=6)resolve();else reject(Error('engine exited early: '+code));});
  engine.stdout.on('data',chunk=>{
   buf+=chunk;const lines=buf.split('\n');buf=lines.pop();
   try{for(const line of lines){
    if(line==='readyok')search();
    else if(line.startsWith('info ')){const info=parseReviewInfo(line,g.fen());if(info&&(!last||info.depth>=last.depth))last=info;}
    else if(line.startsWith('bestmove ')){
     const s=finalizeReviewInfo(last,line.split(' ')[1]);assert.ok(s?.best&&s.depth>=20);assert.equal(s.best,s.pv[0]);
     if(prior){const r=run(prior.fen,prior.s.best,prior.s,s).report;assert.ok(r.exact);assert.ok(!['collapse','blunder','mistake','inaccuracy'].includes(r.category));console.log('ENGINE',steps,prior.s.best,'depth',prior.s.depth,'→',s.depth,r.title);}
     if(++steps>=6){engine.stdin.write('quit\n');continue;}
     prior={fen:g.fen(),s};g.move({from:s.best.slice(0,2),to:s.best.slice(2,4),promotion:s.best[4]});search();
    }
   }}catch(e){clearTimeout(timer);engine.kill();reject(e);}
  });
  engine.stdin.write('uci\nisready\n');
 });
}
(async()=>{if(process.argv.includes('--engine'))await engineRun();console.log(passed+' regression checks passed');})().catch(e=>{console.error(e);process.exitCode=1;});
