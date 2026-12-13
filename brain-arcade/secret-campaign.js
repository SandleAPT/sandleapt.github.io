'use strict';
function makeSecretCampaign(){
 const rules=[
 ['gain2','열 때마다 +2',n=>2],['lose2','열 때마다 −2',n=>-2],['gainN','횟수만큼 획득 (+n)',n=>n],['loseN','횟수만큼 잃기 (−n)',n=>-n],
 ['gain2N','횟수의 2배 획득 (+2n)',n=>2*n],['lose2N','횟수의 2배 잃기 (−2n)',n=>-2*n],
 ['oddGain','홀수 +3, 짝수 −2',n=>n%2?3:-2],['evenGain','홀수 −3, 짝수 +2',n=>n%2?-3:2],
 ['gainPlus','횟수에 2를 더해 획득',n=>n+2],['losePlus','횟수에 1을 더해 잃기',n=>-n-1],
 ['third','3의 배수 +9, 나머지 −1',n=>n%3===0?9:-1],['fourth','4의 배수 −8, 나머지 +2',n=>n%4===0?-8:2],
 ['alternateN','홀수 +n, 짝수 −n',n=>n%2?n:-n],['alternate2','홀수 −2n, 짝수 +2n',n=>n%2?-2*n:2*n],
 ['square','횟수의 제곱만큼 획득',n=>n*n],['negativeSquare','횟수의 제곱만큼 잃기',n=>-n*n],
 ['cycle','1·2·3회 주기: +2, −4, +6',n=>[2,-4,6][(n-1)%3]],['cycle4','4회 주기: −2, +4, −6, +8',n=>[-2,4,-6,8][(n-1)%4]],
 ['tri','삼각수만큼 획득 (n(n+1)/2)',n=>n*(n+1)/2],['triAlt','홀수 삼각수 획득, 짝수 삼각수 잃기',n=>(n%2?1:-1)*n*(n+1)/2]
 ];
 const byId=Object.fromEntries(rules.map(r=>[r[0],r]));
 const shuffle=(a,rng)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const pool=round=>rules.slice(0,round<=2?8:round<=4?12:round<=7?16:20);
 const count=round=>round<=2?3:round<=5?4:round<=8?5:6;
 const delta=(id,n)=>byId[id]?.[2](n);
 function makeRound(round,rng=Math.random){const p=pool(round),positive=shuffle(p.filter(r=>r[2](1)>0),rng)[0],negative=shuffle(p.filter(r=>r[2](1)<0),rng)[0],chosen=shuffle([positive,negative,...shuffle(p.filter(r=>r!==positive&&r!==negative),rng).slice(0,count(round)-2)],rng);
 return chosen.map((r,i)=>({id:i,rule:r[0],opens:0,solved:false,options:shuffle([r,...shuffle(p.filter(x=>x!==r),rng).slice(0,4)],rng).map(x=>x[0])}))}
 function fresh(badge=false,rng=Math.random){return {version:1,round:1,balance:30,boxes:makeRound(1,rng),active:0,phase:'play',badge:badge===true,last:null,shuffles:0,failStreak:0}}
 function normalize(raw){if(!raw||raw.version!==1||!Number.isInteger(raw.round)||raw.round<1||raw.round>10||!['play','monster','complete'].includes(raw.phase)||!Number.isSafeInteger(raw.balance)||!Array.isArray(raw.boxes)||raw.boxes.length!==count(raw.round)||!Number.isInteger(raw.active)||raw.active<0||raw.active>=raw.boxes.length)return null;
 const allowed=new Set(pool(raw.round).map(r=>r[0]));if(raw.boxes.some((b,i)=>!b||b.id!==i||!allowed.has(b.rule)||!Number.isSafeInteger(b.opens)||b.opens<0||b.opens>100000||typeof b.solved!=='boolean'||b.solved&&b.opens<4||!Array.isArray(b.options)||b.options.length!==5||new Set(b.options).size!==5||!b.options.includes(b.rule)||!b.options.every(x=>allowed.has(x)))||new Set(raw.boxes.map(b=>b.rule)).size!==raw.boxes.length)return null;
 const all=raw.boxes.every(b=>b.solved);if(raw.phase==='play'&&all||raw.phase!=='play'&&!all||raw.phase==='complete'&&raw.round!==10)return null;
 const last=raw.last;if(last!==null&&(!last||!Number.isInteger(last.id)||last.id<0||last.id>=raw.boxes.length||!Number.isInteger(last.n)||last.n!==raw.boxes[last.id].opens||last.n<1||last.change!==delta(raw.boxes[last.id].rule,last.n)))return null;
 return {...raw,badge:raw.badge===true||raw.round===10&&all,shuffles:Number.isSafeInteger(raw.shuffles)&&raw.shuffles>=0?raw.shuffles:0,failStreak:Number.isSafeInteger(raw.failStreak)?Math.max(0,Math.min(50,raw.failStreak)):0,boxes:raw.boxes.map(b=>({...b,options:b.options.slice()})),last:last?{...last}:null}}
 function open(s,i){if(s.phase!=='play'||!Number.isInteger(i)||!s.boxes[i]||s.boxes[i].opens>=100000)return null;const b=s.boxes[i],n=b.opens+1,change=delta(b.rule,n);if(!Number.isSafeInteger(s.balance+change))return null;b.opens=n;s.active=i;s.balance+=change;s.last={id:i,n,change};return s.last}
 function guess(s,i,id,rng=Math.random){if(s.phase!=='play'||!Number.isInteger(i)||!s.boxes[i])return 'ignored';const b=s.boxes[i];if(b.solved||b.opens<4||!b.options.includes(id))return 'ignored';if(id!==b.rule){const old=s.boxes;let next=makeRound(s.round,rng);for(let attempt=0;attempt<20&&next.some((v,j)=>v.rule===old[j].rule);attempt++)next=makeRound(s.round,rng);if(next.some((v,j)=>v.rule===old[j].rule)){const rotated=old.map((_,j)=>old[(j+1)%old.length]);next=rotated.map((v,j)=>({id:j,rule:v.rule,opens:0,solved:false,options:v.options.slice()}))}s.boxes=next;s.active=0;s.last=null;s.shuffles++;s.failStreak=Math.min(50,(s.failStreak||0)+1);return 'wrong'}
 s.failStreak=0;b.solved=true;if(s.boxes.every(x=>x.solved)){s.phase='monster';if(s.round===10)s.badge=true;return 'round'}return 'correct'}
 function advance(s,rng=Math.random){if(s.phase!=='monster')return false;if(s.round===10){s.phase='complete';return true}s.round++;s.boxes=makeRound(s.round,rng);s.active=0;s.last=null;s.phase='play';s.shuffles=0;return true}
 function history(b){let rows=[];const start=Math.max(1,b.opens-11);for(let n=start;n<=b.opens;n++)rows.push({n,change:delta(b.rule,n)});return rows}
 function label(id){return byId[id]?.[1]||''}
 return {fresh,normalize,open,guess,advance,history,label,delta}
}
function mountSecret(root,opts){
 const E=makeSecretCampaign();let s=E.normalize(opts.state)||E.fresh(opts.state?.badge===true),closed=false,timer=null,message='';
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),sign=n=>n>0?'+'+n:String(n).replace('-','−');
 const button=(action,label,disabled=false,primary=false)=>'<button data-secret-campaign="'+action+'" '+(disabled?'disabled ':'')+(primary?'class="primary"':'')+'>'+label+'</button>';
 function persist(reward=false){opts.onChange(s,reward)}
 function draw(){
  if(closed)return;const solved=s.boxes.filter(b=>b.solved).length;
  let h='<div class="panel secret-campaign"><h2>🎁 SECRET BOX</h2><div class="secret-progress"><strong>ROUND '+s.round+' / 10</strong><span>💎 '+s.balance+'</span></div><div class="secret-progress-track"><i style="width:'+((s.round-1+(s.phase==='play'?0:1))*10)+'%"></i></div>';
  if(s.phase==='monster'){h+='<div class="secret-monster" role="status"><span aria-hidden="true">👾</span><h3>비밀 상자의 수호자 등장!</h3><p>모든 규칙을 알아냈군! '+(s.round===10?'이제 네게 특별한 배지를 주마.':'다음 라운드로 보내 주마!')+'</p></div><p class="muted">자동으로 이동 중…</p>';root.innerHTML=h+'</div>';return}
  if(s.phase==='complete'){root.innerHTML=h+'<div class="secret-badge-award"><span>✦ 💎 ✦</span><h3>시크릿 “시크릿 박스”</h3><p>10라운드 완료! 숨겨진 배지를 획득했어.</p><small>기기에 영구 보관</small></div>'+button('replay','처음부터 다시 도전',false,true)+'</div>';return}
  const b=s.boxes[s.active];
  h+='<p>상자를 직접 열어 봐. 상자마다 누른 횟수 n에 따라 다이아가 늘거나 줄어!</p><p>규칙 발견 '+solved+'/'+s.boxes.length+' · 섞임 '+s.shuffles+'회</p><div class="secret-grid">'+s.boxes.map((x,i)=>'<button data-secret-campaign="open:'+i+'" class="secret-box '+(i===s.active?'secret-target ':'')+(x.solved?'secret-solved':'')+'" '+(x.opens>=100000?'disabled':'')+' aria-label="상자 '+String.fromCharCode(65+i)+' 열기"><span>상자 '+String.fromCharCode(65+i)+'</span><span class="chest '+(s.last?.id===i?'opened reveal':'')+'"><i>'+(s.last?.id===i?'💎':'?')+'</i></span><strong>'+x.opens+'회'+(x.solved?' · ✓':'')+'</strong>'+(s.last?.id===i?'<span class="secret-delta '+(s.last.change<0?'loss':'gain')+'">'+sign(s.last.change)+'</span>':'')+'</button>').join('')+'</div><div class="row secret-tabs">'+s.boxes.map((x,i)=>button('inspect:'+i,String.fromCharCode(65+i)+' 기록',false,i===s.active)).join('')+'</div>';
  h+='<h3>상자 '+String.fromCharCode(65+b.id)+' 실험 기록</h3><p class="muted">이 상자를 몇 번 열었는지와 이번에 받은/잃은 양을 비교해. 다이아는 음수도 가능해.</p><div class="secret-clues">'+E.history(b).map(x=>'<div><strong>'+x.n+'회</strong> → <span class="secret-delta '+(x.change<0?'loss':'gain')+'">'+sign(x.change)+'</span> 💎</div>').join('')+'</div>';
  if(!b.opens)h+='<p>상자를 눌러 첫 실험을 시작해!</p>';if(b.solved)h+='<p>✓ '+esc(E.label(b.rule))+'</p>';else{h+='<p>'+(b.opens<4?'4회 이상 열면 규칙을 제출할 수 있어.':'어떤 규칙일까? 정답을 선택해.')+'</p><div class="secret-choices">'+b.options.map((id,j)=>button('guess:'+j,esc(E.label(id)),b.opens<4)).join('')+'</div>'}
  h+='<p class="muted">규칙 오답 시 이 라운드 상자와 규칙이 섞여. 다이아는 그대로 유지돼.</p><div class="msg" role="status">'+esc(message)+'</div>'+(s.badge?'<p class="muted">✦ 시크릿 박스 배지 보유 중</p>':'');root.innerHTML=h+'</div>'
 }
 function schedule(){clearTimeout(timer);if(s.phase!=='monster')return;timer=setTimeout(()=>{if(closed||!E.advance(s))return;message='';persist();draw()},1800)}
 function click(e){const el=e.target.closest('button[data-secret-campaign]');if(!el||el.disabled||closed)return;const [a,k]=el.dataset.secretCampaign.split(':'),i=Number(k);if(a==='replay'&&s.phase==='complete'){s=E.fresh(s.badge);message='';persist();draw();return}if(s.phase!=='play')return;
 if(a==='open'){const r=E.open(s,i);if(!r)return;message='상자 '+String.fromCharCode(65+i)+' '+r.n+'번째 열기: '+sign(r.change)+' 💎';opts.onEffect?.(r.change<0?'wrong':'tap');persist();draw();return}
 if(a==='inspect'&&Number.isInteger(i)&&s.boxes[i]){s.active=i;message='';persist();draw();return}
 if(a==='guess'){const b=s.boxes[s.active],r=E.guess(s,s.active,b.options[i]);if(r==='ignored')return;message=r==='wrong'?'오답! 상자 위치와 규칙이 바뀌었어.':r==='correct'?'규칙 발견!':'모든 규칙 발견!';if(r!=='round')opts.onEffect?.(r==='wrong'?'wrong':'merge');persist(r==='round');draw();if(r==='round')schedule()}
 }
 root.addEventListener('click',click);persist();draw();schedule();return ()=>{closed=true;clearTimeout(timer);root.removeEventListener('click',click)}
}
if(typeof module!=='undefined')module.exports=makeSecretCampaign();else window.BrainSecretCampaign={mount:mountSecret,normalize:makeSecretCampaign().normalize};
