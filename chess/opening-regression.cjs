// Run: node chess/opening-regression.cjs
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
function run(html,Chess,actualMoveReport,assert) {
 const part=(start,end)=>{
  const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
  if(a<0||b<0)throw new Error('Source section missing: '+start);
  return html.slice(a,b);
 };
 const declarations=part('const decemberOpeningLines = [','\nlet moves=');
 const recognition=part('const openingMatches =','function material(');
 const review=part('function reviewReport(i){',"$('rvcPostgameOpen').onclick");
 const model=new Function('Chess','actualMoveReport',declarations+
  '\nlet moves=[],customFen=null,scores={},override=null,winter=false;const winterEventOpen=()=>winter;let lang="ko";const dom={opening:{},openingCandidate:{}};const $=id=>dom[id];const member=()=>({id:"test"});const languageFor=()=>lang;'+
  '\nconst boardAt=i=>new Chess(i?moves[i-1].fen:undefined);const moveReport=(...args)=>override||actualMoveReport(...args);'+
  recognition+review+
  '\nreturn {openingLines,openingAt,isBook,reviewReport,grade,customOpeningCandidateAt,renderOpeningBookmark,dom,setLanguage:v=>lang=v,setMoves:m=>{moves=m},setOverride:r=>{override=r},setWinter:v=>{winter=v}};'
 )(Chess,actualMoveReport);
 let checks=0;
 const eq=(actual,expected,msg)=>{assert.equal(actual,expected,msg);checks++;};
 const fixtures=[
  ['Scandinavian Defense: Shimanov Variation (스칸디나비안 · 시마노프 바리에이션)', 'e4 d5 exd5 Qxd5 Nc3 Qe4+'],
  ['Scandinavian Defense: MJ Variation (스칸디나비안 · MJ 바리에이션)', 'e4 d5 d3'],
  ['Scandinavian Defense: Main Line (스칸디 · 메인라인)','e4 d5 exd5 Qxd5 Nc3 Qa5'],
  ['Scandinavian Defense: Modern Variation (스칸디 · 모던)','e4 d5 exd5 Nf6'],
  ['Scandinavian Defense: Portuguese Gambit (스칸디 · 포르투갈 갬빗)','e4 d5 exd5 Nf6 d4 Bg4'],
  ['지우코 피아노','e4 e5 Nf3 Nc6 Bc4 Bc5'],
  ['Portuguese Opening (포르투갈 오프닝)','e4 e5 Bb5'],
  ['Sentini Opening: Corts Variation (센티니 오프닝 · 코르츠 바리에이션)','d4 Nf6 e4 Nxe4 Bd3 d5 c4'],
  ["Sentini Opening: Exchange Variation (센티니 오프닝 · 익스체인지 바리에이션)","d4 Nf6 e4 Nxe4 Bd3 d5 Bxe4"],
  ["Sentini Opening: Main Line (센티니 오프닝 · 메인라인)","d4 Nf6 e4 Nxe4 Bd3 d5 Bxe4 dxe4 Ne2"],
  ['Earth Opening (어스 오프닝)','c3 e6 e3 d6'],
  ['Earth Opening: Drill Variation (어스 오프닝 · 드릴 바리에이션)','c3 e6 e3 d6 d4'],
  ["Bomb Opening (폭탄의 오프닝)","e4 a5 a4 b5 b4 c5 c4 d5 d4 e5 f4 f5 g4 g5 h4 h5"]
 ];
 const replay=str=>{
  const g=new Chess(),moves=str.split(' ').filter(Boolean).map(san=>{
   const m=g.move(san,{strict:true});eq(m.san,san,'canonical SAN');
   return {san:m.san,fen:g.fen(),uci:m.from+m.to+(m.promotion||''),color:m.color};
  });
  model.setMoves(moves);return {g,moves};
 };
 for(const [name,line] of fixtures){
  const {g,moves}=replay(line),n=moves.length;
  eq(model.openingAt(n),name,'exact opening: '+name);
  for(let i=1;i<=n;i++){
   eq(model.isBook(i),true,'book prefix '+name+' '+i);
   eq(model.reviewReport(i-1).category,'book','actual pending RVC: '+name);
   eq(model.grade(i-1)[0],'🔖','RVC symbol');
  }
  if(line.endsWith('Qe4+'))eq(g.isCheck(),true,'queen check');
  const next=g.moves().find(san=>!model.openingLines.some(([,p])=>p.length>n&&moves.every((m,i)=>p[i]===m.san)&&p[n]===san));
  if(next){
   const m=g.move(next);model.setMoves([...moves,{san:m.san,fen:g.fen(),uci:m.from+m.to+(m.promotion||''),color:m.color}]);
   eq(model.openingAt(n+1),name,'retained opening: '+name);
   // The title persists but unrelated moves are not automatically book moves.
   if(line.endsWith('Qe4+')||line==='e4 d5 d3'){
    eq(model.isBook(n+1),false,'first off-book move');
    eq(model.reviewReport(n).category,'pending','non-book RVC remains unchanged');
   }
  }
 }
 // The actual bookmark DOM shows an unconfirmed possible continuation and the
 // confirmed name at the defining move, including language changes and reset.
 const hint=model.dom.openingCandidate;
 replay('c3 e6 e3 d6 d4');
 model.renderOpeningBookmark(2);eq(hint.hidden,false,'Earth possible after c3 e6');
 eq(hint.textContent,'가능한 오프닝: Earth Opening (어스 오프닝) · e3 d6','Earth candidate');
 eq(model.dom.opening.textContent.includes('Saragossa'),true,'confirmed standard name stays');
 model.renderOpeningBookmark(3);eq(hint.textContent.endsWith('d6'),true,'Earth final required move');
 for(const locale of ['en','es','ja','de','ko']){
  model.setLanguage(locale);model.renderOpeningBookmark(3);eq(hint.textContent.includes('Earth Opening'),true,'Earth candidate '+locale);
 }
 model.renderOpeningBookmark(4);eq(model.dom.opening.textContent,'Earth Opening (어스 오프닝)','Earth confirmed in DOM');eq(hint.hidden,true,'candidate hidden upon confirmation');
 model.renderOpeningBookmark(5);eq(model.dom.opening.textContent.includes('Drill Variation'),true,'Drill confirmed in DOM');
 replay('d4 Nf6 e4 Nxe4 Bd3 d5 c4');
 model.renderOpeningBookmark(2);eq(hint.textContent.includes('Sentini Opening'),true,'Sentini possible after d4 Nf6');
 model.renderOpeningBookmark(3);eq(hint.textContent.endsWith('Nxe4'),true,'Sentini final required move');
 model.renderOpeningBookmark(4);eq(model.dom.opening.textContent,'Sentini Opening (센티니 오프닝)','Sentini base confirmed');eq(hint.hidden,true,'no stale Sentini candidate');
 model.renderOpeningBookmark(7);eq(model.dom.opening.textContent.includes('Corts Variation'),true,'Corts confirmed in DOM');
 replay('d4 Nf6 c4 g6');model.renderOpeningBookmark(3);eq(hint.hidden,true,'different Indian line not Sentini');
 replay('c3 e5');model.renderOpeningBookmark(2);eq(hint.hidden,true,'different Saragossa line not Earth');
 model.setMoves([]);model.renderOpeningBookmark(0);eq(hint.hidden,true,'reset candidate hidden');eq(hint.textContent,'','reset candidate blank');
 replay('c3 d6 e3 e6 d4');model.renderOpeningBookmark(4);eq(model.dom.opening.textContent,'Earth Opening (어스 오프닝)','Earth transposition');
 replay('e4 Nf6 d4 Nxe4 Bd3');model.renderOpeningBookmark(4);eq(model.dom.opening.textContent,'Sentini Opening (센티니 오프닝)','Sentini transposition');
 eq(html.includes('renderOpeningBookmark(cursor);'),true,'actual draw wired to bookmark');
 // The Exchange label persists after recapture, then the specific main line takes over.
 replay('d4 Nf6 e4 Nxe4 Bd3 d5 Bxe4 dxe4 Ne2');
 eq(model.openingAt(5),'Sentini Opening: Main Line (센티니 오프닝 · 메인라인)','initial main line');
 eq(model.openingAt(7),'Sentini Opening: Exchange Variation (센티니 오프닝 · 익스체인지 바리에이션)','exchange');
 eq(model.openingAt(8),'Sentini Opening: Exchange Variation (센티니 오프닝 · 익스체인지 바리에이션)','recapture');
 eq(model.openingAt(9),'Sentini Opening: Main Line (센티니 오프닝 · 메인라인)','extended main line');
 // Bomb Opening requires the exact full sixteen-ply sequence.
 replay('e4 a5 a4 b5 b4 c5 c4 d5 d4 e5 f4 f5 g4 g5 h4 h5');
 eq(model.openingAt(15).includes('Bomb Opening'),false,'Bomb not yet complete');
 eq(model.openingAt(16),'Bomb Opening (폭탄의 오프닝)','Bomb complete');
 replay('e4 a5 a4 b5 b4 c5 c4 d5 d4 e5 f4 f5 g4 g5 h4 h6');
 eq(model.openingAt(16).includes('Bomb Opening'),false,'Bomb wrong final move');
 eq(model.isBook(16),false,'Bomb wrong final move not book');
 // Do not overwrite the existing high-priority classifications.
 replay(fixtures[0][1]);
 for(const category of ['mate','collapse','missed','losing-exchange','unnecessary']){
  const report={category,symbol:'test',title:'test',loss:100,description:'fixture'};
  model.setOverride(report);
  eq(model.reviewReport(5),report,'protected RVC '+category);
  eq(model.isBook(6),true,'separate book tag '+category);
 }
 model.setOverride(null);
 // A different queen retreat must not be classified as Shimanov.
 replay('e4 d5 exd5 Qxd5 Nc3 Qd8');
 eq(model.openingAt(6).includes('Valencian Variation'),true,'different queen retreat');
 replay('e4 d5 Nc3');
 eq(model.openingAt(3).includes('MJ Variation'),false,'MJ false positive');
 replay('d4 d5 e3 c5 Bb5+ Bd7');
 model.setWinter(true);eq(model.openingAt(6),'Clear Defense - Main Line','seasonal opening');
 model.setWinter(false);eq(model.openingAt(6)==='Clear Defense - Main Line',false,'seasonal gate');
 eq(html.includes("if(isBook(j+1)){const book=document.createElement('small')"),true,'independent RVC book-tag rendering retained');
 return checks;
}
const Chess=new Function(read('chess-lib.js').replace(/export \{[^}]+\};/,'')+'\nreturn Chess;')();
const actualMoveReport=new Function(read('analysis.js').replace(/\bexport\s+/g,'')+'\nreturn moveReport;')();
console.log('Opening regression: '+run(read('index.html'),Chess,actualMoveReport,assert)+' checks passed');
