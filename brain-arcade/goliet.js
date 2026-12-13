'use strict';
function createGoliet(){
 const windows={perfect:65,good:135};
 const keys=['D','F','J','K'];
 function chart(level=1){const l=Math.max(1,Math.min(100,Math.floor(Number(level)||1))),bpm=Math.min(170,100+Math.floor((l-1)/3)*4),beat=60000/bpm,bars=8+Math.min(4,Math.floor((l-1)/8)),notes=[];const patterns=[[0,1,2,3],[0,2,1,3],[3,2,1,0],[1,3,0,2],[0,1,3,2],[2,0,3,1]];for(let b=0;b<bars;b++){let p=patterns[(b+l-1)%patterns.length];for(let j=0;j<4;j++){let t=(4+b*4+j)*beat;notes.push({lane:p[j],at:t});if(l>=5&&j%2===1&&b%2===0)notes.push({lane:p[(j+1)%4],at:t+beat/2});if(l>=15&&j===0&&b%3===0)notes.push({lane:p[2],at:t})}}notes.sort((a,b)=>a.at-b.at||a.lane-b.lane);return {bpm,beat,bars,notes,duration:(4+bars*4)*beat+windows.good+100}}
 function start(level,now=0){const c=chart(level);return {...c,level,started:now,notes:c.notes.map(x=>({...x,result:null})),perfect:0,good:0,miss:0,combo:0,maxCombo:0,phase:'playing',won:false}}
 function tick(s,now,missGrace=0){if(s.phase!=='playing')return false;const t=now-s.started;for(const n of s.notes)if(!n.result&&t>n.at+windows.good+missGrace){n.result='miss';s.miss++;s.combo=0}if(t>=s.duration){s.phase='result';s.won=(s.perfect+s.good)/s.notes.length>=.8;return true}return false}
 function tap(s,lane,now,missGrace=0){if(s.phase!=='playing'||!Number.isInteger(lane)||lane<0||lane>3)return null;if(tick(s,now,missGrace))return null;const t=now-s.started;let n=null;for(const x of s.notes)if(x.lane===lane&&!x.result&&Math.abs(t-x.at)<=windows.good&&(!n||Math.abs(t-x.at)<Math.abs(t-n.at)))n=x;if(!n)return 'early';const hit=Math.abs(t-n.at)<=windows.perfect?'perfect':'good';n.result=hit;s[hit]++;s.combo++;s.maxCombo=Math.max(s.maxCombo,s.combo);return hit}
 function normalize(raw){return {streak:Math.max(0,Math.min(20,Number.isSafeInteger(raw?.streak)?raw.streak:0)),best:Math.max(0,Math.min(100,Number.isFinite(raw?.best)?raw.best:0))}}
 function result(progress,won,accuracy){const s=normalize(progress);s.streak=won?0:Math.min(20,s.streak+1);s.best=Math.max(s.best,Math.max(0,Math.min(100,Number(accuracy)||0)));return s}
 return {keys,windows,chart,start,tick,tap,normalize,result}
}
function mountGoliet(root,opts){
 const E=createGoliet();
 const doc=root.ownerDocument||document;
 const clock=()=>performance.now(), leadIn=250, inputGrace=50;
 let s=null,closed=false,raf=null,settled=false,ctx=null,audioNodes=[],feedback='';
 let preparing=false,prepareTimeout=null,songEpoch=0,lastSongTime=-Infinity;
 let progress=E.normalize(opts.progress),level=Math.max(1,opts.level||1),lastMiss=0;

 // Convert both frame and input timestamps to the position heard at the output.
 function songTime(at,now){
  if(!ctx)return at-songEpoch;
  const output=ctx.getOutputTimestamp?.();
  const rendered=ctx.currentTime*1000;
  const position=output?.performanceTime>0&&Number.isFinite(output.contextTime)
   ?output.contextTime*1000+at-output.performanceTime
   :rendered-1000*((ctx.baseLatency||0)+(ctx.outputLatency||0))+at-now;
  return Math.min(rendered,position)-songEpoch;
 }

 const btn=(a,t)=>'<button data-goliet="'+a+'" class="primary">'+t+'</button>';
 function stopSound(){clearTimeout(prepareTimeout);prepareTimeout=null;for(const n of audioNodes){try{n.stop()}catch{}}audioNodes=[];if(ctx){try{ctx.close().catch(()=>{})}catch{}ctx=null}}
 function tone(freq,t,d,volume,type='sine'){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+d+.01);audioNodes.push(o)}
 function scheduleMusic(){
  const base=songEpoch/1000,beat=s.beat/1000;
  const melody=[261.63,329.63,392,440,293.66,349.23,440,523.25];
  for(let i=0;i<4+s.bars*4;i++){
   const t=base+i*beat;
   tone(i%4===0?110:165,t,.12,.12,'triangle');
   tone(melody[i%melody.length],t,Math.min(.22,beat*.6),.035,'sine');
   if(i%2===1)tone(660,t+beat/2,.055,.018,'triangle');
  }
 }
 function startRound(){
  preparing=false;
  clearTimeout(prepareTimeout);
  prepareTimeout=null;
  settled=false;
  s=E.start(level);
  songEpoch=(ctx?ctx.currentTime*1000:clock())+leadIn;
  lastSongTime=-Infinity;
  if(ctx){
   try{scheduleMusic()}catch{
    stopSound();
    songEpoch=clock()+leadIn;
   }
  }
  layout();
  frame();
 }
 function interrupt(){
  if(!preparing&&s?.phase!=='playing')return;
  preparing=false;
  s=null;
  if(raf!==null)cancelAnimationFrame(raf);
  raf=null;
  stopSound();
  menu('연주가 중단됐어. 다시 시작하면 처음부터 할 수 있어.');
 }
 function onVisibility(){if(doc.hidden)interrupt()}
 function menu(message=''){root.innerHTML='<div class="panel goliet-panel"><h2>🎵 골리엣 · GOLIET</h2><p>LEVEL '+level+' · '+E.chart(level).bpm+' BPM</p><p>노트가 판정선에 도착할 때 해당 칸을 눌러. 80% 이상 맞히면 클리어!</p><div class="goliet-demo">♪ ♫ ♪ ♬</div><p>키보드 D · F · J · K 또는 화면 버튼</p><p>최고 정확도 '+progress.best.toFixed(1)+'%</p>'+(message?'<p role="status">'+message+'</p>':'')+btn('start','리듬 시작')+'<p class="muted">연속 실패도 배움의 일부야. 쉬어 가도 괜찮아.</p></div>'}
 function layout(){root.innerHTML='<div class="panel goliet-panel"><h2>🎵 GOLIET</h2><div class="goliet-hud"><strong id="goliet-time">준비</strong><span id="goliet-combo">COMBO 0</span><span id="goliet-score">0 / '+s.notes.length+'</span></div><div class="goliet-stage" aria-hidden="true">'+E.keys.map((k,i)=>'<div class="goliet-lane" data-lane="'+i+'"></div>').join('')+'<div class="goliet-line"></div></div><div class="goliet-pads">'+E.keys.map((k,i)=>'<button data-goliet="lane:'+i+'" aria-label="'+k+' 레인">'+k+'</button>').join('')+'</div><div id="goliet-feedback" role="status" class="goliet-feedback">READY</div><p class="muted">80% 이상 성공 · PERFECT ±65ms · GOOD ±135ms</p></div>';lastMiss=0;feedback='READY'}
 function draw(t){if(closed||s?.phase!=='playing')return;const look=1800,stage=root.querySelector('.goliet-stage');if(stage){for(let i=0;i<4;i++){const el=stage.children[i];if(!el)continue;el.innerHTML=s.notes.filter(n=>n.lane===i&&!n.result&&n.at-t<=look&&n.at-t>=-E.windows.good).map(n=>'<i class="goliet-note" style="top:'+Math.max(0,Math.min(100,86-(n.at-t)/look*86))+'%"></i>').join('')}}const set=(id,v)=>{const e=root.querySelector('#'+id);if(e)e.textContent=v};set('goliet-time',Math.max(0,Math.ceil((s.duration-t)/1000))+'초');set('goliet-combo','COMBO '+s.combo);set('goliet-score',(s.perfect+s.good)+' / '+s.notes.length);set('goliet-feedback',feedback)}
 function settle(){if(settled||s?.phase!=='result')return;settled=true;stopSound();const acc=(s.perfect+s.good)/s.notes.length*100;progress=E.result(progress,s.won,acc);opts.onResult?.(s.won,progress);if(s.won)level=Math.min(100,level+1);root.innerHTML='<div class="panel goliet-panel"><h2>'+(s.won?'🎉 CLEAR!':'한 번 더 도전!')+'</h2><div class="goliet-demo">'+acc.toFixed(1)+'%</div><p>PERFECT '+s.perfect+' · GOOD '+s.good+' · MISS '+s.miss+'</p><p>최대 콤보 '+s.maxCombo+'</p><p>연속 실패 '+progress.streak+'회</p>'+(progress.streak===20?'<p>🏅 실패는 성공의 어머니이다.</p>':'')+btn('start',s.won?'다음 레벨':'다시 도전')+'</div>'}
 function updateTime(now){
  lastSongTime=Math.max(lastSongTime,songTime(now,now));
  return lastSongTime;
 }
 function frame(){
  raf=null;
  if(closed||s?.phase!=='playing')return;
  if(ctx&&ctx.state!=='running'){interrupt();return}
  const t=updateTime(clock());
  if(E.tick(s,t,inputGrace)){settle();return}
  if(s.miss!==lastMiss){feedback='MISS';lastMiss=s.miss}
  draw(t);
  raf=requestAnimationFrame(frame);
 }
 function begin(){
  if(closed||preparing||s?.phase==='playing')return;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC||opts.musicEnabled?.()===false){startRound();return}
  preparing=true;
  root.innerHTML='<div class="panel goliet-panel"><p role="status">음악 준비 중…</p></div>';
  try{
   ctx=new AC();
   const current=ctx;
   const silent=()=>{
    if(closed||ctx!==current)return;
    stopSound();
    startRound();
   };
   prepareTimeout=setTimeout(silent,3000);
   Promise.resolve(current.resume()).then(()=>{
    if(closed||ctx!==current)return;
    if(current.state==='running')startRound();
    else silent();
   },silent);
  }catch{
   stopSound();
   startRound();
  }
 }
 function input(lane,event){
  if(closed||s?.phase!=='playing'||doc.hidden||(ctx&&ctx.state!=='running'))return;
  const now=clock(),stamp=event.timeStamp;
  // Honor queued input within a bounded delay while keeping the judgment windows.
  const at=stamp>0&&stamp<=now?stamp:now;
  const t=updateTime(now);
  const r=E.tap(s,lane,Math.min(t,songTime(at,now)),inputGrace);
  if(s.phase==='result'){
   if(raf!==null)cancelAnimationFrame(raf);
   raf=null;
   settle();
   return;
  }
  if(r)feedback=r==='early'?'TIMING':r.toUpperCase();
  lastMiss=s.miss;
  draw(t);
 }
 function key(e){const i=E.keys.indexOf(String(e.key).toUpperCase());if(i>=0&&!e.repeat&&s?.phase==='playing'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)){e.preventDefault();input(i,e)}}
 function press(e){const b=e.target.closest('button[data-goliet]');if(!b||b.disabled)return;const a=b.dataset.goliet;if(a.startsWith('lane:')){e.preventDefault();input(Number(a.slice(5)),e)}}
 function click(e){const b=e.target.closest('button[data-goliet]');if(!b||b.disabled)return;const a=b.dataset.goliet;if(a==='start')begin();else if(a.startsWith('lane:')&&e.detail===0)input(Number(a.slice(5)),e)}
 root.addEventListener('pointerdown',press);root.addEventListener('click',click);doc.addEventListener('keydown',key);doc.addEventListener('visibilitychange',onVisibility);menu();
 return ()=>{closed=true;if(raf!==null)cancelAnimationFrame(raf);stopSound();root.removeEventListener('pointerdown',press);root.removeEventListener('click',click);doc.removeEventListener('keydown',key);doc.removeEventListener('visibilitychange',onVisibility)}
}
if(typeof module!=='undefined')module.exports=createGoliet();else window.BrainGoliet={mount:mountGoliet,normalize:createGoliet().normalize};
