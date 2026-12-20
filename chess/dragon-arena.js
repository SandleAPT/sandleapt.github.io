import {appendMovementArrows} from './movement-arrows.js?v=20261220-arrows';
import {STUDIO_PRODUCT,ICONS,COLORS,CORE,DEFAULTS,defaultLineup,createGame,rune,movesFrom,playMove,chooseAI} from './dragon-rules.js?v=20261220-dragon';
import {DESIGN_PREFIX,readDesigns,saveDesign} from './dragon-store.js?v=20261220-dragon';
const sideNames=['아쿠아','코랄'];
const modeLabels={both:'이동·공격',move:'이동 전용',capture:'공격 전용'};
const modeSymbols={both:'◆',move:'○',capture:'×'};
const sideColor=['#5bd5d9','#fa8d83'];
const HTML=`
 <header class="dr-header"><div><p class="dr-eyebrow">JIHO CHESS LAB · ORIGINAL</p><h2 id="dragonTitle">드래곤 룬</h2></div><button data-dr="close" class="dr-close" aria-label="닫기">✕</button></header>
 <nav class="dr-tabs" aria-label="드래곤 룬 메뉴"><button data-dr="playTab" aria-pressed="true">대국</button><button data-dr="studioTab" aria-pressed="false">기물 제작소</button></nav>
 <div data-dr="gamePane" class="dr-game-layout">
  <section class="dr-play">
   <div class="dr-score"><div><span class="dr-team coral">코랄</span><div data-dr="redScore" class="dr-pips"></div></div><div><span class="dr-turn" data-dr="turn">아쿠아 차례</span><small data-dr="turnCount"></small></div><div><span class="dr-team aqua">아쿠아</span><div data-dr="blueScore" class="dr-pips"></div></div></div>
   <div data-dr="board" class="dr-board" role="group" aria-label="드래곤 룬 게임판"></div>
   <p data-dr="gameMessage" class="dr-message" role="status" aria-live="polite"></p>
   <div class="dr-piece-info" data-dr="pieceInfo"></div>
  </section>
  <aside class="dr-side">
   <h3>새 대국 설정</h3>
   <label>게임판<select data-dr="size"><option value="3">3×4</option><option value="4">4×4</option></select></label>
   <label>대전 방식<select data-dr="mode"><option value="ai">AI 대국</option><option value="local">2인 대국 (같은 기기)</option></select></label>
   <label data-dr="difficultyLabel">AI 난이도<select data-dr="difficulty"><option value="easy">쉬움</option><option value="normal" selected>보통</option><option value="hard">어려움</option></select></label>
   <div data-dr="lineup" class="dr-lineup"></div>
   <button data-dr="newGame" class="dr-primary">새 대국 시작</button>
   <p data-dr="lineupNote" class="dr-muted"></p>
   <details class="dr-rules"><summary>게임 규칙</summary><ul><li>양쪽이 동일한 기물 편성으로 시작해. 내 기물을 선택한 뒤 표시된 칸을 누르면 움직이거나 상대 기물을 잡아.</li><li>상대 핵심석을 잡거나, 핵심석 이외의 기물로 빛나는 룬칸에 착지해 에너지 3개를 먼저 모으면 승리해.</li><li>잡힌 기물은 사라져. 이동할 곳이 없으면 패배, 상태 3회 반복 또는 100턴이면 무승부야.</li><li>기물 이동 방향은 각 진영의 시점에 맞춰 회전해. 상대 기물도 눌러 이동 규칙을 확인할 수 있어.</li></ul></details>
  </aside>
 </div>
 <section data-dr="studioPane" hidden class="dr-studio">
  <div data-dr="lock" class="dr-lock"><div class="dr-lock-mark">✦</div><h3>기물 제작소</h3><p>이름과 모양, 이동할 방향, 공격 전용 칸, 뛰어넘기 규칙을 직접 만들어 봐.</p><p data-dr="walletBalance"></p><button data-dr="unlock" class="dr-primary">구매토큰 1개로 영구 해금</button><p class="dr-muted">업적에서 얻는 무료 게임 토큰이야. 실제 결제는 없어.</p></div>
  <div data-dr="editor" hidden class="dr-editor">
   <div class="dr-collection"><h3>내 기물</h3><button data-dr="addPiece">＋ 새 기물</button><div data-dr="library"></div><p class="dr-muted" data-dr="libraryCount"></p></div>
   <div class="dr-form">
    <div class="dr-form-top"><div data-dr="preview" class="dr-preview"></div><div><label>기물 이름<input data-dr="name" type="text" maxlength="16" autocomplete="off" placeholder="새 기물"></label><div class="dr-two"><label>모양<select data-dr="icon"></select></label><label>색상<select data-dr="color"></select></label></div></div></div>
    <h3>이동 규칙 설정</h3><p class="dr-muted">위쪽이 내 기물의 전진 방향이야. 칸을 누를 때마다 규칙이 바뀌어.</p>
    <div class="dr-legend"><span>◆ 이동·공격</span><span>○ 이동 전용</span><span>× 공격 전용</span><span>· 사용 안 함</span></div>
    <div class="dr-pattern-wrap"><span class="dr-forward">↑ 전진</span><div data-dr="pattern" class="dr-pattern" role="group" aria-label="이동 규칙 5×5"></div></div>
    <label class="dr-check"><input data-dr="jump" type="checkbox"> 중간에 다른 기물이 있어도 뛰어넘기</label>
    <button data-dr="savePiece" class="dr-primary">기물 저장</button><p class="dr-muted">저장한 기물은 대국 설정에서 양쪽에 동일하게 편성할 수 있어. 진행 중 대국의 규칙은 바뀌지 않아.</p>
   </div>
  </div>
  <p data-dr="studioMessage" class="dr-message" role="status" aria-live="polite"></p>
 </section>`;
const option=(value,label)=>{const e=document.createElement('option');e.value=value;e.textContent=label;return e;};
const emptyDraft=()=>({id:'custom-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)),name:'',icon:ICONS[0],color:COLORS[0],jump:false,moves:[]});
export function initDragonArena({member,isAdmin,openAccount,tokenOwns,tokenBalance,redeemToken,mount=null}){
 const embedded=!!mount,dialog=document.createElement(embedded?'section':'dialog');dialog.id='dragonArena';dialog.setAttribute('aria-labelledby','dragonTitle');dialog.innerHTML=HTML;
 if(embedded){dialog.className='arena-embedded';dialog.hidden=true;mount.append(dialog);}else document.body.append(dialog);
 const isOpen=()=>embedded?!dialog.hidden:dialog.open;
 const show=()=>{if(embedded)dialog.hidden=false;else if(!dialog.open)dialog.showModal();};
 const hide=()=>{if(embedded){if(!dialog.hidden){dialog.hidden=true;onClose();}}else if(isOpen())dialog.close();};
 const $=k=>dialog.querySelector('[data-dr="'+k+'"]');
 let game=createGame(3),gameMode='ai',gameDifficulty='normal',selected=null,inspected=null,last=null,aiTimer=null,serial=0,pane='play';
 let identity=member()?.id||null,library=readDesigns(identity),draft=emptyDraft(),draftRev=library.rev;
 const id=()=>member()?.id||null,owns=()=>!!id()&&tokenOwns(id(),STUDIO_PRODUCT);
 const say=(k,t)=>{$(k).textContent=t;};
 const clearAI=()=>{if(aiTimer!==null)clearTimeout(aiTimer);aiTimer=null;serial++;};
 function updateIdentity(){
  if(identity===id())return false;
  identity=id();clearAI();library=readDesigns(identity);draft=emptyDraft();draftRev=library.rev;
  game=createGame(Number($('size').value)||3);gameMode=$('mode').value;gameDifficulty=$('difficulty').value;
  selected=null;inspected=null;last=null;renderLineup(false);say('studioMessage','');return true;
 }
 function refreshLibrary(){library=readDesigns(id());}
 function renderLineup(preserve=true){
  const cols=Number($('size').value),existing=preserve?[...$('lineup').querySelectorAll('select')].map(e=>e.value):[];
  const pool=[...DEFAULTS,...(owns()&&!library.broken?library.pieces:[])];
  $('lineup').replaceChildren();
  for(let i=0;i<cols-1;i++){
   const label=document.createElement('label');label.textContent='기물 '+(i+1);
   const select=document.createElement('select');select.setAttribute('aria-label','기물 '+(i+1));for(const p of pool)select.append(option(p.id,p.icon+' '+p.name));
   select.value=pool.some(p=>p.id===existing[i])?existing[i]:defaultLineup(cols)[i];label.append(select);$('lineup').append(label);
  }
  $('difficultyLabel').hidden=$('mode').value!=='ai';
  say('lineupNote',owns()?'직접 만든 기물도 편성할 수 있어.':'기본 기물은 무료야. 제작소는 토큰 1개로 해금할 수 있어.');
 }
 function mark(piece,side,showMoves=false){
  const span=document.createElement('span');span.className='dr-piece';span.style.setProperty('--team',sideColor[side]);span.style.setProperty('--gem',piece.color);
  span.textContent=piece.icon;span.title=piece.name;if(embedded&&showMoves)appendMovementArrows(span,piece,side,piece.id,document);return span;
 }
 function describe(piece){
  const box=$('pieceInfo');box.replaceChildren();
  if(!piece){say('pieceInfo','기물을 선택하면 이동 규칙이 표시돼.');return;}
  const heading=document.createElement('strong');heading.textContent=piece.def.icon+' '+piece.def.name+(piece.def.id==='core'?' · 지켜야 할 핵심석':'');
  const grid=document.createElement('div');grid.className='dr-mini-pattern';
  const sign=piece.side===0?1:-1;
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
   const e=document.createElement('span'),m=piece.def.moves.find(m=>m.x*sign===x&&m.y*sign===y);
   e.textContent=!x&&!y?piece.def.icon:m?modeSymbols[m.mode]:'·';if(m)e.dataset.mode=m.mode;grid.append(e);
  }
  const txt=document.createElement('small');txt.textContent=(piece.def.jump?'뛰어넘기 가능':'중간 칸이 막히면 이동 불가')+' · ◆ 이동/공격 · ○ 이동 · × 공격';
  box.append(heading,grid,txt);
 }
 function paint(){
  const board=$('board'),targets=selected===null?[]:movesFrom(game,selected);
  board.style.setProperty('--cols',game.cols);board.replaceChildren();
  const aiTurn=gameMode==='ai'&&game.turn===1&&!game.result;
  for(let i=0;i<game.board.length;i++){
   const p=game.board[i],button=document.createElement('button'),target=targets.some(m=>m.to===i);
   button.type='button';button.className='dr-cell'+((Math.floor(i/game.cols)+i%game.cols)%2?' dr-dark':'')+(rune(game.cols,i)?' dr-rune':'')+(selected===i?' dr-selected':'')+(target?' dr-target':'')+(last&&(last.from===i||last.to===i)?' dr-last':'');
   const coord='ABCD'[i%game.cols]+(4-Math.floor(i/game.cols));
   button.setAttribute('aria-label',coord+(rune(game.cols,i)?' 룬칸':'')+(p?' '+sideNames[p.side]+' '+p.def.name:' 빈 칸')+(target?' 이동 가능':''));
   if(p)button.append(mark(p.def,p.side,true));
   if(target){const dot=document.createElement('span');dot.className='dr-target-dot';button.append(dot);}
   button.onclick=()=>{
    if(game.result||aiTurn){if(p){inspected=p;describe(p);}return;}
    if(selected!==null&&targets.some(m=>m.to===i)){accept({from:selected,to:i});return;}
    if(p){inspected=p;selected=p.side===game.turn?(selected===i?null:i):null;}else{selected=null;inspected=null;}
    paint();
   };board.append(button);
  }
  for(const [key,side] of [['blueScore',0],['redScore',1]]){
   $(key).replaceChildren();for(let i=0;i<3;i++){const e=document.createElement('span');e.className=i<game.score[side]?'filled':'';e.textContent='◆';$(key).append(e);}
  }
  say('turn',game.result?(game.result.winner===null?'무승부':sideNames[game.result.winner]+' 승리!'):aiTurn?'AI 생각 중…':sideNames[game.turn]+' 차례');
  say('turnCount',game.cols+'×4 · '+(gameMode==='ai'?'AI 대국':'2인 대국')+' · '+game.ply+'턴');
  say('gameMessage',game.result?game.result.reason:aiTurn?'코랄 AI가 수를 고르고 있어.':'핵심석을 지키고 룬 에너지 3개를 모아!');
  describe(inspected||game.board[selected]);
 }
 function accept(move){
  const next=playMove(game,move);if(!next)return;
  game=next;last=move;selected=null;inspected=game.board[move.to];paint();scheduleAI();
 }
 function scheduleAI(){
  clearAI();
  if(!isOpen()||pane!=='play'||game.result||gameMode!=='ai'||game.turn!==1)return;
  const current=serial,position=game;
  aiTimer=setTimeout(()=>{
   aiTimer=null;if(serial!==current||position!==game||!isOpen()||pane!=='play')return;
   const move=chooseAI(game,gameDifficulty);if(move)accept(move);
  },180);
 }
 function renderLock(){
  const unlocked=owns();$('lock').hidden=unlocked;$('editor').hidden=!unlocked;
  $('unlock').textContent=id()?(isAdmin()?'관리자 모드에서는 토큰 사용 불가':'구매토큰 1개로 영구 해금'):'로그인 후 해금';
  $('unlock').disabled=!!id()&&(isAdmin()||tokenBalance()<1);
  say('walletBalance',id()?'보유 구매토큰 '+tokenBalance()+'개':'먼저 계정에 로그인해 줘.');
 }
 function edit(p){draft=p?{...p,moves:p.moves.map(x=>({...x}))}:emptyDraft();draftRev=library.rev;renderEditor();}
 function renderLibrary(){
  const list=$('library');list.replaceChildren();
  for(const p of library.pieces){
   const button=document.createElement('button');button.type='button';button.className='dr-library-item'+(draft.id===p.id?' active':'');button.append(mark(p,0));const name=document.createElement('span');name.textContent=p.name;button.append(name);button.onclick=()=>{edit(p);say('studioMessage','');};list.append(button);
  }
  say('libraryCount',library.broken?'저장 기록을 읽을 수 없어.':library.pieces.length+' / 24개');
 }
 function readForm(){draft.name=$('name').value;draft.icon=$('icon').value;draft.color=$('color').value;draft.jump=$('jump').checked;}
 function renderPattern(){
  $('pattern').replaceChildren();
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
   const e=document.createElement('button');e.type='button';
   if(!x&&!y){e.disabled=true;e.className='dr-pattern-center';e.textContent=draft.icon;e.setAttribute('aria-label','기물 위치');}
   else{
    const m=draft.moves.find(m=>m.x===x&&m.y===y);e.textContent=m?modeSymbols[m.mode]:'·';e.dataset.mode=m?.mode||'off';e.setAttribute('aria-label','가로 '+x+', 세로 '+y+' '+(m?modeLabels[m.mode]:'사용 안 함'));
    e.onclick=()=>{
     readForm();const index=draft.moves.findIndex(m=>m.x===x&&m.y===y);
     if(index<0)draft.moves.push({x,y,mode:'both'});else if(draft.moves[index].mode==='both')draft.moves[index].mode='move';else if(draft.moves[index].mode==='move')draft.moves[index].mode='capture';else draft.moves.splice(index,1);
     renderPattern();renderPreview();
    };
   }
   $('pattern').append(e);
  }
 }
 function renderPreview(){const box=$('preview');box.replaceChildren(mark(draft,0,true));}
 function renderEditor(){
  renderLibrary();$('name').value=draft.name;$('icon').value=draft.icon;$('color').value=draft.color;$('jump').checked=draft.jump;
  $('savePiece').disabled=!!library.broken;$('addPiece').disabled=!!library.broken||library.pieces.length>=24;
  renderPattern();renderPreview();
 }
 function switchPane(next){
  pane=next;clearAI();$('gamePane').hidden=next!=='play';$('studioPane').hidden=next!=='studio';
  $('playTab').setAttribute('aria-pressed',String(next==='play'));$('studioTab').setAttribute('aria-pressed',String(next==='studio'));
  if(next==='studio'){renderLock();if(owns())renderEditor();}
  else{renderLineup();paint();scheduleAI();}
 }
 for(const icon of ICONS)$('icon').append(option(icon,icon));
 for(const [i,color] of COLORS.entries())$('color').append(option(color,['금빛','청록','하늘','보라','산호','연두'][i]));
 $('icon').onchange=$('color').onchange=()=>{readForm();renderPattern();renderPreview();};
 $('close').onclick=hide;
 $('playTab').onclick=()=>{if(pane==='studio'&&owns())readForm();switchPane('play');};
 $('studioTab').onclick=()=>{refreshLibrary();switchPane('studio');};
 $('size').onchange=()=>renderLineup();
 $('mode').onchange=()=>{$('difficultyLabel').hidden=$('mode').value!=='ai';};
 $('newGame').onclick=()=>{
  if(game.ply&&!game.result&&!window.confirm('진행 중인 드래곤 룬 대국을 새로 시작할까?'))return;
  updateIdentity();refreshLibrary();
  try{
   const cols=Number($('size').value),ids=[...$('lineup').querySelectorAll('select')].map(e=>e.value);
   game=createGame(cols,ids,owns()?library.pieces:[]);gameMode=$('mode').value;gameDifficulty=$('difficulty').value;
   clearAI();last=null;selected=null;inspected=null;paint();scheduleAI();
  }catch{renderLineup(false);say('gameMessage','기물 편성을 다시 확인해 줘.');}
 };
 $('unlock').onclick=()=>{
  if(!id()){if(!embedded)hide();openAccount('login');return;}
  if(owns()||isAdmin()||!window.confirm('무료 구매토큰 1개를 사용해 기물 제작소를 영구 해금할까?'))return;
  const result=redeemToken(STUDIO_PRODUCT);renderLock();
  if(result.ok){refreshLibrary();renderEditor();renderLineup();say('studioMessage','기물 제작소 해금 완료!');}
  else say('studioMessage',result.error||'해금하지 못했어.');
 };
 $('addPiece').onclick=()=>{if(owns()){refreshLibrary();edit(null);say('studioMessage','');}};
 $('savePiece').onclick=()=>{
  if(!owns()||id()!==identity){renderLock();return;}
  readForm();const result=saveDesign(id(),draft,draftRev);
  if(result.ok){library=result.state;draftRev=library.rev;draft={...library.pieces.find(p=>p.id===draft.id),moves:draft.moves.map(m=>({...m}))};renderEditor();renderLineup();say('studioMessage','기물을 저장했어! 대국에서 편성해 봐.');}
  else say('studioMessage',result.message);
 };
 function onClose(){if(pane==='studio'&&owns())readForm();clearAI();}
 dialog.addEventListener('close',onClose);
 window.addEventListener('jiho-account-change',()=>{const changed=updateIdentity();if(isOpen()){renderLock();renderLineup(!changed);if(pane==='studio'&&owns())renderEditor();paint();scheduleAI();}});
 window.addEventListener('jiho-token-balance-changed',()=>{if(isOpen()){renderLock();renderLineup();}});
 window.addEventListener('storage',e=>{
  if(e.key===DESIGN_PREFIX+id()){refreshLibrary();if(isOpen()){renderLibrary();renderLineup();say('studioMessage','다른 화면에서 기물이 변경됐어. 저장 전에 목록에서 다시 선택해 줘.');}}
  if(e.key==='jiho-chess-purchase-tokens-v1:'+id()&&isOpen()){renderLock();renderLineup();}
 });
 function open(next='play'){
  updateIdentity();refreshLibrary();if(isOpen()&&pane==='studio'&&owns())readForm();show();switchPane(next==='studio'?'studio':'play');
 }
 renderLineup(false);paint();renderEditor();
 return {open,close:hide};
}
