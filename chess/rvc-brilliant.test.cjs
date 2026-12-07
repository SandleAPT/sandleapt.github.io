// Run: node chess/rvc-brilliant.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const names=['analysis.js','rvc-coach.js','chess-lib.js'];
function run(src,{baseline=false}={}){
 const Chess=new Function(src['chess-lib.js'].replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
 const {moveReport}=new Function(src['analysis.js'].replace(/\bexport /g,'')+';return {moveReport};')();
 const {explainReview}=new Function(src['rvc-coach.js'].replace(/\bexport /g,'')+';return {explainReview};')();
 const tests=[];const test=(n,f)=>{f();tests.push(n);};
 const trade='6k1/3rr3/8/8/8/8/3R4/6K1 w - - 0 1',hanging='3r2k1/8/8/8/8/8/8/3Q2K1 w - - 0 1',smother='5r1k/6pp/4Q2N/8/8/8/8/K7 w - - 0 1',defended='4k3/8/8/4p3/8/2P5/2N5/4K3 w - - 0 1';
 const sc=(best,cp,pv,extra={})=>({best,cp,pv,depth:12,...extra});
 function grade(fen,u,b,a){
  const g=new Chess(fen),m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
  const report=moveReport(0,[{...m,uci:u}],[b,a],i=>new Chess(i?g.fen():fen));
  return {report,explain:()=>explainReview({Chess,beforeFen:fen,afterFen:g.fen(),move:{uci:u},report,beforeScore:b,afterScore:a})};
 }
 const equal=()=>grade(trade,'d2d7',sc('d2d7',0,['d2d7','e7d7']),sc('e7d7',0,['e7d7']));
 const lost=()=>grade(hanging,'d1d4',sc('d1d4',-600,['d1d4','d8d4']),sc('d8d4',-600,['d8d4']));
 if(baseline){assert.equal(equal().report.symbol,'!!');assert.equal(lost().report.symbol,'!!');return {reproduced:2};}
 const b=sc('e6g8',9980,['e6g8','f8g8','h6f7'],{mate:2}),a=sc('f8g8',9990,['f8g8','h6f7'],{mate:1});
 const valid=(before=b,after=a)=>grade(smother,'e6g8',before,after);
 test('ordinary equal rook trade no longer brilliant',()=>assert.equal(equal().report.category,'great'));
 test('already losing queen offer no longer brilliant',()=>assert.equal(lost().report.category,'best'));
 test('defended knight with no tactical payoff is not brilliant',()=>assert.equal(grade(defended,'c2d4',sc('c2d4',0,['c2d4','e5d4','c3d4']),sc('e5d4',0,['e5d4','c3d4'])).report.category,'best'));
 test('smothered mate queen sacrifice remains brilliant',()=>{const r=valid().report;assert.equal(r.symbol,'!!');assert.equal(r.sacrifice.kind,'mate');assert.equal(r.sacrifice.accepted,'Rxg8');assert.equal(r.sacrifice.loss,9);});
 test('legal rook sacrifice followed by knight fork and queen gain',()=>{const fen='5r1k/6R1/3q3N/8/8/8/8/K7 w - - 0 1',pv=['g7g8','f8g8','h6f7','h8h7','f7d6','g8g7'];const r=grade(fen,pv[0],sc(pv[0],10,pv),sc(pv[1],10,pv.slice(1)));assert.equal(r.report.category,'brilliant');assert.equal(r.report.sacrifice.kind,'material');assert.equal(r.report.sacrifice.payoff,'Nxd6');assert.match(r.explain(),/Nxd6/);});
 test('black queen sacrifice is evaluated from black perspective',()=>{const fen='k7/8/8/8/8/4q2n/6PP/5R1K b - - 0 1',pv=['e3g1','f1g1','h3f2'];const r=grade(fen,pv[0],sc(pv[0],-9980,pv,{mate:-2}),sc(pv[1],-9990,pv.slice(1),{mate:-1})).report;assert.equal(r.category,'brilliant');assert.equal(r.sacrifice.kind,'mate');});
 test('coach explains real sacrifice and payoff',()=>{const t=valid().explain();assert.match(t,/Rxg8/);assert.match(t,/Nf7#/);assert.match(t,/9점/);assert.match(t,/체크메이트/);});
 test('missing PV fails closed',()=>assert.equal(valid({...b,pv:undefined},a).report.category,'great'));
 test('disagreeing first PV response fails closed',()=>assert.equal(valid({...b,pv:['e6g8','h8g8','h6f7']},a).report.category,'great'));
 test('illegal continuation cannot justify brilliant',()=>assert.equal(valid(b,{...a,pv:['f8g8','h6h7']}).report.category,'great'));
 test('unconfirmed mate score cannot justify brilliant',()=>assert.equal(valid({...b,mate:undefined,cp:20},{...a,mate:undefined,cp:20}).report.category,'great'));
 test('shallow depth not brilliant',()=>assert.equal(valid({...b,depth:6},{...a,depth:6}).report.category,'good'));
 test('non-optimal sacrifice is not brilliant',()=>assert.equal(valid({...b,best:'e6e7'},a).report.category,'good'));
 test('terminal checkmate grade preserved',()=>{const g=new Chess(smother);g.move('Qg8+');g.move('Rxg8');assert.equal(grade(g.fen(),'h6f7',null,null).report.category,'mate');});
 return {passed:tests.length,tests};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
