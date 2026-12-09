import {LEVELS,ROUTES,storyAccess,chooseStory,RELEASE_AT,PROLOGUE,FIRST_CHESS,SECOND_CHESS,THIRD_CHESS,FOURTH_CHESS,COACH_GOAL_ELO,battleGoalEvent,beginStory,normalizeStory,advanceStory} from './story-2027-core.js?v=20261209-1';
import {initPrisonerChallenge} from './story-prisoner.js?v=20261206-3';

export function initStory2027({isAdmin=()=>false,now=()=>new Date(),member=()=>null,Chess,hasStockfish=()=>false,tokenBalance=()=>0,redeemToken=()=>({ok:false}),tokenOwns=()=>false,acquireStoryEngine=()=>true,releaseStoryEngine=()=>{},getElo=()=>null,hasJerry=()=>false,canLaunchGoal=()=>false,openGoalBattle=()=>{}}={}){
 const $=id=>document.getElementById(id);
 const open=$('story2027Open'),dialog=$('story2027Dialog'),form=$('story2027Form'),result=$('story2027Result'),levelBox=$('story2027Levels');
 if(!open||!dialog||!form||!result||!levelBox)return;
 const access=()=>storyAccess(now(),isAdmin()===true);
 const storageKey=()=>member()?.id?'jiho-story-2027-v1:'+member().id+':'+(isAdmin()?'admin-preview':'public'):null;
 const glyph={wp:'♙',wn:'♘',wb:'♗',wr:'♖',wq:'♕',wk:'♔',bp:'♟︎',bn:'♞',bb:'♝',br:'♜',bq:'♛',bk:'♚'};
 let selected=null,crelPlayed=null,state=null,activeKey=null,board=null,square=null;
 // Failed checkpoints survive closing/reopening the dialog in this page only.
 // Keys separate accounts and administrator/public progress.
 const unsaved=new Map();
 let saveWarning='',goalEpoch=0;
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
 function reset(){challenge.stop();selected=null;crelPlayed=null;state=null;board=null;square=null;form.reset();form.hidden=false;result.hidden=true;saveWarning='';showSaveWarning();$('story2027CrelLink').hidden=true;$('story2027Resume').hidden=!load();}
 function refresh(){
  const a=access(),locked=a==='locked',nextKey=storageKey();
  if(activeKey!==nextKey){goalEpoch++;if(dialog.open)dialog.close();activeKey=nextKey;reset();}
  open.hidden=locked;open.disabled=locked;
  $('story2027Status').textContent=a==='preview'?'관리자 전용 미리보기':'2027 · 스토리';
  $('story2027Badge').textContent=a==='preview'?'관리자 미리보기':'정식 공개';
  if(locked){if(dialog.open)dialog.close();reset();}
  if(!locked&&dialog.open&&['token','coach','jerry'].includes(state?.stage))render();
  return a;
 }
 function transition(event){if(access()==='locked'||!state||activeKey!==storageKey())return;state=advanceStory(state,event);save();render();}
 function renderBoard(){
  const el=$('story2027Board');el.replaceChildren();
  if(!Chess){$('story2027Message').textContent='체스 규칙을 불러오지 못했어요.';return;}
  if(!board)board=new Chess();
  const targets=square?board.moves({square,verbose:true}).map(m=>m.to):[];
  for(let r=8;r>=1;r--)for(let c=0;c<8;c++){
   const sq='abcdefgh'[c]+r,p=board.get(sq),b=document.createElement('button');b.type='button';b.className='story-square';
   b.style.background=(c+r)%2?'#84a08d':'#e8dbbd';b.style.color=p?.color==='w'?'#fff':'#17212c';
   b.style.textShadow=p?.color==='w'?'0 1px 3px #222':'none';b.textContent=p?glyph[p.color+p.type]:'';
   b.setAttribute('aria-label',sq+(p?' '+p.color+p.type:''));if(square===sq||targets.includes(sq))b.style.boxShadow='inset 0 0 0 3px #ecc75b';
   b.onclick=()=>{
    if(access()==='locked'||state?.stage!=='move')return;
    if(board.get(sq)?.color===board.turn()){square=sq;renderBoard();return;}
    if(!square||!targets.includes(sq))return;
    try{if(board.move({from:square,to:sq,promotion:'q'})){transition('legal-move');}}catch{}
   };el.append(b);
  }
 }
 function render(){
  if(!state||access()==='locked')return;
  form.hidden=true;result.hidden=false;
  $('story2027Route').textContent=ROUTES[state.choice.route];
  $('story2027Level').textContent='선택한 실력: '+LEVELS.find(l=>l.id===state.choice.level).label;
  const scene=state.stage==='prologue'||state.stage==='move'?PROLOGUE:state.stage==='first'||state.stage==='token'?FIRST_CHESS:['second','gambit','secondDone'].includes(state.stage)?SECOND_CHESS:['third','coach'].includes(state.stage)?THIRD_CHESS:['fourth','jerry','fourthDone'].includes(state.stage)?FOURTH_CHESS:null;
  $('story2027Chapter').textContent=scene?.title||'다음 이야기 준비 중';
  $('story2027Text').textContent=['prologue','first','second','third','fourth'].includes(state.stage)?scene.panels[state.index]:state.stage==='secondDone'?'두 번째 체스 완료!':state.stage==='fourthDone'?'네 번째 체스 완료! 다음 대국은 준비 중입니다.':state.stage==='pending'?'프롤로그 완료! 선택한 실력의 다음 대국은 준비 중입니다.':'목표: '+scene.objective;
  $('story2027Message').textContent='';
  $('story2027Next').hidden=!['prologue','first','second','secondDone','third','fourth'].includes(state.stage);
  $('story2027Board').hidden=state.stage!=='move';
  $('story2027Token').hidden=state.stage!=='token';
  $('story2027Prisoner').hidden=state.stage!=='gambit';
  const goal=['coach','jerry'].includes(state.stage);
  $('story2027BattleGoal').hidden=!goal;
  if(goal){const coaching=state.stage==='coach',elo=getElo();$('story2027GoalIcon').textContent=coaching?'🎓':'👑';$('story2027GoalTitle').textContent=coaching?'목표 Elo '+COACH_GOAL_ELO:'이로메리스 제리 · 에일리언의 왕';$('story2027GoalInfo').textContent=coaching?(Number.isFinite(elo)?'현재 Elo '+elo+' · ':'')+'코치 대국을 끝까지 완료하면 평가 결과로 확인해요. 기본 Elo만으로는 통과할 수 없어요.':hasJerry()?'3995 Elo 목표 난이도 · 체크메이트로 승리하세요.':'기존 제리 해금 조건(Platinum Premium 이상)을 먼저 충족하세요.';$('story2027GoalLaunch').textContent=coaching?'🎓 코치 평가 대국 열기':'♟️ 이로메리스 제리 대국 열기';}
  if(state.stage!=='gambit')challenge.stop();
  else if(!challenge.getGame()){$('story2027PrisonerNotice').textContent='1.Nf3 d5 2.b3 c5 3.e4 포지션에서 시작해 백으로 승리하세요.';$('story2027PrisonerRetry').hidden=false;$('story2027PrisonerRetry').textContent='▶ 갬빗 대국 시작';}
  if(state.stage==='move')renderBoard();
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
 open.onclick=()=>{if(refresh()==='locked')return;reset();if(!dialog.open)dialog.showModal();};
 $('story2027Close').onclick=()=>{if(dialog.open)dialog.close();};
 $('story2027Back').onclick=()=>{if(refresh()!=='locked')reset();};
 $('story2027Resume').onclick=()=>{if(access()==='locked'||activeKey!==storageKey())return;state=load();if(state){saveWarning=unsaved.has(activeKey)?'진행 상황을 저장하지 못했어요. 다시 저장해 주세요. 페이지를 새로고침하거나 나가면 미저장 진행 상황이 사라질 수 있어요.':'';showSaveWarning();render();}};
 $('story2027SaveRetry').onclick=()=>{if(access()==='locked'||!dialog.open||!state||activeKey!==storageKey())return;save();};
 $('story2027Next').onclick=()=>transition('next');
 $('story2027GoalLaunch').onclick=()=>{
  if(access()==='locked'||!activeKey||activeKey!==storageKey()||!['coach','jerry'].includes(state?.stage))return;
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
 window.addEventListener('jiho-account-change',refresh);
 window.addEventListener('jiho-token-balance-changed',()=>{if(dialog.open&&state?.stage==='token'&&access()!=='locked')render();});
 window.addEventListener('pagehide',()=>challenge.stop());
 window.addEventListener('pageshow',()=>{refresh();if(dialog.open&&state?.stage==='gambit')render();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 refresh();
 const remaining=RELEASE_AT-+now();
 if(remaining>0){const timer=setInterval(()=>{if(+now()>=RELEASE_AT){refresh();clearInterval(timer);}},60000);}
 // Snapshot the account, role and objective when a real main-game match starts.
 function battleGoal(){
  if(access()==='locked'||!activeKey||activeKey!==storageKey())return null;
  const checkpoint=state||load();
  if(!['coach','jerry'].includes(checkpoint?.stage))return null;
  return {key:activeKey,stage:checkpoint.stage,epoch:goalEpoch};
 }
 function completeBattleGoal(ticket,resultData){
  if(!ticket||access()==='locked'||!activeKey||ticket.key!==activeKey||activeKey!==storageKey()||ticket.epoch!==goalEpoch)return false;
  const checkpoint=state||load();
  if(checkpoint?.stage!==ticket.stage)return false;
  const event=battleGoalEvent(checkpoint.stage,resultData);if(!event)return false;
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
