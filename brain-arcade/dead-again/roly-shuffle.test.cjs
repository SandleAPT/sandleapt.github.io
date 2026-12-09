const fs=require('node:fs'),E=require('./event-core.js'),V=require('../visuals.js');
function verify(source,E,V){
 let checks=0;const a=(ok,label)=>{if(!ok)throw Error(label+' #'+checks);checks++},key="brain-arcade:dead-again:2026-12:v1",root={innerHTML:"",handlers:{},addEventListener(n,fn){this.handlers[n]=fn}},pieces={innerHTML:""};let store={},timers=new Map,id=0,now=0,queue=[],calls=0;
 E.rand=(lo,hi)=>{calls++;if(!queue.length)throw Error("missing random at "+calls);const v=queue.shift();if(v<lo||v>hi)throw Error("random range "+v+" "+lo+" "+hi);return v};
 const click=act=>root.handlers.click({target:{closest:()=>({dataset:{act}})}}),status=()=>root.innerHTML.match(/<p class="roly-phase">(.*?)<\/p>/)?.[1]||"",has=s=>status().includes(s),left=n=>root.innerHTML.includes("남은 기회 "+n+"/5"),shake=side=>root.innerHTML.includes('roly-shuffling" data-roly-side="'+side+'"'),enabled=side=>[...root.innerHTML.matchAll(new RegExp('<button data-act="'+(side==='own'?'roly-own':'roly')+':\\d+" ([^>]*)>','g'))].filter(m=>!m[1].includes('disabled')).length;
 const advance=ms=>{const end=now+ms;while(true){const t=[...timers.entries()].sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0];if(!t||t[1].at>end)break;now=t[1].at;timers.delete(t[0]);t[1].fn()}now=end};
 const pause=(ms)=>{a(timers.size===1&&[...timers.values()][0].at-now===ms,'delay '+ms);advance(ms-1);const before=root.innerHTML,c=calls;click('roly:0');click('roly-own:0');a(root.innerHTML===before&&calls===c,'locked until delay');advance(1)};
 function boot(){queue=[2,4];timers.clear();now=0;calls=0;store={[key]:JSON.stringify({...E.initial(),phase:"prison",game:"roly",pieces:3,wins:7}),"brain-arcade:save:v1":"{\"xp\":123}"};new Function("window","document","localStorage","Date","clearTimeout","setTimeout",source)({DeadAgain:E,BrainVisuals:V,addEventListener(){},confirm(){return true}},{getElementById:x=>x==='game'?root:x==='pieces'?pieces:null},{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}},{now:()=>Date.parse("2026-12-08T20:59:00+09:00")+now},i=>timers.delete(i),(fn,ms)=>{timers.set(++id,{fn,at:now+ms});return id});click('start');a(left(5)&&enabled('opponent')===5,'start')}
 function collect(){
  // Both successful self-guesses preserve all chances and shuffle both decks.
  queue=[2,3,1,3];click('roly:2');a(left(5)&&has('기회 차감 없이'),'attack hit free');pause(5000);pause(550);a(left(5)&&has('기회 유지'),'bot defense hit free');pause(3000);a(shake('own')&&shake('opponent'),'bot hit both');pause(650);a(has('위치는 비공개')&&left(5)&&!root.innerHTML.includes('roly-ai-picked'),'AI attack hit free and hidden');pause(3000);
  queue=[4,2];click('roly-own:3');a(left(5)&&has('기회 유지'),'human hit free');pause(5000);a(shake('own')&&shake('opponent'),'human hit both');pause(650);
  // record 1 [opponent 2, own 4] on bot miss, only opponent shuffles to 1.
  queue=[0,1,4];click('roly:2');pause(5000);pause(550);a(left(4)&&has('차감 직전'),'record 1');pause(5000);a(shake('opponent')&&!shake('own'),'bot miss only own');pause(650);pause(3000);
  // record 2 [1,4] on human miss; only own shuffles to 3.
  queue=[3];click('roly-own:0');a(left(3)&&has('차감 직전'),'record 2');pause(5000);a(shake('own')&&!shake('opponent'),'human miss own only');pause(650);
  // record 3 [1,3], record 4 [4,3], record 5 [4,2].
  queue=[0,4,3];click('roly:1');pause(5000);pause(550);a(left(2),'record 3');pause(5000);pause(650);pause(3000);
  queue=[2];click('roly-own:0');a(left(1),'record 4');pause(5000);pause(650);
  queue=[0,3];click('roly:4');pause(5000);pause(550);a(left(0)&&has('기록'),'record 5');pause(5000);a(shake('opponent')&&!shake('own'),'last shuffle defender only');pause(650);a(has('1번째 기록')&&left(0)&&enabled('opponent')===5&&timers.size===0,'race starts once');a(!root.innerHTML.includes('1번째 덱 기록 완료'),'old log cleared');
 }
 boot();collect();const human=[2,1,1,4,4],botOrder=[1,3,2,4];for(let j=0;j<5;j++){if(j===1){queue=[99,0];click('roly:0');a(has('2번째 기록 오답'),'wrong same deck');pause(5000);pause(550);a(has('AI 3번째 기록 오답'),'AI retry order');pause(5000);a(has('2번째 기록'),'human retries')}queue=j<4?[0]:[];click('roly:'+human[j]);a(has((j+1)+'번째 기록 정답'),'actual snapshot '+(j+1));pause(5000);if(j<4){a(has(botOrder[j]+'번째 기록 덱'),'bot order '+botOrder[j]);pause(550);a(has('AI '+botOrder[j]+'번째 기록 정답'),'bot hit');pause(3000)}}
 let s=JSON.parse(store[key]);a(s.phase==='main'&&s.wins===8&&s.pieces===3,'human wins first');a(store['brain-arcade:save:v1']==='{"xp":123}'&&timers.size===0,'save unchanged');
 boot();collect();for(let j=0;j<5;j++){queue=[0];click('roly:0');a(has('1번째 기록 오답'),'human stays first');pause(5000);pause(550);pause(3000)}s=JSON.parse(store[key]);a(s.phase==='doors'&&s.last==='roly'&&s.pieces===3&&s.wins===7,'AI wins first');
 boot();click('roly:2');const stale=[...timers.values()][0].fn;click('forfeit');a(timers.size===0&&JSON.parse(store[key]).phase==='doors','cancel');const before=root.innerHTML;stale();a(before===root.innerHTML,'stale timer safe');return checks
}
console.log('PASS',verify(fs.readFileSync(require.resolve('./event.js'),'utf8'),E,V));
