// Heuristic Stockfish move grades: independent from opening-book tags.
// The chess engine supplies scores; this module does NOT claim Chess.com classifications.
const values={p:1,n:3.2,b:3.3,r:5,q:9,k:0};
function sameMove(best,uci){return !!best&&best===uci;}
function lossScore(before,after,color){
  // White-relative centipawn scores from equal engine depth runs.
  const delta=color==='w'?before.cp-after.cp:after.cp-before.cp;
  if(before.mate!==undefined||after.mate!==undefined){
    // Mate transitions are decisive; avoid treating M2 versus M3 as a 100+ pawn swing.
    const beforeM=before.mate,afterM=after.mate;
    const own=c=>color==='w'?c:-c;
    if(beforeM!==undefined&&afterM!==undefined&&Math.sign(own(beforeM))===Math.sign(own(afterM))){
      return Math.max(0,Math.abs(afterM)-Math.abs(beforeM))*12;
    }
    if(beforeM!==undefined&&own(beforeM)>0&&!(afterM!==undefined&&own(afterM)>0))return 500;
    if(afterM!==undefined&&own(afterM)<0&&!(beforeM!==undefined&&own(beforeM)<0))return 500;
  }
  return Math.max(0,Math.min(800,delta));
}
// RVC ??? is reserved for a newly allowed forced checkmate against the
// player who made this move. The engine mate values are WHITE-relative.
// Ordinary material loss, even losing a queen, can never produce ???.
function exposesForcedMate(before,after,color){
  const enemyWinning=mate=>Number.isFinite(mate)&&(color==='w'?mate<0:mate>0);
  return enemyWinning(after.mate)&&!enemyWinning(before.mate);
}
// Extra RVC labels use conservative, game-specific heuristics, not official engine grades.
const uciOf=m=>m.from+m.to+(m.promotion||'');
const sideScore=(s,color)=>color==='w'?s.cp:-s.cp;
const ownMate=(s,color)=>Number.isFinite(s.mate)&&(color==='w'?s.mate>0:s.mate<0);
function materialBalance(g,color){
 return g.board().flat().filter(Boolean).reduce((n,p)=>n+(p.color===color?values[p.type]:-values[p.type]),0);
}
function legalLine(g,score){
 const moves=[],root=score?.best;
 const pv=root&&score?.pv?.[0]===root?score.pv:root?[root]:[];
 for(const code of pv.slice(0,8)){
  if(g.isGameOver())break;
  const m=g.moves({verbose:true}).find(x=>uciOf(x)===code);
  if(!m)break;
  g.move({from:m.from,to:m.to,promotion:m.promotion});moves.push(m);
 }
 return {moves,game:g};
}
// Require an actual, newly offered material sacrifice and independently legal
// engine continuations. A mere attack, equal trade or already lost game is
// insufficient. This deliberately prefers false negatives to fake !! grades.
function verifiedSacrifice(i,m,before,after,loss,makeBoard){
 if(loss>15||Math.min(before.depth,after.depth)<8||
    !Number.isFinite(before.cp)||!Number.isFinite(after.cp)||
    sideScore(before,m.color)<-100||sideScore(after,m.color)<-75)return null;
 try{
  const prev=makeBoard(i),next=makeBoard(i+1),color=m.color;
  const actual=prev.moves({verbose:true}).find(x=>uciOf(x)===m.uci);
  if(!actual||actual.promotion||!['n','b','r','q'].includes(actual.piece))return null;
  const victim=next.get(actual.to);
  if(victim?.color!==color||victim.type!==actual.piece)return null;
  if(before.pv?.[0]!==m.uci||after.pv?.[0]!==after.best||
     !after.best||before.pv?.[1]!==after.best)return null;
  const accepted=next.moves({verbose:true}).find(x=>uciOf(x)===after.best);
  if(!accepted?.captured||accepted.to!==actual.to||accepted.captured!==victim.type)return null;
  const base=materialBalance(prev,color);
  next.move({from:accepted.from,to:accepted.to,promotion:accepted.promotion});
  const deficit=base-materialBalance(next,color);
  if(deficit<1.8)return null; // equal exchanges and already compensated captures
  const response=next.moves({verbose:true}).find(x=>uciOf(x)===after.pv[1]);
  if(!response||before.pv[2]!==after.pv[1])return null;
  next.move({from:response.from,to:response.to,promotion:response.promotion});
  if(base-materialBalance(next,color)<1.5)return null; // routine immediate recovery
  const continuation=legalLine(makeBoard(i+1),after);
  // Reject incomplete or malformed PVs rather than invent a tactical payoff.
  const expected=Math.min(8,after.pv.length);
  if(continuation.moves.length<expected&&!continuation.game.isCheckmate())return null;
  const forcedMate=ownMate(before,color)&&ownMate(after,color)&&continuation.game.isCheckmate()&&continuation.game.turn()!==color;
  if(forcedMate){
   // A gratuitous sacrifice instead of an available mate in one is not brilliant.
   if(prev.moves().some(san=>san.endsWith('#')))return null;
   return {kind:'mate',square:actual.to,piece:victim.type,accepted:accepted.san,loss:Math.round(deficit*10)/10,line:continuation.moves.map(x=>x.san)};
  }
  if(ownMate(before,color)||ownMate(after,color)||sideScore(before,color)>500||sideScore(after,color)>500&&sideScore(before,color)>350)return null;
  // A non-mating sacrifice must show a later concrete material gain, including
  // an opponent reply after that gain. Quiet positional offers remain unverified.
  const payoff=continuation.moves.slice(3).find(x=>x.color===color&&x.captured&&values[x.captured]>=3);
  if(continuation.moves.length<5||continuation.moves.at(-1).color===color||!payoff||
     materialBalance(continuation.game,color)-base<1.5)return null;
  return {kind:'material',square:actual.to,piece:victim.type,accepted:accepted.san,loss:Math.round(deficit*10)/10,line:continuation.moves.map(x=>x.san),payoff:payoff.san};
 }catch{return null;}
}
function specialGrade(i,m,before,after,loss,exact,makeBoard){
 if(exact||loss<60||!before.best)return null;
 try{
  const prev=makeBoard(i),actual=prev.moves({verbose:true}).find(x=>uciOf(x)===m.uci);
  const recommended=prev.moves({verbose:true}).find(x=>uciOf(x)===before.best);
  if(!actual||!recommended)return null;
  const color=actual.color,base=materialBalance(prev,color);
  const alternative=legalLine(makeBoard(i),before);
  const reply=legalLine(makeBoard(i+1),after);
  const next=makeBoard(i+1);
  // A capture followed by the engine's legal recapture on the same square,
  // with a substantial evaluation drop into a losing position.
  const recapture=reply.moves[0];
  if(actual.captured&&recapture?.captured&&recapture.to===actual.to&&
     loss>=120&&sideScore(before,color)>=-100&&sideScore(after,color)<=-150){
   return {symbol:'??',title:'지는 길로 가는 교환',category:'losing-exchange',description:'이 교환 뒤 상대의 추천 되잡기가 가능하고, 엔진 평가가 불리한 형세로 바뀌었어.'};
  }
  // Losing a previously reported forced mate is a missed opportunity.
  if(ownMate(before,color)&&!ownMate(after,color)){
   return {symbol:'X',title:'놓친 수',category:'missed',description:'이전 위치의 엔진 추천 메이트 기회를 놓쳤어.'};
  }
  // Require legal continuations on both branches and a concrete net material
  // gain in the recommended branch. Do not relabel simply hanging a piece.
  const better=materialBalance(alternative.game,color)-base,played=materialBalance(reply.game,color)-base;
  if(loss>=120&&alternative.moves.length>=3&&reply.moves.length>=1&&better>=2.5&&played>=-1.1&&better-played>=2.5&&
     alternative.moves.some(x=>x.color===color&&x.captured&&values[x.captured]>=3)){
   return {symbol:'X',title:'놓친 수',category:'missed',description:'추천 수순에는 중요한 기물을 얻는 기회가 있었지만 실제 수순에서는 놓쳤어.'};
  }
  // Quiet non-forcing move that gives up a small amount of evaluation.
  // This does not claim every quiet move is unnecessary.
  if(loss<120&&!actual.captured&&!actual.promotion&&!actual.flags.includes('k')&&!actual.flags.includes('q')&&!next.isCheck()){
   return {symbol:'?!',title:'필요 없는 수',category:'unnecessary',description:'체크·기물 획득·승격 없이 다른 추천 수보다 형세를 조금 잃었어. 지금은 더 효과적인 수가 있었어.'};
  }
 }catch{/* Unavailable or invalid evidence: keep the original grade. */}
 return null;
}
export function moveReport(i,moves,scores,makeBoard){
  const m=moves[i],before=scores[i],after=scores[i+1];
  if(m?.bombFoul)return {symbol:'🚫',title:'킹 제거 · 반칙패',category:'bomb',description:'킹을 제거한 쪽이 특수 대국 규칙에 따라 즉시 패배했어. 정확도 평가에서는 제외해.',loss:null,best:before?.best||null,depth:before?.depth||0,exact:false};
  if(m?.bomb||m?.uci?.startsWith('bomb:'))return {symbol:'💣',title:'폭탄 아이템',category:'bomb',description:'특수 규칙으로 상대 기물을 제거했어. 일반 체스 정확도에는 포함되지 않아.',loss:null,best:before?.best||null,depth:before?.depth||0,exact:false};
  // Checkmate is a rules-based fact, independent of Stockfish availability.
  // In a terminal position the engine may never return a final score; don't
  // leave the winning move pending or exclude it from the accuracy summary.
  if(m?.san?.endsWith('#')&&makeBoard(i+1)?.isCheckmate()){
    return {
      symbol:'#',title:'체크메이트',category:'mate',
      description:'상대 킹을 체크메이트했어! 게임이 끝났으므로 추가 엔진 분석 없이 확정할 수 있어.',
      loss:0,best:before?.best||null,depth:before?.depth||0,exact:before?.best===m.uci
    };
  }
  if(!before||!after||before.depth<6||after.depth<6){
    return {symbol:'…',title:'분석 대기',category:'pending',description:'해당 수의 전후 포지션 분석이 끝나면 평가해.',loss:null,best:null};
  }
  const rawLoss=lossScore(before,after,m.color);
  const exact=sameMove(before.best,m.uci);
  // The pre-move root search already selected this exact UCI move.
  // A fresh successor search can disagree (different horizon/time cutoff).
  // That is NOT evidence of a worse root choice. With a substantial conflict,
  // keep the recommendation visible but withhold the loss/accuracy estimate.
  if(exact&&(rawLoss>=60||exposesForcedMate(before,after,m.color))){
    return {symbol:'✓',title:'추천 일치 · 평가 보류',category:'good',
      description:'엔진이 추천한 수와 일치하지만 수를 둔 뒤 별도 분석에서 평가가 크게 달라졌어. 실수로 단정하지 않고 형세 손실과 정확도 계산은 보류해.',
      loss:null,best:before.best,depth:Math.min(before.depth,after.depth),exact:true,analysisConflict:true};
  }
  // For a matching root choice the estimated loss relative to that choice is zero.
  const loss=exact?0:rawLoss;
  let symbol='👍',title='좋은 수',category='good';
  let sacrifice=null;
  if(exposesForcedMate(before,after,m.color)){symbol='???';title='체스를 포기한 수';category='collapse';}
  else {
    const special=specialGrade(i,m,before,after,loss,exact,makeBoard);
    if(special)return {...special,loss,best:before.best||null,depth:Math.min(before.depth,after.depth),exact};
  }
  if(category!=='collapse'&&loss>=250){symbol='??';title='블런더';category='blunder';}
  else if(category!=='collapse'&&loss>=120){symbol='?';title='실수';category='mistake';}
  else if(category!=='collapse'&&loss>=60){symbol='?!';title='불확실';category='inaccuracy';}
  else if(category!=='collapse'&&exact&&loss<=15&&Math.min(before.depth,after.depth)>=8){
    sacrifice=verifiedSacrifice(i,m,before,after,rawLoss,makeBoard);
    if(sacrifice){
      // A second qualifying offer by the same side within the last two moves
      // upgrades the visual marker. This is a custom heuristic, not a Stockfish label.
      let consecutive=false;
      if(i>=2&&moves[i-2]?.color===m.color&&scores[i-2]&&scores[i-1]){
        const preceding=moveReport(i-2,moves,scores,makeBoard);
        consecutive=preceding.category==='brilliant'||preceding.category==='chain';
      }
      symbol=consecutive?'!!!':'!!';title=consecutive?'연속 희생 후보':'탁월한 수';category=consecutive?'chain':'brilliant';
    }else if(m.san.includes('#')||m.san.includes('+')||m.san.includes('x')){
      symbol='!';title='참 좋은 수';category='great';
    }else{symbol='⭐️';title='최선의 수';category='best';}
  }
  let description='';
  if(category==='chain')description='연속해서 실제 기물 희생과 전술적 보상이 추천 수순에서 확인됐어. 자체 판정이며 더 깊은 분석에 따라 달라질 수 있어.';
  else if(category==='brilliant')description='기물 손해를 감수하지만 합법적인 추천 수순에서 메이트 또는 전술적 기물 이득이 확인된 희생이야. 자체 판정이며 더 깊은 분석에 따라 달라질 수 있어.';
  else if(category==='best')description='엔진의 최선 수와 일치하고 형세 손실이 거의 없어.';
  else if(category==='great')description='엔진의 최선 수와 일치하고, 체크나 기물 교환 등 구체적인 효과가 있어.';
  else if(category==='good')description=exact?'최선 수와 일치했지만 분석 깊이가 아직 충분하지 않아 좋은 수로 표시했어.':'형세를 크게 잃지 않은 수야.';
  else if(category==='inaccuracy')description='다른 수를 두었다면 조금 더 좋은 형세를 유지할 수 있었어.';
  else if(category==='mistake')description='이 수로 형세가 눈에 띄게 나빠졌어. 이전 위치에서 다른 수를 찾아보자.';
  else if(category==='collapse')description='이 수를 둔 뒤 상대에게 새로 강제 체크메이트 수순이 생겼어. 퀸을 잃는 등의 단순 기물 손실과는 구별해.';
  else description='큰 형세 손실이 발생했어. 체크와 기물 위협을 다시 살펴봐.';
  return {symbol,title,category,description,loss,best:before.best||null,depth:Math.min(before.depth,after.depth),exact,...(sacrifice?{sacrifice}:{})};
}
export function accuracyFor(color,moves,scores,makeBoard){
 const reports=moves.map((m,i)=>m.color===color&&!m.bomb&&!m.uci?.startsWith('bomb:')?moveReport(i,moves,scores,makeBoard):null).filter(Boolean);
 const valid=reports.filter(r=>r.loss!==null);
 if(!valid.length)return null;
 // Transparent custom metric, not the proprietary Chess.com accuracy formula.
 const average=valid.reduce((sum,r)=>sum+Math.exp(-Math.max(0,r.loss)/175)*100,0)/valid.length;
 return {percent:Math.round(average*10)/10,analyzed:valid.length,total:reports.length};
}
export function bestMoveSan(board,uci){
 if(!uci||uci.length<4)return null;
 try{
  const move=board.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===uci);
  return move?.san||null;
 }catch{return null;}
}
