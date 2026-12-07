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
 // Never attach an unrelated principal variation to the final bestmove.
 return {...info,best,pv:info.pv?.[0]===best?info.pv:[best]};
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
const formatLine=moves=>moves.map((m,i)=>(i===0||m.color==='w'?m.before.split(' ')[5]+(m.color==='w'?'. ':'... '):'')+m.san).join(' ');
function material(g,color){return g.board().flat().filter(Boolean).reduce((a,p)=>a+(p.color===color?1:-1)*values[p.type],0);}
function moveEffect(m){
 if(!m)return '';
 if(m.mate)return m.san+'로 체크메이트해.';
 if(m.promotion)return m.san+'로 폰을 '+names[m.promotion]+(m.promotion==='n'?'로':'으로')+' 승격해'+(m.captured?' 상대 기물도 잡아.':'.');
 if(m.captured)return m.san+'로 '+(m.flags?.includes('e')?'앙파상으로 상대 ':m.to+'의 ')+objectName(names[m.captured])+' 잡아'+(m.check?' 체크까지 해.':'.');
 if(m.check)return m.san+'로 상대 킹에게 체크를 걸어.';
 if(m.flags?.includes('k')||m.flags?.includes('q'))return m.san+'로 캐슬링해 킹과 룩을 동시에 옮겨.';
 return m.san+'로 '+objectName(names[m.piece])+' '+m.to+' 칸에 옮겨.';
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
export function explainReview({Chess,beforeFen,afterFen,move,report,beforeScore,afterScore}){
 try{
  const before=new Chess(beforeFen),after=new Chess(afterFen);
  const actual=legalMove(before,move.uci);
  if(!actual)return '🤖 기보를 확인할 수 없어. 이 수의 이유는 단정하지 않을게.';
  before.move({from:actual.from,to:actual.to,promotion:actual.promotion});
  if(before.fen()!==after.fen())return '🤖 기보와 체스판이 일치하지 않아. 설명을 보류할게.';
  const color=actual.color,side=colorName(color),enemy=colorName(after.turn());
  if(after.isCheckmate())return '🤖 '+mateDetails(after,actual)+'\n'+side+'의 승리야!';
  if(after.isStalemate())return '🤖 '+actual.san+' 뒤에는 '+enemy+'이 체크 상태는 아니지만 둘 수 있는 합법적인 수가 없어. 스테일메이트로 무승부야.';
  const r=report||{},parts=['🤖 '+side+'의 '+actual.san+'! '+(r.symbol||'')+' '+(r.title||'')];
  const bad=['blunder','collapse','mistake','inaccuracy','missed','losing-exchange','unnecessary'].includes(r.category);
  const lost=mateFor(beforeScore,color),now=mateFor(afterScore,color);
  const best=replayReviewLine(Chess,beforeFen,beforeScore);
  const reply=replayReviewLine(Chess,afterFen,afterScore);
  const bestMove=best.moves[0],different=bestMove&&uci(bestMove)!==uci(actual);
  if(r.category==='pending'){parts.push('아직 이 수 전후의 평가를 비교하고 있어. '+moveEffect({...actual,check:after.isCheck()})+' 정확한 이유는 분석 후 알려줄게.');return parts.join('\n');}
  if(bad){
   if(r.category==='losing-exchange')parts.push('이 교환은 조심해야 했어! 상대의 되잡기 이후 형세가 불리해졌어. 교환하기 전에는 되잡기와 다음 수까지 계산해야 해.');
   if(r.category==='missed')parts.push('기회가 있었어! 추천 수순과 실제 수순을 비교해 보자.');
   if(r.category==='unnecessary')parts.push('지금 이 조용한 수보다 더 효과적인 수가 있었어. 체크와 기물 위협, 엔진 추천을 먼저 비교해 봐.');
   if(now!==null&&now<0&&(lost===null||lost>=0))parts.push('앗, 이 수 때문에 상대에게 '+Math.abs(now)+'수 메이트가 생겼어!');
   else if(lost!==null&&lost>0&&(now===null||now<0))parts.push('아깝다! 이전에는 '+lost+'수 메이트 기회가 있었는데 이 수로 놓쳤어.');
   else parts.push('아깝다! '+(Number.isFinite(r.loss)?'엔진 평가상 '+(r.loss/100).toFixed(2)+'폰만큼 형세를 잃었어.':'형세가 나빠졌어.'));
   if(reply.moves.length){
    parts.push('상대의 추천 응수: '+moveEffect(reply.moves[0]));
    const capture=reply.moves.find(m=>m.color!==color&&m.captured&&values[m.captured]>=3);
    if(capture&&capture!==reply.moves[0])parts.push('이어 '+capture.san+'로 '+objectName(names[capture.captured])+' 잡는 수가 보여.');
    const initial=material(after,color),end=material(reply.game,color);
    if(end<initial)parts.push('표시한 수순에서는 기물 손익이 '+(initial-end)+'점 더 나빠져.');
    if(reply.game.isCheckmate())parts.push(mateDetails(reply.game,reply.moves.at(-1)));
    parts.push('실제 수 뒤 엔진 예상: '+formatLine(reply.moves));
   }else parts.push('상대의 구체적인 응수 수순은 아직 확인되지 않았어.');
  }else if(['brilliant','chain'].includes(r.category)){
   const proof=r.sacrifice;
   if(proof){
    parts.push('멋지다! '+proof.square+'의 '+objectName(names[proof.piece])+' 내주고, 상대가 '+proof.accepted+'로 잡으면 기물 손익이 '+proof.loss+'점 나빠져. 하지만 추천 수순에서 '+(proof.kind==='mate'?'체크메이트를 만들 수 있어!':'뒤이어 '+proof.payoff+'로 기물을 획득해 희생을 보상해.') );
    if(reply.moves.length){parts.push('희생을 받아들인 예상 수순: '+formatLine(reply.moves));if(reply.game.isCheckmate())parts.push(mateDetails(reply.game,reply.moves.at(-1)));}
   }else{
    const o=offer(Chess,beforeFen,actual);
    parts.push(o?'이 수는 '+o.square+'의 '+objectName(o.piece)+' '+o.reply+'로 잡을 수 있게 내주는 희생 후보야.':'희생 후보야.');
    parts.push('구체적인 희생의 보상은 아직 확인되지 않았어.');
    if(reply.moves.length)parts.push('엔진 예상: '+formatLine(reply.moves));
   }
  }else{
   parts.push(moveEffect({...actual,check:after.isCheck()}));
   if(r.category==='book')parts.push('등록된 오프닝 수순이야.');
   else if(r.exact)parts.push('엔진 추천과 일치했어.');
   else if(Number.isFinite(r.loss))parts.push('평가 손실은 '+(r.loss/100).toFixed(2)+'폰이야.');
  }
  if(different){
   parts.push('대신 '+moveEffect(bestMove));
   const o=offer(Chess,beforeFen,bestMove);
   if(o&&bad)parts.push('놓친 희생 후보: '+o.square+'의 '+objectName(o.piece)+' 내주면 상대가 '+o.reply+'로 잡을 수 있어. 이 수가 엔진 추천이지만 탁월수 확정은 추가 분석이 필요해.');
   if(best.moves.length>1){
    parts.push('추천 수순: '+formatLine(best.moves));
    const payoff=best.moves.slice(2).find(m=>m.color===color&&(m.mate||m.captured&&values[m.captured]>=3||m.check));
    if(payoff)parts.push('이 수순에서 '+moveEffect(payoff));
   }
   if(best.game.isCheckmate())parts.push(mateDetails(best.game,best.moves.at(-1)));
  }else if(best.moves.length>1&&!bad&&!['brilliant','chain'].includes(r.category))parts.push('추천 수순: '+formatLine(best.moves));
  if(!bestMove)parts.push('최선 수 데이터는 아직 준비되지 않았어.');
  if(Number.isFinite(r.depth)&&r.depth>0)parts.push('분석 깊이 '+r.depth+' · 예상 수순은 상대의 선택에 따라 달라질 수 있어.');
  return parts.join('\n');
 }catch{return '🤖 이 위치의 설명을 계산하지 못했어. 기보와 엔진 분석을 다시 확인해 줘.';}
}
