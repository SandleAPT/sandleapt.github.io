// Run: node chess/rvc-reset.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const lib=fs.readFileSync(path.join(__dirname,'chess-lib.js'),'utf8');
const Chess=new Function(lib.replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
const part=(a,b)=>{const start=html.indexOf(a),end=html.indexOf(b,start);assert.ok(start>=0&&end>start,a);return html.slice(start,end);};
// Run real button/reset/move/queue functions against the real chess rules.
// draw is a stand-in for the board that invokes the same sync as the actual first line.
const code=[
part('const ongoingBattle=', 'const stopAnalysisEngine='),
part('const current=','const openingMatches'),
part('const rvcButtonAvailable=', 'function updateAnalysisDetails'),
part('function move(from,to,','function refreshDepthOptions'),
part('function resetGame(){', "$('flip').onclick"),
part('function queueRvcSheet(', 'function setupRvcSheet')
].join('\n');
function fixture(){
 const button={hidden:true,disabled:true,textContent:''},reset={},message={},nodes={rvcPostgameOpen:button,reset,message};
 const events=[],timers=[],state={admin:false,active:false,opened:0};
 const h=new Function('Chess','button','nodes','events','timers','state',`
 let moves=[],cursor=0,customFen=null,lastReviewMeta=null,rvcReviewReady=false,rvcEnabled=false,rvcAuthorizedGame=false,
 liveReview=false,selected=null,bombEffectShown=false,bombRewardClaimed=false,bombSelecting=false,bombUsedThisGame=false,scores={},flipped=false,engine=true;
 const $=id=>nodes[id],accountIsAdmin=()=>state.admin,member=()=>({id:'test'});
 const draw=()=>{syncRvcButton();events.push([button.hidden,button.disabled,button.textContent,moves.length]);};
 const battle={isActive:()=>state.active,isLocked:()=>false,pauseForReview:()=>true,resumeAfterReview:()=>{},afterMove:()=>{},stop:()=>{state.active=false;draw();}};
 const rvcSheetController={reset:()=>draw(),open:()=>{state.opened++;return true;}};
 const setTimeout=f=>timers.push(f),settingsController={resetBack(){}},closePromotion=()=>{},schedule=()=>{},rewardBombOpening=()=>{},maybeElectroAnomaly=()=>{},stopAnalysisEngine=()=>{},startEngine=()=>{};
 ${code}
 return {syncRvcButton,move,queueRvcSheet,resetGame,button,meta:()=>lastReviewMeta,undo:()=>{cursor--;draw();},click:()=>button.onclick()};
 `)(Chess,button,nodes,events,timers,state);
 return {...h,state,events,flush:()=>{while(timers.length)timers.shift()();}};
}
const hidden=f=>{assert.equal(f.button.hidden,true);assert.equal(f.button.disabled,true);assert.equal(f.button.textContent,'');};
const shown=f=>{assert.equal(f.button.hidden,false);assert.equal(f.button.disabled,false);assert.ok(f.button.textContent);};
const play=(f,steps)=>{for(const u of steps)assert.equal(f.move(u.slice(0,2),u.slice(2)),true,u);};
let count=0;
function test(name,fn){fn();count++;console.log('PASS',name);}
test('initial markup and disabled CSS cannot expose a phantom label',()=>{
 assert.match(html,/<button[^>]+id="rvcPostgameOpen"[^>]+hidden disabled><\/button>/);
 assert.match(html,/#rvcPostgameOpen:disabled\{display:none!important\}/);
 assert.match(html,/function draw\(\)\{\s*syncRvcButton\(\)/);
 assert.match(html,/resetView:resetGame/);
});
test('no move: empty, hidden, disabled, no review',()=>{
 const f=fixture();f.syncRvcButton();hidden(f);f.click();f.queueRvcSheet({result:'draw'});f.flush();hidden(f);assert.equal(f.state.opened,0);assert.equal(f.meta(),null);
});
test('ordinary in-progress game cannot open review',()=>{
 const f=fixture();play(f,['e2e4','e7e5']);hidden(f);f.click();assert.equal(f.state.opened,0);
});
test('checkmate exposes RVC immediately and preview works',()=>{
 const f=fixture();play(f,['f2f3','e7e5','g2g4','d8h4']);shown(f);f.flush();assert.equal(f.state.opened,1);f.click();assert.equal(f.state.opened,2);
});
test('New game clears old RVC before callbacks and cancels queued preview',()=>{
 const f=fixture();play(f,['f2f3','e7e5','g2g4','d8h4']);shown(f);
 f.events.length=0;f.resetGame();hidden(f);assert.equal(f.meta(),null);
 for(const e of f.events)assert.deepEqual(e,[true,true,'',0]);
 f.flush();f.click();assert.equal(f.state.opened,0);play(f,['d2d4']);hidden(f);
});
test('threefold repetition still exposes review',()=>{
 const f=fixture();play(f,['g1f3','g8f6','f3g1','f6g8','g1f3','g8f6','f3g1','f6g8']);shown(f);f.flush();assert.equal(f.state.opened,1);
});
test('resignation with a played move updates button without another render',()=>{
 const f=fixture();play(f,['e2e4']);f.queueRvcSheet({resigned:true,result:'b'});shown(f);f.flush();assert.equal(f.state.opened,1);f.resetGame();hidden(f);
});
test('branching after mate invalidates the old result and pending preview',()=>{
 const f=fixture();play(f,['f2f3','e7e5','g2g4','d8h4']);shown(f);f.undo();play(f,['b8c6']);hidden(f);f.flush();f.click();assert.equal(f.state.opened,0);
});
test('admin active live review allowed only after first move',()=>{
 const f=fixture();f.state.active=true;f.state.admin=true;f.syncRvcButton();hidden(f);play(f,['e2e4']);shown(f);assert.match(f.button.textContent,/관리자/);f.click();assert.equal(f.state.opened,1);f.resetGame();hidden(f);
});
test('English and other locale labels disappear after New game',()=>{
 const modules={'full-locales.js':'LOCALE_ROWS','locale-extra.js':'EXTRA_LOCALE_ROWS','locale-dynamic.js':'DYNAMIC_LOCALE_ROWS','locale-audit.js':'AUDIT_LOCALE_ROWS','locale-ko-labels.js':'KO_LABEL_ROWS'};
 const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
 const values=Object.entries(modules).map(([name,id])=>new Function(read(name)+';return '+id+';')());
 const translate=new Function(...Object.values(modules),read('user-language.js')+';return translateGameText;')(...values);
 for(const locale of ['en','es','ja','ko','de']){
  const f=fixture();play(f,['f2f3','e7e5','g2g4','d8h4']);shown(f);
  const title=translate(f.button.textContent,locale);assert.ok(title);
  if(locale==='en')assert.match(title,/Game over · Start RVC review/);
  // Model the translated label being present on the actual control during reset.
  f.button.textContent=title;f.resetGame();hidden(f);
  assert.equal(translate(f.button.textContent,locale),'');
 }
});
test('ordinary active match cannot open live review',()=>{
 const f=fixture();f.state.active=true;play(f,['e2e4']);hidden(f);f.click();assert.equal(f.state.opened,0);
});
console.log(count+' RVC reset checks passed');
