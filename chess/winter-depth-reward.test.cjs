// Run: node chess/winter-depth-reward.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const names=['account.js','winter-event.js','index.html','scenario.html'];
const clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
function run(src){
 const results=[];const test=(n,fn)=>{fn();results.push(n);};
 const storage=new Map(),events=[];
 const localStorage={getItem:k=>storage.get(k)??null,setItem(k,v){if(fail&&k.startsWith('jiho-winter-event-v1:'))throw Error('quota');storage.set(k,String(v));},removeItem:k=>storage.delete(k)};
 let fail=false;
 const window={dispatchEvent:e=>events.push(e.type)};
 const Event=function(type){this.type=type;};
 let clock='2026-12-09T12:00:00+09:00';
 class FakeDate extends Date{constructor(...args){super(...(args.length?args:[clock]));}}
 const winter=new Function('localStorage','window','Event','Date',clean(src['winter-event.js'])+';return {getWinterProgress,winterCraft,winterEventOpen};')(localStorage,window,Event,FakeDate);
 const user=(id,props={})=>({id,...props});
 const seed=(id,props={})=>storage.set('jiho-winter-event-v1:'+id,JSON.stringify(props));
 function account(u,admin=false){
  storage.set('jiho-chess-local-accounts-v1',JSON.stringify({users:u?[u]:[],current:u?.id||null}));
  if(admin)storage.set('jiho-admin-mode-session','yes');else storage.delete('jiho-admin-mode-session');
  return new Function('localStorage','window','Event','getWinterProgress','tokenOwns',clean(src['account.js'])+';return {hasWinterCoachUpgrade,maxAnalysisDepth,availableAnalysisDepths,premiumTier,hasPostgameRvcUnlimited,hasJerry,hasStockfish};')(localStorage,window,Event,winter.getWinterProgress,()=>false);
 }
 test('guest and uncleared member stay depth six',()=>{assert.equal(account(null).maxAnalysisDepth(),6);assert.equal(account(user('fresh')).maxAnalysisDepth(),6);});
 test('partial event progress gives no reward',()=>{seed('partial',{coachFed:true,bread:1,redBean:1});assert.equal(account(user('partial')).hasWinterCoachUpgrade(),false);});
 test('real bun crafting unlocks depth ten immediately',()=>{seed('winner',{coachFed:true,bread:1,redBean:1});const a=account(user('winner'));assert.equal(a.maxAnalysisDepth(),6);assert.equal(winter.winterCraft('winner','bun').ok,true);assert.equal(a.hasWinterCoachUpgrade(),true);assert.equal(a.maxAnalysisDepth(),10);assert.equal(JSON.stringify(a.availableAnalysisDepths()),'[6,8,10]');assert.ok(events.includes('jiho-winter-event-updated'));});
 test('old completed event remains rewarded after December',()=>{seed('old',{completed:true,completedAt:'2026-12-03'});clock='2027-02-01';assert.equal(winter.winterEventOpen(),false);assert.equal(account(user('old')).maxAnalysisDepth(),10);clock='2026-12-09T12:00:00+09:00';});
 test('reward is account specific',()=>{assert.equal(account(user('winner')).maxAnalysisDepth(),10);assert.equal(account(user('other')).maxAnalysisDepth(),6);assert.equal(account(null).hasWinterCoachUpgrade(),false);});
 test('save failure cannot unlock reward',()=>{seed('failed',{coachFed:true,bread:1,redBean:1});const a=account(user('failed'));fail=true;assert.equal(winter.winterCraft('failed','bun').ok,false);fail=false;assert.equal(a.maxAnalysisDepth(),6);});
 test('premium reward raises eight to ten but higher tiers never lose depth',()=>{for(const [id,props,admin,depth] of [['p',{premium:true},false,10],['pp',{platinumPremium:true},false,12],['d',{diamondPremium:true},false,15],['a',{},true,20]]){seed(id,{completed:true});assert.equal(account(user(id,props),admin).maxAnalysisDepth(),depth);}});
 test('depth reward does not grant paid entitlements or change tier',()=>{const a=account(user('winner'));assert.equal(a.premiumTier(),0);assert.equal(a.hasPostgameRvcUnlimited(),false);assert.equal(a.hasJerry(),false);assert.equal(a.hasStockfish(),false);});
 test('UI unlocks event coach only outside live matches',()=>{const h=src['index.html'];assert.ok(h.includes("const coachVisible=!battle?.isActive()&&((accountIsAdmin()&&tools.coach)||(reward&&winterCoachEnabled))"));assert.ok(h.includes("if(!hasWinterCoachUpgrade()||battle?.isActive())return;"));assert.ok(h.includes("if(coachMove&&[coachMove.slice(0,2),coachMove.slice(2,4)].includes(sq))"));});
 test('event refresh applies analysis immediately and default depth is at least ten',()=>{const h=src['index.html'];assert.ok(h.includes("if(rewardKey)requested=Math.max(requested,10)"));assert.ok(h.includes("window.addEventListener('jiho-winter-event-updated',()=>{renderWinterEvent();applyAnalysisLevel();})"));assert.ok(h.includes('const rvcAllowed=()=>ongoingBattle()?accountIsAdmin()'));});
 test('both pages use a consistent updated account and event module',()=>{for(const p of ['index.html','scenario.html']){const h=src[p];assert.ok(h.includes('"./account.js":"./account.js?v=winter-coach-depth-20261209"'));assert.ok(h.includes('"./winter-event.js":"./winter-event.js?v=depth-reward-20261209"'));}});
 return {passed:results.length,tests:results};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
