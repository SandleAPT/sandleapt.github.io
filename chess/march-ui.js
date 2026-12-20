import {MARCH_RANKS,SCHOOL_PUZZLES,BREAK_PUZZLE,marchSeason,marchProgress,marchBot,recordMarchWin,puzzleStep,puzzleReply,submitMarchPuzzle,setMarchSkin,eventAttributes,saveEventAttributes,removeEventAttributes} from './march-event.js?v=20261220-engine-mate';
const glyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟︎'};
export function marchPiece(base,rank){
 if(!rank)return base;
 const wrap=document.createElement('span');wrap.className='march-piece-kit';wrap.style.setProperty('--belt',rank.color);
 const collar=document.createElement('span');collar.className='march-collar';collar.setAttribute('aria-hidden','true');
 const belt=document.createElement('span');belt.className='march-belt';if(rank.name==='품띠')belt.classList.add('poom');belt.setAttribute('aria-hidden','true');
 wrap.append(base,collar,belt);return wrap;
}
export function activeMarchSkin(id){const p=marchProgress(id);return marchSeason()!=='upcoming'&&p.skin?MARCH_RANKS[p.stage-1]:null;}
export function initMarch({Chess,member,openAccount,challenge,isBattleActive,draw}){
 const $=id=>document.getElementById(id),id=()=>member()?.id||null;
 const season=()=>marchSeason();
 const profile=$('marchProfile'),section=$('marchEvent'),board=$('marchPuzzleBoard'),school=$('marchSchool');
 let attempt=null,selected=null,lastIdentity='',lastSeason='';
 function notice(text){$('marchMessage').textContent=text;}
 function resetPuzzle(){attempt=null;selected=null;board.hidden=true;$('marchPuzzleGoal').textContent='';$('marchPuzzleReset').hidden=true;}
 function renderProfile(){
  const who=id(),p=eventAttributes(who);profile.hidden=!who;
  $('marchBirthForm').hidden=!who||!!p;
  $('marchProfileSummary').textContent=p?'이벤트 프로필 설정 완료 · 생년월일은 저장하지 않았어.':'선택 입력 · 새 학년과 5월 별자리 이벤트용';
  $('marchProfileClear').hidden=!p;
 }
 function render(){
  const who=id(),s=season(),p=marchProgress(who),attr=eventAttributes(who);
  if(lastIdentity!==String(who)){resetPuzzle();$('marchBirthDate').value='';$('marchProfileNotice').textContent='';lastIdentity=String(who);}
  if(lastSeason!==s){resetPuzzle();lastSeason=s;}
  renderProfile();
  section.hidden=s==='upcoming'||s==='ended'&&!p.stage&&!p.breakClear&&!p.school;
  if(section.hidden)return;
  const active=s==='active',rank=MARCH_RANKS[p.stage];
  $('marchSeasonText').textContent=active?'2027년 3월 한정 · 3월 31일까지':'3월 이벤트 종료 · 획득 보상은 계속 사용할 수 있어.';
  $('marchProgress').textContent=!who?'로그인하면 승급전에 참가할 수 있어.':p.broken?'저장 기록을 읽을 수 없어. 기존 기록은 유지할게.':rank?'현재 도전: '+rank.icon+' '+rank.name+' · '+rank.elo+' Elo · 겨루기 '+(p.win?'✓':'대기')+' · 품새 '+(p.puzzle?'✓':'대기'):'🏅 태권도의 달인! 검은띠 승급 완료';
  $('marchRewards').textContent='승급 '+p.stage+'/8 · 이벤트 토큰 '+(p.stage+(p.breakClear?1:0))+'개'+(p.stage===8?' · 🥋 태권도복 기물 세트 해금':'');
  $('marchLogin').hidden=!!who||!active;
  $('marchFight').disabled=!active||!marchBot(who)||isBattleActive();
  $('marchPoomsae').disabled=!active||!who||!rank||p.puzzle||p.broken;
  $('marchBreak').disabled=!active||!who||p.breakClear||p.broken;
  $('marchSkin').hidden=!p.stage;
  $('marchSkin').textContent=p.skin?'🥋 띠 스킨 끄기':'🥋 '+(p.stage===8?'태권도복 기물 세트':MARCH_RANKS[p.stage-1]?.name)+' 켜기';
  school.hidden=!active||!who||attr?.under18March!==true;
  $('marchSchoolProgress').textContent=p.school===3?'🎒 새 학년 준비 완료! 새 학년 배지 획득':'새 학년 준비 '+p.school+'/3 · 체스 교실';
  $('marchSchoolStart').disabled=p.school>=3||p.broken;
  const list=$('marchRanks');list.replaceChildren();
  MARCH_RANKS.forEach((r,i)=>{
   const row=document.createElement('div');row.className='march-rank-row'+(i===p.stage?' current':'');
   const a=document.createElement('span');a.textContent=r.icon+' '+r.name;const b=document.createElement('span');b.textContent=r.elo+' Elo';
   const c=document.createElement('span');c.textContent=i<p.stage?'✓ 통과':i===p.stage?'도전 중':'🔒';row.append(a,b,c);list.append(row);
  });
  if(attempt&&(!active||attempt.id!==who||attempt.kind==='poomsae'&&(attempt.stage!==p.stage||p.puzzle)||attempt.kind==='school'&&(attempt.stage!==p.school||school.hidden)||attempt.kind==='break'&&p.breakClear))resetPuzzle();
 }
 function begin(kind){
  if(season()!=='active'||!id())return;
  const p=marchProgress(id());let puzzle,stage;
  if(p.broken)return;
  if(kind==='poomsae'&&!p.puzzle){stage=p.stage;puzzle=MARCH_RANKS[stage]?.puzzle;}
  if(kind==='school'&&eventAttributes(id())?.under18March){stage=p.school;puzzle=SCHOOL_PUZZLES[stage];}
  if(kind==='break'&&!p.breakClear)puzzle=BREAK_PUZZLE;
  if(!puzzle)return;
  attempt={kind,puzzle,stage,id:id(),codes:[],started:performance.now()};selected=null;notice('');paintPuzzle();
 }
 function paintPuzzle(){
  if(!attempt)return;
  const view=puzzleStep(Chess,attempt.puzzle,attempt.codes);if(!view){resetPuzzle();return;}
  const game=view.game,targets=selected?game.moves({square:selected,verbose:true}):[];
  $('marchPuzzleGoal').textContent=attempt.puzzle.goal+ (attempt.kind==='break'?' · '+Math.max(0,Math.ceil((30000-(performance.now()-attempt.started))/1000))+'초':'');
  $('marchPuzzleReset').hidden=false;board.hidden=false;board.replaceChildren();
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
   const sq='abcdefgh'[c]+(8-r),piece=game.get(sq),cell=document.createElement('button');cell.type='button';
   cell.className='march-cell '+((r+c)%2?'dark':'light')+(selected===sq?' selected':'')+(targets.some(m=>m.to===sq)?' target':'');
   cell.textContent=piece?glyph[piece.color+piece.type]:'';cell.setAttribute('aria-label',sq+(piece?' '+piece.color+piece.type:''));
   cell.onclick=()=>{
    if(!attempt||season()!=='active'||attempt.id!==id())return;
    if(attempt.kind==='break'&&performance.now()-attempt.started>30000){resetPuzzle();notice('시간이 끝났어. 다시 도전해 봐.');return;}
    if(piece?.color===game.turn()){selected=sq;paintPuzzle();return;}
    const m=targets.find(x=>x.to===sq);if(!m)return;
    const code=m.from+m.to+(m.promotion||''),codes=[...attempt.codes,code];
    const played=puzzleStep(Chess,attempt.puzzle,codes);
    if(!played){selected=null;notice(attempt.puzzle.mate||attempt.puzzle.mateIn?'제한 수 안에 강제 체크메이트할 수 있는 수를 찾아 봐.':'이 품새에서 요구하는 전술을 찾아 봐.');paintPuzzle();return;}
    if(!played.complete){
     const reply=puzzleReply(Chess,attempt.puzzle,codes);
     if(!reply){resetPuzzle();notice('수순을 다시 시작해 줘.');return;}
     codes.push(reply);
    }
    const result=puzzleStep(Chess,attempt.puzzle,codes);if(!result){resetPuzzle();notice('수순을 다시 시작해 줘.');return;}
    attempt.codes=codes;selected=null;
    if(result.complete){
     const ans=submitMarchPuzzle(id(),Chess,attempt.kind,codes,{stage:attempt.stage,elapsedMs:performance.now()-attempt.started});
     resetPuzzle();notice(ans.ok?'✨ 목표 달성! 진행 상황을 확인해 봐.':ans.message);render();return;
    }
    notice('좋아! 다음 수를 찾아 봐.');paintPuzzle();
   };board.append(cell);
  }
 }
 $('marchBirthForm').onsubmit=e=>{
  e.preventDefault();
  const input=$('marchBirthDate'),value=input.value;input.value='';
  const result=saveEventAttributes(id(),value);
  $('marchProfileNotice').textContent=result.ok?'이벤트 조건만 기기에 저장했어.':'날짜를 확인하거나 저장 공간을 확인해 줘.';
  render();
 };
 $('marchProfileClear').onclick=()=>{if(removeEventAttributes(id())){resetPuzzle();$('marchProfileNotice').textContent='이벤트 프로필을 삭제했어.';render();}};
 $('marchLogin').onclick=()=>openAccount('login');
 $('marchFight').onclick=()=>{const bot=marchBot(id());if(bot&&!isBattleActive())challenge(bot);};
 $('marchPoomsae').onclick=()=>begin('poomsae');$('marchSchoolStart').onclick=()=>begin('school');$('marchBreak').onclick=()=>begin('break');
 $('marchPuzzleReset').onclick=()=>{if(attempt)begin(attempt.kind);};
 $('marchSkin').onclick=()=>{const p=marchProgress(id()),r=setMarchSkin(id(),!p.skin);if(r.ok){draw();render();}else notice(r.message);};
 const refresh=()=>{render();draw();};
 window.addEventListener('jiho-account-change',refresh);
 window.addEventListener('storage',e=>{if(e.key?.startsWith('jiho-march-2027-v1:')||e.key?.startsWith('jiho-event-attributes-2027-v1:'))refresh();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){$('marchBirthDate').value='';if(attempt?.kind==='break'){resetPuzzle();notice('격파는 화면을 벗어나면 다시 시작해야 해.');}}else refresh();});
 setInterval(()=>{
  if(lastSeason!==season())refresh();
  if(attempt?.kind==='break'){
   const remaining=Math.ceil((30000-(performance.now()-attempt.started))/1000);
   if(remaining<=0){resetPuzzle();notice('시간 종료! 다시 도전해 봐.');}
   else $('marchPuzzleGoal').textContent=attempt.puzzle.goal+' · '+remaining+'초';
  }
  if(!section.hidden)$('marchFight').disabled=season()!=='active'||!marchBot(id())||isBattleActive();
 },1000);
 render();
 return {render,record:match=>{const result=recordMarchWin(id(),match);if(result.ok)notice('🎉 겨루기 승리!');else notice(result.message);render();return result;}};
}
