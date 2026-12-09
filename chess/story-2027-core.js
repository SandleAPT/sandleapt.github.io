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
export const COACH_GOAL_ELO=1200;
export const JERRY_GOAL_BOT='brilliant-iromeris-jerry';
// Only actual completed match callbacks can satisfy these objectives.
export function battleGoalEvent(stage,result){
 if(stage==='coach'&&result?.kind==='coach'&&result.completed===true&&result.mode==='coach'&&Number.isFinite(result.elo)&&result.elo>=COACH_GOAL_ELO)return 'coach-qualified';
 if(stage==='jerry'&&result?.kind==='boss'&&result.botId===JERRY_GOAL_BOT&&result.checkmate===true&&result.won===true)return 'jerry-win';
 return null;
}
export const PRISONERS_GAMBIT=Object.freeze(['g1f3','d7d5','b2b3','c7c5','e2e4']);
// The newest script explicitly covers basic/intermediate; advanced keeps the
// previously selected standard route but awaits its own chapter confirmation.
export const firstChessAvailable=choice=>choice?.route==='standard'&&['basic','intermediate'].includes(choice.level);
export function beginStory(choice){
 const c=chooseStory(choice?.level,choice?.crelPlayed);return c?{choice:c,stage:'prologue',index:0}:null;
}
export function normalizeStory(raw){
 const c=chooseStory(raw?.choice?.level,raw?.choice?.crelPlayed);if(!c)return null;
 const stages=['prologue','move','first','token','second','gambit','secondDone','third','coach','fourth','jerry','fourthDone','complete','pending'];
 let stage=stages.includes(raw.stage)?raw.stage:'prologue';
 if(['first','token','second','gambit','secondDone','third','coach','fourth','jerry','fourthDone','complete'].includes(stage)&&!firstChessAvailable(c))stage='pending';
 if(stage==='complete')stage='second'; // Migrate the old first-chess completion checkpoint.
 const limit=stage==='first'?FIRST_CHESS.panels.length:stage==='second'?SECOND_CHESS.panels.length:stage==='third'?THIRD_CHESS.panels.length:stage==='fourth'?FOURTH_CHESS.panels.length:PROLOGUE.panels.length;
 return {choice:c,stage,index:Math.max(0,Math.min(limit-1,Number.isInteger(raw.index)?raw.index:0))};
}
export function advanceStory(state,event){
 const s=normalizeStory(state);if(!s)return null;
 if(event==='next'&&s.stage==='prologue')return s.index+1<PROLOGUE.panels.length?{...s,index:s.index+1}:{...s,stage:'move',index:0};
 if(event==='legal-move'&&s.stage==='move')return {...s,stage:firstChessAvailable(s.choice)?'first':'pending',index:0};
 if(event==='next'&&s.stage==='first')return s.index+1<FIRST_CHESS.panels.length?{...s,index:s.index+1}:{...s,stage:'token',index:0};
 if(event==='stockfish-unlocked'&&s.stage==='token')return {...s,stage:'second',index:0};
 if(event==='next'&&s.stage==='second')return {...s,stage:'gambit',index:0};
 if(event==='prisoner-win'&&s.stage==='gambit')return {...s,stage:'secondDone',index:0};
 if(event==='next'&&s.stage==='secondDone')return {...s,stage:'third',index:0};
 if(event==='next'&&s.stage==='third')return s.index+1<THIRD_CHESS.panels.length?{...s,index:s.index+1}:{...s,stage:'coach',index:0};
 if(event==='coach-qualified'&&s.stage==='coach')return {...s,stage:'fourth',index:0};
 if(event==='next'&&s.stage==='fourth')return s.index+1<FOURTH_CHESS.panels.length?{...s,index:s.index+1}:{...s,stage:'jerry',index:0};
 if(event==='jerry-win'&&s.stage==='jerry')return {...s,stage:'fourthDone',index:0};
 return s;
}
