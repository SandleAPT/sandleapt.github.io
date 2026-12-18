// Explain only tactics supported by legal chess moves and the engine's recorded PV.
// No network, no extra worker, no changes to move grades or game state.
const names={p:'폰',n:'나이트',b:'비숍',r:'룩',q:'퀸',k:'킹'};
const values={p:1,n:3,b:3,r:5,q:9,k:0};
const colorName=c=>c==='w'?'백':'흑';
const objectName=name=>name+((name.charCodeAt(name.length-1)-0xac00)%28===0?'를':'을');
const uci=m=>m.from+m.to+(m.promotion||'');
function legalMove(g,code){
 if(typeof code!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(code))return null;
 return g.moves({verbose:true}).find(m=>uci(m)===code)||null;
}
export function parseReviewInfo(line,fen){
 if(!line.startsWith('info ')||/\b(?:upperbound|lowerbound)\b/.test(line))return null;
 const depth=line.match(/\bdepth (\d+)/),score=line.match(/\bscore (cp|mate) (-?\d+)/);
 if(!depth||!score)return null;
 const sign=fen.split(' ')[1]==='w'?1:-1;
 const mate=score[1]==='mate'?Number(score[2])*sign:undefined;
 const cp=mate===undefined?Number(score[2])*sign:mate>0?10000-Math.abs(mate)*10:mate<0?-10000+Math.abs(mate)*10:0;
 const pv=(line.match(/\bpv ((?:[a-h][1-8][a-h][1-8][qrbn]?(?:\s+|$))+)/)?.[1]||'').trim().split(/\s+/).filter(Boolean).slice(0,12);
 return {cp,depth:Number(depth[1]),best:pv[0]||'',pv,mate};
}
export function finalizeReviewInfo(info,best){
 if(!info)return null;
 if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(best||''))return {...info,best:'',pv:[]};
 // A time cutoff may emit a bestmove from an incomplete deeper iteration.
 // Its exact centipawn/mate score is not the score of the last completed PV.
 // Recommend the completed, scored line rather than pairing unrelated data.
 if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(info.best||'')||info.pv?.[0]!==info.best)return null;
 return best===info.best?info:{...info,finalBest:best};
}
export function replayReviewLine(Chess,fen,score,max=8){
 const game=new Chess(fen),moves=[];
 const root=score?.best;
 const codes=root&&score?.pv?.[0]===root?score.pv:root?[root]:[];
 for(const code of codes.slice(0,max)){
  if(game.isGameOver())break;
  const m=legalMove(game,code);if(!m)break;
  game.move({from:m.from,to:m.to,promotion:m.promotion});
  moves.push({...m,check:game.isCheck(),mate:game.isCheckmate()});
 }
 return {moves,game};
}
// A separate, read-only replay of engine-recorded legal moves. Each frame has
// its own FEN; never mutate the original game or synthesize missing replies.
export function buildReviewPreview(Chess,fen,score,max=8){
 const line=replayReviewLine(Chess,fen,score,max);
 return [{fen:new Chess(fen).fen(),move:null},...line.moves.map(m=>({
  fen:m.after,move:{from:m.from,to:m.to,san:m.san,color:m.color,uci:uci(m),number:Number(m.before.split(' ')[5])}
 }))];
}

function material(g,color){return g.board().flat().filter(Boolean).reduce((a,p)=>a+(p.color===color?1:-1)*values[p.type],0);}
function moveEffect(m){
 if(!m)return '';
 if(m.mate)return m.san+'로 체크메이트해.';
 if(m.promotion)return m.san+'로 폰을 '+names[m.promotion]+(m.promotion==='n'?'로':'으로')+' 승격해'+(m.captured?' 상대 기물도 잡아.':'.');
 if(m.captured)return m.san+'로 '+(m.flags?.includes('e')?'앙파상으로 상대 ':m.to+'의 ')+objectName(names[m.captured])+' 잡아'+(m.check?' 체크까지 해.':'.');
 if(m.check)return m.san+'로 상대 킹에게 체크를 걸어.';
 if(m.flags?.includes('k')||m.flags?.includes('q'))return m.san+'로 캐슬링해 킹과 룩을 동시에 옮겨.';
 return objectName(names[m.piece])+' '+m.to+'에 두는 수야('+m.san+').';
}
function offer(Chess,fen,move){
 if(!move||!['q','r','b','n'].includes(move.piece))return null;
 const g=new Chess(fen),m=legalMove(g,uci(move));if(!m)return null;
 g.move({from:m.from,to:m.to,promotion:m.promotion});
 const victim=g.get(m.to);
 const reply=g.moves({verbose:true}).filter(x=>x.to===m.to&&x.captured&&values[x.piece]<=values[victim.type]).sort((a,b)=>values[a.piece]-values[b.piece])[0];
 return reply?{piece:names[victim.type],square:m.to,reply:reply.san}:null;
}
function mateFor(score,color){const m=score?.mate;return Number.isFinite(m)&&m!==0?(color==='w'?m:-m):null;}
function mateDetails(game,move){
 const losing=game.turn(),king=game.board().flat().find(p=>p?.color===losing&&p.type==='k');
 const sq=king?.square;
 const attackers=sq&&typeof game.attackers==='function'?game.attackers(sq,losing==='w'?'b':'w'):[];
 const checkers=attackers.map(a=>a+'의 '+names[game.get(a)?.type]).join(', ');
 const blocked=[];
 if(sq)for(let df=-1;df<=1;df++)for(let dr=-1;dr<=1;dr++){
  if(!df&&!dr)continue;const file=sq.charCodeAt(0)+df,rank=Number(sq[1])+dr;
  if(file<97||file>104||rank<1||rank>8)continue;
  const target=String.fromCharCode(file)+rank;
  if(game.get(target)?.color===losing)blocked.push(target);
 }
 return '체크메이트! '+move.san+' 뒤 '+(checkers?checkers+'의 공격으로 ':'')+(sq?sq+'의 ':'')+colorName(losing)+' 킹을 체크하고 있어.'+(blocked.length?' '+blocked.join(', ')+' 칸은 자기 기물로 막혀 있어.':'')+' 킹이 피하거나, 체크하는 기물을 잡거나, 공격을 막는 합법적인 수가 하나도 없어.';
}
// All summaries refer only to the supplied position and recorded legal PV.
export function summarizeReviewPreview(Chess,frames,score,index=0){
 const g=new Chess(frames[Math.max(0,Math.min(index,frames.length-1))].fen);
 const end=new Chess(frames.at(-1).fen);
 const balance=material(g,'w'),endBalance=material(end,'w');
 const advantage=n=>n===0?'기물 점수 동등':(n>0?'백':'흑')+' 기물 +'+Math.abs(n);
 const terminal=b=>b.isCheckmate()?'체크메이트 · '+colorName(b.turn()==='w'?'b':'w')+' 승리':b.isStalemate()?'스테일메이트 · 무승부':b.isGameOver()?'종료된 포지션':'';
 const mate=Number.isFinite(score?.mate)&&score.mate!==0?colorName(score.mate>0?'w':'b')+' '+Math.abs(score.mate)+'수 메이트 예상':'';
 const forecast=terminal(end)|| (frames.length>1?mate||('수순 끝: '+advantage(endBalance)):terminal(g)||'예상 수순 분석 대기');
 return {material:advantage(balance),forecast,terminal:terminal(g),next:frames[index+1]?.move?.san||null,first:frames[1]?.move?.san||null};
}
const varied=(choices,seed)=>choices[(Math.abs(seed)||0)%choices.length];
export function explainReview({Chess,beforeFen,afterFen,move,report,beforeScore,afterScore}){
 try{
  if(move.bombFoul)return '🚫 상대 킹을 제거했어! 이 게임에서는 킹을 제거한 쪽이 즉시 반칙패야. 체크메이트와는 다른 종료 판정이야.';
  if(move.bomb||move.uci?.startsWith('bomb:'))return '💣 이 턴에는 폭탄 아이템으로 상대 기물을 제거했어. 일반 체스 수가 아니기 때문에 정확도 평가에서는 제외해. 아래에서 제거 이후의 포지션과 엔진 추천 수를 확인해 봐.';
  const before=new Chess(beforeFen),after=new Chess(afterFen),actual=legalMove(before,move.uci);
  if(!actual)return '기보를 확인할 수 없어. 이 수의 이유는 단정하지 않을게.';
  const seed=Number(beforeFen.split(' ')[5])*2+(actual.color==='b'?1:0)+actual.to.charCodeAt(0)+Number(actual.to[1]);
  const say=(...options)=>varied(options,seed);
  before.move({from:actual.from,to:actual.to,promotion:actual.promotion});
  if(before.fen()!==after.fen())return '기보와 체스판이 일치하지 않아. 설명은 잠시 보류할게.';
  const color=actual.color,r=report||{};
  if(after.isCheckmate())return say('체크메이트! '+actual.san+'로 '+colorName(color)+'이 승리했어. 상대 킹이 체크를 피할 방법이 하나도 없어.','끝났어! '+actual.san+'가 마지막 수야. 킹을 피하거나 공격을 막을 수 없지.');
  if(after.isStalemate())return '이런, 스테일메이트야! 상대 킹은 체크 상태가 아닌데 둘 수 있는 수가 하나도 없어서 무승부가 됐어.';
  if(r.category==='pending')return say('이 수는 아직 분석 중이야. 엔진 결과가 나오면 함께 보자.','어떤 선택이 더 좋았는지 살펴보고 있어. 조금 전 위치부터 비교할 수 있어.');
  if(r.analysisConflict)return '코치와 같은 '+actual.san+'를 뒀어. 전후 엔진 평가가 크게 달라져서 이 수의 손실과 정확도는 확정하지 않을게. 더 깊은 분석으로 확인해 봐.';
  const bad=['blunder','collapse','mistake','inaccuracy','missed','losing-exchange','unnecessary'].includes(r.category);
  const best=replayReviewLine(Chess,beforeFen,beforeScore),reply=replayReviewLine(Chess,afterFen,afterScore);
  const b=best.moves[0],next=reply.moves[0],different=b&&uci(b)!==uci(actual);
  const lost=mateFor(beforeScore,color),now=mateFor(afterScore,color),parts=[];
  if(bad){
   if(now!==null&&now<0&&(lost===null||lost>=0))parts.push(say('앗! 이 수 때문에 상대에게 '+Math.abs(now)+'수 메이트 기회가 생겼어.','킹의 안전부터 확인해 보자. 엔진은 상대의 '+Math.abs(now)+'수 메이트를 발견했어.'));
   else if(lost!==null&&lost>0&&(now===null||now<0))parts.push(say('아깝다! '+lost+'수 메이트 기회를 놓쳤어.','여기서는 '+lost+'수 메이트가 가능했는데 다른 길로 갔네.'));
   else if(r.category==='losing-exchange')parts.push(say('이 교환은 조금 아쉬워. 상대가 되잡는 수까지 계산해 봤으면 좋았겠어.','잡는 것만으로 끝나지 않아. 상대가 되잡은 뒤의 위치도 확인해 보자.'));
   else if(r.category==='missed')parts.push(say('여기서 더 좋은 기회가 있었어!','이 위치에 놓친 기회가 하나 있네. 추천 수와 비교해 볼까?'));
   else if(r.category==='unnecessary')parts.push('지금은 다른 수가 좀 더 효과적이었어.');
   else if(r.category==='inaccuracy')parts.push(say('나쁘진 않지만 조금 더 좋은 수가 있었어.','조금만 다르게 두면 더 좋은 형세를 유지할 수 있었겠어.'));
   else if(r.category==='blunder'||r.category==='collapse')parts.push(say('앗, 여기서 형세가 크게 바뀌었어!','이 수가 중요한 갈림길이었네. 상대가 어떻게 반격하는지 보자.','여기서는 상대의 다음 수를 먼저 살펴봐야 했어.'));
   else parts.push(say('아깝다, 이 수로 형세가 조금 나빠졌어.','이 수는 다시 생각해 볼 만해.'));
   if(next){
    if(next.mate)parts.push('상대가 '+next.san+'를 두면 바로 체크메이트야.');
    else if(next.captured)parts.push('상대가 '+next.san+'로 '+objectName(names[next.captured])+' 잡을 수 있어.');
    else if(next.check)parts.push('상대가 '+next.san+'로 체크를 걸 수 있어.');
    else parts.push('상대의 유력한 응수는 '+next.san+'야.');
    const capture=reply.moves.slice(1).find(m=>m.color!==color&&m.captured&&values[m.captured]>=3);
    if(reply.game.isCheckmate()&&!next.mate)parts.push('예상 수순대로라면 결국 체크메이트로 이어져.');
    else if(capture&&!next.mate)parts.push('그 뒤에는 '+objectName(names[capture.captured])+' 잃을 수도 있어.');
    const net=material(reply.game,color)-material(after,color);
    if(net<0&&!reply.game.isCheckmate())parts.push('이 전개에서는 기물 손익도 '+Math.abs(net)+'점 나빠져.');
   }
   if(different)parts.push(say('그 대신 '+b.san+'는 어땠을까?','내가 추천 수를 보여 줄게. '+b.san+'부터 확인해 봐.'));
   else if(b)parts.push('추천 첫 수와 실제 수는 같아. 분석 깊이에 따른 평가 차이일 수 있어.');
   if(next||b)parts.push('아래 체스판에서 두 전개를 비교해 봐.');else parts.push('아직 예상 응수는 확인되지 않았어.');
  }else if(['brilliant','chain'].includes(r.category)){
   const proof=r.sacrifice;
   if(proof)parts.push(say('멋지다! '+objectName(names[proof.piece])+' 내주지만 보상이 있는 수순이 확인됐어.','희생의 의도가 보이네! '+(proof.kind==='mate'?'체크메이트가 이어져.':proof.payoff+'로 기물을 얻을 수 있어.')));
   else parts.push('흥미로운 희생 후보야. 다만 어떤 보상이 있는지는 아직 확실하지 않아.');
  }else if(r.category==='book'){
   parts.push(say('좋아! 등록된 오프닝 수순이야.','아직 오프닝 북에 있는 수야.','이 전개는 오프닝에서 볼 수 있는 수순이야.'));
  }else if(r.exact||(b&&uci(b)===uci(actual))){
   if(actual.captured)parts.push(say('잘 봤어! '+objectName(names[actual.captured])+' 잡는 수를 엔진도 추천했어.','좋은 교환이네. 엔진 추천과 같은 수야.'));
   else if(actual.flags?.includes('k')||actual.flags?.includes('q'))parts.push('좋은 선택이야! 캐슬링으로 킹과 룩을 함께 옮겼어.');
   else if(actual.promotion)parts.push('승격까지 잘 계산했네! 엔진도 이 수를 골랐어.');
   else if(after.isCheck())parts.push('좋아, 체크를 걸면서 엔진 추천 수와 일치했어.');
   else parts.push(say('잘 뒀어! 엔진도 '+actual.san+'를 추천했어.','바로 이 수야! 엔진과 같은 선택을 했네.','좋은 판단이야. 추천 수와 일치해.'));
  }else{
   parts.push(say('괜찮은 선택이야.','이 수의 다음 전개도 살펴보자.','다른 가능성도 함께 비교해 볼까?'));
   if(different)parts.push('엔진은 '+b.san+'를 추천하고 있어.');
  }
  return parts.join(' ');
 }catch{return '이 위치의 설명을 계산하지 못했어. 기보와 엔진 분석을 다시 확인해 줘.';}
}
