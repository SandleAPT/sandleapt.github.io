// Run: node chess/rvc-extra-grades.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const names=['analysis.js','rvc-coach.js','chess-lib.js','index.html','rvc-review.js'];
function run(src){
 const Chess=new Function(src['chess-lib.js'].replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
 const {moveReport,accuracyFor}=new Function(src['analysis.js'].replace(/\bexport /g,'')+';return {moveReport,accuracyFor};')();
 const {explainReview}=new Function(src['rvc-coach.js'].replace(/\bexport /g,'')+';return {explainReview};')();
 const tests=[];const test=(n,f)=>{f();tests.push(n);};
 const start=new Chess().fen(),mate='7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',exchange='3r2k1/8/8/3p4/8/8/8/3Q2K1 w - - 0 1',hanging='3r2k1/8/8/8/8/8/8/3Q2K1 w - - 0 1';
 const sc=(best,cp,pv=[best],extra={})=>({best,cp,pv,depth:12,...extra});
 function runMove(fen,u,b,a){
  const g=new Chess(fen),m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
  const moves=[{...m,uci:u}],scores=[b,a],board=i=>new Chess(i?g.fen():fen);
  const report=moveReport(0,moves,scores,board);
  return {report,explain:()=>explainReview({Chess,beforeFen:fen,afterFen:g.fen(),move:moves[0],report,beforeScore:b,afterScore:a}),accuracy:()=>accuracyFor(m.color,moves,scores,board)};
 }
 const quiet=(depth=12)=>runMove(start,'a2a3',sc('e2e4',30,['e2e4'],{depth}),sc('d7d5',-60,['d7d5'],{depth}));
 const missed=()=>runMove(mate,'f7f6',sc('f7g7',9990,['f7g7'],{mate:1}),sc('h8g8',600));
 const losing=()=>runMove(exchange,'d1d5',sc('d1f3',0),sc('d8d5',-400));
 test('quiet unnecessary move displays ?!',()=>{const r=quiet().report;assert.equal(r.category,'unnecessary');assert.equal(r.symbol,'?!');});
 test('ordinary depth six also supports the new grade',()=>assert.equal(quiet(6).report.category,'unnecessary'));
 test('quiet optimal move is not unnecessary',()=>assert.equal(runMove(start,'e2e4',sc('e2e4',30),sc('e7e5',30)).report.category,'best'));
 test('missing engine score remains pending',()=>assert.equal(runMove(start,'a2a3',null,sc('d7d5',-60)).report.category,'pending'));
 test('missed mate displays X',()=>{assert.equal(missed().report.symbol,'X');assert.equal(missed().report.category,'missed');});
 test('missed opportunity explains alternative mate',()=>{assert.match(missed().explain(),/1수 메이트 기회/);assert.match(missed().explain(),/Qg7#/);});
 test('capture and recapture turn an equal position into a loss',()=>{assert.equal(losing().report.category,'losing-exchange');assert.equal(losing().report.symbol,'??');});
 test('losing exchange coach names actual reply',()=>{assert.match(losing().explain(),/되잡기/);assert.match(losing().explain(),/Rxd5/);});
 test('already losing or harmless exchange retains regular grade',()=>{assert.equal(runMove(exchange,'d1d5',sc('d1f3',-300),sc('d8d5',-700)).report.category,'blunder');assert.equal(runMove(exchange,'d1d5',sc('d1f3',40),sc('d8d5',20)).report.category,'good');});
 test('missed concrete material gain uses X rather than ordinary blunder',()=>{const r=runMove(hanging,'d1e2',sc('d1d8',800,['d1d8','g8h7','d8d3']),sc('g8h7',200));assert.equal(r.report.category,'missed');assert.match(r.explain(),/Qxd8/);});
 test('ordinary hanging queen remains blunder',()=>assert.equal(runMove(hanging,'d1d4',sc('d1d8',500),sc('d8d4',-500)).report.category,'blunder'));
 test('invalid recapture does not generate exchange grade',()=>assert.equal(runMove(exchange,'d1d5',sc('d1f3',0),sc('a8a1',-400)).report.category,'blunder'));
 test('forced mate against player takes precedence over missed opportunity',()=>{const g=new Chess();g.move('f3');g.move('e5');const r=runMove(g.fen(),'g2g4',sc('g1h3',0),sc('d8h4',-9990,['d8h4'],{mate:-1})).report;assert.equal(r.category,'collapse');assert.equal(r.symbol,'???');});
 test('checkmate still confirmed without engine records',()=>assert.equal(runMove(mate,'f7g7',null,null).report.category,'mate'));
 test('new labels preserve loss-based accuracy',()=>assert.equal(quiet().accuracy().percent,Math.round(Math.exp(-90/175)*1000)/10));
 test('quiet move coach explains alternative',()=>{assert.match(quiet().explain(),/더 효과적인 수/);assert.match(quiet().explain(),/e4/);});
 test('all grades included in replay highlights and legend',()=>{for(const label of ['missed','losing-exchange','unnecessary']){assert.ok(src['rvc-review.js'].includes(label));assert.ok(src['index.html'].includes(label));}assert.ok(src['index.html'].includes('X 놓친 수'));});
 return {passed:tests.length,tests};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
