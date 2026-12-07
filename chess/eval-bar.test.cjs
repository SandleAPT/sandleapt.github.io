// Run: node chess/eval-bar.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const names=['eval-bar.js','index.html','battle.js'];
function run(src){
 const {evaluationBarState,updateEvaluationBar}=new Function(src['eval-bar.js'].replace(/\bexport /g,'')+';return {evaluationBarState,updateEvaluationBar};')();
 const results=[];const test=(name,fn)=>{fn();results.push(name);};
 const node=()=>({style:{},hidden:false,textContent:'',classes:new Set(),classList:{toggle(k,on){if(on)this.owner.classes.add(k);else this.owner.classes.delete(k);}}});
 const el=()=>{const n=node();n.classList.owner=n;return n;};
 const ui={bar:el(),whiteBar:el(),blackBar:el(),top:el(),bottom:el()};
 const draw=(cp,flip,active=false,done=false)=>updateEvaluationBar(ui,cp===null?null:{cp},flip,active,done);
 test('white advantage preserved after flip',()=>{const a=draw(900,false);assert.ok(a.white>80);assert.equal(ui.bottom.textContent,'♔ 백');const b=draw(900,true);assert.equal(a.white,b.white);assert.equal(a.black,b.black);assert.equal(ui.top.textContent,'♔ 백');assert.equal(ui.bottom.textContent,'♚ 흑');assert.equal(ui.bar.classes.has('flipped'),true);});
 test('black advantage preserved after flip',()=>{const a=draw(-900,false);const b=draw(-900,true);assert.ok(b.black>80);assert.equal(a.black,b.black);assert.equal(a.white,b.white);});
 test('flip back restores order',()=>{draw(300,true);draw(300,false);assert.equal(ui.bar.classes.has('flipped'),false);assert.equal(ui.top.textContent,'♚ 흑');assert.equal(ui.bottom.textContent,'♔ 백');});
 test('pending and balanced score use equal colors',()=>{assert.equal(draw(null,false).white,50);assert.equal(draw(0,true).black,50);});
 test('clamp and finite values',()=>{assert.equal(evaluationBarState({cp:Infinity}).white,50);assert.equal(evaluationBarState({cp:100000}).white,95);assert.equal(evaluationBarState({cp:-100000}).white,5);});
 test('ongoing game hides bar on both sides',()=>{draw(300,false,true,false);assert.equal(ui.bar.hidden,true);draw(-300,true,true,false);assert.equal(ui.bar.hidden,true);});
 test('finished game shows bar even when battle controller remains active',()=>{draw(10000,true,true,true);assert.equal(ui.bar.hidden,false);assert.equal(ui.whiteBar.style.height,'95%');});
 test('stop and resume free analysis shows bar',()=>{draw(null,false,true);draw(null,true,false);assert.equal(ui.bar.hidden,false);assert.equal(ui.bar.classes.has('flipped'),true);});
 test('main markup and CSS use actual color IDs and reverse layout',()=>{assert.ok(src['index.html'].includes('id="evaluationBar"'));assert.ok(src['index.html'].includes('.bar[hidden]{display:none!important}'));assert.ok(src['index.html'].includes('.bar.flipped{flex-direction:column-reverse}'));assert.ok(src['index.html'].includes('.bar>#blackBar{background:#27313e'));assert.ok(src['index.html'].includes('.bar>#whiteBar{background:#f1f5f3'));});
 test('actual main draw passes current orientation and game completion',()=>{assert.ok(src['index.html'].includes("},s,flipped,!!battle?.isActive(),g.isGameOver()||repeated);"));assert.ok(src['index.html'].includes("$('flip').onclick=()=>{flipped=!flipped;draw();};"));});
 test('battle startup failure invokes stop callback',()=>assert.ok(src['battle.js'].includes("active = false;destroyWorker();refresh();onStop?.();label('엔진 실행 실패")));
 return {passed:results.length,tests:results};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
