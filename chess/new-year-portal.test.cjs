const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const mod=()=>import('./new-year-portal.js');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
function fixture(initial){
 const nodes={},events={},docEvents={},state={time:initial,user:{id:'a'},admin:false,canEnter:true,timer:null,arrivals:0,lang:'ko'};
 for(const id of ['newYearPortal','newYearPortalTitle','newYearPortalDescription','newYearPortalEnter','newYearPortalNotice','newYearPortalPreview','newYearPortalDialog','newYearPortalDialogTitle','newYearPortalCountLabel','newYearPortalHours','newYearPortalMinutes','newYearPortalSeconds','newYearPortalHourLabel','newYearPortalMinuteLabel','newYearPortalSecondLabel','newYearPortalArrival','newYearPortalLeave','januaryDoomsdayBanner']){
  nodes[id]={hidden:true,open:false,dataset:{},textContent:'',attrs:{},listeners:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(n,f){this.listeners[n]=f},removeEventListener(n){delete this.listeners[n]},showModal(){this.open=true},close(){if(this.open){this.open=false;this.listeners.close?.()}},focus(){this.focused=true}};
 }
 const doc={getElementById:id=>nodes[id],addEventListener:(n,f)=>docEvents[n]=f,removeEventListener:n=>delete docEvents[n]};
 const win={addEventListener:(n,f)=>events[n]=f,removeEventListener:n=>delete events[n]};
 const opts={doc,win,now:()=>state.time,member:()=>state.user,isAdmin:()=>state.admin,languageFor:()=>state.lang,canEnter:()=>state.canEnter,onArrival:()=>state.arrivals++,setTimer:(fn,delay)=>{state.timer={fn,delay};return 1},clearTimer:()=>state.timer=null};
 return {nodes,events,docEvents,state,opts};
}
test('portal is open only the 24 hours of Dec 31 KST',async()=>{
 const {PORTAL_START:s,NEW_YEAR:e,portalMode:m}=await mod();
 assert.equal(s,Date.parse('2026-12-30T15:00:00Z'));assert.equal(e,Date.parse('2026-12-31T15:00:00Z'));
 assert.equal(e-s,86400000);assert.equal(m(s-1),null);assert.equal(m(s-1,true),'preview');assert.equal(m(s),'night');assert.equal(m(e-1),'night');assert.equal(m(e),null);assert.equal(m(e,true),null);
});
test('countdown rounds up to the next second, reaches zero at midnight and never goes negative',async()=>{
 const {PORTAL_START:s,NEW_YEAR:e,remainingToNewYear:r}=await mod();
 assert.deepEqual(r(s),{hours:'24',minutes:'00',seconds:'00',arrived:false});
 assert.deepEqual(r(e-61001),{hours:'00',minutes:'01',seconds:'02',arrived:false});
 assert.equal(r(e-1001).seconds,'02');assert.equal(r(e-1).seconds,'01');
 assert.deepEqual(r(e),{hours:'00',minutes:'00',seconds:'00',arrived:true});assert.deepEqual(r(e+86400000),r(e));
});
test('normal visitor sees the portal only at event start and must enter explicitly',async()=>{
 const {PORTAL_START:s,initNewYearPortal:init}=await mod(),f=fixture(s-10),i=init(f.opts);
 assert.equal(f.nodes.newYearPortal.hidden,true);assert.equal(f.nodes.newYearPortalPreview.hidden,true);assert.equal(i.open(),false);
 f.state.time=s;f.state.timer.fn();assert.equal(f.nodes.newYearPortal.hidden,false);assert.equal(f.nodes.newYearPortalDialog.open,false);
 f.nodes.newYearPortalEnter.onclick();assert.equal(f.nodes.newYearPortalDialog.open,true);assert.equal(f.nodes.newYearPortalHours.textContent,'24');
 i.close();assert.equal(f.nodes.newYearPortalDialog.open,false);assert.equal(f.nodes.newYearPortal.hidden,false);i.destroy();assert.equal(f.state.timer,null);assert.equal(Object.keys(f.events).length,0);
});
test('active match blocks entry without interrupting the game',async()=>{
 const {PORTAL_START:s,initNewYearPortal:init}=await mod(),f=fixture(s),i=init(f.opts);
 f.state.canEnter=false;assert.equal(i.open(),false);assert.equal(f.nodes.newYearPortalDialog.open,false);assert.match(f.nodes.newYearPortalNotice.textContent,/대국/);
 f.state.canEnter=true;assert.equal(i.open(),true);assert.equal(f.nodes.newYearPortalNotice.textContent,'');i.destroy();
});
test('tab suspension and midnight use actual time, arrival fires once and cannot reopen',async()=>{
 const {NEW_YEAR:e,initNewYearPortal:init}=await mod(),f=fixture(e-61001),i=init(f.opts);
 assert.equal(i.open(),true);assert.equal(f.nodes.newYearPortalMinutes.textContent,'01');assert.equal(f.nodes.newYearPortalSeconds.textContent,'02');assert.equal(f.state.timer.delay,1);
 f.state.time=e-1;f.docEvents.visibilitychange();assert.equal(f.nodes.newYearPortalMinutes.textContent,'00');assert.equal(f.nodes.newYearPortalSeconds.textContent,'01');
 f.state.time=e+5000;f.events.focus();assert.equal(f.nodes.newYearPortal.hidden,true);assert.equal(f.nodes.newYearPortalDialog.dataset.state,'arrived');assert.equal(f.nodes.newYearPortalSeconds.textContent,'00');assert.equal(f.state.arrivals,1);i.render();assert.equal(f.state.arrivals,1);
 f.nodes.newYearPortalLeave.onclick();assert.equal(f.nodes.januaryDoomsdayBanner.focused,true);assert.equal(f.nodes.newYearPortalDialog.open,false);assert.equal(i.open(),false);i.destroy();
});
test('preview requires admin status, account change/log out revokes it, and language updates',async()=>{
 const {PORTAL_START:s,initNewYearPortal:init}=await mod(),f=fixture(s-86400000),i=init(f.opts);
 assert.equal(i.togglePreview(),false);f.state.admin=true;f.events['jiho-account-change']();assert.equal(f.nodes.newYearPortalPreview.hidden,false);
 assert.equal(i.togglePreview(),true);assert.equal(f.nodes.newYearPortal.dataset.mode,'preview');assert.equal(i.open(),true);
 f.state.lang='en';f.events['jiho-language-changed']();assert.equal(f.nodes.newYearPortalCountLabel.textContent,'Time until New Year');
 f.state.user={id:'b'};f.events['jiho-account-change']();assert.equal(f.nodes.newYearPortalDialog.open,false);assert.equal(f.nodes.newYearPortal.hidden,true);
 i.togglePreview();f.state.admin=false;assert.equal(i.open(),false);assert.equal(f.nodes.newYearPortal.hidden,true);
 f.state.time=s;f.events.focus();assert.equal(f.nodes.newYearPortal.dataset.mode,'night');assert.equal(f.nodes.newYearPortalPreview.hidden,true);i.destroy();
});
test('portal wiring preserves game data, uses reduced motion, and triggers the existing January theme',()=>{
 const html=read('index.html'),css=read('new-year-portal.css'),js=read('new-year-portal.js');
 assert.match(html,/id="newYearPortal" hidden/);assert.match(html,/id="newYearPortalPreview"[^>]*hidden/);
 assert.match(html,/role="timer"/);assert.match(html,/new-year-portal\.css/);assert.match(html,/onArrival:\(\)=>januaryDoomsdayTheme\?\.render\(\)/);
 assert.match(html,/canEnter:\(\)=>!battle\?\.isActive\(\)/);assert.match(css,/prefers-reduced-motion:reduce/);assert.doesNotMatch(js,/localStorage|sessionStorage|indexedDB/);
});
