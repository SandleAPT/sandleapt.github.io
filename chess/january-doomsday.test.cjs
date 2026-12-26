const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,read=n=>fs.readFileSync(path.join(root,n),'utf8');
const mod=()=>import('./january-doomsday.js');
const time=s=>Date.parse(s);
function fixture(initial){
 const nodes={},events={},docEvents={},state={now:initial,user:{id:'local-1'},admin:false,timer:null,lang:'ko'};
 for(const id of ['januaryDoomsdayBanner','januaryDoomsdayPreview','januaryDoomsdayStatus'])nodes[id]={hidden:true,textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v}};
 const doc={documentElement:{dataset:{}},getElementById:id=>nodes[id],addEventListener:(n,f)=>docEvents[n]=f,removeEventListener:n=>delete docEvents[n]};
 const win={addEventListener:(n,f)=>events[n]=f,removeEventListener:n=>delete events[n]};
 const opts={doc,win,now:()=>state.now,member:()=>state.user,isAdmin:()=>state.admin,languageFor:()=>state.lang,
 setTimer:(fn,delay)=>{state.timer={fn,delay};return 1},clearTimer:()=>state.timer=null};
 return {nodes,doc,win,events,docEvents,state,opts};
}
test('January switches on and off at exactly 00:00 Korea time, 2027 only',async()=>{
 const {JANUARY_DOOMSDAY_START:start,JANUARY_DOOMSDAY_END:end,januaryDoomsdayMode:mode}=await mod();
 assert.equal(start,time('2026-12-31T15:00:00Z'));assert.equal(end,time('2027-01-31T15:00:00Z'));
 assert.equal(mode(start-1),null);assert.equal(mode(start),'season');assert.equal(mode(end-1),'season');assert.equal(mode(end),null);
 assert.equal(mode(time('2028-01-01T00:00:00+09:00')),null);
});
test('open tab transitions exactly at both boundaries and automatically restores normal style',async()=>{
 const {JANUARY_DOOMSDAY_START:start,JANUARY_DOOMSDAY_END:end,initJanuaryDoomsdayTheme:init}=await mod(),f=fixture(start-200);
 const instance=init(f.opts);assert.equal(f.doc.documentElement.dataset.januaryDoomsday,undefined);assert.equal(f.state.timer.delay,200);
 f.state.now=start;f.state.timer.fn();assert.equal(f.doc.documentElement.dataset.januaryDoomsday,'season');assert.equal(f.nodes.januaryDoomsdayBanner.hidden,false);
 f.state.now=end-5;instance.render();assert.equal(f.state.timer.delay,5);
 f.state.now=end;f.state.timer.fn();assert.equal(f.doc.documentElement.dataset.januaryDoomsday,undefined);assert.equal(f.nodes.januaryDoomsdayBanner.hidden,true);instance.destroy();
 assert.equal(f.state.timer,null);assert.equal(Object.keys(f.events).length,0);
});
test('preview is admin-only, scoped to current account, and clears on logout or account switch',async()=>{
 const {JANUARY_DOOMSDAY_START:start,initJanuaryDoomsdayTheme:init}=await mod(),f=fixture(start-1000),i=init(f.opts);
 assert.equal(i.toggle(),false);assert.equal(f.nodes.januaryDoomsdayPreview.hidden,true);
 f.state.admin=true;f.events['jiho-account-change']();assert.equal(f.nodes.januaryDoomsdayPreview.hidden,false);
 assert.equal(i.toggle(),true);assert.equal(f.doc.documentElement.dataset.januaryDoomsday,'preview');assert.equal(f.nodes.januaryDoomsdayPreview.attrs['aria-pressed'],'true');
 f.state.lang='en';f.events['jiho-language-changed']();assert.equal(f.nodes.januaryDoomsdayPreview.textContent,'End preview');
 f.state.user={id:'local-2'};f.events['jiho-account-change']();assert.equal(f.doc.documentElement.dataset.januaryDoomsday,undefined);
 i.toggle();f.state.user=null;f.events['jiho-account-change']();assert.equal(f.nodes.januaryDoomsdayBanner.hidden,true);
 f.state.now=start;f.events.focus();assert.equal(f.doc.documentElement.dataset.januaryDoomsday,'season');i.destroy();
});
test('seasonal appearance is independent of saved game state, board selection, and May preview',()=>{
 const css=read('january-doomsday.css'),js=read('january-doomsday.js'),html=read('index.html');
 assert.match(css,/html\[data-january-doomsday\]:not\(\[data-may-teachers-theme\]\)/);
 assert.match(css,/body\[data-chess-board-theme="classic"\]:not\(\.jiho-glitch-pack\):not\(\.birthday-theme\) #board \.square\.light/);
 assert.match(css,/:where\(:not\(\[data-studio-theme\]\),\[data-studio-theme="dark"\]\)/);
 assert.ok(!/localStorage|sessionStorage|\.setItem\(|\.removeItem\(|resetGame\(|\.move\(/.test(js));
 assert.match(html,/initJanuaryDoomsdayTheme\(\{member,isAdmin:accountIsAdmin,languageFor\}\)/);
 assert.match(html,/id="januaryDoomsdayPreview" class="control" hidden/);
 assert.match(html,/id="januaryDoomsdayBanner" hidden/);
});
test('main site and chess views load shared seasonal stylesheet and script; no third-party assets',()=>{
 for(const file of ['index.html','online.html','scenario.html','alien-junior.html']){
  const html=read(file);assert.match(html,/href="\.\/january-doomsday\.css\?v=20261226-1"/,file);
  assert.match(html,/\.\/january-doomsday\.js\?v=20261226-1/,file);
 }
 assert.ok(!/@import|url\(/.test(read('january-doomsday.css')));
});
test('primary ink and interactive labels meet 4.5:1 contrast against the seasonal palette',()=>{
 const luminance=hex=>{const rgb=hex.match(/.{2}/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
 const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 for(const pair of [['edf4ee','15201e'],['b1c7b8','15201e'],['a9efb4','192822'],['f4fff2','39684a'],['edf9ed','304b39'],['283c2d','cddbc7'],['f7fff5','587d66']])
  assert.ok(contrast(...pair)>=4.5,pair.join(' ')+' '+contrast(...pair).toFixed(2));
});
