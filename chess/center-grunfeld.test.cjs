// Run: node chess/center-grunfeld.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const names=['index.html','chess-lib.js'];
function run(src){
 const Chess=new Function(src['chess-lib.js'].replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
 const html=src['index.html'];
 const table=html.slice(html.indexOf('const decemberOpeningLines ='),html.indexOf('let moves='));
 const functions=html.slice(html.indexOf('const openingMatches ='),html.indexOf('function material(',html.indexOf('const openingMatches =')));
 let tests=[];
 const test=(n,f)=>{f();tests.push(n);};
 const make=new Function('Chess','winterEventOpen',table+'\nlet moves=[],customFen=null;\n'+functions+'\nreturn {openingAt,isBook,openingLines,set:(m,f=null)=>{moves=m;customFen=f;}};');
 let api=make(Chess,()=>false);
 function play(sans,f=null){const g=new Chess(f||undefined),moves=[];for(const san of sans){const m=g.move(san);moves.push({san:m.san,fen:g.fen()});}api.set(moves,f);return {name:api.openingAt(moves.length),book:api.isBook(moves.length)};}
 test('all expanded lines legal',()=>{for(const [name,line] of api.openingLines)if(/^(Center Game|Grünfeld Defense)/.test(name)){const g=new Chess();for(const m of line)assert.ok(g.move(m));}});
 test('Center Game recognized immediately at 2.d4',()=>{const r=play(['e4','e5','d4']);assert.match(r.name,/센터 폰 게임/);assert.equal(r.book,true);});
 test('Center Game accepted',()=>assert.match(play(['e4','e5','d4','exd4']).name,/수락/));
 test('Center Game queen recapture',()=>assert.match(play(['e4','e5','d4','exd4','Qxd4']).name,/센터 폰 게임/));
 test('normal and Hall variations',()=>{assert.match(play(['e4','e5','d4','exd4','Qxd4','Nc6']).name,/노멀/);assert.match(play(['e4','e5','d4','exd4','Qxd4','Nc6','Qc4']).name,/홀 변형/);});
 test('Halasz gambit',()=>assert.match(play(['e4','e5','d4','exd4','f4']).name,/할라스/));
 test('Danish remains more specific',()=>assert.match(play(['e4','e5','d4','exd4','c3']).name,/Danish Gambit/));
 const main=['d4','Nf6','c4','g6','Nc3','d5'];
 test('Grunfeld standard line',()=>{const r=play(main);assert.match(r.name,/그룬펠드 디펜스/);assert.equal(r.book,true);});
 test('Grunfeld exchange',()=>assert.match(play([...main,'cxd5','Nxd5']).name,/익스체인지/));
 test('Grunfeld Russian',()=>assert.match(play([...main,'Nf3','Bg7','Qb3']).name,/러시안/));
 test('different move order recognized',()=>{const r=play(['c4','g6','d4','Nf6','Nc3','d5']);assert.match(r.name,/그룬펠드/);assert.equal(r.book,true);});
 test('transposed exchange also recognized',()=>assert.match(play(['c4','g6','d4','Nf6','Nc3','d5','cxd5','Nxd5']).name,/익스체인지/));
 test('transposed opening stays named after leaving book',()=>{const r=play(['c4','g6','d4','Nf6','Nc3','d5','e3']);assert.match(r.name,/그룬펠드/);assert.equal(r.book,false);});
 test('Kings Indian not mislabeled',()=>assert.match(play(['d4','Nf6','c4','g6','Nc3','Bg7']).name,/킹즈 인디언/));
 test('seasonal Clear Defense remains gated',()=>{api=make(Chess,()=>false);assert.ok(!play(['d4','d5','e3','c5','Bb5+']).name.includes('Clear Defense'));api=make(Chess,()=>true);assert.equal(play(['d4','d5','e3','c5','Bb5+','Bd7']).name,'Clear Defense - Main Line');});
 return {passed:tests.length,tests};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
