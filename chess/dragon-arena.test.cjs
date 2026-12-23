// node chess/dragon-arena.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const rules=await import('./dragon-rules.js'),store=await import('./dragon-store.js');
 const {CORE,DEFAULTS,COLORS,ICONS,STUDIO_PRODUCT,createGame,defaultLineup,validatePiece,legalMoves,movesFrom,playMove,chooseAI,rune}=rules;
 const map=new Map(),storage={map,getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v))};
 const testWallet=new Function('localStorage','window','Event',fs.readFileSync(path.join(__dirname,'purchase-tokens.js'),'utf8').replace(/\bexport /g,'')+';return {tokenWallet,tokenOwns,redeemPurchaseToken,grantAchievementToken};')(storage,{dispatchEvent(){}},class{});
 const custom=(extra={})=>({id:'custom-test',name:'별',icon:ICONS[0],color:COLORS[0],jump:false,moves:[{x:0,y:-2,mode:'both'}],...extra});
 const openBoard=(cols=3)=>{const s=createGame(cols);s.board.fill(null);s.repetitions={};return s;};
 const put=(s,x,y,side,def)=>{s.board[y*s.cols+x]={side,def};};
 let count=0;function test(name,fn){fn();count++;console.log('PASS',name);}
 test('both dimensions, equal rotated setup, core plus original pieces',()=>{
  for(const cols of [3,4]){
   const s=createGame(cols);assert.equal(s.board.length,cols*4);assert.equal(s.board.filter(p=>p?.side===0).length,cols);assert.equal(s.board.filter(p=>p?.side===1).length,cols);
   for(let i=0;i<cols;i++)assert.equal(s.board[i].def.id,s.board[cols*4-1-i].def.id);
   assert.ok(legalMoves(s).length>0);assert.equal(s.board.filter(p=>p?.def.id==='core').length,2);
  }
  assert.throws(()=>createGame(5));assert.throws(()=>createGame(3,['core','lance']));
 });
 test('side rotation includes custom movement and rule snapshot',()=>{
  const p=custom(),s=createGame(3,[p.id,'orbit'],[p]);p.moves[0].y=-1;
  assert.ok(movesFrom(s,9).some(m=>m.to===3));assert.ok(movesFrom(s,2,1).some(m=>m.to===8));
  assert.equal(s.board[9].def.moves[0].y,-2);assert.equal(s.board[2].def.moves[0].y,-2);
 });
 test('blocked two-square slide versus jumping, friendly occupation',()=>{
  const s=openBoard();put(s,0,3,0,custom());put(s,0,2,0,CORE);assert.deepEqual(movesFrom(s,9),[]);
  s.board[9].def=custom({jump:true});assert.deepEqual(movesFrom(s,9),[{from:9,to:3}]);
  put(s,0,1,0,DEFAULTS[0]);assert.deepEqual(movesFrom(s,9),[]);
 });
 test('move-only and capture-only respected',()=>{
  const s=openBoard();put(s,1,3,0,custom({moves:[{x:0,y:-1,mode:'capture'},{x:1,y:-1,mode:'move'}]}));
  assert.deepEqual(movesFrom(s,10),[{from:10,to:8}]);put(s,1,2,1,DEFAULTS[0]);put(s,2,2,1,CORE);assert.deepEqual(movesFrom(s,10),[{from:10,to:7}]);
 });
 test('illegal move rejected without mutation; legal capture is permanent',()=>{
  const s=openBoard();put(s,1,3,0,CORE);put(s,1,2,1,DEFAULTS[0]);put(s,2,0,1,CORE);
  const prior=JSON.stringify(s);assert.equal(playMove(s,{from:10,to:0}),null);assert.equal(JSON.stringify(s),prior);
  const n=playMove(s,{from:10,to:7});assert.equal(n.board[7].side,0);assert.equal(n.board[10],null);assert.equal(n.turn,1);assert.equal(s.board[7].side,1);
 });
 test('capture core immediately wins and blocks further play',()=>{
  const s=openBoard();put(s,1,1,1,CORE);put(s,1,2,0,CORE);
  const n=playMove(s,{from:7,to:4});assert.equal(n.result.winner,0);assert.deepEqual(legalMoves(n),[]);assert.equal(playMove(n,{from:4,to:1}),null);
 });
 test('three rune points win, core cannot score',()=>{
  const s=openBoard();put(s,1,3,0,DEFAULTS[0]);put(s,0,3,0,CORE);put(s,2,0,1,CORE);s.score=[2,0];
  assert.equal(rune(3,7),true);assert.equal(rune(3,6),false);
  const n=playMove(s,{from:10,to:7});assert.equal(n.score[0],3);assert.equal(n.result.winner,0);
  put(s,1,3,0,CORE);assert.equal(playMove(s,{from:10,to:7}).score[0],2);
 });
 test('100 turn draw, repetition draw, immobility loss',()=>{
  const s=openBoard();put(s,0,3,0,CORE);put(s,2,0,1,CORE);s.ply=99;
  assert.equal(playMove(s,{from:9,to:6}).result.winner,null);
  s.ply=0;const next=playMove(s,{from:9,to:6});s.repetitions={[rules.positionKey(next)]:2};
  assert.match(playMove(s,{from:9,to:6}).result.reason,/반복/);
  s.repetitions={};s.board[2]=null;assert.equal(playMove(s,{from:9,to:6}).result.winner,0);
 });
 test('AI chooses legal moves for every difficulty and captures immediate victory',()=>{
  for(const cols of [3,4])for(const d of ['easy','normal','hard']){
   let s=createGame(cols);s=playMove(s,legalMoves(s)[0]);
   const m=chooseAI(s,d,()=>0.2);assert.ok(legalMoves(s).some(v=>v.from===m.from&&v.to===m.to));assert.ok(playMove(s,m));
  }
  const s=openBoard();s.turn=1;put(s,1,1,1,CORE);put(s,1,2,0,CORE);assert.equal(playMove(s,chooseAI(s,'hard')).result.winner,1);
 });
 test('custom inputs validated; impossible/out-of-range/duplicate offsets rejected',()=>{
  assert.ok(validatePiece(custom()));for(const p of [custom({name:'<x>'}),custom({moves:[]}),custom({moves:[{x:0,y:0,mode:'both'}]}),custom({moves:[{x:3,y:0,mode:'both'}]}),custom({moves:[...custom().moves,...custom().moves]}),custom({moves:[{x:1,y:0,mode:'invalid'}]}),custom({color:'red;'}),custom({id:'core'})])assert.equal(validatePiece(p),null);
 });
 test('saved design persists by account, stale revision and corrupt or full storage not overwritten',()=>{
  const p=custom();assert.ok(store.saveDesign('u',p,0,storage).ok);assert.deepEqual(store.readDesigns('u',storage).pieces,[p]);assert.deepEqual(store.readDesigns('v',storage).pieces,[]);
  const key=store.DESIGN_PREFIX+'u',raw=storage.getItem(key);
  assert.equal(store.saveDesign('u',custom({name:'수정'}),0,storage).ok,false);assert.equal(storage.getItem(key),raw);
  assert.equal(store.saveDesign('u',p,1,{...storage,setItem(){throw Error('full');}}).ok,false);assert.equal(storage.getItem(key),raw);
  storage.setItem(store.DESIGN_PREFIX+'bad','bad');assert.equal(store.saveDesign('bad',p,0,storage).ok,false);assert.equal(storage.getItem(store.DESIGN_PREFIX+'bad'),'bad');
 });
 test('token purchase once, preserves previous products and unknown future entitlements',()=>{
  const key='jiho-chess-purchase-tokens-v1:u';storage.setItem(key,JSON.stringify({earned:['a','b','c'],spent:['a'],entitlements:['stockfish','future-product']}));
  assert.equal(testWallet.tokenWallet('u').balance,2);assert.ok(testWallet.redeemPurchaseToken('u',STUDIO_PRODUCT).ok);
  assert.equal(testWallet.tokenWallet('u').balance,1);assert.ok(testWallet.tokenOwns('u',STUDIO_PRODUCT));assert.ok(testWallet.tokenOwns('u','stockfish'));assert.ok(!testWallet.tokenOwns('v',STUDIO_PRODUCT));
  assert.equal(testWallet.redeemPurchaseToken('u',STUDIO_PRODUCT).ok,false);assert.equal(testWallet.tokenWallet('u').balance,1);
  assert.deepEqual(JSON.parse(storage.getItem(key)).entitlements,['stockfish','future-product',STUDIO_PRODUCT]);
  assert.equal(testWallet.redeemPurchaseToken('v',STUDIO_PRODUCT).ok,false);
  // Old tab rewrites the wallet with its historical product filter.
  const legacy=JSON.parse(storage.getItem(key));legacy.entitlements=['stockfish'];storage.setItem(key,JSON.stringify(legacy));
  assert.ok(testWallet.tokenOwns('u',STUDIO_PRODUCT));assert.equal(testWallet.redeemPurchaseToken('u',STUDIO_PRODUCT).ok,false);assert.equal(testWallet.tokenWallet('u').balance,1);
  // Receipt alone must not unlock a reset/empty wallet.
  storage.setItem(key,JSON.stringify({earned:[],spent:[],entitlements:[]}));assert.equal(testWallet.tokenOwns('u',STUDIO_PRODUCT),false);
 });
 test('existing account token redemption allows the new entitlement without changing other purchases',()=>{
  storage.setItem('jiho-chess-local-accounts-v1',JSON.stringify({current:'account-u',users:[{id:'account-u',name:'Test'}]}));
  const key='jiho-chess-purchase-tokens-v1:account-u';storage.setItem(key,JSON.stringify({earned:['a','b'],spent:['a'],entitlements:['scenario']}));
  const win={dispatchEvent(){}};
  const mod=new Function('localStorage','window','Event',...Object.keys(testWallet),fs.readFileSync(path.join(__dirname,'account.js'),'utf8').replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'')+';return {member,redeemItemWithToken};')(storage,win,class{},...Object.values(testWallet));
  assert.equal(mod.member().id,'account-u');assert.equal(mod.redeemItemWithToken(STUDIO_PRODUCT).ok,true);
  assert.ok(testWallet.tokenOwns('account-u','scenario'));assert.ok(testWallet.tokenOwns('account-u',STUDIO_PRODUCT));assert.equal(testWallet.tokenWallet('account-u').balance,0);
  assert.equal(mod.redeemItemWithToken(STUDIO_PRODUCT).ok,false);
 });
 test('main, scenario and standalone use same wallet; arena opens as a separate page',()=>{
  for(const name of ['index.html','scenario.html'])assert.match(fs.readFileSync(path.join(__dirname,name),'utf8'),/"\.\/purchase-tokens\.js":"\.\/purchase-tokens\.js\?v=20261223-token-shop"/);
  assert.match(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),/id="dragonArenaOpen" href="\.\/dragon-rune\/"/);
  assert.match(fs.readFileSync(path.join(__dirname,'dragon-rune/index.html'),'utf8'),/"\.\.\/purchase-tokens\.js":"\.\.\/purchase-tokens\.js\?v=20261223-token-shop"/);
  assert.match(fs.readFileSync(path.join(__dirname,'dragon-rune/page.js'),'utf8'),/import .*from '\.\.\/dragon-arena\.js\?v=20261220-info'/);
 });
 console.log(count+' Dragon Rune checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
