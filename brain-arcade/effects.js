'use strict';
const makeEffects=function makeEffects(){
 function plan(b,dir){const moves=[],merged=[],out=Array(16).fill(0);let score=0;for(let i=0;i<4;i++){let ids=Array.from({length:4},(_,j)=>dir==='left'?4*i+j:dir==='right'?4*i+3-j:dir==='up'?4*j+i:4*(3-j)+i),src=ids.filter(k=>b[k]);let pos=0;for(let j=0;j<src.length;j++){let from=src[j],to=ids[pos++],v=b[from];moves.push({from,to});if(j+1<src.length&&b[src[j+1]]===v){moves.push({from:src[++j],to});v*=2;score+=v;merged.push(to)}out[to]=v}}return {moves,merged,b:out,score,changed:out.join()!==b.join()}}
 function dragProgress(dx,dy,tx,ty){let length=Math.hypot(tx,ty);if(!length)return 0;return Math.max(0,Math.min(1,(dx*tx+dy*ty)/(length*length)))}
 function canDrop(dx,dy,tx,ty){let len=Math.hypot(tx,ty);if(!len)return false;let along=(dx*tx+dy*ty)/len,cross=Math.abs(dx*ty-dy*tx)/len;return along>=Math.min(28,len*.30)&&along>=cross*.8}
 function audio(){let ctx=null,bgm=null,step=0,prefs={bgm:false,sfx:true},tones=new Set;const notes=[60,64,67,72,69,64,67,62,60,64,67,74,69,65,62,67];function tone(midi,dur,volume,kind='sine',when=0){if(!ctx||ctx.state!=='running')return;let o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+when;o.type=kind;o.frequency.value=440*2**((midi-69)/12);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(volume,t+.025);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a);a.connect(ctx.destination);o.start(t);o.stop(t+dur+.02);tones.add(o);o.onended=()=>{tones.delete(o);o.disconnect();a.disconnect()};}
 function stop(){if(bgm!==null)clearInterval(bgm);bgm=null}
 function tick(){if(!prefs.bgm||document.hidden||ctx?.state!=='running')return;let n=notes[step++%notes.length];tone(n,.46,.025);if(step%4===1)tone(n-12,.7,.017,'triangle')}
 function sync(){stop();if(prefs.bgm&&!document.hidden&&ctx?.state==='running'){tick();bgm=setInterval(tick,450)}}
 function silence(){for(let o of tones){try{o.stop()}catch{}}tones.clear()}
 async function unlock(){if(!prefs.bgm&&!prefs.sfx)return;try{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A()}if(ctx.state==='suspended')await ctx.resume();if(bgm===null)sync()}catch{}}
 function set(p){prefs={...p};silence();sync()}
 function play(k){if(!prefs.sfx||document.hidden)return;try{if(k==='win'){[72,76,79,84].forEach((n,i)=>tone(n,.24,.055,'sine',i*.085))}else if(k==='merge'){tone(67,.16,.055,'triangle');tone(79,.18,.035,'sine',.05)}else if(k==='wrong'){tone(52,.17,.035,'triangle')}else tone(k==='spawn'?72:60,.085,.035,'sine')}catch{}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();silence()}else sync()});return {unlock,set,play}}
 return {plan,dragProgress,canDrop,audio};
};
if(typeof module!=='undefined')module.exports=makeEffects();else window.BrainEffects=makeEffects();
