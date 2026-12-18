import { explainReview,buildReviewPreview,summarizeReviewPreview } from './rvc-coach.js?v=20261218-coach-consistency';
// RVC bottom-sheet replay: non-interactive immutable game snapshots, no move is
// applied to the live board. Browser-local progress is controlled by the caller.
export function initRvcSheet({Chess,getSnapshot,getReport,getBest,getOpening=()=>null,getScore=()=>null,onReviewPosition,beginReview,completeReview,onNeedAnalysis,canOpen=()=>true,onClose}){
 const style=document.createElement('style');
 style.textContent=`
.rvc-replay-shade[hidden]{display:none!important}
.rvc-replay-shade{position:fixed;inset:0;z-index:100030;background:#030b18cc;display:flex;align-items:flex-end;justify-content:center}
.rvc-replay-panel{width:min(100%,880px);box-sizing:border-box;height:94dvh;max-height:94dvh;overflow-y:auto;background:linear-gradient(155deg,#163247,#101d31);color:#f2fff7;border:2px solid #77c6ba;border-bottom:0;border-radius:24px 24px 0 0;padding:16px 16px max(18px,env(safe-area-inset-bottom));box-shadow:0 -20px 55px #000b;animation:rvc-rise .36s ease-out}
@keyframes rvc-rise{from{transform:translateY(105%)}to{transform:translateY(0)}}
.rvc-replay-header{display:flex;align-items:center;justify-content:space-between;gap:8px}.rvc-replay-header h2{font-size:20px;margin:0}.rvc-replay-close{border:1px solid #7998a3;background:#37516b;border-radius:50%;width:41px;height:41px;color:#fff;font-size:26px;cursor:pointer}
.rvc-replay-opening{font-size:13px;color:#bff5d0;margin:6px 0;font-weight:700}.rvc-replay-opening[hidden]{display:none!important}
.rvc-replay-help{font-size:12px;line-height:1.55;color:#b5d6d9;margin:6px 0 12px}
.rvc-replay-stage{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;align-items:start}
.rvc-replay-board{width:100%;aspect-ratio:1;display:grid;grid-template-columns:repeat(8,1fr);border:3px solid #bfd5d1;border-radius:8px;overflow:hidden}
.rvc-replay-cell{aspect-ratio:1;min-width:0;position:relative;display:grid;place-items:center;font:clamp(17px,5vw,43px)/1 'Segoe UI Symbol','DejaVu Sans',serif}
.rvc-replay-cell.light{background:#eee3c9}.rvc-replay-cell.dark{background:#85a394}
.rvc-replay-cell.from{box-shadow:inset 0 0 0 99px #ffe6696b}.rvc-replay-cell.to{box-shadow:inset 0 0 0 99px #66ffd17a}
.rvc-replay-piece.white{color:#fffefa;text-shadow:0 1px 3px #142437,1px 0 #293649,-1px 0 #293649}
.rvc-replay-piece.black{color:#15202b;text-shadow:0 1px 1px #fff8}
.rvc-replay-eval{position:absolute;right:1px;top:1px;font:900 clamp(10px,2.3vw,16px)/1 system-ui;color:#075c58;text-shadow:0 1px #fff;z-index:2}
.rvc-replay-eval.blunder,.rvc-replay-eval.collapse,.rvc-replay-eval.losing-exchange{color:#e82134}.rvc-replay-eval.missed{color:#dc730c}.rvc-replay-eval.unnecessary{color:#ba8500}.rvc-replay-eval.mistake{color:#e76910}.rvc-replay-eval.great{color:#2586eb}.rvc-replay-eval.mate{color:#d58c00}
.rvc-replay-eval.collapse{font-size:clamp(21px,4vw,50px)}
.rvc-replay-robot{background:#1a3549;border:1px solid #658c98;border-radius:13px;padding:10px 8px;min-height:155px;display:flex;flex-direction:column;align-items:center;gap:7px}
.rvc-replay-face{font-size:42px}.rvc-replay-speech{background:#e6faef;color:#173b33;border-radius:13px;padding:11px 10px;width:100%;font-size:14px;line-height:1.75;overflow-wrap:anywhere;white-space:pre-line}
.rvc-replay-status{font-size:13px;color:#d5e8ea;text-align:center;padding:9px 2px;min-height:30px}
.rvc-replay-actions{position:sticky;bottom:0;background:#14283c;padding:9px 0;z-index:3;display:flex;gap:7px;flex-wrap:wrap;justify-content:center}.rvc-replay-actions button{border:1px solid #8fd1ba;background:#245641;border-radius:10px;padding:11px;color:#f3fff8;font-size:13px;font-weight:800;cursor:pointer}.rvc-replay-actions button:disabled{opacity:.4;cursor:default}
@media(max-width:560px){.rvc-replay-panel{height:96dvh;max-height:96dvh;padding:13px 12px max(14px,env(safe-area-inset-bottom))}.rvc-replay-stage{gap:10px;grid-template-columns:minmax(0,1fr)}.rvc-replay-board{max-width:min(100%,42dvh);margin:0 auto}.rvc-replay-robot{min-height:0;flex-direction:row;align-items:flex-start}.rvc-replay-face{font-size:30px;flex-shrink:0}.rvc-replay-speech{font-size:13px;padding:10px}}
.rvc-preview[hidden]{display:none!important}
.rvc-preview{margin:14px 0 4px;padding:12px;border:1px solid #658c98;border-radius:14px;background:#14293c}
.rvc-preview h3{margin:0 0 6px;font-size:15px}.rvc-preview p{margin:7px 0;font-size:12px;color:#c4e1df;line-height:1.5}
.rvc-preview-tabs,.rvc-preview-controls{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin:8px 0}
.rvc-preview button{padding:8px 10px;border:1px solid #76a9a4;border-radius:8px;background:#254655;color:#fff;font:inherit;font-size:12px;cursor:pointer}
.rvc-preview button[aria-pressed="true"]{background:#216951;border-color:#99e7c5}.rvc-preview button:disabled{opacity:.45;cursor:default}
.rvc-preview-board{max-width:340px;margin:8px auto;box-sizing:border-box}.rvc-preview-board .rvc-replay-cell{font-size:clamp(18px,5vw,34px)}
.rvc-preview-coord{position:absolute;bottom:1px;right:2px;font:9px system-ui;color:#203b36}
.rvc-preview-label{text-align:center;font-weight:700}
.rvc-best-line{display:flex;flex-wrap:wrap;gap:7px 12px;justify-content:space-between;background:#102b2a;border:1px solid #78ad98;border-radius:10px;padding:10px;color:#c7ffdd;font-size:14px;font-weight:800}
.rvc-preview-outcome{background:#1c3547;border:1px solid #55798a;border-radius:9px;padding:8px;text-align:center;line-height:1.65}
.rvc-preview-board .rvc-replay-cell.hint-from{outline:2px solid #f6c851;outline-offset:-3px}.rvc-preview-board .rvc-replay-cell.hint-to{outline:3px solid #26c9fa;outline-offset:-4px}
@media(prefers-reduced-motion:reduce){.rvc-replay-panel{animation:none}}
`;
 document.head.append(style);
 const overlay=document.createElement('div');overlay.id='rvcReplayOverlay';overlay.className='rvc-replay-shade';overlay.hidden=true;
 overlay.innerHTML=`<section class="rvc-replay-panel" role="dialog" aria-modal="true" aria-labelledby="rvcReplayTitle">
 <div class="rvc-replay-header"><h2 id="rvcReplayTitle">✨ RVC · 대국 복습</h2><button id="rvcReplayClose" type="button" class="rvc-replay-close" aria-label="복습 화면 닫기">×</button></div>
 <p id="rvcReplayHelp" class="rvc-replay-help">대국 마지막 장면이야. RVC를 누르면 처음부터 복습할 수 있어.</p>
 <p id="rvcReplayOpening" class="rvc-replay-opening" hidden></p>
 <div class="rvc-replay-stage"><div id="rvcReplayBoard" class="rvc-replay-board" aria-label="RVC 체스 복습판"></div>
 <aside class="rvc-replay-robot"><span class="rvc-replay-face" aria-hidden="true">🤖</span><div id="rvcReplaySpeech" class="rvc-replay-speech" role="status" aria-live="polite">좋아! 수를 넘기면서 최선의 수와 실수의 이유를 알아보자!</div></aside></div>
 <section id="rvcPreview" class="rvc-preview" hidden aria-label="엔진 예상 수순">
 <h3>♟️ 다음에 어떤 일이 생길까?</h3>
 <div id="rvcBestLine" class="rvc-best-line" role="status" aria-live="polite"></div>
 <div class="rvc-preview-tabs"><button id="rvcPreviewAfter" type="button" aria-pressed="true">실제 수 이후</button><button id="rvcPreviewBefore" type="button" aria-pressed="false">실수 전 추천 수</button></div>
 <p id="rvcPreviewHelp"></p>
 <div id="rvcPreviewBoard" class="rvc-replay-board rvc-preview-board" aria-label="예상 수순 체스판"></div>
 <p id="rvcPreviewLabel" class="rvc-preview-label" aria-live="polite"></p>
 <p id="rvcPreviewOutcome" class="rvc-preview-outcome" aria-live="polite"></p>
 <div class="rvc-preview-controls"><button id="rvcPreviewPrev" type="button">◀ 이전 수</button><button id="rvcPreviewNext" type="button">다음 수 ▶</button><button id="rvcPreviewReset" type="button">처음으로</button></div>
 </section>
 <p id="rvcReplayStatus" class="rvc-replay-status" role="status" aria-live="polite"></p>
 <div class="rvc-replay-actions">
 <button id="rvcReplayStart" type="button">🔍 RVC 복습 시작</button>
 <button id="rvcReplayPrev" type="button" hidden>◀ 이전</button>
 <button id="rvcReplayNext" type="button" hidden>다음 ▶</button>
 <button id="rvcReplayHighlights" type="button" hidden>✨ 하이라이트만 보기: OFF</button>
 <button id="rvcReplayFinish" type="button" hidden>🎁 복습 완료</button>
 </div></section>`;
 document.body.append(overlay);
 const find=id=>overlay.querySelector('#'+id),nodes={board:find('rvcReplayBoard'),help:find('rvcReplayHelp'),speech:find('rvcReplaySpeech'),status:find('rvcReplayStatus'),start:find('rvcReplayStart'),prev:find('rvcReplayPrev'),next:find('rvcReplayNext'),highlights:find('rvcReplayHighlights'),finish:find('rvcReplayFinish')};
 const pieceGlyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟︎'};
 let state=null, saved=null, previousFocus=null;
 let preview={position:null,mode:'after',key:'',index:0,frames:[]};
 const blocked=new Map();
 const release=()=>{for(const [el,value] of blocked)el.inert=value;blocked.clear();};
 const focusables=()=>Array.from(overlay.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')).filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);
 const identity=(snap,meta)=>JSON.stringify([meta?.accountId??null,meta?.gameId??null,!!meta?.live,snap.fens]);
 const open=meta=>{
  if(!canOpen(meta))return false;
  const snap=getSnapshot();if(!snap?.moves?.length)return false;
  const id=identity(snap,meta);
  if(!overlay.hidden&&state?.id===id)return true;
  if(!overlay.hidden)close();
  state=saved?.id===id?{...saved,...snap,meta:meta||{}}:{...snap,id,meta:meta||{},position:snap.moves.length,started:false,highlights:false,reachedEnd:false,finished:false,notice:''};
  previousFocus=document.activeElement;
  overlay.hidden=false;
  for(const el of document.body.children)if(el!==overlay&&!['SCRIPT','STYLE'].includes(el.tagName)){blocked.set(el,el.inert);el.inert=true;}
  render();find('rvcReplayClose').focus();return true;
 };
 const close=()=>{if(overlay.hidden)return;const meta=state?.meta;if(state?.started)saved={...state};overlay.hidden=true;state=null;preview={position:null,mode:'after',key:'',index:0,frames:[]};release();if(previousFocus?.isConnected)previousFocus.focus();previousFocus=null;onClose?.(meta);};
 const reset=()=>{close();saved=null;};
 const report=i=>getReport(i);
 const important=i=>{
  const move=state.moves[i],r=report(i);
  // Until Stockfish finishes, keep unknown moves visible instead of skipping
  // a blunder that has not yet received its engine grade.
  return ['bomb','pending','blunder','mistake','inaccuracy','brilliant','chain','collapse','mate','great','missed','losing-exchange','unnecessary'].includes(r.category)||move.san.includes('#')||move.san.includes('+');
 };
 const bubble=()=>{
  if(!state?.started&&state?.meta?.live)return '🤖 대국 일시 정지! 지금까지 둔 수를 복습하고, 닫으면 대국을 이어서 할 수 있어.';
  if(!state?.started)return '수고했어! RVC를 시작하면 잘 둔 수와 아쉬웠던 수를 같이 살펴볼 수 있어.';
  if(state.position===0)return '자, 처음으로 돌아왔어. 다음을 눌러 첫 수부터 살펴볼까?';
  const i=state.position-1,m=state.moves[i],r=report(i);
  return explainReview({Chess,beforeFen:state.fens[i],afterFen:state.fens[i+1],move:m,report:r,beforeScore:getScore(i),afterScore:getScore(i+1)});
 };
 const renderPreview=()=>{
  const section=find('rvcPreview'),boardEl=find('rvcPreviewBoard');
  const position=state?.position;
  if(!state?.started){
   section.hidden=true;preview={position:null,mode:'after',key:'',index:0,frames:[]};return;
  }
  if(preview.position!==position)preview={position,mode:'after',key:'',index:0,frames:[]};
  const beforePosition=Math.max(0,position-1),beforeScore=getScore(beforePosition),afterScore=getScore(position);
  const foul=state.moves[position-1]?.bombFoul?state.moves[position-1]:null;
  const after=buildReviewPreview(Chess,state.fens[position],foul?null:afterScore,12);
  const before=buildReviewPreview(Chess,state.fens[beforePosition],beforeScore,12);
  const actual=position?state.moves[position-1]:null,recommended=before[1]?.move;
  find('rvcBestLine').textContent='⭐ 최선의 수: '+(recommended?recommended.san+(beforeScore?.depth?' · 깊이 '+beforeScore.depth:''):'분석 대기 · 아직 확인되지 않음')+(actual?'   |   실제 수: '+actual.san+(recommended?.uci===actual.uci?' ✓ 일치':''):' · 첫 수 추천');
  const afterTab=find('rvcPreviewAfter'),beforeTab=find('rvcPreviewBefore');
  afterTab.disabled=false;beforeTab.disabled=false;
  afterTab.textContent='실제 수 이후';beforeTab.textContent='실수 전 추천 수';
  afterTab.setAttribute('aria-pressed',String(preview.mode==='after'));
  beforeTab.setAttribute('aria-pressed',String(preview.mode==='before'));
  const frames=preview.mode==='before'?before:after;
  const key=JSON.stringify([preview.mode,frames.map(f=>f.fen)]);
  if(key!==preview.key){preview.key=key;preview.index=0;}
  preview.frames=frames;preview.index=Math.min(preview.index,frames.length-1);
  const frame=frames[preview.index],g=new Chess(frame.fen),fragment=document.createDocumentFragment(),upcoming=frames[preview.index+1]?.move;
  for(let row=0;row<8;row++)for(let col=0;col<8;col++){
   const sq='abcdefgh'[state.flipped?7-col:col]+(state.flipped?row+1:8-row),piece=g.get(sq);
   const cell=document.createElement('div');cell.className='rvc-replay-cell '+((row+col)%2?'dark':'light');cell.setAttribute('aria-label',sq+(piece?' '+piece.color+piece.type:''));
   if(frame.move?.from===sq)cell.classList.add('from');if(frame.move?.to===sq)cell.classList.add('to');
   if(upcoming?.from===sq)cell.classList.add('hint-from');if(upcoming?.to===sq)cell.classList.add('hint-to');
   if(piece&&!(foul&&preview.mode==='after'&&foul.to===sq)){const span=document.createElement('span');span.className='rvc-replay-piece '+(piece.color==='w'?'white':'black');span.textContent=pieceGlyph[piece.color+piece.type];cell.append(span);}
   if(row===7||col===0){const label=document.createElement('small');label.className='rvc-preview-coord';label.textContent=(col===0?sq[1]:'')+(row===7?sq[0]:'');cell.append(label);}
   fragment.append(cell);
  }
  boardEl.replaceChildren(fragment);
  const info=summarizeReviewPreview(Chess,frames,preview.mode==='before'?beforeScore:afterScore,preview.index);
  find('rvcPreviewHelp').textContent=info.terminal?'이 위치는 대국이 끝난 상태야. 추천 수 탭에서 이전 선택을 볼 수 있어.':frames.length<2?'아직 확인된 예상 수가 없어. 엔진 분석이 완료되면 여기에 표시돼.':preview.mode==='after'?'실제로 둔 수 직후부터 시작해. 반격, 체크메이트 또는 기물 우위가 어떻게 이어지는지 확인해 봐.':'실제 수를 두기 전 위치야. 그 대신 추천한 최선의 수부터 재생해 봐. 실제 수와 같을 수도 있어.';
  find('rvcPreviewOutcome').textContent='현재: '+info.material+' · '+(info.next?'다음 추천: '+info.next+' · ':'')+'예상 결과: '+info.forecast;
  if(foul&&preview.mode==='after'){find('rvcPreviewHelp').textContent='킹 제거로 반칙패가 확정되어 이후 수순은 없어.';find('rvcPreviewOutcome').textContent='🚫 반칙패 · '+(foul.winner==='w'?'백':'흑')+' 승리';}
  find('rvcPreviewLabel').textContent=preview.index+'/'+(frames.length-1)+' · '+(frame.move?frame.move.number+(frame.move.color==='w'?'. ':'... ')+frame.move.san:preview.mode==='after'?'실제 수 직후':'실제 수 이전')+' · '+(foul&&preview.mode==='after'?'반칙패':g.isCheckmate()?'체크메이트':g.turn()==='w'?'백 차례':'흑 차례');
  find('rvcPreviewPrev').disabled=preview.index===0;find('rvcPreviewNext').disabled=preview.index>=frames.length-1;find('rvcPreviewReset').disabled=preview.index===0;
  section.hidden=false;
 };
 find('rvcPreviewAfter').onclick=()=>{preview.mode='after';renderPreview();};
 find('rvcPreviewBefore').onclick=()=>{preview.mode='before';renderPreview();};
 find('rvcPreviewPrev').onclick=()=>{preview.index=Math.max(0,preview.index-1);renderPreview();};
 find('rvcPreviewNext').onclick=()=>{preview.index=Math.min(preview.frames.length-1,preview.index+1);renderPreview();};
 find('rvcPreviewReset').onclick=()=>{preview.index=0;renderPreview();};
 const render=()=>{
  if(!state||overlay.hidden)return;
  if(!canOpen(state.meta)){close();return;}
  const {moves,fens,position,started}=state;
  const openingName=getOpening(position);
  const openingLabel=find('rvcReplayOpening');
  openingLabel.hidden=!openingName||openingName==='미분류 오프닝';
  openingLabel.textContent=openingLabel.hidden?'':'🔖 '+openingName;

  const last=position?moves[position-1]:null;
  const board=new Chess(fens[position]);
  const fragment=document.createDocumentFragment();
  for(let row=0;row<8;row++)for(let col=0;col<8;col++){
   const sq='abcdefgh'[state.flipped?7-col:col]+(state.flipped?row+1:8-row),piece=board.get(sq);
   const square=document.createElement('div');square.className='rvc-replay-cell '+((row+col)%2?'dark':'light');
   if(started&&last?.from===sq)square.classList.add('from');
   if(started&&last?.to===sq)square.classList.add('to');
   if(piece&&!(last?.bombFoul&&last.to===sq)){const glyph=document.createElement('span');glyph.className='rvc-replay-piece '+(piece.color==='w'?'white':'black');glyph.textContent=pieceGlyph[piece.color+piece.type];square.append(glyph);}
   if(started&&last?.to===sq){
    const r=report(position-1);if(r?.category&&r.category!=='pending'){
     const badge=document.createElement('span');badge.className='rvc-replay-eval '+r.category;badge.textContent=r.symbol;square.append(badge);
    }
   }
   fragment.append(square);
  }
  nodes.board.replaceChildren(fragment);
  nodes.help.textContent=started?'RVC · 대국 복습 · '+position+'/'+moves.length+'수 · '+(last?.san||'시작 위치')
    :state.meta.live?'관리자 전용 · 진행 중인 대국 복습':state.meta.event&&state.meta.official&&!state.meta.resigned&&state.meta.result===state.meta.player&&['green-drot','angry-piga','pigarina','red-rover'].includes(state.meta.botId)
      ?'❄️ 이벤트 승리! 마지막 체스판이야. RVC로 끝까지 복습한 뒤 🎁 복습 완료를 누르면 이번 대국의 재료가 ×2!'
      :'대국 종료! 마지막 수의 체스판을 보고 있어. RVC 복습 시작을 눌러 줘.';
  nodes.speech.textContent=bubble();
  renderPreview();
  nodes.status.textContent=state.notice||(started?'◀ 이전 · 다음 ▶ 으로 복습해. 하이라이트를 켜면 중요한 수만 이동해.':'🤖 대국 마지막 장면을 확인해 봐!');
  const eligibleBonus=!state.meta.live&&state.meta.event&&state.meta.official&&!state.meta.resigned&&state.meta.result===state.meta.player&&['green-drot','angry-piga','pigarina','red-rover'].includes(state.meta.botId);
  nodes.start.hidden=started;nodes.prev.hidden=!started;nodes.next.hidden=!started;nodes.highlights.hidden=!started;nodes.finish.hidden=!started||!eligibleBonus;
  nodes.prev.disabled=!started||position===0;nodes.next.disabled=!started||position>=moves.length;
  nodes.highlights.textContent='✨ 하이라이트만 보기: '+(state.highlights?'ON':'OFF');
  nodes.finish.disabled=!state.reachedEnd||state.finished;
  nodes.finish.textContent=state.finished?'✅ 복습 보상 확인 완료':'🎁 복습 완료';
 };
 const step=direction=>{
  if(!state?.started)return;
  if(!canOpen(state.meta)){close();return;}
  const {moves}=state;let next=state.position+direction;
  if(state.highlights){
   while(next>0&&next<moves.length&&!important(next-1))next+=direction;
  }
  state.position=Math.max(0,Math.min(moves.length,next));
  if(state.position===moves.length)state.reachedEnd=true;
  state.notice='';
  onReviewPosition?.(state.position);render();
 };
 nodes.start.onclick=()=>{
  if(!state||state.started)return;
  if(!canOpen(state.meta)){close();return;}
  const access=beginReview?.(state.meta);
  if(access&&!access.ok){state.notice='🔒 '+access.message;render();return;}
  state.started=true;state.position=0;state.notice='🤖 첫 수부터 차근차근 복습해 보자!';
  onNeedAnalysis?.();onReviewPosition?.(0);render();(nodes.next.disabled?find('rvcReplayClose'):nodes.next).focus();
 };
 nodes.prev.onclick=()=>step(-1);nodes.next.onclick=()=>step(1);
 nodes.highlights.onclick=()=>{if(!state)return;state.highlights=!state.highlights;render();};
 nodes.finish.onclick=()=>{
  if(!state?.started||!state.reachedEnd||state.finished||state.meta.live||!canOpen(state.meta))return;
  const bonus=completeReview?.(state.meta);
  state.finished=!!bonus?.ok||bonus?.already===true;
  state.notice=bonus?.message||'복습 완료!';
  render();
 };
 find('rvcReplayClose').onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
 overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();return;}if(e.key==='Tab'){const items=focusables(),first=items[0],last=items[items.length-1];if(!first){e.preventDefault();return;}if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
 document.addEventListener('focusin',e=>{if(!overlay.hidden&&!overlay.contains(e.target))find('rvcReplayClose').focus();});
 return {open,close,reset,isOpen:()=>!overlay.hidden,position:()=>state?.started?state.position:null,refresh:render};
}
