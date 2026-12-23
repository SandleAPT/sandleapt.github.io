const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const src=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
const scope=(source,deps,names)=>new Function(...Object.keys(deps),clean(source)+';return {\n'+names.join(',')+'};')(...Object.values(deps));
const STORE='jiho-chess-local-accounts-v1',key=id=>'jiho-chess-purchase-tokens-v1:'+id;
const storyKey=id=>'jiho-story-2027-v1:'+id+':public';
function fixture({users=[{id:'u',name:'Test'}],current='u',walletSeed,seed,auto=false,date='2027-01-01T00:00:00+09:00',busy=false}={}){
 const data=new Map(),listeners=new Map(),timers=[];let fail=false,now=Date.parse(date);
 const localStorage={getItem:k=>data.get(k)??null,setItem(k,v){if(fail&&k.startsWith('jiho-chess-purchase-tokens-v1:'))throw Error('blocked');data.set(k,String(v));},removeItem:k=>data.delete(k)};
 localStorage.setItem(STORE,JSON.stringify({users,current}));
 if(walletSeed)localStorage.setItem(key(current),JSON.stringify(walletSeed));
 if(seed)localStorage.setItem(storyKey(current),JSON.stringify(seed));
 const window={addEventListener(k,f){listeners.set(k,[...(listeners.get(k)||[]),f]);},dispatchEvent(e){for(const f of listeners.get(e.type)||[])f(e);}};
 const event=class {constructor(type){this.type=type;}};
 const wallet=scope(src('purchase-tokens.js'),{localStorage,window,Event:event},['tokenWallet','tokenOwns','grantAchievementToken','redeemPurchaseToken']);
 const account=new Function('localStorage','window','Event',...Object.keys(wallet),clean(src('account.js'))+';return {member,isAdmin,grantStarterToken,purchaseTokenBalance,redeemItemWithToken,hasStockfish,hasPremium,premiumTier,hasJerry,hasScenarioReviewUnlimited,ownsAvatarPack,connectGithubProfile,switchTo(id){state.current=id;changed();}};')(localStorage,window,event,...Object.values(wallet));
 const coreNames=[...src('story-2027-core.js').matchAll(/\bexport\s+(?:const|function)\s+(\w+)/g)].map(m=>m[1]);
 const core=scope(src('story-2027-core.js'),{},coreNames);
 const node=()=>({hidden:false,disabled:false,open:false,style:{},children:[],attrs:{},listeners:{},textContent:'',classList:{remove(){},toggle(){}},
  append(...a){this.children.push(...a);},after(){},replaceChildren(...a){this.children=a;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,f){this.listeners[k]=f;},
  showModal(){this.open=true;},close(){this.open=false;this.listeners.close?.();},reset(){},querySelectorAll(){return [yes,no];}});
 const yes=node(),no=node();yes.value='yes';no.value='no';
 const nodes=Object.fromEntries([...src('index.html').matchAll(/\bid="(story2027[^"]+)"/g)].map(m=>[m[1],node()]));
 const $=id=>nodes['story2027'+id];
 const document={getElementById:id=>nodes[id],createElement:node,createTextNode:t=>t,addEventListener(){}};
 const Chess=new Function(src('chess-lib.js').replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
 const initPrisonerChallenge=()=>({stop(){},getGame(){return null;},start(){}});
 const ui=scope(src('story-2027-ui.js'),{...core,document,window,localStorage,initPrisonerChallenge,setInterval:f=>{timers.push(f);return 1;},clearInterval(){},setTimeout:f=>{timers.push(f);return 1;}},['initStory2027','januaryAutoStory','JANUARY_STORY_END']);
 const controller=ui.initStory2027({isAdmin:account.isAdmin,member:account.member,now:()=>now,Chess,autoLaunch:auto,isAutoBusy:()=>busy,hasStockfish:account.hasStockfish,tokenBalance:account.purchaseTokenBalance,redeemToken:account.redeemItemWithToken,tokenOwns:()=>wallet.tokenOwns(account.member()?.id,'stockfish')});
 function tick(){for(const f of [...timers])f();}
 const saved=()=>JSON.parse(localStorage.getItem(storyKey(account.member()?.id))||'null');
 const start=idx=>{if(!$('Dialog').open)$('Open').onclick();const input=$('Levels').children[idx].children[0];input.checked=true;input.listeners.change();yes.checked=true;yes.listeners.change();$('Form').listeners.submit({preventDefault(){}});};
 const tap=sq=>$('Board').children.find(n=>n.attrs['aria-label'].split(' ')[0]===sq).onclick();
 return {data,account,wallet,core,ui,$,saved,start,tap,tick,controller,setBusy:v=>busy=v,setDate:v=>now=Date.parse(v),setFail:v=>fail=v};
}
test('first login gives exactly one token; reload and account changes cannot grant again',()=>{
 const f=fixture({users:[{id:'u',name:'A'},{id:'v',name:'B'}]});
 f.account.grantStarterToken();f.account.grantStarterToken();assert.equal(f.account.purchaseTokenBalance(),1);
 assert.equal(f.account.redeemItemWithToken('stockfish').ok,true);assert.equal(f.account.purchaseTokenBalance(),0);
 f.account.grantStarterToken();assert.equal(f.account.purchaseTokenBalance(),0);
 f.account.switchTo('v');f.account.grantStarterToken();assert.equal(f.account.purchaseTokenBalance(),1);assert.equal(f.account.hasStockfish(),false);
 f.account.switchTo('u');assert.equal(f.account.purchaseTokenBalance(),0);assert.equal(f.account.hasStockfish(),true);
});
test('existing tokens and old purchases stay intact, no duplicate charge',()=>{
 const f=fixture({users:[{id:'u',name:'Old',stockfishPurchased:true,premium:true,avatarPackPurchased:true,scenarioReviewPurchased:true}],walletSeed:{earned:['old-a','old-b'],spent:['old-a'],entitlements:['scenario','ad-free']}});
 f.account.grantStarterToken();assert.equal(f.account.purchaseTokenBalance(),2);
 for(const p of ['stockfish','premium','scenario','avatarPack','scenarioReview','ad-free'])assert.equal(f.account.redeemItemWithToken(p).ok,false,p);
 assert.equal(f.account.purchaseTokenBalance(),2);assert.equal(f.account.hasStockfish(),true);assert.equal(f.wallet.tokenOwns('u','scenario'),true);
});
test('all former mock products spend tokens and grant correct permissions; upgrades require prior rank',()=>{
 const f=fixture();for(let i=0;i<7;i++)f.wallet.grantAchievementToken('u','earned'+i);
 assert.equal(f.account.redeemItemWithToken('diamond').ok,false);assert.equal(f.account.redeemItemWithToken('platinum').ok,false);assert.equal(f.account.purchaseTokenBalance(),7);
 for(const p of ['avatarPack','scenarioReview','scenario','premium','platinum','diamond','ad-free'])assert.equal(f.account.redeemItemWithToken(p).ok,true,p);
 assert.equal(f.account.premiumTier(),3);assert.equal(f.account.hasJerry(),true);assert.equal(f.account.hasScenarioReviewUnlimited(),true);assert.equal(f.account.ownsAvatarPack(),true);assert.equal(f.account.hasStockfish(),true);
 assert.equal(f.account.purchaseTokenBalance(),1); // existing one-time Diamond reward preserved
 assert.equal(f.account.redeemItemWithToken('diamond').ok,false);
});
test('failed persistence never spends a token or unlocks a product',()=>{
 const f=fixture();f.account.grantStarterToken();f.setFail(true);assert.equal(f.account.redeemItemWithToken('stockfish').ok,false);assert.equal(f.account.purchaseTokenBalance(),1);assert.equal(f.account.hasStockfish(),false);
});
test('January is exactly Korea time; after January no auto-launch, manually still available',()=>{
 const f=fixture({auto:true,date:'2026-12-31T23:59:59+09:00'});f.tick();assert.equal(f.$('Dialog').open,false);
 f.setDate('2027-01-01T00:00:00+09:00');f.tick();assert.equal(f.$('Dialog').open,true);
 f.$('Close').onclick();f.tick();assert.equal(f.$('Dialog').open,false);
 const g=fixture({auto:true,date:'2027-02-01T00:00:00+09:00'});g.tick();assert.equal(g.$('Dialog').open,false);g.$('Open').onclick();assert.equal(g.$('Dialog').open,true);
});
test('safe auto-launch resumes unfinished progress; busy or completed checkpoint does not interrupt',()=>{
 const seed={choice:{level:'basic',crelPlayed:true},stage:'token',index:0};
 const f=fixture({auto:true,busy:true,seed});f.account.grantStarterToken();f.tick();assert.equal(f.$('Dialog').open,false);
 f.setBusy(false);f.tick();assert.equal(f.$('Dialog').open,true);assert.equal(f.$('Token').hidden,false);
 f.$('Redeem').onclick();assert.equal(f.saved().stage,'second');assert.equal(f.account.purchaseTokenBalance(),0);
 f.$('Close').onclick();f.tick();assert.equal(f.$('Dialog').open,false);
 const g=fixture({auto:true,seed:{...seed,stage:'finalComplete'}});g.tick();assert.equal(g.$('Dialog').open,false);
});
test('starter token lesson is reached and consumes one token for all five story difficulty routes',()=>{
 for(let i=0;i<5;i++){
  const f=fixture({auto:true});f.account.grantStarterToken();f.tick();f.start(i);
  for(let j=0;j<3;j++)f.$('Next').onclick();f.tap('e2');f.tap('e4');
  if(i>0&&i<4)for(let j=0;j<3;j++)f.$('Next').onclick();
  assert.equal(f.saved().stage,'token','level '+i);assert.equal(f.account.purchaseTokenBalance(),1);
  f.$('Redeem').onclick();assert.equal(f.account.purchaseTokenBalance(),0);assert.equal(f.saved().stage,i===0||i===4?'routeScene':'second');assert.equal(f.account.hasStockfish(),true);
  f.$('Redeem').onclick();assert.equal(f.account.purchaseTokenBalance(),0);
 }
});
test('UI has no zero-price purchase button and uses viewport-filling dialog',()=>{
 const account=src('account.js'),html=src('index.html'),dragon=src('dragon-rune/index.html');
 assert.doesNotMatch(account,/mockBuy\(|모의 구매|무료 모의/);
 assert.match(html,/#story2027Dialog\{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;border-radius:0/);
 assert.match(html,/autoLaunch:true/);
 assert.match(dragon,/"\.\.\/account.js\?v=dragon-page-20261220":"\.\.\/account.js\?v=20261223-token-shop-member"/);
});
