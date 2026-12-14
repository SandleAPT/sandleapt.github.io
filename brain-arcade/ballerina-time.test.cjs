const assert=require('node:assert/strict'),fs=require('node:fs');
function verifyBallerina(source,assert){
 function harness(random=()=>0){
  let now=0,seq=0,won=0,html='',focused=true,lastPlayer=null,alpha=null,obstacles=[];
  const pending=new Map(),rootEvents={},docEvents={},winEvents={};
  const listen=map=>({addEventListener:(k,f)=>map[k]=f,removeEventListener:k=>delete map[k]});
  const hud={textContent:'30초 · ♥♥♥♥♥'};
  const doc={...listen(docEvents),hidden:false,hasFocus:()=>focused,defaultView:listen(winEvents)};
  const ctx={globalAlpha:1,clearRect(){obstacles=[]},fillRect(){},beginPath(){},arc(x,y,r){if(r===11){lastPlayer={x,y};alpha=this.globalAlpha}else obstacles.push({x,y})},fill(){},fillText(){}};
  const root={...listen(rootEvents),ownerDocument:doc,querySelector:q=>q==='canvas'?{getContext:()=>ctx}:hud,get innerHTML(){return html},set innerHTML(v){html=v;if(v.includes('bal-hud'))hud.textContent='30초 · ♥♥♥♥♥'}};
  const mod={exports:{}},math=Object.create(Math);math.random=random;
  new Function('module','performance','requestAnimationFrame','cancelAnimationFrame','Math',source)(mod,{now:()=>now},fn=>{pending.set(++seq,fn);return seq},id=>pending.delete(id),math);
  const dispose=mod.exports.mount(root,'ballerina',()=>won++);
  const start=()=>rootEvents.click({target:{closest:()=>({})}});
  const frame=(dt)=>{now+=dt;const entry=pending.entries().next().value;if(entry){pending.delete(entry[0]);entry[1](now)}};
  const advance=ms=>{for(let i=0;i<ms;i+=100)frame(Math.min(100,ms-i))};
  const wait=ms=>{now+=ms},visible=v=>{doc.hidden=!v;docEvents.visibilitychange?.()},focus=v=>{focused=v;winEvents[v?'focus':'blur']?.()},fire=k=>(docEvents[k]||winEvents[k])?.(),key=k=>docEvents.keydown?.({key:k,preventDefault(){}});
  return {start,frame,advance,wait,visible,focus,fire,key,dispose,pending,docEvents,winEvents,rootEvents,get won(){return won},get html(){return html},get hud(){return hud.textContent},get player(){return lastPlayer},get alpha(){return alpha},get obstacles(){return obstacles}};
 }
 // Baseline bug: 31s suspension without any lifecycle event.
 let h=harness();h.start();h.frame(0);h.frame(31000);assert.equal(h.won,0);assert(!h.html.includes('공연 성공'));assert.equal(h.hud,'30초 · ♥♥♥♥♥');
 h.advance(29900);assert.equal(h.won,0);h.frame(99);assert.equal(h.won,0);h.frame(1);assert.equal(h.won,1);assert(h.html.includes('공연 성공'));assert.equal(h.pending.size,0);h.frame(31000);assert.equal(h.won,1);h.dispose();
 // Visible foreground, including normal 100ms and 250ms delays, counts exactly once.
 h=harness();h.start();h.frame(0);h.advance(29000);h.frame(250);h.frame(250);h.frame(250);h.frame(249);assert.equal(h.won,0);h.frame(1);assert.equal(h.won,1);h.dispose();
 // Hidden tab: no timer credit, stale RAF ignored, and held movement cleared.
 h=harness();h.start();h.frame(0);h.advance(1000);h.key('ArrowRight');const stale=[...h.pending.values()][0],pos=h.player;h.visible(false);assert.equal(h.pending.size,0);assert(h.hud.includes('일시정지'));h.wait(31000);stale(32000);assert.equal(h.won,0);assert.equal(h.pending.size,0);h.visible(true);assert.equal(h.pending.size,1);h.frame(0);assert.equal(h.hud,'29초 · ♥♥♥♥♥');h.frame(100);assert.equal(h.player.x,pos.x);h.advance(28800);assert.equal(h.won,0);h.frame(100);assert.equal(h.won,1);h.dispose();
 // Focus loss, pagehide/pageshow (screen lock/BFCache), freeze/resume.
 for(const [pause,resume] of [['blur','focus'],['pagehide','pageshow'],['freeze','resume']]){
  h=harness();h.start();h.frame(0);h.advance(5000);
  if(pause==='blur')h.focus(false);else h.fire(pause);assert.equal(h.pending.size,0);h.wait(60000);assert.equal(h.won,0);
  if(pause==='blur')h.focus(true);else h.fire(resume);h.frame(0);assert.equal(h.hud,'25초 · ♥♥♥♥♥');h.advance(24900);assert.equal(h.won,0);h.frame(100);assert.equal(h.won,1);h.dispose()
 }
 // Combined lifecycle: visible again but still blurred -> cannot resume.
 h=harness();h.start();h.frame(0);h.focus(false);h.visible(false);h.visible(true);assert.equal(h.pending.size,0);h.focus(true);assert.equal(h.pending.size,1);h.frame(0);h.frame(251);assert.equal(h.hud,'30초 · ♥♥♥♥♥');h.key('ArrowRight');h.frame(31000);h.frame(100);assert.equal(h.player.x,180);h.dispose();assert.equal(h.pending.size,0);assert.equal(Object.keys(h.rootEvents).length,0);assert.equal(Object.keys(h.docEvents).length,0);assert.equal(Object.keys(h.winEvents).length,0);
 // Collision invulnerability uses simulation time, not a long real-world gap.
 let r=0;h=harness(()=>[0,0,.5][r++%3]);h.start();h.frame(0);
 for(let i=0;i<30&&h.alpha!==.45;i++)h.frame(100);
 assert.equal(h.alpha,.45);const hearts=h.hud;h.frame(31000);assert.equal(h.alpha,.45);assert.equal(h.hud,hearts);assert.equal(h.won,0);h.frame(100);assert.equal(h.alpha,.45);
 h.advance(15000);assert(h.html.includes('공연 종료'));assert.equal(h.won,0);assert.equal(h.pending.size,0);h.start();h.frame(0);assert.equal(h.hud,'30초 · ♥♥♥♥♥');h.dispose();
 // Leaving/restarting: abandoned callbacks may never grant rewards.
 h=harness();h.start();h.frame(0);h.advance(29900);const abandoned=[...h.pending.values()][0];h.dispose();abandoned(100000);assert.equal(h.won,0);assert.equal(h.pending.size,0)
}
verifyBallerina(fs.readFileSync(require.resolve('./hidden-games.js'),'utf8'),assert);
console.log('PASS ballerina active time');