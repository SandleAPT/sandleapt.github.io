// Real story UI/core and token wallet, deterministic DOM/storage doubles.
// Run: node chess/story-save-warning.test.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const names=['index.html','story-2027-ui.js','story-2027-core.js','story-prisoner.js','chess-lib.js','purchase-tokens.js','account.js'];
const clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
function fixture(src,{admin=true,date='2026-12-06T06:00:00Z',tokens=1,seed=null,walletSeed=null,failStory=false,failWallet=false}={}){
 const nodes={},storage=new Map(),events=new Map();let accountId='tester',workerStops=0,storyWrites=0,launched=[],launchAllowed=true;
 const node=()=>({hidden:false,disabled:false,open:false,style:{},children:[],attrs:{},listeners:{},textContent:'',checked:false,
  append(...a){this.children.push(...a);},replaceChildren(...a){this.children=a;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){this.listeners[k]=fn;},
  showModal(){this.open=true;},close(){this.open=false;this.listeners.close?.();},reset(){},querySelectorAll(){return [yes,no];}});
 const yes=node(),no=node();yes.value='yes';no.value='no';
 for(const m of src['index.html'].matchAll(/\bid="(story2027[^"]+)"/g))nodes[m[1]]=node();
 const $=id=>nodes['story2027'+id];
 const document={getElementById:id=>nodes[id],createElement:()=>node(),createTextNode:t=>t,addEventListener(){}};
 const window={addEventListener(k,f){events.set(k,[...(events.get(k)||[]),f]);},dispatchEvent(e){for(const f of events.get(e.type)||[])f(e);}};
 const Event=function(type){this.type=type;};
 const storyKey=()=> 'jiho-story-2027-v1:'+accountId+':'+(admin?'admin-preview':'public');
 const walletKey=()=> 'jiho-chess-purchase-tokens-v1:'+accountId;
 storage.set(walletKey(),JSON.stringify(walletSeed||{earned:Array.from({length:tokens},(_,i)=>'token-'+i),spent:[],entitlements:[]}));
 if(seed)storage.set(storyKey(),JSON.stringify(seed));
 const localStorage={getItem:k=>k==='jiho-admin-mode-session'?(admin?'yes':null):storage.get(k)??null,
  setItem(k,v){if(k.startsWith('jiho-story-2027-v1:')){storyWrites++;if(failStory)throw Error('QuotaExceededError');}if(k.startsWith('jiho-chess-purchase-tokens-v1:')&&failWallet)throw Error('QuotaExceededError');storage.set(k,String(v));},removeItem:k=>storage.delete(k)};
 const core=new Function(clean(src['story-2027-core.js'])+';return {LEVELS,ROUTES,storyAccess,chooseStory,RELEASE_AT,PROLOGUE,FIRST_CHESS,SECOND_CHESS,THIRD_CHESS,FOURTH_CHESS,COACH_GOAL_ELO,battleGoalEvent,PRISONERS_GAMBIT,beginStory,normalizeStory,advanceStory};')();
 const Chess=new Function(src['chess-lib.js'].replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
 const wallet=new Function('localStorage','window','Event',clean(src['purchase-tokens.js'])+';return {tokenWallet,tokenOwns,redeemPurchaseToken};')(localStorage,window,Event);
 storage.set('jiho-chess-local-accounts-v1',JSON.stringify({users:[{id:'tester',name:'Test',premium:false}],current:'tester'}));
 const account=new Function('localStorage','window','Event','tokenOwns','tokenWallet','redeemPurchaseToken',clean(src['account.js'])+';return {member,isAdmin,hasStockfish,purchaseTokenBalance,redeemItemWithToken};')(localStorage,window,Event,wallet.tokenOwns,wallet.tokenWallet,wallet.redeemPurchaseToken);
 let finishWin=()=>{},challenge=null;
 const initPrisonerChallenge=opts=>{finishWin=opts.onWin;let game=null;challenge={stop(){game=null;workerStops++;},getGame(){return game;},start(){game={};}};return challenge;};
 const deps={...core,document,window,localStorage,initPrisonerChallenge,setInterval:()=>1,clearInterval:()=>{}};
 const init=new Function(...Object.keys(deps),clean(src['story-2027-ui.js'])+';return initStory2027;')(...Object.values(deps));
 const controller=init({isAdmin:account.isAdmin,now:()=>new Date(date),member:()=>({id:accountId}),Chess,hasStockfish:account.hasStockfish,tokenBalance:account.purchaseTokenBalance,redeemToken:account.redeemItemWithToken,tokenOwns:()=>wallet.tokenOwns(accountId,'stockfish'),getElo:()=>1250,hasJerry:()=>admin,canLaunchGoal:()=>launchAllowed,openGoalBattle:kind=>launched.push(kind)});
 const start=(idx=1)=>{$('Open').onclick();const input=$('Levels').children[idx].children[0];input.checked=true;input.listeners.change();yes.checked=true;yes.listeners.change();$('Form').listeners.submit({preventDefault(){}});};
 const tap=sq=>$('Board').children.find(n=>n.attrs['aria-label'].split(' ')[0]===sq).onclick();
 const next=()=>$('Next').onclick();
 const firstGoal=()=>{start();next();next();next();tap('e2');tap('e4');next();next();next();};
 const saved=()=>JSON.parse(storage.get(storyKey())||'null');
 const warn=()=> $('SaveWarning')?.textContent||$('Message').textContent;
 const retry=()=>$('SaveRetry').onclick();
 const reopen=()=>{$('Close').onclick();$('Open').onclick();$('Resume').onclick();};
 return {$,start,next,tap,firstGoal,saved,warn,retry,reopen,controller,launched,setLaunchAllowed:v=>launchAllowed=v,core,finishWin:()=>finishWin(),wallet:()=>wallet.tokenWallet(accountId),setStoryFail:v=>failStory=v,setWalletFail:v=>failWallet=v,emit:k=>window.dispatchEvent(new Event(k)),setAdmin:v=>{admin=v;window.dispatchEvent(new Event('jiho-account-change'));},writes:()=>storyWrites,workerStops:()=>workerStops,seed};
}
function run(src,{baseline=false}={}){
 if(baseline){
  const f=fixture(src,{failStory:true});f.start();
  assert.equal(f.saved(),null);assert.equal(f.$('Message').textContent,'');assert.match(f.$('Text').textContent,/머리 아파/);
  return {reproduced:true,writeAttempts:f.writes(),saved:false,warning:f.$('Message').textContent};
 }
 const results=[];const test=(n,fn)=>{fn();results.push(n);};
 const failed=f=>{assert.match(f.warn(),/저장하지 못했어요/);assert.equal(f.$('SaveWarning').hidden,false);assert.equal(f.$('SaveRetry').hidden,false);};
 const cleared=f=>{assert.equal(f.$('SaveWarning').hidden,true);assert.equal(f.$('SaveWarning').textContent,'');assert.equal(f.$('SaveRetry').hidden,true);};
 test('start failure remains visible after render',()=>{const f=fixture(src,{failStory:true});f.start();failed(f);assert.equal(f.saved(),null);});
 test('next scene failure preserves last successful checkpoint',()=>{const f=fixture(src);f.start();f.setStoryFail(true);f.next();failed(f);assert.equal(f.saved().index,0);assert.match(f.$('Text').textContent,/여기는 어디지/);});
 test('manual save retry persists current scene and clears warning',()=>{const f=fixture(src,{failStory:true});f.start();f.next();f.setStoryFail(false);f.retry();assert.equal(f.saved().index,1);cleared(f);});
 test('failed retry keeps warning and does not advance',()=>{const f=fixture(src,{failStory:true});f.start();const t=f.$('Text').textContent;f.retry();failed(f);assert.equal(f.$('Text').textContent,t);});
 test('later successful transition clears warning',()=>{const f=fixture(src,{failStory:true});f.start();f.setStoryFail(false);f.next();assert.equal(f.saved().index,1);cleared(f);});
 test('move objective failure still warns and keeps progress in memory',()=>{const f=fixture(src);f.start();f.next();f.next();f.next();f.setStoryFail(true);f.tap('e2');f.tap('e4');failed(f);assert.equal(f.saved().stage,'move');assert.match(f.$('Chapter').textContent,/첫 번째 체스/);});
 test('token shortage guidance and save warning coexist through refresh',()=>{const f=fixture(src,{admin:false,date:'2027-01-01',tokens:0});f.start();f.next();f.next();f.next();f.tap('e2');f.tap('e4');f.next();f.next();f.setStoryFail(true);f.next();failed(f);assert.match(f.$('Message').textContent,/구매토큰/);f.emit('jiho-account-change');f.emit('jiho-token-balance-changed');failed(f);});
 test('token redemption succeeds once even if story checkpoint fails',()=>{const f=fixture(src,{admin:false,date:'2027-01-01'});f.firstGoal();f.setStoryFail(true);f.$('Redeem').onclick();failed(f);assert.equal(f.wallet().spent,1);assert.equal(f.saved().stage,'token');assert.match(f.$('Chapter').textContent,/두 번째 체스/);f.setStoryFail(false);f.retry();assert.equal(f.saved().stage,'second');assert.equal(f.wallet().spent,1);cleared(f);});
 test('failed wallet write does not advance or spend token',()=>{const f=fixture(src,{admin:false,date:'2027-01-01',failWallet:true});f.firstGoal();f.$('Redeem').onclick();assert.equal(f.wallet().spent,0);assert.equal(f.saved().stage,'token');assert.match(f.$('Message').textContent,/저장/);cleared(f);});
 test('administrator preview remains free and separate',()=>{const f=fixture(src);f.firstGoal();f.setStoryFail(true);f.$('Redeem').onclick();failed(f);assert.equal(f.wallet().spent,0);f.setStoryFail(false);f.retry();assert.equal(f.saved().stage,'second');});
 test('second chess win save failure preserves warning',()=>{const f=fixture(src);f.firstGoal();f.$('Redeem').onclick();f.next();f.$('PrisonerRetry').onclick();f.setStoryFail(true);f.finishWin();failed(f);assert.equal(f.saved().stage,'gambit');assert.match(f.$('Text').textContent,/두 번째 체스 완료/);f.setStoryFail(false);f.retry();assert.equal(f.saved().stage,'secondDone');cleared(f);});
 test('same-session reopen resumes unsaved progress',()=>{const f=fixture(src);f.start();f.setStoryFail(true);f.next();f.reopen();failed(f);assert.match(f.$('Text').textContent,/여기는 어디지/);f.setStoryFail(false);f.retry();assert.equal(f.saved().index,1);});
 test('logout hides preview and warning without writing a public checkpoint',()=>{const f=fixture(src,{failStory:true});f.start();failed(f);f.setAdmin(false);assert.equal(f.$('Open').hidden,true);assert.equal(f.$('Dialog').open,false);cleared(f);assert.equal(f.saved(),null);});
 test('normal user remains blocked before release',()=>{const f=fixture(src,{admin:false});assert.equal(f.$('Open').hidden,true);f.$('Open').onclick();assert.equal(f.$('Dialog').open,false);assert.equal(f.writes(),0);});
 test('normal story routes and existing successful saves remain unchanged',()=>{const f=fixture(src);f.firstGoal();assert.equal(f.saved().stage,'token');f.$('Redeem').onclick();assert.equal(f.saved().stage,'second');f.next();assert.equal(f.saved().stage,'gambit');cleared(f);});
 test('after reload a successful token purchase is not charged again',()=>{const first=fixture(src,{admin:false,date:'2027-01-01'});first.firstGoal();first.setStoryFail(true);first.$('Redeem').onclick();failed(first);const next=fixture(src,{admin:false,date:'2027-01-01',seed:first.saved(),walletSeed:{earned:['token-0'],spent:['token-0'],entitlements:['stockfish']}});next.$('Open').onclick();next.$('Resume').onclick();assert.equal(next.saved().stage,'token');next.$('Redeem').onclick();assert.equal(next.saved().stage,'second');assert.equal(next.wallet().spent,1);cleared(next);});
 test('save warning remains visible when token purchase itself fails',()=>{const f=fixture(src,{admin:false,date:'2027-01-01',failWallet:true});f.start();f.next();f.next();f.next();f.tap('e2');f.tap('e4');f.next();f.next();f.setStoryFail(true);f.next();failed(f);f.$('Redeem').onclick();failed(f);assert.match(f.$('Message').textContent,/저장/);assert.equal(f.wallet().spent,0);});
 const coachResult=(elo=1200,completed=true,mode='coach')=>({kind:'coach',elo,completed,mode});
 const bossResult=(botId='brilliant-iromeris-jerry',won=true,checkmate=true)=>({kind:'boss',botId,won,checkmate});
 const goalSeed=stage=>({choice:{level:'basic',route:'standard',crelPlayed:true},stage,index:0});
 const resume=stage=>{const f=fixture(src,{seed:goalSeed(stage)});f.$('Open').onclick();f.$('Resume').onclick();return f;};
 test('old secondDone checkpoint leads to third chapter',()=>{const f=resume('secondDone');f.next();assert.equal(f.saved().stage,'third');assert.match(f.$('Chapter').textContent,/탈옥 실패/);f.next();f.next();assert.equal(f.saved().stage,'coach');assert.match(f.$('Text').textContent,/1200/);});
 test('initial 1250 Elo does not complete coach goal',()=>{const f=resume('coach');assert.equal(f.saved().stage,'coach');assert.match(f.$('GoalInfo').textContent,/1250/);assert.equal(f.controller.battleGoal().stage,'coach');});
 test('coach goal launch selects coach and closes dialog',()=>{const f=resume('coach');f.$('GoalLaunch').onclick();assert.equal(f.launched[0],'coach');assert.equal(f.$('Dialog').open,false);});
 test('active match blocks launch',()=>{const f=resume('coach');f.setLaunchAllowed(false);f.$('GoalLaunch').onclick();assert.equal(f.launched.length,0);assert.equal(f.$('Dialog').open,true);});
 test('low score and resignation and regular rating rejected',()=>{const f=resume('coach'),t=f.controller.battleGoal();for(const r of [coachResult(1199),coachResult(1250,false),coachResult(1250,true,'regular'),bossResult()])assert.equal(f.controller.completeBattleGoal(t,r),false);assert.equal(f.saved().stage,'coach');});
 test('1200 completed coach evaluation advances while dialog closed',()=>{const f=resume('coach');f.$('GoalLaunch').onclick();const t=f.controller.battleGoal();assert.equal(f.controller.completeBattleGoal(t,coachResult(1200)).persisted,true);assert.equal(f.saved().stage,'fourth');f.$('Open').onclick();f.$('Resume').onclick();assert.match(f.$('Chapter').textContent,/탈옥, 성공/);assert.equal(f.controller.completeBattleGoal(t,coachResult(1300)),false);});
 test('fourth story reveals Jerry and reaches boss objective',()=>{const f=resume('fourth');for(let i=0;i<5;i++)f.next();assert.match(f.$('Text').textContent,/에일리언의 왕/);f.next();assert.equal(f.saved().stage,'jerry');assert.match(f.$('GoalTitle').textContent,/이로메리스 제리/);f.$('GoalLaunch').onclick();assert.equal(f.launched[0],'jerry');});
 test('wrong bot, loss or non-checkmate cannot clear Jerry',()=>{const f=resume('jerry'),t=f.controller.battleGoal();for(const r of [bossResult('green-core'),bossResult(undefined,false),bossResult(undefined,true,false),coachResult(1300)])assert.equal(f.controller.completeBattleGoal(t,r),false);assert.equal(f.saved().stage,'jerry');});
 test('Jerry checkmate completes fourth chess exactly once',()=>{const f=resume('jerry'),t=f.controller.battleGoal();assert.equal(f.controller.completeBattleGoal(t,bossResult()).persisted,true);assert.equal(f.saved().stage,'fourthDone');assert.match(f.$('Text').textContent,/네 번째 체스 완료/);assert.equal(f.controller.completeBattleGoal(t,bossResult()),false);});
 test('background coach completion save failure can retry without another match',()=>{const f=resume('coach');f.$('GoalLaunch').onclick();const t=f.controller.battleGoal();f.setStoryFail(true);assert.equal(f.controller.completeBattleGoal(t,coachResult()).persisted,false);assert.equal(f.saved().stage,'coach');f.$('Open').onclick();f.$('Resume').onclick();failed(f);assert.match(f.$('Chapter').textContent,/네 번째 체스/);f.setStoryFail(false);f.retry();assert.equal(f.saved().stage,'fourth');cleared(f);});
 test('administrator ticket invalid after role revocation',()=>{const f=resume('coach'),t=f.controller.battleGoal();f.setAdmin(false);assert.equal(f.controller.completeBattleGoal(t,coachResult()),false);f.setAdmin(true);assert.equal(f.controller.completeBattleGoal(t,coachResult()),false);assert.equal(f.saved().stage,'coach');});
 test('new story invalidates old goal ticket',()=>{const f=resume('coach'),t=f.controller.battleGoal();f.start();assert.equal(f.controller.completeBattleGoal(t,coachResult()),false);assert.equal(f.saved().stage,'prologue');});
 test('unwritten advanced route cannot enter new chapters',()=>{const f=resume('coach');for(const stage of ['coach','jerry','fourthDone'])assert.equal(f.core.normalizeStory({choice:{level:'advanced',crelPlayed:true},stage,index:0}).stage,'pending');});
 return {passed:results.length,tests:results};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
