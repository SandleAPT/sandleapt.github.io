const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const E=require('./goliet.js');
const source=fs.readFileSync(require.resolve('./goliet.js'),'utf8');

function fixture({audio=true,timestamps=true,level=1}={}){
 let now=1000,nextId=0;
 const frames=new Map(),timers=new Map(),results=[],contexts=[];
 const element=()=>({
  events:{},innerHTML:'',
  addEventListener(name,fn){this.events[name]=fn},
  removeEventListener(name){delete this.events[name]}
 });
 const root=element(),doc=element(),laneElements=Array.from({length:4},element);
 const hud={};
 root.ownerDocument=doc;
 root.querySelector=selector=>selector==='.goliet-stage'
  ?{children:laneElements}:hud[selector]??={textContent:''};
 class AudioContext{
  constructor(){
   contexts.push(this);
   this.currentTime=0;
   this.state='suspended';
   this.baseLatency=.02;
   this.outputLatency=.1;
   this.starts=[];
   this.stopped=0;
   if(timestamps)this.getOutputTimestamp=()=>this.output;
  }
  resume(){return new Promise((resolve,reject)=>{this.ready=resolve;this.reject=reject})}
  close(){this.state='closed';return Promise.resolve()}
  createOscillator(){return {
   frequency:{},connect(){},start:t=>this.starts.push(t),stop:()=>this.stopped++
  }}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
 }
 const window=audio?{AudioContext}:{};
 vm.runInNewContext(source,{
  window,Promise,performance:{now:()=>now},
  requestAnimationFrame:cb=>{frames.set(++nextId,cb);return nextId},
  cancelAnimationFrame:id=>frames.delete(id),
  setTimeout:cb=>{timers.set(++nextId,cb);return nextId},
  clearTimeout:id=>timers.delete(id)
 });
 const dispose=window.BrainGoliet.mount(root,{level,onResult:(won,p)=>results.push([won,p])});
 const event=(goliet,timeStamp,detail=1)=>({
  target:{closest:()=>({dataset:{goliet}})},timeStamp,detail,preventDefault(){}
 });
 return {
  root,doc,laneElements,hud,contexts,frames,timers,results,dispose,
  start:()=>root.events.click(event('start',now)),
  move(t,{rendered,output}={}){
   now=t;
   if(contexts.length){
    const ctx=contexts.at(-1);
    ctx.currentTime=rendered??ctx.currentTime;
    ctx.output=output??ctx.output;
   }
  },
  async ready(rendered=.1){
   const ctx=contexts.at(-1);
   ctx.currentTime=rendered;
   ctx.state='running';
   ctx.ready();
   await Promise.resolve();
   return ctx;
  },
  frame(){
   const callbacks=[...frames.values()];
   frames.clear();
   for(const cb of callbacks)cb();
  },
  key:(lane,stamp=now)=>doc.events.keydown({key:E.keys[lane],timeStamp:stamp,preventDefault(){}}),
  touch:(lane,stamp=now)=>root.events.pointerdown(event('lane:'+lane,stamp)),
  accessibleClick:lane=>root.events.click(event('lane:'+lane,now,0))
 };
}
const feedback=f=>f.hud['#goliet-feedback'].textContent;
const first=E.chart(1).notes[0];

(async()=>{
 const f=fixture();
 f.start();
 assert.match(f.root.innerHTML,/음악 준비/);
 assert.equal(f.frames.size,0);
 f.move(2300);
 const ctx=await f.ready();
 assert.equal(ctx.starts[0],.35,'count-in starts from the resumed audio clock');
 const hit=ctx.starts[0]+first.at/1000;
 assert.equal(ctx.starts[10],hit,'first note shares the scheduled downbeat');

 // The render clock is 170 ms ahead of the actual audio output.
 f.move(7000,{rendered:hit+.17,output:{contextTime:hit,performanceTime:7000}});
 f.frame();
 assert.match(f.laneElements[first.lane].innerHTML,/top:86%/);
 f.key(first.lane);
 assert.equal(feedback(f),'PERFECT');
 assert.equal(f.hud['#goliet-score'].textContent,'1 / 32');

 // The handler arrives 45 ms late, after the GOOD window closes.
 const next=E.chart(1).notes[1], nextHit=ctx.starts[0]+next.at/1000;
 f.move(8170,{rendered:nextHit+.34,output:{contextTime:nextHit+.17,performanceTime:8170}});
 f.frame();
 f.touch(next.lane,8125);
 assert.equal(feedback(f),'GOOD');
 assert.equal(f.hud['#goliet-score'].textContent,'2 / 32');

 // Suspending active audio voids the attempt and permits a clean restart.
 ctx.state='interrupted';
 f.frame();
 assert.match(f.root.innerHTML,/연주가 중단/);
 assert.equal(ctx.state,'closed');
 assert.equal(f.results.length,0);
 f.start();
 assert.notEqual(await f.ready(),ctx);
 f.doc.hidden=true;
 f.doc.events.visibilitychange();
 assert.equal(f.frames.size,0);
 assert.equal(f.results.length,0);
 f.dispose();

 const fallback=fixture({timestamps:false,level:5});
 fallback.start();
 const fc=await fallback.ready();
 const offbeat=E.chart(5).notes.find(n=>!Number.isInteger(n.at/E.chart(5).beat));
 const offbeatTime=fc.starts[0]+offbeat.at/1000;
 assert.ok(fc.starts.some(t=>Math.abs(t-offbeatTime)<1e-9),'offbeat has an audible cue');
 fallback.move(6400,{rendered:offbeatTime+.12});
 fallback.frame();
 fallback.accessibleClick(offbeat.lane);
 assert.equal(feedback(fallback),'PERFECT');
 const finalTime=fc.starts[0]+E.chart(5).duration/1000;
 fallback.move(40000,{rendered:finalTime+.13});
 fallback.frame();
 fallback.frame();
 assert.equal(fallback.results.length,1);
 assert.equal(fallback.results[0][0],false);
 assert.equal(fallback.results[0][1].streak,1);
 fallback.dispose();

 const silent=fixture({audio:false});
 silent.start();
 silent.move(1000+250+first.at-65);
 silent.touch(first.lane,0);
 assert.equal(feedback(silent),'PERFECT');
 const second=E.chart(1).notes[1];
 silent.move(1000+250+second.at+136);
 silent.key(second.lane);
 assert.equal(feedback(silent),'TIMING','grace does not widen the hit window');
 silent.dispose();

 const failed=fixture();
 failed.start();
 failed.move(4100);
 failed.contexts[0].reject(new Error('Audio unavailable'));
 await Promise.resolve();
 failed.move(4100+250+first.at);
 failed.key(first.lane);
 assert.equal(feedback(failed),'PERFECT');
 failed.dispose();

 const stalled=fixture();
 stalled.start();
 const pending=stalled.contexts[0];
 stalled.move(4000);
 [...stalled.timers.values()][0]();
 await stalled.ready();
 assert.equal(pending.starts.length,0,'timed-out audio cannot start over silent playback');
 stalled.move(4000+250+first.at);
 stalled.key(first.lane);
 assert.equal(feedback(stalled),'PERFECT');
 stalled.dispose();

 const left=fixture();
 left.start();
 left.dispose();
 const abandoned=await left.ready();
 assert.equal(abandoned.starts.length,0,'leaving during resume never schedules audio');
 assert.equal(left.frames.size,0);
 console.log('PASS Goliet playback, rendering, input and interruption synchronization');
})().catch(err=>{console.error(err);process.exitCode=1});
