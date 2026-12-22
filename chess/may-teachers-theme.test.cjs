// Run: node chess/may-teachers-theme.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const {MAY_START,MAY_END,mayEarlyMember,mayThemeMode,initMayTeachersTheme}=await import(pathToFileURL(path.join(__dirname,'may-teachers-theme.js')).href);
 const pre={id:'local-'+(MAY_START-1)+'-123'},late={id:'local-'+MAY_START+'-123'},github={id:'github-42'},admin={id:'jiho-premium-admin-local'};
 const STORE='jiho-chess-local-accounts-v1',KEY='jiho-may-early-member-v1:';
 const makeStorage=()=>{const map=new Map();return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};};
 const storage=makeStorage(),mode=(user,now,extra={})=>mayThemeMode(user,{now,storage,...extra});
 let count=0;const test=(name,fn)=>{fn();count++;console.log('PASS',name)};
 test('KST exact May start and June end',()=>{
  assert.equal(new Date(MAY_START).toISOString(),'2027-04-30T15:00:00.000Z');
  assert.equal(new Date(MAY_END).toISOString(),'2027-05-31T15:00:00.000Z');
  assert.equal(mode(pre,MAY_START-1),null);assert.equal(mode(pre,MAY_START),'season');
  assert.equal(mode(pre,MAY_END-1),'season');assert.equal(mode(pre,MAY_END),null);
 });
 test('signup cutoff strict and guest excluded',()=>{
  assert.equal(mayEarlyMember(pre,storage),true);assert.equal(mayEarlyMember(late,storage),false);
  assert.equal(mode(late,MAY_START),null);assert.equal(mode(null,MAY_START),null);
  assert.equal(mode({id:'local-foo-3'},MAY_START),null);assert.equal(mode(admin,MAY_START),null);
 });
 test('GitHub membership requires a pre-May local observation',()=>{
  assert.equal(mode(github,MAY_START),null);storage.setItem(KEY+github.id,'1');
  assert.equal(mode(github,MAY_START),'season');assert.equal(mode(github,MAY_START-1),null);
  assert.equal(mode({id:'github-43'},MAY_START),null);assert.equal(mayEarlyMember(github,{getItem(){throw Error('denied')}}),false);
 });
 test('admin preview only and never counts as actual season',()=>{
  assert.equal(mode(pre,MAY_START-1,{preview:true}),null);
  assert.equal(mode(null,MAY_START-1,{admin:true,preview:true}),null);
  assert.equal(mode(admin,MAY_START-1,{admin:true,preview:true}),'preview');
  assert.equal(mode(admin,MAY_START,{admin:true,preview:false}),null);
 });
 const account=fs.readFileSync(path.join(__dirname,'account.js'),'utf8');
 // Use the actual account initialization and connect function with fake storage.
 function accountFixture(now,initial){
  const db=makeStorage();db.setItem(STORE,JSON.stringify({users:initial,current:null}));
  class Clock extends Date{static now(){return now;}}
  const prefix=account.slice(account.indexOf("const STORE="),account.indexOf('export const premiumTier=')).replace(/\bexport /g,'');
  const connect=account.slice(account.indexOf('function connectGithubProfile('),account.indexOf('function guestClose('));
  const api=new Function('localStorage','Date','window','Event',prefix+connect+';return {connectGithubProfile,member};')(db,Clock,{dispatchEvent(){}},Event);
  return {db,api};
 }
 test('old local GitHub profile recorded before May without changing account record',()=>{
  const old=[{id:'github-1',name:'old',premium:false},{id:pre.id,name:'local'}];
  const {db}=accountFixture(MAY_START-1,old);
  assert.equal(db.getItem(KEY+'github-1'),'1');
  assert.equal(db.getItem(KEY+pre.id),null);
  assert.deepEqual(JSON.parse(db.getItem(STORE)),{users:old,current:null});
 });
 test('actual first GitHub signin before cutoff is eligible, at cutoff is not',()=>{
  const early=accountFixture(MAY_START-1,[]);early.api.connectGithubProfile({id:2,login:'one'});
  assert.equal(early.db.getItem(KEY+'github-2'),'1');
  const after=accountFixture(MAY_START,[]);after.api.connectGithubProfile({id:2,login:'one'});
  assert.equal(after.db.getItem(KEY+'github-2'),null);
 });
 test('unverified legacy GitHub profile discovered after cutoff is not falsely eligible',()=>{
  const {db}=accountFixture(MAY_START+1,[{id:'github-9',name:'unknown'}]);
  assert.equal(db.getItem(KEY+'github-9'),null);
 });
 const element=()=>({hidden:true,textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v;}});
 const ids=Object.fromEntries(['mayTeachersPreview','mayTeachersBanner','mayTeachersTitle','mayTeachersThanks','mayTeachersExit'].map(id=>[id,element()]));
 const doc=new EventTarget();doc.documentElement={dataset:{}};doc.getElementById=id=>ids[id];
 global.document=doc;global.window=new EventTarget();
 let active=admin,authorized=true,time=MAY_START-1,lang='ko';
 const changed=[];
 const controller=initMayTeachersTheme({member:()=>active,isAdmin:()=>authorized,languageFor:()=>lang,now:()=>time,storage,onChange:m=>changed.push(m)});
 const root=doc.documentElement.dataset,button=ids.mayTeachersPreview,banner=ids.mayTeachersBanner,exit=ids.mayTeachersExit;
 test('admin button visible, normal design until explicit preview',()=>{
  assert.equal(button.hidden,false);assert.equal(banner.hidden,true);assert.equal(root.mayTeachersTheme,undefined);
  button.onclick();assert.equal(root.mayTeachersTheme,'preview');assert.equal(banner.hidden,false);assert.equal(exit.hidden,false);assert.equal(button.attrs['aria-pressed'],'true');
 });
 test('exit preview restores normal design without storage mutation',()=>{
  const before=[...storage.map];exit.onclick();assert.equal(root.mayTeachersTheme,undefined);assert.equal(banner.hidden,true);assert.deepEqual([...storage.map],before);
 });
 test('account switch or admin revocation disables preview immediately',()=>{
  controller.toggle();active=pre;authorized=false;window.dispatchEvent(new Event('jiho-account-change'));
  assert.equal(root.mayTeachersTheme,undefined);assert.equal(button.hidden,true);assert.equal(controller.toggle(),false);
  active=admin;authorized=true;controller.render();controller.toggle();authorized=false;controller.render();assert.equal(root.mayTeachersTheme,undefined);
 });
 test('automatic boundary refresh, eligibility and custom locale',()=>{
  active=pre;time=MAY_START;lang='en';window.dispatchEvent(new Event('focus'));
  assert.equal(root.mayTeachersTheme,'season');assert.equal(button.hidden,true);assert.equal(exit.hidden,true);assert.match(ids.mayTeachersTitle.textContent,/Teacher/);
  const n=changed.length;controller.render();assert.equal(changed.length,n);
  active=late;window.dispatchEvent(new Event('jiho-account-change'));assert.equal(root.mayTeachersTheme,undefined);
  active=pre;controller.render();time=MAY_END;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(root.mayTeachersTheme,undefined);
 });
 controller.destroy();
 test('markup and cache keys are safe by default',()=>{
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  assert.match(html,/<button[^>]+id="mayTeachersPreview"[^>]+hidden/);
  assert.match(html,/<section[^>]+id="mayTeachersBanner"[^>]+hidden/);
  assert.match(html,/initMayTeachersTheme\(\{member,isAdmin:accountIsAdmin,languageFor\}\)/);
  assert.match(html,/may-teachers-theme\.css\?v=20261222-teachers/);
  assert.match(html,/may-teachers-theme\.js\?v=20261222-teachers/);
  const map=JSON.parse(html.match(/<script type="importmap">\s*(.*?)\s*<\/script>/s)[1]).imports;
  for(const alias of ['./account.js','./account.js?v=account-cloudsave-20261203-5','./account.js?v=account-full-language-20261203-6'])assert.equal(map[alias],'./account.js?v=20261222-may-member');
 });
 console.log(count+' May theme checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
