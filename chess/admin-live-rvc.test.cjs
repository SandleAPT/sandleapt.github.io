// Run: node chess/admin-live-rvc.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const names=['battle.js','aliens-event.js','rvc-review.js','rvc-coach.js','chess-lib.js','index.html'];
const clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
function run(src){
 const Chess=new Function(src['chess-lib.js'].replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
 const aliens=new Function(clean(src['aliens-event.js'])+';return {ALIENS,aliensSeason,aliensAccess,isAliens,aliensSearchCommand,chooseAliensMove};')();
 const coach=new Function(clean(src['rvc-coach.js'])+';return {explainReview};')();
 const results=[];const test=(n,f)=>{f();results.push(n);};
 function fixture(admin=true,color='w'){
  const nodes=new Map(),workers=[],events=new Map();
  const node=()=>({style:{},dataset:{},attrs:{},children:[],hidden:false,disabled:false,textContent:'',value:'',inert:false,tagName:'DIV',tabIndex:0,isConnected:true,classList:{add(){}},
   append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a;},setAttribute(k,v){this.attrs[k]=v},addEventListener(){},focus(){},querySelector(){return node()},querySelectorAll(){return []}});
  const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
  $('battleColor').value=color;
  const document={getElementById:$,createElement:()=>node(),createDocumentFragment:()=>node(),head:node(),body:node(),activeElement:node(),addEventListener(){}};
  const window={confirm:()=>true,addEventListener(n,f){events.set(n,[...(events.get(n)||[]),f]);}};
  const crypto={getRandomValues:a=>a.fill(7)};
  class Worker{constructor(){this.commands=[];workers.push(this);}postMessage(s){this.commands.push(s);}terminate(){this.terminated=true;}emit(data){this.onmessage?.({data});}}
  let game=new Chess(),starts=0,stops=0,review=null,finishes=0,deny=false;
  const deps={...aliens,document,window,crypto,Worker,setTimeout:()=>1,clearTimeout:()=>{}};
  const init=new Function(...Object.keys(deps),clean(src['battle.js'])+';return initBattle;')(...Object.values(deps));
  let battle;
  const play=u=>{const m=game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(m)battle.afterMove();return !!m;};
  battle=init({getFen:()=>game.fen(),getTurn:()=>game.turn(),getLegalMoves:()=>game.moves({verbose:true}).map(m=>m.lan),isGameOver:()=>game.isGameOver(),getOutcome:()=>game.isCheckmate()?(game.turn()==='w'?'b':'w'):'draw',getAssessmentElo:()=>1250,getPlyCount:()=>game.history().length,hasPlayerAccount:()=>true,canUseStockfish:()=>true,hasPremium:()=>true,isAdmin:()=>admin,isCheckmate:()=>game.isCheckmate(),makeMove:play,onStart:()=>{starts++;game=new Chess();},onStop:()=>stops++,onFinished:()=>finishes++,onReviewReady:m=>review=m});
  const handshake=()=>{const w=workers.at(-1);w.emit('uciok');w.emit('readyok');return w;};
  return {$,battle,workers,play,handshake,fen:()=>game.fen(),turn:()=>game.turn(),starts:()=>starts,stops:()=>stops,finishes:()=>finishes,review:()=>review,setAdmin:v=>{admin=v;for(const f of events.get('jiho-account-change')||[])f();}};
 }
 test('ordinary member cannot pause for review',()=>{const f=fixture(false);f.battle.start();const w=f.handshake();assert.equal(f.battle.pauseForReview(),false);assert.equal(w.terminated,undefined);});
 test('admin can pause only after engine ready on own turn',()=>{const f=fixture();f.battle.start();assert.equal(f.battle.pauseForReview(),false);const w=f.handshake();assert.equal(f.battle.pauseForReview(),true);assert.equal(w.terminated,true);assert.equal(f.battle.isActive(),true);assert.equal(f.battle.isLocked(),true);});
 test('admin cannot pause during opponent turn',()=>{const f=fixture(true,'b');f.battle.start();const w=f.handshake();assert.equal(f.battle.pauseForReview(),false);assert.equal(w.terminated,undefined);});
 test('pause/resume preserves board, match, and one opponent worker',()=>{const f=fixture();f.$('battleRatingNumber').value='1600';f.$('battleRatingNumber').onchange();f.battle.start();const old=f.handshake();f.play('e2e4');old.emit('bestmove e7e5');const fen=f.fen();assert.equal(f.turn(),'w');assert.equal(f.battle.pauseForReview(),true);old.emit('readyok\nbestmove d7d5');assert.equal(f.fen(),fen);assert.equal(f.battle.resumeAfterReview(),true);assert.equal(f.battle.resumeAfterReview(),false);const next=f.handshake();assert.equal(next.commands.includes('setoption name UCI_Elo value 1600'),true);assert.equal(f.fen(),fen);assert.equal(f.starts(),1);assert.equal(f.finishes(),0);assert.equal(f.workers.filter(w=>!w.terminated).length,1);assert.equal(f.battle.isLocked(),false);});
 test('stop during pause does not restart worker or grant result',()=>{const f=fixture();f.battle.start();f.handshake();f.battle.pauseForReview();f.battle.stop();assert.equal(f.battle.resumeAfterReview(),false);assert.equal(f.workers.length,1);assert.equal(f.finishes(),0);assert.equal(f.stops(),1);});
 test('role revoked while paused can resume normal game',()=>{const f=fixture();f.battle.start();f.handshake();f.battle.pauseForReview();f.setAdmin(false);assert.equal(f.battle.resumeAfterReview(),true);f.handshake();assert.equal(f.battle.pauseForReview(),false);assert.equal(f.starts(),1);});
 test('practice fallback is preserved through review pause',()=>{const f=fixture();f.battle.start();f.workers[0].onerror({message:'offline'});assert.equal(f.battle.pauseForReview(),true);assert.equal(f.battle.resumeAfterReview(),true);assert.equal(f.workers.length,1);assert.equal(f.battle.isLocked(),false);});
 test('normal review still works after resignation',()=>{const f=fixture(false);f.$('battleRatingNumber').value='1600';f.$('battleRatingNumber').onchange();f.battle.start();const w=f.handshake();f.play('e2e4');w.emit('bestmove e7e5');f.battle.resign();assert.equal(f.review().resigned,true);assert.equal(f.review().official,true);assert.equal(f.finishes(),1);});
 test('main gates ordinary live reviews and analysis worker',()=>{const h=src['index.html'];assert.ok(h.includes('const rvcAllowed=()=>ongoingBattle()?accountIsAdmin()'));assert.ok(h.includes('!accountIsAdmin()||!battle.pauseForReview()'));assert.ok(h.includes('ongoingBattle()&&!(liveReview&&accountIsAdmin()&&battle?.isReviewPaused())'));assert.ok(h.includes('onClose:meta=>{if(meta?.live){liveReview=false;stopAnalysisEngine();battle?.resumeAfterReview();draw();}}'));assert.ok(h.includes('rvcSheetController?.reset();lastReviewMeta=null;'));});
 test('review sheet guards open, render, step, start and rewards',()=>{const s=src['rvc-review.js'];assert.ok((s.match(/!canOpen\(/g)||[]).length>=5);assert.ok(s.includes('const eligibleBonus=!state.meta.live'));assert.ok(s.includes('state.meta.live||!canOpen(state.meta)'));assert.ok(s.includes('onClose?.(meta)'));});
 test('live review has no purchase charge or event reward',()=>{const h=src['index.html'];assert.ok(h.includes("beginReview:meta=>meta?.live?"));assert.ok(h.includes('if(meta?.live||!meta?.event||!meta.official'));assert.ok(h.includes('meta.accountId===(member()?.id||null)'));});
 test('actual review sheet denies ordinary live open and closes on permission loss',()=>{
  const nodes=new Map();let admin=false,opened=0,closed=0,charged=0,reward=0;
  const node=()=>({hidden:false,disabled:false,children:[],style:{},classList:{add(){}},tagName:'DIV',tabIndex:0,isConnected:true,
   append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a;},addEventListener(){},focus(){},querySelector(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);},querySelectorAll(){return []}});
  const document={head:node(),body:node(),activeElement:node(),createElement:()=>node(),createDocumentFragment:()=>node(),addEventListener(){}};
  const g=new Chess(),fens=[g.fen()];const m=g.move('e4');fens.push(g.fen());
  const init=new Function('explainReview','document',clean(src['rvc-review.js'])+';return initRvcSheet;')(coach.explainReview,document);
  const ui=init({Chess,getSnapshot:()=>({flipped:false,moves:[{...m,uci:m.lan}],fens}),getReport:()=>({category:'pending',symbol:'…',title:'분석 대기'}),getBest:()=>null,canOpen:meta=>!meta?.live||admin,onClose:()=>closed++,onNeedAnalysis:()=>opened++,beginReview:meta=>{if(!meta.live)charged++;return {ok:true};},completeReview:()=>{reward++;return {ok:true};}});
  const meta={live:true,accountId:'admin',event:true,official:true,result:'w',player:'w',botId:'green-drot'};
  assert.equal(ui.open(meta),false);admin=true;assert.equal(ui.open(meta),true);nodes.get('#rvcReplayStart').onclick();assert.equal(opened,1);nodes.get('#rvcReplayNext').onclick();assert.equal(nodes.get('#rvcReplayFinish').hidden,true);nodes.get('#rvcReplayFinish').onclick();assert.equal(reward,0);assert.equal(charged,0);admin=false;ui.refresh();assert.equal(ui.isOpen(),false);assert.equal(closed,1);assert.equal(ui.open(meta),false);assert.equal(ui.open({live:false,accountId:'user'}),true);
 });
 return {passed:results.length,tests:results};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
