import {LEVELS,ROUTES,storyAccess,chooseStory,RELEASE_AT,PROLOGUE,FIRST_CHESS,SECOND_CHESS,THIRD_CHESS,FOURTH_CHESS,COACH_GOAL_ELO,battleGoalEvent,beginStory,normalizeStory,advanceStory,extraRoute,mateAfterMove,toughestReply,GLITCH_CHESS,FINAL_STORY,tailChapter,glitchGoal} from './story-2027-core.js?v=20261223-token-tutorial';
import {initPrisonerChallenge} from './story-prisoner.js?v=20261206-3';

export const JANUARY_STORY_END=Date.parse('2027-02-01T00:00:00+09:00');
export function januaryAutoStory(now){return +now>=RELEASE_AT&&+now<JANUARY_STORY_END;}

export function initStory2027({isAdmin=()=>false,now=()=>new Date(),member=()=>null,Chess,hasStockfish=()=>false,tokenBalance=()=>0,redeemToken=()=>({ok:false}),tokenOwns=()=>false,acquireStoryEngine=()=>true,releaseStoryEngine=()=>{},getElo=()=>null,hasJerry=()=>false,canLaunchGoal=()=>false,openGoalBattle=()=>{},autoLaunch=false,isAutoBusy=()=>false}={}){
 const $=id=>document.getElementById(id);
 const open=$('story2027Open'),dialog=$('story2027Dialog'),form=$('story2027Form'),result=$('story2027Result'),levelBox=$('story2027Levels');
 if(!open||!dialog||!form||!result||!levelBox)return;
 const access=()=>storyAccess(now(),isAdmin()===true);
 const storageKey=()=>member()?.id?'jiho-story-2027-v1:'+member().id+':'+(isAdmin()?'admin-preview':'public'):null;
 const glyph={wp:'♙',wn:'♘',wb:'♗',wr:'♖',wq:'♕',wk:'♔',bp:'♟︎',bn:'♞',bb:'♝',br:'♜',bq:'♛',bk:'♚'};
 let selected=null,crelPlayed=null,state=null,activeKey=null,board=null,square=null,boardKey=null,puzzleMoves=0;
 const puzzleControls=document.createElement('div');puzzleControls.hidden=true;puzzleControls.className='buttons';
 const resetPuzzle=document.createElement('button');resetPuzzle.type='button';resetPuzzle.textContent='↻ 퍼즐 다시 시작';resetPuzzle.className='control';
 const promote=document.createElement('div');promote.className='buttons';promote.hidden=true;puzzleControls.append(resetPuzzle,promote);$('story2027Board').after(puzzleControls);
 resetPuzzle.onclick=()=>{board=null;boardKey=null;square=null;promote.hidden=true;$('story2027Message').textContent='';renderBoard();};
 // Failed checkpoints survive closing/reopening the dialog in this page only.
 // Keys separate accounts and administrator/public progress.
 const unsaved=new Map();
 let saveWarning='',goalEpoch=0,autoOpenedId=null;
 const challenge=initPrisonerChallenge({Chess,board:$('story2027PrisonerBoard'),notice:$('story2027PrisonerNotice'),log:$('story2027PrisonerLog'),promotion:$('story2027PrisonerPromotion'),retry:$('story2027PrisonerRetry'),allowed:()=>access()!=='locked'&&dialog.open&&state?.stage==='gambit'&&activeKey===storageKey()&&(isAdmin()||hasStockfish()),onWin:()=>transition('prisoner-win'),acquire:acquireStoryEngine,release:releaseStoryEngine});
 function showSaveWarning(){
  $('story2027SaveWarning').textContent=saveWarning;
  $('story2027SaveWarning').hidden=!saveWarning;
  $('story2027SaveRetry').hidden=!saveWarning||!activeKey;
 }
 function save(){
  if(!state||activeKey!==storageKey())return false;
  if(!activeKey){saveWarning='로그인하지 않아 진행 상황을 저장하지 못했어요. 현재 페이지에서만 유지됩니다.';showSaveWarning();return false;}
  try{
   localStorage.setItem(activeKey,JSON.stringify(state));
   unsaved.delete(activeKey);saveWarning='';showSaveWarning();return true;
  }catch{
   unsaved.set(activeKey,state);
   saveWarning='진행 상황을 저장하지 못했어요. 다시 저장해 주세요. 페이지를 새로고침하거나 나가면 미저장 진행 상황이 사라질 수 있어요.';
   showSaveWarning();return false;
  }
 }
 function load(){
  if(activeKey&&unsaved.has(activeKey))return normalizeStory(unsaved.get(activeKey));
  try{return activeKey?normalizeStory(JSON.parse(localStorage.getItem(activeKey)||'null')):null;}catch{return null;}
 }
 function reset(){dialog.classList.remove('story-glitch');challenge.stop();selected=null;crelPlayed=null;state=null;board=null;boardKey=null;square=null;promote.hidden=true;puzzleControls.hidden=true;form.reset();form.hidden=false;result.hidden=true;saveWarning='';showSaveWarning();$('story2027CrelLink').hidden=true;$('story2027Resume').hidden=!load();}
 function refresh(){
  const a=access(),locked=a==='locked',nextKey=storageKey();
  if(activeKey!==nextKey){goalEpoch++;if(dialog.open)dialog.close();activeKey=nextKey;reset();}
  open.hidden=locked;open.disabled=locked;
  $('story2027Status').textContent=a==='preview'?'관리자 전용 미리보기':'2027 · 스토리';
  $('story2027Badge').textContent=a==='preview'?'관리자 미리보기':'정식 공개';
  if(locked){if(dialog.open)dialog.close();reset();}
  if(!locked&&dialog.open&&['token','coach','jerry','glitch'].includes(state?.stage))render();
  return a;
 }
 function transition(event){if(access()==='locked'||!state||activeKey!==storageKey())return;state=advanceStory(state,event);save();render();}
 function renderBoard(){
  const el=$('story2027Board'),message=$('story2027Message');el.replaceChildren();
  if(!Chess){message.textContent='체스 규칙을 불러오지 못했어요.';return;}
  const puzzle=state?.stage==='tailPuzzle'?tailChapter(state.index):state?.stage==='routePuzzle'?extraRoute(state.choice)?.chapters[state.index]:null;
  const key=state?.stage+':'+state?.choice?.level+':'+state?.index;
  if(!board||boardKey!==key){board=puzzle?new Chess(puzzle.fen):new Chess();boardKey=key;square=null;puzzleMoves=puzzle?.rule.startsWith('mate')?Number(puzzle.rule.slice(-1)):0;promote.hidden=true;}
  const active=()=>dialog.open&&access()!=='locked'&&activeKey===storageKey()&&['move','routePuzzle','tailPuzzle'].includes(state?.stage)&&boardKey===key;
  const targets=square?board.moves({square,verbose:true}):[];
  function play(m){
   if(!active())return;
   promote.hidden=true;square=null;
   try{
    const moved=board.move({from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})});
    if(!moved)return;
    if(!puzzle){transition('legal-move');return;}
    const uci=m.from+m.to+(m.promotion||'');
    if(puzzle.rule==='uci'){
     if(uci===puzzle.solution){transition('route-win');return;}
     board.undo();message.textContent='다른 방법을 생각해 봐! 틀린 수는 되돌렸어.';
    }else if(board.isCheckmate()){transition('route-win');return;}
    else if(!mateAfterMove(board,puzzleMoves)){board.undo();message.textContent='이 수로는 모든 응수를 이길 수 없어. 다시 생각해 봐!';}
    else{
     const reply=toughestReply(board,puzzleMoves);
     if(!reply){board.undo();message.textContent='다시 도전해 줘.';}
     else{board.move(reply);puzzleMoves--;message.textContent='흑의 응수: '+reply.san+' · 남은 백의 수: '+puzzleMoves;}
    }
   }catch{message.textContent='이 수를 둘 수 없어요. 다시 선택해 주세요.';}
   renderBoard();
  }
  for(let r=8;r>=1;r--)for(let c=0;c<8;c++){
   const sq='abcdefgh'[c]+r,p=board.get(sq),btn=document.createElement('button');btn.type='button';btn.className='story-square';
   btn.style.background=(c+r)%2?'#84a08d':'#e8dbbd';btn.style.color=p?.color==='w'?'#fff':'#17212c';
   btn.style.textShadow=p?.color==='w'?'0 1px 3px #222':'none';btn.textContent=p?glyph[p.color+p.type]:'';
   btn.setAttribute('aria-label',sq+(p?' '+p.color+p.type:''));if(square===sq||targets.some(m=>m.to===sq))btn.style.boxShadow='inset 0 0 0 3px #ecc75b';
   btn.onclick=()=>{
    if(!active()||!promote.hidden)return;
    if(board.get(sq)?.color===board.turn()){square=sq;renderBoard();return;}
    const choices=targets.filter(m=>m.to===sq);
    if(choices.length===1)play(choices[0]);
    else if(choices.length>1){
     promote.replaceChildren();
     for(const m of choices){const button=document.createElement('button');button.type='button';button.className='control';button.textContent=glyph['w'+m.promotion]+' '+({q:'퀸',r:'룩',b:'비숍',n:'나이트'}[m.promotion]||'');button.onclick=()=>play(m);promote.append(button);}
     const cancel=document.createElement('button');cancel.type='button';cancel.textContent='취소';cancel.onclick=()=>{promote.hidden=true;};promote.append(cancel);promote.hidden=false;
    }
   };el.append(btn);
  }
 }
 function render(){
  if(!state||access()==='locked')return;
  form.hidden=true;result.hidden=false;
  $('story2027Route').textContent=ROUTES[state.choice.route];
  $('story2027Level').textContent='선택한 실력: '+LEVELS.find(l=>l.id===state.choice.level).label;
  const route=extraRoute(state.choice),chapter=['tailScene','tailPuzzle'].includes(state.stage)?tailChapter(state.index):route?.chapters[state.index];
  const scene=['glitchScene','glitch','glitchDone'].includes(state.stage)?GLITCH_CHESS:state.stage==='prologue'||state.stage==='move'?PROLOGUE:state.stage==='first'||state.stage==='token'?FIRST_CHESS:['second','gambit','secondDone'].includes(state.stage)?SECOND_CHESS:['third','coach'].includes(state.stage)?THIRD_CHESS:['fourth','jerry','fourthDone'].includes(state.stage)?FOURTH_CHESS:null;
  $('story2027Chapter').textContent=['routeScene','routePuzzle','tailScene','tailPuzzle'].includes(state.stage)?chapter.title:['finalEnding','finalComplete'].includes(state.stage)?FINAL_STORY.ending:scene?.title||'다음 이야기 준비 중';
  $('story2027Text').textContent=['routeScene','tailScene'].includes(state.stage)?chapter.text:['routePuzzle','tailPuzzle'].includes(state.stage)?'목표: '+chapter.objective:state.stage==='finalEnding'?FINAL_STORY.endingText:state.stage==='glitch'?'목표: '+glitchGoal(state.choice.level).description:state.stage==='glitchDone'?(state.choice.level==='intro'?'Glitch Jerry: “ERROR?! You’re still here?”\n나: 아니, 체스 배운 지 얼마 안 됐다고!!\nGlitch Jerry: “…Fine. You may pass.”':'Glitch Jerry: “…Fine. You may pass.”\n👾 다섯 번째 체스 목표 달성!'):state.stage==='finalComplete'?'🏆 스토리 완료! 모든 챕터를 클리어했어요. 다시 선택에서 다른 루트나 처음부터 도전할 수 있어요.':['prologue','first','second','third','fourth','glitchScene'].includes(state.stage)?scene.panels[state.index]:state.stage==='secondDone'?'두 번째 체스 완료!':state.stage==='fourthDone'?'네 번째 체스 완료! 그런데 체스판에 오류가 나타나기 시작했다…':state.stage==='pending'?'프롤로그 완료! 선택한 실력의 다음 대국은 준비 중입니다.':'목표: '+scene.objective;
  $('story2027Message').textContent='';
  $('story2027Next').hidden=!['prologue','first','second','secondDone','third','fourth','fourthDone','routeScene','glitchScene','glitchDone','tailScene','finalEnding'].includes(state.stage);
  $('story2027Next').textContent=state.stage==='finalEnding'?'완료 ✓':['routeScene','tailScene'].includes(state.stage)?'퍼즐 시작 ▶':'다음 ▶';
  $('story2027Board').hidden=!['move','routePuzzle','tailPuzzle'].includes(state.stage);
  puzzleControls.hidden=!['routePuzzle','tailPuzzle'].includes(state.stage);promote.hidden=true;
  $('story2027Token').hidden=state.stage!=='token';
  $('story2027Prisoner').hidden=state.stage!=='gambit';
  const goal=['coach','jerry','glitch'].includes(state.stage);
  $('story2027BattleGoal').hidden=!goal;
  if(goal){const coaching=state.stage==='coach',glitch=state.stage==='glitch',elo=getElo();$('story2027GoalIcon').textContent=glitch?'👾':coaching?'🎓':'👑';$('story2027GoalTitle').textContent=glitch?'Glitch Jerry · ELO 10000':coaching?'목표 Elo '+COACH_GOAL_ELO:'이로메리스 제리 · ELO 2985';$('story2027GoalInfo').textContent=glitch?'Glitch-Error · 최선수 전용 · Stockfish 최대 강도 · 보스 표시 Elo 10000 (실측 아님) · '+glitchGoal(state.choice.level).description+'':coaching?(Number.isFinite(elo)?'현재 Elo '+elo+' · ':'')+'코치 대국을 끝까지 완료하면 평가 결과로 확인해요. 기본 Elo만으로는 통과할 수 없어요.':hasJerry()?'2985 Elo 목표 난이도 · 체크메이트로 승리하세요.':'기존 제리 해금 조건(Platinum Premium 이상)을 먼저 충족하세요.';$('story2027GoalLaunch').textContent=glitch?'👾 Glitch Jerry 대국 열기':coaching?'🎓 코치 평가 대국 열기':'♟️ 이로메리스 제리 대국 열기';}
  dialog.classList.toggle('story-glitch',['glitchScene','glitch','glitchDone'].includes(state.stage));
  if(state.stage!=='gambit')challenge.stop();
  else if(!challenge.getGame()){$('story2027PrisonerNotice').textContent='1.Nf3 d5 2.b3 c5 3.e4 포지션에서 시작해 백으로 승리하세요.';$('story2027PrisonerRetry').hidden=false;$('story2027PrisonerRetry').textContent='▶ 갬빗 대국 시작';}
  if(['move','routePuzzle','tailPuzzle'].includes(state.stage))renderBoard();else{board=null;boardKey=null;square=null;}
  if(state.stage==='token'){
   const admin=isAdmin(),owned=hasStockfish(),count=tokenBalance();
   $('story2027TokenInfo').textContent=admin?'관리자 체험: 실제 토큰은 소모하지 않습니다.':owned?(tokenOwns()?'구매토큰으로 이미 해금했습니다.':'이미 Stockfish를 사용할 수 있어요. 다시 구매할 필요는 없습니다.'):'보유 구매토큰: '+count+'개 · 필요: 1개';
   $('story2027Redeem').textContent=admin?'관리자 목표 체험 완료':owned?'해금 확인 후 진행':'구매토큰 1개로 Stockfish 해금';
   $('story2027Redeem').disabled=!admin&&!owned&&count<1;
   if(!admin&&!owned&&count<1)$('story2027Message').textContent='업적을 달성해 구매토큰을 얻은 뒤 돌아오세요. 저장에 성공하면 이어서 진행할 수 있어요.';
  }
 }
 for(const level of LEVELS){
  const label=document.createElement('label');label.style.cssText='display:flex;align-items:center;gap:10px;padding:9px;border:1px solid #6b6089;border-radius:9px';
  const input=document.createElement('input');input.type='radio';input.name='storyLevel';input.value=level.id;input.required=true;
  input.addEventListener('change',()=>{if(input.checked)selected=level.id;});
  label.append(input,document.createTextNode(level.label));levelBox.append(label);
 }
 for(const input of form.querySelectorAll('input[name="storyCrel"]'))input.addEventListener('change',()=>{if(input.checked){crelPlayed=input.value==='yes';$('story2027CrelLink').hidden=crelPlayed;}});
 function openStory(resume=false){
  if(refresh()==='locked')return false;
  reset();
  if(!dialog.open)dialog.showModal();
  if(member()?.id)autoOpenedId=member().id;
  if(resume)$('story2027Resume').onclick();
  return true;
 }
 function maybeAutoOpen(){
  if(!autoLaunch)return;
  const id=member()?.id;
  if(!id){autoOpenedId=null;return;}
  if(autoOpenedId&&autoOpenedId!==id)autoOpenedId=null;
  if(!januaryAutoStory(now())||isAdmin()||autoOpenedId===id)return;
  if(dialog.open){autoOpenedId=id;return;}
  if(isAutoBusy())return;
  if(refresh()==='locked')return;
  const checkpoint=load();
  if(checkpoint?.stage==='finalComplete'){autoOpenedId=id;return;}
  openStory(!!checkpoint);
 }
 open.onclick=()=>openStory(false);
 $('story2027Close').onclick=()=>{if(dialog.open)dialog.close();};
 $('story2027Back').onclick=()=>{if(refresh()!=='locked')reset();};
 $('story2027Resume').onclick=()=>{if(access()==='locked'||activeKey!==storageKey())return;state=load();if(state){saveWarning=unsaved.has(activeKey)?'진행 상황을 저장하지 못했어요. 다시 저장해 주세요. 페이지를 새로고침하거나 나가면 미저장 진행 상황이 사라질 수 있어요.':'';showSaveWarning();render();}};
 $('story2027SaveRetry').onclick=()=>{if(access()==='locked'||!dialog.open||!state||activeKey!==storageKey())return;save();};
 $('story2027Next').onclick=()=>transition('next');
 $('story2027GoalLaunch').onclick=()=>{
  if(access()==='locked'||!activeKey||activeKey!==storageKey()||!['coach','jerry','glitch'].includes(state?.stage))return;
  if(!canLaunchGoal()){$('story2027Message').textContent='진행 중인 대국을 먼저 끝내 주세요.';return;}
  const kind=state.stage;dialog.close();openGoalBattle(kind);
 };
 $('story2027PrisonerRetry').onclick=()=>{if(state?.stage==='gambit'&&access()!=='locked'&&(isAdmin()||hasStockfish()))challenge.start(state.choice.level);};
 $('story2027Redeem').onclick=()=>{
  if(access()==='locked'||state?.stage!=='token'||activeKey!==storageKey())return;
  if(isAdmin()||hasStockfish()){transition('stockfish-unlocked');return;}
  const r=redeemToken('stockfish');
  if(r.ok&&hasStockfish())transition('stockfish-unlocked');
  else $('story2027Message').textContent=r.error||'해금하지 못했어요.';
 };
 form.addEventListener('submit',event=>{
  event.preventDefault();if(refresh()==='locked')return;
  const choice=chooseStory(selected,crelPlayed);if(!choice)return;
  goalEpoch++;state=beginStory(choice);save();render();
 });
 dialog.addEventListener('close',reset);
 window.addEventListener('jiho-account-change',()=>{refresh();if(!member())autoOpenedId=null;if(autoLaunch)setTimeout(maybeAutoOpen,0);});
 window.addEventListener('jiho-token-balance-changed',()=>{if(dialog.open&&state?.stage==='token'&&access()!=='locked')render();});
 window.addEventListener('pagehide',()=>challenge.stop());
 window.addEventListener('pageshow',()=>{refresh();if(dialog.open&&state?.stage==='gambit')render();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 refresh();
 if(autoLaunch){setTimeout(maybeAutoOpen,0);setInterval(maybeAutoOpen,500);}
 const remaining=RELEASE_AT-+now();
 if(remaining>0){const timer=setInterval(()=>{if(+now()>=RELEASE_AT){refresh();clearInterval(timer);}},60000);}
 // Snapshot the account, role and objective when a real main-game match starts.
 function battleGoal(){
  if(access()==='locked'||!activeKey||activeKey!==storageKey())return null;
  const checkpoint=state||load();
  if(!['coach','jerry','glitch'].includes(checkpoint?.stage))return null;
  return {key:activeKey,stage:checkpoint.stage,epoch:goalEpoch,level:checkpoint.choice.level,glitch:checkpoint.stage==='glitch'?glitchGoal(checkpoint.choice.level):null};
 }
 function completeBattleGoal(ticket,resultData){
  if(!ticket||access()==='locked'||!activeKey||ticket.key!==activeKey||activeKey!==storageKey()||ticket.epoch!==goalEpoch)return false;
  const checkpoint=state||load();
  if(checkpoint?.stage!==ticket.stage||checkpoint.choice.level!==ticket.level)return false;
  const event=battleGoalEvent(checkpoint.stage,resultData,checkpoint.choice.level);if(!event)return false;
  const wasViewing=dialog.open&&form.hidden&&!!state;
  const previous=state;
  state=advanceStory(checkpoint,event);
  const persisted=save();
  if(wasViewing)render();
  else{state=previous?state:null;$('story2027Resume').hidden=!load();}
  return {completed:true,persisted};
 }
 return {refresh,battleGoal,completeBattleGoal};
}
