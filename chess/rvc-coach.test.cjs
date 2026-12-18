// Run: node chess/rvc-coach.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const names=['rvc-coach.js','chess-lib.js','rvc-review.js','index.html'];
function run(src){
 const Chess=new Function(src['chess-lib.js'].replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
 const {parseReviewInfo,finalizeReviewInfo,replayReviewLine,explainReview}=new Function(src['rvc-coach.js'].replace(/\bexport /g,'')+';return {parseReviewInfo,finalizeReviewInfo,replayReviewLine,explainReview};')();
 const tests=[];const test=(n,fn)=>{fn();tests.push(n);};
 const start=new Chess().fen(),queen='3r2k1/8/8/8/8/8/8/3Q2K1 w - - 0 1';
 const sc=(best,pv=[best],extra={})=>({best,pv,depth:12,cp:0,...extra});
 const report=(category,extra={})=>({category,title:category==='blunder'?'블런더':'좋은 수',symbol:'??',loss:450,depth:12,...extra});
 const explain=(fen,u,r,b,a)=>{const g=new Chess(fen);g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});return explainReview({Chess,beforeFen:fen,afterFen:g.fen(),move:{uci:u},report:r,beforeScore:b,afterScore:a});};
 test('parse full PV and white score',()=>{const s=parseReviewInfo('info depth 12 score cp 35 pv e2e4 e7e5 g1f3',start);assert.equal(s.cp,35);assert.equal(s.pv.join(' '),'e2e4 e7e5 g1f3');});
 test('black centipawns and mate sign normalized',()=>{const g=new Chess();g.move('e4');assert.equal(parseReviewInfo('info depth 8 score cp 42 pv e7e5',g.fen()).cp,-42);assert.equal(parseReviewInfo('info depth 8 score mate 3 pv e7e5',g.fen()).mate,-3);});
 test('bound score ignored',()=>assert.equal(parseReviewInfo('info depth 8 score cp 25 upperbound pv e2e4',start),null));
 test('inconsistent final bestmove preserves only the scored complete PV',()=>{const s=finalizeReviewInfo(sc('e2e4',['e2e4','e7e5']),'d2d4');assert.equal(s.pv.join(' '),'e2e4 e7e5');assert.equal(s.best,'e2e4');assert.equal(s.finalBest,'d2d4');});
 test('invalid final response clears recommendation',()=>assert.equal(finalizeReviewInfo(sc('e2e4'),'(none)').pv.length,0));
 test('illegal PV truncates without fabricated moves',()=>{const l=replayReviewLine(Chess,start,sc('e2e4',['e2e4','a8a1','g1f3']));assert.equal(l.moves.length,1);});
 test('queen blunder names real reply and lost material',()=>{const s=explain(queen,'d1d4',report('blunder'),sc('d1d8'),sc('d8d4'));assert.match(s,/Rxd4.*퀸/);assert.match(s,/9점 더 나빠져/);assert.match(s,/Qxd8/);});
 test('mate confirmed by chess rules without engine',()=>{const g=new Chess();for(const san of ['f3','e5','g4'])g.move(san);const s=explain(g.fen(),'d8h4',report('pending'),null,null);assert.match(s,/Qh4#/);assert.match(s,/합법적인 수가 하나도 없어/);assert.match(s,/흑의 승리/);assert.match(s,/h4의 퀸/);assert.match(s,/자기 기물로 막혀/);});
 test('new forced mate uses side-relative engine evidence',()=>{const g=new Chess();for(const san of ['f3','e5'])g.move(san);const s=explain(g.fen(),'g2g4',report('collapse'),sc('g1h3'),sc('d8h4',['d8h4'],{mate:-1}));assert.match(s,/상대에게 1수 메이트/);assert.match(s,/Qh4#/);});
 test('missed mate and suggested line',()=>{const fen='7k/5Q2/6K1/8/8/8/8/8 w - - 0 1';const s=explain(fen,'f7f6',report('blunder'),sc('f7g7',['f7g7'],{mate:1}),null);assert.match(s,/1수 메이트 기회/);assert.match(s,/Qg7#/);});
 test('missed sacrifice is candidate, not guaranteed brilliant',()=>{const s=explain(queen,'d1e2',report('mistake'),sc('d1d4',['d1d4','d8d4']),null);assert.match(s,/놓친 희생 후보/);assert.match(s,/탁월수 확정은 추가 분석/);});
 test('brilliant describes legal capture offer and line',()=>{const s=explain(queen,'d1d4',report('brilliant',{loss:0}),sc('d1d4',['d1d4','d8d4']),sc('d8d4'));assert.match(s,/d4의 퀸/);assert.match(s,/Rxd4/);assert.match(s,/희생 후보/);});
 test('pending does not claim unverified loss',()=>{const s=explain(start,'e2e4',report('pending',{loss:null}),null,null);assert.match(s,/아직/);assert.equal(s.includes('형세를 잃었어'),false);});
 test('mismatched actual board is not explained as fact',()=>{const s=explainReview({Chess,beforeFen:start,afterFen:start,move:{uci:'e2e4'},report:report('good')});assert.match(s,/일치하지 않아/);});
 test('black move retains black perspective',()=>{const g=new Chess();g.move('e4');const s=explain(g.fen(),'e7e5',report('good',{exact:true,loss:0}),sc('e7e5',['e7e5','g1f3']),null);assert.match(s,/흑의 e5/);assert.match(s,/1\.\.\. e5 2\. Nf3/);});
 test('UI uses tall sheet and responsive stacked layout',()=>{assert.match(src['rvc-review.js'],/height:94dvh/);assert.match(src['rvc-review.js'],/height:96dvh/);assert.match(src['rvc-review.js'],/grid-template-columns:minmax\(0,1fr\)/);});
 test('review navigation prioritizes before and after position',()=>{assert.match(src['rvc-review.js'],/onReviewPosition\?\.\(state.position\)/);assert.match(src['index.html'],/onReviewPosition:i=>\{schedule\(i\);\}/);assert.match(src['index.html'],/focus-1,focus\+1/);});
 test('existing review gates and reward remain',()=>{assert.match(src['rvc-review.js'],/beginReview\?\.\(state.meta\)/);assert.match(src['rvc-review.js'],/completeReview\?\.\(state.meta\)/);});
 return {passed:tests.length,tests};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
