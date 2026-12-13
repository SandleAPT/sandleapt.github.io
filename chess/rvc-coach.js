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
export function explainReview({Chess,beforeFen,afterFen,move,report,beforeScore,afterScore}){
 try{
  const before=new Chess(beforeFen),after=new Chess(afterFen),actual=legalMove(before,move.uci);
  if(!actual)return '기보를 확인할 수 없어. 이 수의 이유는 단정하지 않을게.';
  before.move({from:actual.from,to:actual.to,promotion:actual.promotion});
  if(before.fen()!==after.fen())return '기보와 체스판이 일치하지 않아. 설명은 잠시 보류할게.';
  const color=actual.color,r=report||{};
  if(after.isCheckmate())return '체크메이트! '+actual.san+'로 '+colorName(color)+'이 승리했어. 상대 킹이 체크를 피할 방법이 하나도 없어.';
  if(after.isStalemate())return '이런, 스테일메이트야! 상대 킹은 체크 상태가 아닌데 둘 수 있는 수가 하나도 없어서 무승부가 됐어.';
  if(r.category==='pending')return '잠깐, 이 수는 아직 분석 중이야. 결과가 나오면 같이 살펴보자.';
  const bad=['blunder','collapse','mistake','inaccuracy','missed','losing-exchange','unnecessary'].includes(r.category);
  const best=replayReviewLine(Chess,beforeFen,beforeScore),reply=replayReviewLine(Chess,afterFen,afterScore);
  const b=best.moves[0],next=reply.moves[0],different=b&&uci(b)!==uci(actual);
  const lost=mateFor(beforeScore,color),now=mateFor(afterScore,color),parts=[];
  if(bad){
   if(now!==null&&now<0&&(lost===null||lost>=0))parts.push('앗! 이 수 때문에 상대에게 '+Math.abs(now)+'수 메이트 기회가 생겼어.');
   else if(lost!==null&&lost>0&&(now===null||now<0))parts.push('아깝다! '+lost+'수 메이트 기회를 놓쳤어.');
   else if(r.category==='losing-exchange')parts.push('이 교환은 조금 아쉬워. 상대가 되잡는 수까지 계산해 봤으면 좋았겠어.');
   else if(r.category==='missed')parts.push('여기서 더 좋은 기회가 있었어!');
   else if(r.category==='unnecessary')parts.push('이 수보다는 조금 더 효과적인 선택이 있었어.');
   else if(r.category==='inaccuracy')parts.push('나쁘진 않지만 조금 더 좋은 수가 있었어.');
   else parts.push(r.category==='blunder'||r.category==='collapse'?'앗, 여기서 형세가 크게 바뀌었어!':'아깝다, 이 수로 형세가 조금 나빠졌어.');
   if(next){
    if(next.mate)parts.push('상대가 '+next.san+'를 두면 바로 체크메이트야.');
    else if(next.captured)parts.push('상대가 '+next.san+'로 '+objectName(names[next.captured])+' 잡을 수 있어.');
    else if(next.check)parts.push('상대가 '+next.san+'로 체크를 걸 수 있어.');
    else parts.push('상대의 유력한 응수는 '+next.san+'야.');
    const capture=reply.moves.slice(1).find(m=>m.color!==color&&m.captured&&values[m.captured]>=3);
    if(capture&&!next.mate)parts.push('그 뒤에는 '+objectName(names[capture.captured])+' 잃을 수도 있어.');
    else if(reply.game.isCheckmate()&&!next.mate)parts.push('예상 수순대로라면 결국 체크메이트로 이어져.');
   }
   if(different)parts.push('그 대신 '+b.san+'는 어땠을까? 엔진은 이 수를 추천해.');
   if(next||b)parts.push('아래 체스판에서 한 수씩 비교해 봐.');else parts.push('아직 예상 응수는 확인되지 않았어.');
  }else if(['brilliant','chain'].includes(r.category)){
   const proof=r.sacrifice;
   if(proof)parts.push('멋지다! '+objectName(names[proof.piece])+' 내주는 것처럼 보이지만, '+(proof.kind==='mate'?'체크메이트로 이어지는':'뒤이어 '+proof.payoff+'로 기물을 되찾는')+' 수순이 확인됐어.');
   else parts.push('흥미로운 희생 후보야. 다만 어떤 보상이 있는지는 아직 확실하지 않아.');
   if(next)parts.push('아래 체스판에서 상대의 응수와 그 이후를 확인해 봐.');
  }else if(r.category==='book'){
   parts.push('좋아! 등록된 오프닝 수순이야.');
  }else if(r.exact){
   parts.push(actual.captured?'잘 봤어! '+objectName(names[actual.captured])+' 잡는 이 수를 엔진도 추천했어.':actual.flags?.includes('k')||actual.flags?.includes('q')?'좋은 선택이야! 캐슬링으로 킹을 안전하게 옮겼어.':'잘 뒀어! 엔진도 '+actual.san+'를 가장 좋은 수로 봤어.');
  }else{
   parts.push(r.category==='good'?'괜찮은 선택이야.':'이 수를 같이 살펴보자.');
   if(different)parts.push('엔진은 '+b.san+'도 추천하고 있어.');
  }
  return parts.join(' ');
 }catch{return '이 위치의 설명을 계산하지 못했어. 기보와 엔진 분석을 다시 확인해 줘.';}
}
