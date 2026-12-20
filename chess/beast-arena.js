import {beastPortrait,beastMark} from './beast-art.js?v=20261220-land';
import {ANIMALS,PROMOTIONS,baseLineup,createBeastGame,legalActions,playBeastAction,chooseBeastAI,pieceDef,cellPieces,pieceAt,visibleCell,wallBetween,wallCountMax} from './beast-rules.js?v=20261220-land';
import {readDesigns} from './dragon-store.js?v=20261220-dragon';
const teams=['아쿠아','코랄'];
const HTML=`
<header class="dr-header"><div><p class="dr-eyebrow">JIHO CHESS LAB</p><h2 id="beastTitle">드래곤 룬 · 신수 대전</h2></div><button data-b="close" class="dr-close" aria-label="닫기">✕</button></header>
<div class="dr-tabs"><button data-b="legacy">기물 제작소 · 기존 룬 대전</button></div>
<div class="dr-game-layout">
 <section class="dr-play">
  <div class="dr-score"><div><span class="dr-team coral">코랄</span><small data-b="redCount"></small></div><div><strong data-b="turn"></strong><small data-b="turnCount"></small></div><div><span class="dr-team aqua">아쿠아</span><small data-b="blueCount"></small></div></div>
  <div class="beast-hand"><span>코랄 보유 기물</span><div data-b="redHand"></div></div>
  <div data-b="board" class="dr-board beast-board" role="group" aria-label="신수 대전 게임판"></div>
  <div class="beast-hand"><span>아쿠아 보유 기물</span><div data-b="blueHand"></div></div>
  <div class="beast-controls"><button data-b="wallMode" hidden>🔨 벽 설치</button><button data-b="cancel" hidden>선택 취소</button><strong data-b="walls">벽 0 / 4</strong></div>
  <div data-b="stackChoices" class="beast-stack-choices" hidden></div>
  <div data-b="promotion" class="beast-promotion" hidden><strong>거북이 진화 선택</strong><div data-b="promotionChoices"></div></div>
  <p data-b="message" class="dr-message" role="status" aria-live="polite"></p>
  <div data-b="pieceInfo" class="dr-piece-info"></div>
 </section>
 <aside class="dr-side">
  <h3>새 대국 설정</h3>
  <label>게임판<select data-b="size"><option value="3">3×4</option><option value="4">4×4 (건설자 추가)</option></select></label>
  <label>대전 방식<select data-b="mode"><option value="ai">AI 대국</option><option value="local">2인 대국 (같은 기기)</option></select></label>
  <label data-b="difficultyLabel">AI 난이도<select data-b="difficulty"><option value="easy">쉬움</option><option value="normal" selected>보통</option><option value="hard">어려움</option></select></label>
  <details data-b="customDetails" class="dr-rules"><summary>기물 편성</summary><div data-b="customLineup" class="dr-lineup"></div><p data-b="customNote" class="dr-muted"></p></details>
  <button data-b="newGame" class="dr-primary">새 대국 시작</button>
  <details class="dr-rules" open><summary>승리와 행동</summary><ul><li>왕이 잡히면 패배. 내 왕이 상대 끝줄에 도착하면 승리. 왕은 포획할 수 없어.</li><li>잡은 말은 내 보유 기물이 돼. 빈칸 또는 아군 거북이 칸에 놓으면 차례가 끝나. 거북이를 적 끝줄에 바로 놓을 수는 없어.</li><li>호랑이는 대각선으로 이동하면서 출발점의 바로 앞 기물을 잡아. 대각선의 왕이나 다른 기물은 잡지 못해. 정면 아군도 잡지만 꼬뿔소는 잡지 못해.</li><li>거북이는 아군에게 빈칸처럼 취급돼. 같은 칸에 겹쳐 서고 각각 움직일 수 있어. 상대에게는 거북이만 보여. 상대가 공격하면 거북이만 잡히고 위 기물은 살아남아. 이동하며 공격한 말은 출발 칸에 남아.</li><li>4×4의 건설자는 인접한 경계에 벽을 놓을 수 있어. 두 진영 합계 4개, 설치할 때 차례를 써. 대각선은 두 우회 경로가 모두 막히면 이동 불가.</li><li>암살자는 자기 차례 시작에 잡을 수 있는 인접 적 하나를 제자리에서 잡아. 이동은 못 해.</li><li>가능한 행동이 없으면 패배. 동일 상태 3회 또는 160턴이면 무승부.</li></ul></details>
  <details class="dr-rules"><summary>기물 도감</summary><div data-b="guide" class="beast-guide"></div></details>
 </aside>
</div>`;
const option=(value,label)=>{const e=document.createElement('option');e.value=value;e.textContent=label;return e;};
export function initBeastArena({member,tokenOwns,openLegacy,mount=null,variant='beast'}){
 const embedded=!!mount,dialog=document.createElement(embedded?'section':'dialog');dialog.id=variant==='land'?'landArena':'beastArena';dialog.setAttribute('aria-labelledby',variant==='land'?'landTitle':'beastTitle');dialog.innerHTML=variant==='land'?HTML.replaceAll('신수 대전','육상 대전').replace('beastTitle','landTitle').replace('<option value="4">4×4 (건설자 추가)</option>','').replace(/<li>호랑이는[^<]*<\/li>/,'<li>앵무새는 대각선 1칸, 사자는 상하좌우 1칸 이동·포획해.</li>').replace(/<li>4×4의 건설자는[^<]*<\/li>/,''):HTML;
 if(embedded){dialog.className='arena-embedded';dialog.hidden=true;mount.append(dialog);}else document.body.append(dialog);
 const isOpen=()=>embedded?!dialog.hidden:dialog.open;
 const show=()=>{if(embedded)dialog.hidden=false;else if(!dialog.open)dialog.showModal();};
 const hide=()=>{if(embedded){dialog.hidden=true;clearTimer();}else if(dialog.open)dialog.close();};
 const $=k=>dialog.querySelector('[data-b="'+k+'"]');
 let s=createBeastGame(3,null,[],variant),mode='ai',difficulty='normal',selected=null,selectedLayer=0,drop=null,wallMode=false,pending=null,last=null,notice='',timer=null,serial=0;
 let identity=member()?.id||null;
 const id=()=>member()?.id||null,owns=()=>!!id()&&tokenOwns(id(),'dragon-studio');
 const say=(k,v)=>{$(k).textContent=v;};
 const clearTimer=()=>{if(timer!==null)clearTimeout(timer);timer=null;serial++;};
 const clearSelection=()=>{selected=null;selectedLayer=0;drop=null;wallMode=false;pending=null;};
 const reset=(cols,lineup,custom)=>{s=createBeastGame(cols,lineup,custom||[],variant);mode=$('mode').value;difficulty=$('difficulty').value;clearTimer();clearSelection();last=null;notice='';};
 function library(){const data=readDesigns(id());return owns()&&!data.broken?data.pieces:[];}
 function renderLineup(preserve=true){
  const cols=Number($('size').value),base=baseLineup(cols,variant),old=preserve?[...$('customLineup').querySelectorAll('select')].map(e=>e.value):[],custom=library();
  $('customLineup').replaceChildren();
  for(let i=0;i<base.length;i++){
   const label=document.createElement('label'),select=document.createElement('select');label.textContent=ANIMALS[base[i]].name+' 자리';
   select.append(option(base[i],ANIMALS[base[i]].icon+' '+ANIMALS[base[i]].name));
   for(const p of custom)select.append(option(p.id,p.icon+' '+p.name));
   select.value=custom.some(p=>p.id===old[i])?old[i]:base[i];label.append(select);$('customLineup').append(label);
  }
  say('customNote',owns()?'저장한 커스텀 기물을 양쪽에 동일하게 편성할 수 있어. 왕은 고정이야.':'기본 기물은 추가 토큰 없이 사용 가능해. 제작소를 해금하면 직접 만든 기물도 편성할 수 있어.');
 }
 function refreshIdentity(){
  if(identity===id())return false;
  identity=id();renderLineup(false);reset(Number($('size').value));return true;
 }
 function portrait(type){return beastPortrait(type,pieceDef(s,type),document,embedded);}
 function mark(type,side){return beastMark(type,pieceDef(s,type),side,document,embedded);}
 function hand(side,actions,aiTurn){
  const key=side===0?'blueHand':'redHand',box=$(key);box.replaceChildren();
  if(!s.hands[side].length){const label=document.createElement('small');label.textContent='없음';box.append(label);return;}
  for(const type of new Set(s.hands[side])){
   const p=pieceDef(s,type),b=document.createElement('button');b.type='button';
   const label=p.name+' ×'+s.hands[side].filter(t=>t===type).length;
   if(embedded){b.append(portrait(type));const info=document.createElement('span');info.textContent=label;b.append(info);b.setAttribute('aria-label',label);}
   else b.textContent=p.icon+' '+label;
   const allowed=side===s.turn&&!aiTurn&&actions.some(a=>a.kind==='drop'&&a.type===type);b.disabled=!allowed;b.className=drop===type&&side===s.turn?'active':'';
   b.onclick=()=>{if(!allowed)return;selected=null;selectedLayer=0;wallMode=false;pending=null;drop=drop===type?null:type;render();};box.append(b);
  }
 }
 function describe(p){
  if(!p){say('pieceInfo','기물을 누르면 이동 능력을 볼 수 있어.');return;}
  const def=pieceDef(s,p.type);say('pieceInfo',def.icon+' '+def.name+' · '+(def.note||'커스텀 기물: '+def.moves.map(m=>'('+m.x+','+m.y+') '+({both:'이동/공격',move:'이동',capture:'공격'}[m.mode])).join(' · ')));
 }
 function render(){
  const actions=legalActions(s),aiTurn=mode==='ai'&&s.turn===1&&!s.result,mandatory=actions.some(a=>a.kind==='assassinate');
  const viewer=mode==='ai'?0:s.turn;
  const targets=drop?actions.filter(a=>a.kind==='drop'&&a.type===drop):selected===null?[]:actions.filter(a=>a.from===selected&&(a.layer??0)===selectedLayer&&(wallMode?a.kind==='wall':a.kind!=='wall'));
  const tigerTargets=new Set(targets.filter(a=>a.capture!=null).map(a=>a.capture));
  const board=$('board');board.style.setProperty('--cols',s.cols);board.replaceChildren();
  for(let i=0;i<s.board.length;i++){
   const p=visibleCell(s.board[i],viewer),stack=cellPieces(p),x=i%s.cols,y=Math.floor(i/s.cols),b=document.createElement('button'),available=targets.filter(a=>a.to===i),isTarget=available.length>0;
   b.type='button';b.className='dr-cell'+((x+y)%2?' dr-dark':'')+(y===0||y===3?' beast-goal':'')+(selected===i?' dr-selected':'')+(isTarget?' dr-target':'')+(last&&!(last.to!=null&&s.board[last.to]?.side!==viewer&&s.board[last.to]?.under)&&(last.from===i||last.to===i)?' dr-last':'')+(mandatory&&actions.some(a=>a.from===i)?' beast-special':'')+(tigerTargets.has(i)?' beast-tiger-capture':'')+(stack.length>1?' beast-stacked':'');
   const right=x<s.cols-1&&wallBetween(s,i,i+1),down=y<3&&wallBetween(s,i,i+s.cols);
   const coord='ABCD'[x]+(4-y);
   b.setAttribute('aria-label',coord+(p?' '+teams[p.side]+' '+stack.map(v=>pieceDef(s,v.type).name).join(' + ')+(stack.length>1?' 겹침 · 은신':''):' 빈 칸')+(tigerTargets.has(i)?' 호랑이 이동 시 포획':'')+(right?' 오른쪽 벽':'')+(down?' 아래쪽 벽':'')+(isTarget?' '+(available[0].kind==='wall'?'벽 설치 가능':available[0].kind==='assassinate'?'특수 포획 가능':'이동 가능'):''));
   if(p){
    const shown=selected===i?pieceAt(s,i,selectedLayer)||p:p;
    b.append(mark(shown.type,shown.side));
    if(stack.length>1){
     const badge=document.createElement('span');badge.className='beast-stack-badge';
     const other=stack[selected===i&&selectedLayer>0?0:1];badge.append(portrait(other.type));
     const count=document.createElement('span');count.textContent=pieceDef(s,other.type).name+(stack.length>2?' ×'+(stack.length-1):'')+' · 은신';badge.append(count);b.append(badge);
    }
   }
   if(tigerTargets.has(i)){const indicator=document.createElement('span');indicator.className='beast-tiger-mark';indicator.textContent='포획';b.append(indicator);}
   if(right){const e=document.createElement('span');e.className='beast-wall right';b.append(e);}
   if(down){const e=document.createElement('span');e.className='beast-wall down';b.append(e);}
   if(isTarget){const e=document.createElement('span');e.className='dr-target-dot'+(available[0].kind==='wall'?' wall-target':available[0].kind==='assassinate'?' special-target':'');b.append(e);}
   b.onclick=()=>{
    if(s.result||aiTurn){if(p)describe(p);return;}
    if(tigerTargets.has(i)&&!isTarget)return;
    if(isTarget){
     if(available.length>1&&available.every(a=>a.promote)){pending=available;render();return;}
     accept(available[0]);return;
    }
    drop=null;wallMode=false;pending=null;
    const options=[...new Set(actions.filter(a=>a.from===i).map(a=>a.layer??0))];
    if(p?.side===s.turn&&options.length){
     if(selected===i&&options.length>1){selectedLayer=options[(options.indexOf(selectedLayer)+1)%options.length];}
     else if(selected===i){selected=null;selectedLayer=0;}
     else{selected=i;selectedLayer=options[0];}
    }else{selected=null;selectedLayer=0;}
    render();if(p)describe(selected===i?pieceAt(s,i,selectedLayer):p);
   };board.append(b);
  }
  $('wallMode').hidden=selected===null||pieceAt(s,selected,selectedLayer)?.type!=='builder'||s.cols!==4;
  $('wallMode').disabled=aiTurn||!actions.some(a=>a.kind==='wall'&&a.from===selected&&(a.layer??0)===selectedLayer);
  $('wallMode').textContent=wallMode?'벽 설치 취소':'🔨 벽 설치';
  $('cancel').hidden=selected===null&&!drop&&!pending;
  const stackChoices=$('stackChoices');stackChoices.replaceChildren();const selectedStack=selected===null?[]:cellPieces(s.board[selected]);stackChoices.hidden=selectedStack.length<2||aiTurn;
  if(!stackChoices.hidden){
   const title=document.createElement('strong');title.textContent='겹친 기물 선택';stackChoices.append(title);
   selectedStack.forEach((p,layer)=>{
    if(layer&&selectedStack.slice(0,layer).some(v=>v.type===p.type))return;
    const b=document.createElement('button');b.type='button';b.textContent=pieceDef(s,p.type).name;b.disabled=!actions.some(a=>a.from===selected&&(a.layer??0)===layer);b.setAttribute('aria-pressed',String(layer===selectedLayer));b.onclick=()=>{selectedLayer=layer;wallMode=false;pending=null;render();};stackChoices.append(b);
   });
  }
  $('promotion').hidden=!pending;$('promotionChoices').replaceChildren();
  if(pending)for(const a of pending){const b=document.createElement('button');b.type='button';if(embedded){b.append(portrait(a.promote));const label=document.createElement('span');label.textContent=ANIMALS[a.promote].name;b.append(label);}else b.textContent=ANIMALS[a.promote].icon+' '+ANIMALS[a.promote].name;b.onclick=()=>accept(a);$('promotionChoices').append(b);}
  $('walls').hidden=s.cols!==4||variant==='land';say('walls','벽 '+s.walls.length+' / '+wallCountMax);
  say('turn',s.result?(s.result.winner===null?'무승부':teams[s.result.winner]+' 승리!'):aiTurn?'AI 생각 중…':teams[s.turn]+' 차례');
  say('turnCount',s.cols+'×4 · '+(mode==='ai'?'AI 대국':'2인 대국')+' · '+s.ply+'턴');
  say('blueCount',s.board.map(p=>visibleCell(p,viewer)).flatMap(cellPieces).filter(p=>p.side===0).length+(viewer===0?'개':'개 보임'));say('redCount',s.board.map(p=>visibleCell(p,viewer)).flatMap(cellPieces).filter(p=>p.side===1).length+(viewer===1?'개':'개 보임'));
  say('message',s.result?s.result.reason:pending?'진화할 기물을 선택해 줘.':mandatory?'암살자 특수 포획을 먼저 해야 해.':aiTurn?'AI가 행동을 고르는 중…':wallMode?'건설자와 인접한 경계를 선택해.':tigerTargets.size?'대각선 이동과 동시에 빨간 표시의 정면 기물을 잡아.':notice||'왕을 지키며 상대 끝줄까지 전진해!');
  hand(0,actions,aiTurn);hand(1,actions,aiTurn);describe(selected===null?null:pieceAt(s,selected,selectedLayer));
 }
 function accept(a){
  const n=playBeastAction(s,a);if(!n)return;
  const revealed=a.kind==='move'&&s.board[a.to]?.side!==s.turn&&s.board[a.to]?.under;
  s=n;last=a;clearSelection();
  notice=revealed?'거북이만 잡혔어. 은신했던 기물이 남아 공격자는 출발 칸에 있어.':a.kind==='move'&&a.capture!=null?'호랑이 이동 및 정면 포획 완료!':a.kind==='assassinate'?'암살 완료! 일반 차례를 계속해.':a.kind==='wall'?'벽을 설치했어.':a.promote?'거북이가 '+ANIMALS[a.promote].name+'로 진화했어!':'';
  render();schedule();
 }
 function schedule(){
  clearTimer();if(!isOpen()||mode!=='ai'||s.turn!==1||s.result)return;
  const mark=serial,position=s;timer=setTimeout(()=>{timer=null;if(serial!==mark||position!==s||!isOpen())return;const a=chooseBeastAI(s,difficulty);if(a)accept(a);},180);
 }
 $('close').onclick=hide;
 $('legacy').onclick=()=>{hide();openLegacy();};
 $('size').onchange=()=>renderLineup();
 $('mode').onchange=()=>{$('difficultyLabel').hidden=$('mode').value!=='ai';};
 $('newGame').onclick=()=>{
  if((s.ply||s.assassinsUsed.length)&&!s.result&&!window.confirm('진행 중인 신수 대전을 새로 시작할까?'))return;
  refreshIdentity();
  try{reset(Number($('size').value),[...$('customLineup').querySelectorAll('select')].map(e=>e.value),library());render();schedule();}
  catch{renderLineup(false);say('message','기물 편성을 다시 확인해 줘.');}
 };
 $('wallMode').onclick=()=>{wallMode=!wallMode;pending=null;render();};
 $('cancel').onclick=()=>{clearSelection();render();};
 dialog.addEventListener('close',clearTimer);
 window.addEventListener('jiho-account-change',()=>{refreshIdentity();if(isOpen()){renderLineup();render();schedule();}});
 window.addEventListener('jiho-token-balance-changed',()=>{if(isOpen())renderLineup();});
 window.addEventListener('storage',e=>{if(e.key==='jiho-dragon-designs-v1:'+id()||e.key==='jiho-chess-purchase-tokens-v1:'+id()){if(isOpen())renderLineup();}});
 for(const [type,p] of Object.entries(ANIMALS)){
  if(variant==='land'?['rhino','tiger','builder'].includes(type):['lion','parrot'].includes(type))continue;
  const row=document.createElement('p');if(embedded){row.append(portrait(type));const info=document.createElement('span');info.textContent=p.name+' · '+p.note;row.append(info);}else row.textContent=p.icon+' '+p.name+' · '+p.note;$('guide').append(row);
 }
 function open(){refreshIdentity();renderLineup();show();render();schedule();}
 renderLineup(false);render();
 return {open,close:hide};
}
