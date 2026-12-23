// Run: node chess/dino-theme.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
const CODES=['Dino_code/www.gihub.JiHo CHESS WEB/','Dino_code//m.JiHo_Chess_Web'];
const STORE='jiho-chess-local-accounts-v1',APPEAR='jiho-chess-appearance-v2';
const A={id:'local-1760000000000-1',name:'A',premium:false,usedCoupons:['existing']};
const B={id:'local-1760000000001-2',name:'B',premium:false};
const storage=initial=>{const map=new Map(Object.entries(initial));return {map,fail:false,getItem:k=>map.get(k)??null,setItem(k,v){if(this.fail&&k===STORE)throw Error('write blocked');map.set(k,String(v));},removeItem:k=>map.delete(k)};};
function fixture(current=A.id,users=[A,B]){
 const db=storage({[STORE]:JSON.stringify({users,current}),[APPEAR]:JSON.stringify({board:'walnut',pieces:'unicode'}),'other-key':'keep'});
 const win=new EventTarget();
 const legacy=[];
 const src=clean(read('account.js'));
 const api=new Function('localStorage','window','redeemWinterCoachCoupon','redeemGlitchPack','grantAchievementToken','tokenOwns',
 src+';return {member,hasDinoTheme,redeemGameCoupon,isAdmin,switchTo(id){state.current=id;changed();}};')(
 db,win,(id,code)=>{legacy.push([id,code]);return {ok:true,kind:'winter'}},
 id=>{legacy.push([id,'glitch']);return {ok:true,kind:'glitch'}},
 (id,key)=>{legacy.push([id,key]);return true;},()=>false);
 return {db,win,api,legacy};
}
let count=0;const test=(n,fn)=>{fn();count++;console.log('PASS',n)};
for(const [i,code] of CODES.entries())test('exact alias '+(i+1)+' grants the same persistent reward once',()=>{
 const {db,api}=fixture(),before=api.member().usedCoupons.slice();
 assert.equal(api.hasDinoTheme(),false);
 assert.deepEqual(api.redeemGameCoupon(code).kind,'dino-theme');
 assert.equal(api.hasDinoTheme(),true);
 assert.deepEqual(api.member().usedCoupons,[...before,'dino-theme']);
 assert.deepEqual(JSON.parse(db.getItem(STORE)).users[0].usedCoupons,[...before,'dino-theme']);
 assert.equal(db.getItem('other-key'),'keep');
 const reloaded=fixture(A.id,JSON.parse(db.getItem(STORE)).users);assert.equal(reloaded.api.hasDinoTheme(),true);
 assert.equal(api.redeemGameCoupon(code).ok,false);
 assert.equal(api.redeemGameCoupon(CODES[1-i]).ok,false);
 assert.equal(api.member().usedCoupons.filter(x=>x==='dino-theme').length,1);
});
test('space, spelling, trailing slash and case are literal; surrounding whitespace trimmed',()=>{
 const {api}=fixture();
 for(const wrong of [CODES[0].replace('gihub','github'),CODES[0].slice(0,-1),CODES[0].replace(' CHESS','_CHESS'),CODES[1].toLowerCase(),CODES[1].replace('//','/')])assert.equal(api.redeemGameCoupon(wrong).ok,false);
 assert.equal(api.hasDinoTheme(),false);assert.equal(api.redeemGameCoupon(' '+CODES[0]+' ').ok,true);
});
test('guest cannot redeem and different accounts redeem independently',()=>{
 const {api}=fixture(null);assert.equal(api.redeemGameCoupon(CODES[0]).ok,false);
 api.switchTo(A.id);assert.equal(api.redeemGameCoupon(CODES[0]).ok,true);
 api.switchTo(B.id);assert.equal(api.hasDinoTheme(),false);assert.equal(api.redeemGameCoupon(CODES[1]).ok,true);
 api.switchTo(A.id);assert.equal(api.hasDinoTheme(),true);
});
test('failed save rolls back both missing and existing usedCoupons and remains retryable',()=>{
 for(const id of [A.id,B.id]){
  const {db,api}=fixture(id),before=JSON.stringify(api.member());db.fail=true;
  assert.equal(api.redeemGameCoupon(CODES[0]).ok,false);assert.equal(api.hasDinoTheme(),false);
  assert.equal(JSON.stringify(api.member()),before);
  db.fail=false;assert.equal(api.redeemGameCoupon(CODES[0]).ok,true);
 }
});
test('existing winter, glitch and token routes are unchanged',()=>{
 const {api,legacy}=fixture();
 assert.equal(api.redeemGameCoupon('Event.com12_2026').kind,'winter');
 assert.equal(api.redeemGameCoupon('GodMyGL').kind,'glitch');
 assert.equal(api.redeemGameCoupon('CP2026').kind,'token');
 assert.deepEqual(legacy,[[A.id,'Event.com12_2026'],[A.id,'glitch'],[A.id,'coupon:CP2026']]);
 assert.equal(api.hasDinoTheme(),false);
});
test('coupon data remains covered by the existing account backup allowlists',()=>{
 assert.match(read('cloud-save.js'),/PROFILE_FIELDS=\[[^\]]*'usedCoupons'/);
 assert.match(read('account.js'),/const allowed=\[[^\]]*'usedCoupons'/);
});
function appearanceFixture(f){
 const elements=[];
 const node=tag=>({tag,children:[],dataset:{},style:{setProperty(){}},attrs:{},textContent:'',className:'',
 classList:{toggle(){}},append(...n){this.children.push(...n)},prepend(...n){this.children.unshift(...n)},
 setAttribute(k,v){this.attrs[k]=v},querySelector(){return this.label||null}});
 const doc={head:node('head'),body:node('body'),documentElement:node('html'),createElement:node,querySelectorAll:()=>elements};
 const api=new Function('member','isAdmin','hasDinoTheme','getGlitchEntitlement','localStorage','document','window',clean(read('appearance.js'))+';return {BOARD_THEMES,PIECE_THEMES,setAppearance,getAppearance,pieceImageUrl,makePiece,syncGlitchChoiceLocks};')(
 f.api.member,f.api.isAdmin,f.api.hasDinoTheme,()=>({pack:false}),f.db,doc,f.win);
 const tile=(part,id)=>{const n=node('button');n.dataset={themePart:part,themeId:id,themeName:id};n.label=node('span');elements.push(n);return n};
 return {api,doc,tile};
}
test('locked selection is denied; unlock updates both tiles and equips only on selection',()=>{
 const f=fixture(),{api,doc,tile}=appearanceFixture(f),board=tile('board','dino'),pieces=tile('pieces','dino');
 api.syncGlitchChoiceLocks();assert.equal(board.disabled,true);assert.equal(pieces.disabled,true);
 assert.equal(api.setAppearance('board','dino'),false);assert.equal(api.setAppearance('pieces','dino'),false);
 assert.equal(doc.body.dataset.chessBoardTheme,'walnut');
 assert.equal(f.api.redeemGameCoupon(CODES[0]).ok,true);assert.equal(board.disabled,false);assert.equal(pieces.disabled,false);
 assert.equal(doc.body.dataset.chessBoardTheme,'walnut');assert.equal(api.setAppearance('board','dino'),true);assert.equal(api.setAppearance('pieces','dino'),true);
 assert.equal(doc.body.dataset.chessBoardTheme,'dino');assert.equal(doc.body.dataset.chessPieceTheme,'dino');
 assert.equal(api.pieceImageUrl({color:'w',type:'k'}),null);
 assert.equal(api.makePiece({color:'w',type:'k'},'♔').textContent,'♔');
 assert.deepEqual(JSON.parse(f.db.getItem(APPEAR)),{board:'dino',pieces:'dino'});
});
test('reload retains entitlement and guest/another account falls back without discarding preference',()=>{
 const f=fixture();f.api.redeemGameCoupon(CODES[0]);const first=appearanceFixture(f);first.api.setAppearance('board','dino');first.api.setAppearance('pieces','dino');
 const {api,doc,tile}=appearanceFixture(f);const board=tile('board','dino');assert.equal(doc.body.dataset.chessBoardTheme,'dino');
 f.api.switchTo(B.id);assert.equal(doc.body.dataset.chessBoardTheme,'classic');assert.equal(doc.body.dataset.chessPieceTheme,'unicode');assert.equal(board.disabled,true);
 assert.equal(api.pieceImageUrl({color:'b',type:'q'}),null);
 assert.deepEqual(JSON.parse(f.db.getItem(APPEAR)),{board:'dino',pieces:'dino'});
 f.api.switchTo(null);assert.equal(doc.body.dataset.chessBoardTheme,'classic');
 f.api.switchTo(A.id);assert.equal(doc.body.dataset.chessBoardTheme,'dino');assert.equal(board.disabled,false);
});
test('ordinary palettes and remote sets still work; dino styles scoped and local',()=>{
 const f=fixture(),{api,doc}=appearanceFixture(f);
 assert.equal(api.setAppearance('board','ocean'),true);assert.equal(doc.body.dataset.chessBoardTheme,'ocean');
 assert.equal(api.setAppearance('pieces','chessnut'),true);assert.match(api.pieceImageUrl({color:'b',type:'q'}),/chessnut\/bQ\.svg$/);
 assert.equal(api.setAppearance('pieces','glitch'),false);
 for(const id of ['board','piece'])assert.match(read('appearance.js'),new RegExp('data-chess-'+id+'-theme="dino"'));
 assert.match(read('appearance.js'),/data-chess-board-theme="dino"\]\.jiho-glitch-pack/);assert.match(read('appearance.js'),/not\(\.jiho-glitch-temporary\)/);assert.match(read('appearance.js'),/공룡 보드/);
});
test('both exact strings fit the actual coupon input and main imports one current account module',()=>{
 const limit=Number(read('coupon-ui.js').match(/id="couponInputCode" maxlength="(\d+)"/)[1]);for(const code of CODES)assert.ok(code.length<=limit);
 const html=read('index.html'),map=JSON.parse(html.match(/<script type="importmap">\s*(.*?)\s*<\/script>/s)[1]).imports;
 for(const alias of ['./account.js','./account.js?v=account-cloudsave-20261203-5','./account.js?v=account-full-language-20261203-6'])assert.equal(map[alias],'./account.js?v=20261223-token-shop-member');
 assert.match(html,/appearance\.js\?v=20261223-dino/);
});
console.log(count+' dinosaur coupon/theme checks passed');
