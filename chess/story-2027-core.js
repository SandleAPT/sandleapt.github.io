// 2027 story-mode release gate. This is a local UI gate, not server authorization.
export const RELEASE_AT=Date.parse('2026-12-31T15:00:00Z'); // 2027-01-01 00:00 KST
export const LEVELS=Object.freeze([
 {id:'intro',label:'입문',route:'beginner'},
 {id:'basic',label:'초급',route:'standard'},
 {id:'intermediate',label:'중급',route:'standard'},
 {id:'advanced',label:'고급',route:'standard'},
 {id:'grandmaster',label:'그랜드 마스터',route:'grandmaster'}
]);
export const ROUTES=Object.freeze({
 beginner:'입문 스토리',standard:'초급~고급 스토리',grandmaster:'그랜드 마스터 스토리'
});
export function storyAccess(date=new Date(),admin=false){
 const now=+date;
 if(!Number.isFinite(now))return 'locked';
 return now>=RELEASE_AT?'public':admin===true?'preview':'locked';
}
export function chooseStory(level,crelPlayed){
 const choice=LEVELS.find(x=>x.id===level);
 if(!choice||typeof crelPlayed!=='boolean')return null;
 return {level:choice.id,route:choice.route,crelPlayed};
}

export const PROLOGUE=Object.freeze({
 title:'프롤로그 · 평행우주의 눈빛',
 panels:Object.freeze([
  '아우… 머리 아파. 뭐 재미있는 거 없나? 크… 렐? 이게 뭐지? 어어… 내 몸이… 으아악!!!',
  '으아아~ — 쿵. 여기는 어디지? 크렐? 원소가 있네… 체스도 있고… 만져 볼—',
  '“거기, 당신은 누구소? 설마 그레이더스의 부하? 공격하라!”'
 ]),
 objective:'기물을 움직이기'
});
export const FIRST_CHESS=Object.freeze({
 title:'첫 번째 체스 · 원소세계와의 부딪힘',
 panels:Object.freeze([
  '감옥이네. 체스판밖에 없고… 오랜만에 체스나 둬 볼까?',
  '룰루랄라~ 경찰이다! 안녕하세요… 같이 체스 두실래요?',
  '경찰은 무시했지만, 곧 한 명의 죄수가 같은 감옥으로 들어올 것이라는 말을 듣고 들떴다. 하지만 계속 오지 않았다. 어떻게 된 일일까?'
 ]),
 objective:'구매토큰으로 스톡피쉬 잠금 해제'
});
export const SECOND_CHESS=Object.freeze({
 title:'두 번째 체스 · 감옥에서 깨달음',
 panels:Object.freeze(['체스만 두니까 지루하네… 잠깐, 나와 지금 딱 맞는 갬빗을 두면 재미있을 것 같은데?']),
 objective:'프리즈너스 갬빗으로 스톡피쉬를 이기기'
});
export const THIRD_CHESS=Object.freeze({
 title:'세 번째 체스 · 탈옥 실패',
 panels:Object.freeze([
  '후후… 체스 두는 척하며 탈출로를 마련했지… 야, 셋 세면 가는 거야! 하나, 둘… 야! 왜 가!',
  '이로써 탈출구는 다시 막혔다. 그리고 동료는 사형수가 되었고… 탈출구를 다시 마련해야 되네…'
 ]),
 objective:'자신의 엘로를 코치에게 평가받아 1200 이상이 되기'
});
export const FOURTH_CHESS=Object.freeze({
 title:'네 번째 체스 · 탈옥, 성공…?',
 panels:Object.freeze([
  '경찰에게 인정받았다고 이야기하고 싶지만 경찰이 훨씬 잘하긴 하군… 그렇다면! 그냥 뛰어!!!',
  '어이쿠… 문까지는 왔는데… 이 불길함은 뭐지?!',
  '“후훗… 넌… 힘이 있군… 원소를 조합할 수 있겠어… 마법사들은 그레이더스의 아버지, 포시지에게 모두 진압당했다… 너만이 우리의… 마지막 희망… 원소를 조합해라!”',
  '하지만 저는…\n“이건 명령이다.”\n저는 체스를 두고 싶어요!',
  '“거역… 참 용기 있구나… 그래. 체스… 체스… 으아악 머리가…”',
  '당신은… 당신은…\n이로메리스 제리 — 에일리언의 왕'
 ]),
 objective:'이로메리스 제리를 이기기'
});
export const GLITCH_JERRY_ID='story-glitch-jerry';
export const GLITCH_CHESS=Object.freeze({title:'다섯 번째 체스 · 글리치 제리',panels:Object.freeze(['Glitch-Error','Chess, with “Glitch Jerry”','뭐? 글리치 제리?','Yeah, you will be loser.']),objective:'Glitch Jerry · ELO 10000 — 난이도별 목표 달성'});
export const COACH_GOAL_ELO=1200;
export const JERRY_GOAL_BOT='brilliant-iromeris-jerry';
// Only actual completed match callbacks can satisfy these objectives.
export const GLITCH_GOALS=Object.freeze({intro:10,basic:20,intermediate:30,advanced:0,grandmaster:0});
export function glitchGoal(level){
 if(!Object.prototype.hasOwnProperty.call(GLITCH_GOALS,level))return null;
 const rounds=GLITCH_GOALS[level];
 return {level,rounds,description:rounds?rounds+'수 동안 버티기 (양쪽이 한 번씩 둔 것을 1수로 계산)':level==='advanced'?'무승부 또는 체크메이트로 승리':'체크메이트로 승리'};
}
export function glitchCleared(level,result){
 const goal=glitchGoal(level);
 if(!goal||result?.kind!=='boss'||result.botId!==GLITCH_JERRY_ID||result.resigned||result.practice)return false;
 if(result.won===true&&result.checkmate===true)return true;
 if(level==='advanced')return result.result==='draw';
 return goal.rounds>0&&Number.isInteger(result.rounds)&&result.rounds>=goal.rounds&&['ongoing','draw'].includes(result.result);
}
export function battleGoalEvent(stage,result,level){
 if(stage==='coach'&&result?.kind==='coach'&&result.completed===true&&result.mode==='coach'&&Number.isFinite(result.elo)&&result.elo>=COACH_GOAL_ELO)return 'coach-qualified';
 if(stage==='jerry'&&result?.kind==='boss'&&result.botId===JERRY_GOAL_BOT&&result.checkmate===true&&result.won===true)return 'jerry-win';
 if(stage==='glitch'&&glitchCleared(level,result))return 'glitch-win';
 return null;
}

 // Editable standalone routes; stage indices are chapter indices.
 const chapter=(title,text,objective,fen,rule,solution=null)=>Object.freeze({title,text,objective,fen,rule,solution});
 export const EXTRA_ROUTES=Object.freeze({
 beginner:Object.freeze({
  ending:'에필로그 · 첫 번째 별',endingText:'그레이더스의 흔적을 찾던 너는 체스 아카데미의 작은 문을 열었다. 제리는 미소 지었다. “처음의 한 수가 오늘의 너를 만들었군.” 원소의 별이 빛나고, 너는 새로운 여행을 시작한다. 입문 스토리 COMPLETE!',
  chapters:Object.freeze([
   chapter('첫 번째 체스 · 초록빛 광장','낯선 세계의 광장에서 그린 코어가 나타났다. “한 걸음부터 시작하자! 가운데 길을 열어 봐.”','백의 e폰을 두 칸 전진시켜 중앙을 차지해.', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','uci','e2e4'),
   chapter('두 번째 체스 · 원소의 다리','다리를 건너려면 상대 폰을 잡아 길을 열어야 한다. 스튜댄츠가 대각선의 비밀을 알려 준다.','e4의 백 폰으로 d5의 흑 폰을 잡아.', '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1','uci','e4d5'),
   chapter('세 번째 체스 · 왕의 쉼터','코치가 말했다. “용기만큼 중요한 것이 왕의 안전이야. 두 기물이 함께 움직이는 특별한 수를 찾아봐.”','백의 킹사이드 캐슬링을 해 봐.', '4k3/8/8/8/8/8/8/4K2R w K - 0 1','uci','e1g1'),
   chapter('네 번째 체스 · 별빛의 문','제리가 지키는 별빛의 문에 도착했다. “한 수로 체스의 여행을 마무리해 보렴.”','백으로 한 수 체크메이트를 만들어.', '7k/8/5KQ1/8/8/8/8/8 w - - 0 1','mate1')
  ])}),
 grandmaster:Object.freeze({
  ending:'에필로그 · 64개의 별',endingText:'마지막 문이 열리고 우주 체스판의 64개 별이 빛났다. 제리는 고개를 끄덕였다. “위대한 마스터는 모든 수를 아는 사람이 아니라, 보이지 않는 가능성을 발견하는 사람이지.” 그레이더스의 흔적이 사라지고 두 세계가 연결되었다. GRANDMASTER STORY COMPLETE!',
  chapters:Object.freeze([
   chapter('첫 번째 체스 · 균열의 수호자','크렐의 균열 너머에서 두 개의 원소가 같은 순간에 빛난다. 플리크는 두 목표를 한 번에 겨누라고 한다.','나이트로 흑 킹과 퀸을 동시에 공격하는 포크를 만들어.', '3q3k/8/8/4N3/8/8/8/6K1 w - - 0 1','uci','e5f7'),
   chapter('두 번째 체스 · 뒤집힌 법칙','마스터 그레이머가 속삭였다. “가장 강한 기물이 언제나 가장 좋은 선택은 아니야.”','폰을 나이트로 승격해 즉시 체크를 만들어.', '8/4P1k1/8/5K2/8/8/8/8 w - - 0 1','uci','e7e8n'),
   chapter('세 번째 체스 · 미래의 갈림길','GM 스모이가 미래의 모든 갈림길을 보여 준다. 어느 길을 선택하든 승리가 보장되어야 한다.','상대의 모든 응수에 대해 두 수 이내 강제 체크메이트를 찾아.', '7k/8/5K2/5Q2/8/8/8/8 w - - 0 1','mate2'),
   chapter('네 번째 체스 · 이로메리스의 마지막 별','제리가 최후의 시험을 제시했다. “내가 어떤 수로 응수하든, 세 수 안에 끝낼 수 있겠니?”','상대의 모든 응수에 대해 세 수 이내 강제 체크메이트를 찾아.', '7k/8/8/4K3/3Q4/8/8/8 w - - 0 1','mate3')
  ])})
 });
 const AFTER_GLITCH=Object.freeze([
  chapter('여섯 번째 체스 · 오류의 조각','제리가 남긴 오류가 체스판 위를 떠돌았다. 코치가 그 조각들을 정리할 수 있는 한 수를 알려 달라고 한다.','백으로 뒷줄 체크메이트를 완성해.', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1','mate1'),
  chapter('일곱 번째 체스 · 역전된 세계','체스판이 뒤집히고 두 세계의 문이 겹쳤다. 플리크가 말했다. “모든 응수를 읽어야 문이 안정돼.”','백으로 두 수 이내 강제 체크메이트를 찾아.', '7k/8/8/5K2/4Q3/8/8/8 w - - 0 1','mate2'),
  chapter('여덟 번째 체스 · 마지막 비트','글리치 제리의 목소리가 다시 들린다. “One last chess.” 마지막 원소의 빛이 왕의 길을 비춘다.','백으로 세 수 이내 강제 체크메이트를 찾아.', '6k1/8/8/4K3/4R3/8/8/8 w - - 0 1','mate3')
 ]);
 export const FINAL_STORY=Object.freeze({ending:'에필로그 · 오류를 넘어',endingText:'마지막 체스가 끝났다. 글리치 제리는 웃으며 손을 내밀었다. “Good game.” 체스와 CREL, 두 세계의 문이 열리고 64개의 별이 제자리로 돌아왔다. 너는 여덟 번째 체스를 끝까지 해냈다. STORY COMPLETE!'});
 export function tailChapter(index){return AFTER_GLITCH[index]||null;}
 export function extraRoute(choice){return EXTRA_ROUTES[choice?.route]||null;}
 // Every defence must permit a mate within the remaining white moves.
 export function matePossible(game,n){
  if(n<1)return false;
  return game.moves({verbose:true}).some(m=>{
   game.move(m);let ok;
   try{ok=mateAfterMove(game,n);}finally{game.undo();}
   return ok;
  });
 }
 export function mateAfterMove(game,n){
  if(game.isCheckmate())return true;
  if(n<=1)return false;
  const replies=game.moves({verbose:true});
  return replies.length>0&&replies.every(reply=>{
   game.move(reply);let ok;
   try{ok=matePossible(game,n-1);}finally{game.undo();}
   return ok;
  });
 }
 export function toughestReply(game,n){
  const replies=game.moves({verbose:true});let best=null,score=-1;
  for(const reply of replies){
   game.move(reply);let needed=1;
   try{while(needed<n&&!matePossible(game,needed))needed++;}finally{game.undo();}
   if(needed>score){best=reply;score=needed;}
  }
  return best;
 }

export const PRISONERS_GAMBIT=Object.freeze(['g1f3','d7d5','b2b3','c7c5','e2e4']);
// All three standard difficulties share the existing four-chapter path.
export const firstChessAvailable=choice=>choice?.route==='standard'&&['basic','intermediate','advanced'].includes(choice.level);
export function beginStory(choice){
 const c=chooseStory(choice?.level,choice?.crelPlayed);return c?{choice:c,stage:'prologue',index:0}:null;
}
export function normalizeStory(raw){
 const c=chooseStory(raw?.choice?.level,raw?.choice?.crelPlayed);if(!c)return null;
 const stages=['prologue','move','first','token','second','gambit','secondDone','third','coach','fourth','jerry','fourthDone','complete','pending','routeScene','routePuzzle','routeEnding','routeComplete','glitchScene','glitch','glitchDone','tailScene','tailPuzzle','finalEnding','finalComplete'];
 let stage=stages.includes(raw.stage)?raw.stage:'prologue';
 if(['first','second','gambit','secondDone','third','coach','fourth','jerry','fourthDone','complete'].includes(stage)&&!firstChessAvailable(c))stage='pending';
 const extra=extraRoute(c);
 if(stage==='routeEnding'||stage==='routeComplete')return {choice:c,stage:'glitchScene',index:0};
 if(stage==='pending'&&firstChessAvailable(c))return {choice:c,stage:'first',index:0};
 if(extra&&stage==='pending'){stage='routeScene';return {choice:c,stage,index:0};}
 if(!extra&&['routeScene','routePuzzle','routeEnding','routeComplete'].includes(stage))stage='pending';
 if(stage==='complete')stage='second'; // Migrate the old first-chess completion checkpoint.
 const limit=stage==='glitchScene'?GLITCH_CHESS.panels.length:stage==='tailScene'||stage==='tailPuzzle'?AFTER_GLITCH.length:stage==='routeScene'||stage==='routePuzzle'?extra.chapters.length:stage==='first'?FIRST_CHESS.panels.length:stage==='second'?SECOND_CHESS.panels.length:stage==='third'?THIRD_CHESS.panels.length:stage==='fourth'?FOURTH_CHESS.panels.length:PROLOGUE.panels.length;
 return {choice:c,stage,index:Math.max(0,Math.min(limit-1,Number.isInteger(raw.index)?raw.index:0))};
}
export function advanceStory(state,event){
 const s=normalizeStory(state);if(!s)return null;
 if(event==='next'&&s.stage==='prologue')return s.index+1<PROLOGUE.panels.length?{...s,index:s.index+1}:{...s,stage:'move',index:0};
 if(event==='legal-move'&&s.stage==='move')return {...s,stage:extraRoute(s.choice)?'token':firstChessAvailable(s.choice)?'first':'pending',index:0};
 if(event==='next'&&s.stage==='routeScene')return {...s,stage:'routePuzzle'};
 if(event==='route-win'&&s.stage==='routePuzzle')return s.index+1<extraRoute(s.choice).chapters.length?{...s,stage:'routeScene',index:s.index+1}:{...s,stage:'glitchScene',index:0};
 if(event==='next'&&s.stage==='fourthDone')return {...s,stage:'glitchScene',index:0};
 if(event==='next'&&s.stage==='glitchScene')return s.index+1<GLITCH_CHESS.panels.length?{...s,index:s.index+1}:{...s,stage:'glitch',index:0};
 if(event==='glitch-win'&&s.stage==='glitch')return {...s,stage:'glitchDone',index:0};
 if(event==='next'&&s.stage==='glitchDone')return {...s,stage:'tailScene',index:0};
 if(event==='next'&&s.stage==='tailScene')return {...s,stage:'tailPuzzle'};
 if(event==='route-win'&&s.stage==='tailPuzzle')return s.index+1<AFTER_GLITCH.length?{...s,stage:'tailScene',index:s.index+1}:{...s,stage:'finalEnding',index:0};
 if(event==='next'&&s.stage==='finalEnding')return {...s,stage:'finalComplete',index:0};
 if(event==='next'&&s.stage==='first')return s.index+1<FIRST_CHESS.panels.length?{...s,index:s.index+1}:{...s,stage:'token',index:0};
 if(event==='stockfish-unlocked'&&s.stage==='token')return {...s,stage:extraRoute(s.choice)?'routeScene':'second',index:0};
 if(event==='next'&&s.stage==='second')return {...s,stage:'gambit',index:0};
 if(event==='prisoner-win'&&s.stage==='gambit')return {...s,stage:'secondDone',index:0};
 if(event==='next'&&s.stage==='secondDone')return {...s,stage:'third',index:0};
 if(event==='next'&&s.stage==='third')return s.index+1<THIRD_CHESS.panels.length?{...s,index:s.index+1}:{...s,stage:'coach',index:0};
 if(event==='coach-qualified'&&s.stage==='coach')return {...s,stage:'fourth',index:0};
 if(event==='next'&&s.stage==='fourth')return s.index+1<FOURTH_CHESS.panels.length?{...s,index:s.index+1}:{...s,stage:'jerry',index:0};
 if(event==='jerry-win'&&s.stage==='jerry')return {...s,stage:'fourthDone',index:0};
 return s;
}
