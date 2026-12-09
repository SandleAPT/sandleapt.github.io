const E=require('./creation.js'),fs=require('node:fs');
function verify(E,old){
 const N=E.online;let checks=0;const a=(v,l)=>{if(!v)throw Error(l+' '+checks);checks++};
 if(old){let s=old.fresh();old.start(s,0,1);old.act(s,1,'pass',20080);a(s.loser===1,'old late arrival');s=old.fresh();old.start(s,0,1);old.act(s,1,'create',1000);old.act(s,1,'pass',4050);a(s.loser===1&&s.reason==='create-hold','old risk arrival')}
 let s,n;const reset=(holder=1)=>{s=E.fresh();E.start(s,0,holder);n=N.fresh()};const q=(seat,action,at,received,seq=1,transfer=s.transfer,round=s.round)=>N.enqueue(n,s,seat,{action,at,seq,transfer,round},received);
 reset();N.advance(n,s,20000);a(s.phase==='playing','grace before final');a(q(1,'pass',19980,20080),'near-deadline late receive');N.advance(n,s,20229);a(s.holder===1,'not early');N.advance(n,s,20230);a(s.holder===0,'accepted timestamp');N.advance(n,s,20250);a(s.loser===0&&s.score[1]===1,'corrected winner');
 reset();a(q(1,'pass',20000,20080),'exact time queued');N.advance(n,s,20250);a(s.loser===1,'exact deadline loses');
 reset();N.advance(n,s,20250);a(!q(1,'pass',19990,20300)&&s.score[0]===1,'beyond bound no rewind');
 reset();a(q(1,'create',1000,1100),'create queued');N.advance(n,s,1250);a(s.active[1]&&s.activatedAt[1]===1000,'create at action time');a(q(1,'pass',3999,4100,2),'3s pre-boundary pass');N.advance(n,s,4250);a(s.phase==='playing'&&s.holder===0,'risk avoided');
 reset();q(1,'create',1000,1100);N.advance(n,s,1250);q(1,'pass',4000,4050,2);N.advance(n,s,4250);a(s.loser===1&&s.reason==='create-hold','exact risk loses');
 reset();q(1,'create',19900,20030);N.advance(n,s,20250);a(s.loser===0&&s.reason==='create-save','late received create');
 reset(0);a(q(0,'pass',1000,1000),'host queued');a(q(1,'pass',1010,1100,1,0),'stale guest queued');N.advance(n,s,1350);a(s.holder===1&&s.transfer===1,'stale ownership rejected');a(!q(0,'pass',1400,1400,1),'duplicate seq');a(!q(1,'create',1000,1500,2),'old timestamp');a(!q(1,'create',1600,1500,3),'future timestamp');
 reset();a(q(1,'pass',1000,1050),'queue');a(!q(1,'pass',1000,1050),'duplicate action');N.advance(n,s,1250);a(n.ack[1]===1&&s.transfer===1,'ack once');
 let p=N.packet(n,s,1250);a(N.accept(null,p),'valid state');a(!N.accept(p,p),'duplicate state');let newer=N.packet(n,s,1350);a(N.accept(p,newer)&&!N.accept(newer,p),'out-of-order state');a(!N.accept(p,{...newer,protocol:1}),'version mismatch');a(!N.accept(p,{...newer,state:{...newer.state,score:[NaN,0]}}),'invalid state');
 let sample=N.estimate(null,1000,1100,3050);a(sample.offset===2000&&sample.rtt===100,'clock sync');a(N.estimate(sample,1200,1500,3400)===sample,'noisier sample');a(N.project(p,1350).left===18650,'clock projected');a(N.project(p,21000).left===0,'clamp');
 reset();E.tick(s,20000);a(N.award(0,s)===1&&N.award(1,s)===1&&N.award(2,s)===2,'award monotonic');let result=N.packet(n,s,20000);a(!N.accept(result,{...result,version:result.version+1,state:{...result.state,phase:'playing',loser:null}}),'terminal no regression');a(!N.accept(result,{...result,version:result.version+1,state:{...result.state,loser:0}}),'terminal winner immutable');return checks
}
async function verifyWire(source,E){
 let count=0;const a=(v,l)=>{if(!v)throw Error(l+' '+count);count++};
 function mock(){
  let now=0,id=0,timers=new Map,handlers={},html='',fields={},peers=[],wins=0,losses=0;
  const root={get innerHTML(){return html},set innerHTML(v){html=v;for(const k of ['creation-time','creation-bar','creation-risk'])if(v.includes('id="'+k+'"'))fields['#'+k]={textContent:'',style:{}}},querySelector:k=>fields[k]||null,addEventListener:(k,fn)=>handlers[k]=fn,removeEventListener:k=>delete handlers[k]};
  function channel(){return {readyState:'open',sent:[],send(s){this.sent.push(JSON.parse(s))},close(){this.readyState='closed';this.onclose?.()},receive(p){this.onmessage?.({data:JSON.stringify(p)})}}}
  class Peer{constructor(){this.iceGatheringState='complete';this.connectionState='new';peers.push(this)}createDataChannel(){return this.ch=channel()}async createOffer(){return {type:'offer',sdp:'v=0'}}async createAnswer(){return {type:'answer',sdp:'v=0'}}async setLocalDescription(d){this.localDescription=d}async setRemoteDescription(d){this.remoteDescription=d}close(){this.connectionState='closed';this.onconnectionstatechange?.()}}
  const w={},math=Object.create(Math);math.random=()=>.9;new Function('window','performance','setTimeout','clearTimeout','RTCPeerConnection','Math',source)(w,{now:()=>now},(fn,ms)=>{timers.set(++id,{fn,at:now+ms});return id},i=>timers.delete(i),Peer,math);
  const dispose=w.BrainCreation.mount(root,{onWin:()=>wins++,onLose:()=>losses++});
  function advance(t){while(true){let p=[...timers.entries()].sort((x,y)=>x[1].at-y[1].at)[0];if(!p||p[1].at>t)break;now=p[1].at;timers.delete(p[0]);p[1].fn()}now=t}
  return {click:a=>handlers.click({target:{closest:()=>({dataset:{creation:a}})}}),advance,channel,peers,fields,dispose,html:()=>html,counts:()=>[wins,losses]}
 }
 const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()};
 let m=mock();m.click('host');await flush();let ch=m.peers[0].ch;ch.onopen();a(m.html().includes('동기화 대기'),'host wait');m.click('next');a(ch.sent.filter(x=>x.type==='state').at(-1).state.round===0,'start gated');
 ch.receive({type:'ready',protocol:2});m.click('next');a(ch.sent.at(-1).state.round===1&&ch.sent.at(-1).state.holder===1,'host starts');
 for(let t=500;t<=20000;t+=500){m.advance(t);ch.receive({type:'ping',protocol:2,t})}
 m.advance(20080);ch.receive({type:'action',protocol:2,action:'pass',round:1,transfer:0,seq:1,at:19980});a(ch.sent.at(-1).state.phase==='playing','not prematurely settled');
 m.advance(20300);a(ch.sent.at(-1).state.loser===0&&m.counts()[1]===1,'delayed pass host wiring');ch.receive({type:'action',protocol:2,action:'pass',round:1,transfer:0,seq:1,at:19980});m.advance(20500);a(m.counts()[1]===1,'host no duplicate');
 m.click('next');a(ch.sent.at(-1).state.round===2,'next round');const stale=ch.onmessage;ch.onerror();a(m.html().includes('무효')&&m.counts()[1]===1,'disconnect abort');stale({data:JSON.stringify({type:'ready',protocol:2})});m.advance(50000);a(m.counts()[1]===1,'stale callback ignored');m.dispose();
 m=mock();m.click('host');await flush();ch=m.peers[0].ch;ch.onopen();ch.receive({type:'ready',protocol:2});m.click('next');m.advance(3000);a(m.html().includes('상대 응답 없음')&&m.html().includes('무효')&&m.counts().join()==='0,0','heartbeat abort');m.dispose();
 m=mock();m.click('join');m.fields['#creation-in']={value:JSON.stringify({type:'offer',sdp:'v=0'})};m.click('accept');await flush();ch=m.channel();m.peers[0].ondatachannel({channel:ch});ch.onopen();const ping=ch.sent.at(-1);a(ping.type==='ping','guest ping');m.advance(100);ch.receive({type:'pong',protocol:2,t:ping.t,hostNow:2050});a(ch.sent.at(-1).type==='ready','guest sync');
 const s=E.fresh(),n=E.online.fresh();E.start(s,2000,1);let p=E.online.packet(n,s,2100);ch.receive(p);m.advance(400);m.click('pass');a(ch.sent.at(-1).type==='action'&&ch.sent.at(-1).at===2400,'guest timestamp');let num=ch.sent.filter(x=>x.type==='action').length;m.click('pass');a(ch.sent.filter(x=>x.type==='action').length===num,'pending blocks double');
 E.tick(s,22000);p=E.online.packet(n,s,22000);ch.receive(p);a(m.counts()[1]===1,'guest result');ch.receive(p);ch.receive(E.online.packet(n,s,22010));a(m.counts()[1]===1,'guest duplicate reward');ch.receive(p);a(m.counts()[1]===1,'guest old packet');
 E.start(s,23000,0);ch.receive(E.online.packet(n,s,23000));ch.onclose();a(m.html().includes('무효'),'guest close abort');ch.onmessage({data:JSON.stringify(p)});a(m.counts()[1]===1,'guest stale result no reward');m.dispose();return count
}
(async()=>{console.log('PASS core',verify(E));console.log('PASS mocked channel',await verifyWire(fs.readFileSync(require.resolve('./creation.js'),'utf8'),E))})().catch(e=>{console.error(e);process.exitCode=1});
