import {PRISONERS_GAMBIT} from './story-2027-core.js?v=20261206-3';
export function prisonerGame(Chess){
 const game=new Chess();
 for(const uci of PRISONERS_GAMBIT)game.move({from:uci.slice(0,2),to:uci.slice(2,4)});
 return game;
}
const uciOf=m=>m.from+m.to+(m.promotion||'');
export function initPrisonerChallenge({Chess,board,notice,log,promotion,retry,allowed,onWin,acquire=()=>true,release=()=>{},makeWorker=()=>new Worker('./stockfish-19-lite-single.js?v=installed-19-lite-1')}){
 const glyph={wp:'♙',wn:'♘',wb:'♗',wr:'♖',wq:'♕',wk:'♔',bp:'♟︎',bn:'♞',bb:'♝',br:'♜',bq:'♛',bk:'♚'};
 let game=null,worker=null,timer=null,generation=0,ready=false,thinking=false,selected=null,choices=[],leased=false,level='basic';
 function clearTimer(){if(timer!==null)clearTimeout(timer);timer=null;}
 function dispose(){generation++;clearTimer();if(worker)worker.terminate();worker=null;ready=false;thinking=false;if(leased){leased=false;release();}}
 function stop(){dispose();game=null;selected=null;choices=[];promotion.hidden=true;promotion.replaceChildren();board.replaceChildren();log.textContent='';}
 function fail(message){dispose();notice.textContent=message;retry.hidden=false;selected=null;choices=[];render();}
 function render(){
  board.replaceChildren();promotion.replaceChildren();promotion.hidden=!choices.length;
  if(!game)return;
  const playable=allowed()&&ready&&!thinking&&game.turn()==='w'&&!game.isGameOver();
  const targets=playable&&selected?game.moves({square:selected,verbose:true}):[];
  for(let r=8;r>=1;r--)for(let c=0;c<8;c++){
   const sq='abcdefgh'[c]+r,p=game.get(sq),b=document.createElement('button');b.type='button';b.className='story-square';
   b.style.background=(c+r)%2?'#84a08d':'#e8dbbd';b.style.color=p?.color==='w'?'#fff':'#17212c';b.style.textShadow=p?.color==='w'?'0 1px 3px #222':'none';
   b.textContent=p?glyph[p.color+p.type]:'';b.setAttribute('aria-label',sq+(p?' '+p.color+p.type:''));
   if(selected===sq||targets.some(m=>m.to===sq))b.style.boxShadow='inset 0 0 0 3px #ecc75b';
   b.onclick=()=>{
    if(!allowed()||!ready||thinking||!game||game.turn()!=='w'||game.isGameOver()||choices.length)return;
    if(game.get(sq)?.color==='w'){selected=selected===sq?null:sq;render();return;}
    const options=game.moves({verbose:true}).filter(m=>m.from===selected&&m.to===sq);
    if(options.length===1)play(options[0]);else if(options.length>1){choices=options;render();}
   };board.append(b);
  }
  for(const m of choices){const b=document.createElement('button');b.type='button';b.textContent=glyph['w'+m.promotion];b.onclick=()=>play(m);promotion.append(b);}
  if(choices.length){const cancel=document.createElement('button');cancel.type='button';cancel.textContent='취소';cancel.onclick=()=>{choices=[];render();};promotion.append(cancel);}
  log.textContent=game.history().map((san,i)=>(i%2===0?Math.floor(i/2)+1+'. ':'')+san).join(' ');
 }
 function finish(){
  if(!game?.isGameOver())return false;
  const win=game.isCheckmate()&&game.turn()==='b';
  const message=win?'승리! 프리즈너스 갬빗 목표 완료.':game.isCheckmate()?'Stockfish 승리. 다시 도전해 봐!':'무승부. 승리해야 목표를 완료할 수 있어.';
  dispose();notice.textContent=message;retry.hidden=win;render();
  if(win&&allowed())onWin();return true;
 }
 function play(move){
  if(!allowed()||!ready||thinking||game?.turn()!=='w'||game.isGameOver())return;
  try{game.move({from:move.from,to:move.to,promotion:move.promotion});}catch{return;}
  selected=null;choices=[];render();if(!finish())think();
 }
 function think(){
  if(!allowed()){stop();return;}
  if(!worker||!ready||thinking||!game||game.turn()!=='b'||finish())return;
  thinking=true;const id=generation;
  notice.textContent='Stockfish가 생각 중…';render();
  const moves=game.history({verbose:true}).map(uciOf);
  worker.postMessage('position startpos moves '+moves.join(' '));
  worker.postMessage('go movetime '+(level==='intermediate'?600:350));
  clearTimer();timer=setTimeout(()=>{if(id===generation&&thinking)fail('엔진 응답 시간 초과. 다시 도전해 줘.');},30000);
 }
 function start(nextLevel='basic'){
  stop();level=nextLevel;
  if(!allowed()){notice.textContent='스토리 접근 권한을 확인해 줘.';return false;}
  if(!acquire()){notice.textContent='진행 중인 본게임 대국을 먼저 종료해 줘.';retry.hidden=false;return false;}
  leased=true;game=prisonerGame(Chess);retry.hidden=false;retry.textContent='↻ 처음부터 다시 도전';notice.textContent='Stockfish 연결 중…';render();
  const id=generation;
  try{
   worker=makeWorker();
   timer=setTimeout(()=>{if(id===generation&&!ready)fail('Stockfish 연결 시간 초과. 다시 도전해 줘.');},30000);
   worker.onerror=()=>{if(id===generation)fail('Stockfish 연결 실패. 다시 도전해 줘.');};
   worker.onmessage=({data})=>{
    if(id!==generation||!worker||!allowed())return;
    for(const line of String(data).split('\n')){
     if(line.startsWith('jiho-engine-error')){fail('Stockfish 다운로드 실패. 다시 도전해 줘.');return;}
     if(line==='uciok'){worker.postMessage('setoption name UCI_LimitStrength value false');worker.postMessage('setoption name Skill Level value '+(level==='intermediate'?5:0));worker.postMessage('isready');}
     else if(line==='readyok'&&!ready){clearTimer();ready=true;think();}
     else if(line.startsWith('bestmove ')&&thinking){
      clearTimer();thinking=false;
      const u=line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)(?:\s|$)/)?.[1];
      const m=game.moves({verbose:true}).find(x=>uciOf(x)===u);
      if(!m||game.turn()!=='b'){fail('엔진이 합법적인 수를 반환하지 못했어.');return;}
      game.move({from:m.from,to:m.to,promotion:m.promotion});
      if(finish())return;
      notice.textContent='백 차례 · 네 차례야!';render();
     }
    }
   };worker.postMessage('uci');return true;
  }catch{fail('Stockfish 실행 실패. 다시 도전해 줘.');return false;}
 }
 return {start,stop,getGame:()=>game};
}
