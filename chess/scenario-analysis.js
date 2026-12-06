// Stockfish best-move inspector for custom scenario positions.
// This never alters the sandbox placement or awards rated-match achievements.
import { Chess, validateFen } from './chess-lib.js';
import {legalPosition,scenarioOutcome,scenarioPositionKey} from './scenario-studio-core.js?v=terminal-fix-20261205';
import { useScenarioReview, hasScenarioReviewUnlimited, openAccount, member } from './account.js?v=account-full-language-20261203-6';

const $=id=>document.getElementById(id);
const runButton=$('scenarioAnalyze');
const stopButton=$('scenarioAnalyzeStop');
const detail=$('scenarioAnalysisResult');
const info=$('scenarioAnalysisStatus');
const depthInput=$('scenarioAnalyzeTime');
const stage=$('board');
const applyButton=$('scenarioApplyBest'),multiInput=$('scenarioMultiPV');
const getPosition=()=>window.scenarioStudio.get();
let variants=new Map(),chosenMove=null,reviewMemberId=null,reviewCharged=false,observedKey=scenarioPositionKey(getPosition());
let analysedKey='';
let engine=null;
let timer=null;
let serial=0;
let analysedFen='';
let currentChess=null;
let selectedRank=1;
let bestResult=null;
let resultRows=[];

function status(text,error=false) {
 info.textContent=text;
 info.classList.toggle('error',error);
}
function dismissArrow(){
 const previous=stage.querySelector('.scenario-bestmove-arrow');
 if(previous)previous.remove();
}
function closeEngine(){
 // Invalidate queued messages even after a failed or successful Worker closes.
 serial++;
 if(timer!==null){clearTimeout(timer);timer=null;}
 if(engine){engine.terminate();engine=null;}
 stopButton.disabled=true;
}
function resetAnalysis(){
 serial++;
 closeEngine();
 dismissArrow();
 currentChess=null;
 analysedFen='';analysedKey='';
 selectedRank=1;bestResult=null;resultRows=[];variants.clear();chosenMove=null;reviewMemberId=null;reviewCharged=false;applyButton.disabled=true;
 applyButton.textContent='▶ 추천 수 적용';
 detail.textContent='배치를 완료한 뒤 분석 버튼을 눌러 줘.';
 status('아직 분석하지 않았어.');
 runButton.disabled=false;
}
function validScenario(position){
 const {fen,positionTrail}=position;
 const problem=legalPosition(fen,Chess,validateFen);if(problem)return problem;
 try{const g=new Chess(fen),outcome=scenarioOutcome(g,positionTrail,Chess);if(outcome.ended)return outcome.text+' · 종료된 대국이라 추천할 다음 수가 없어.';return null;}
 catch(error){return '정식 분석이 불가능한 배치야: '+error.message;}
}
function findMove(chess,uci){
 if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci||''))return null;
 return chess.moves({verbose:true}).find(move=>move.from===uci.slice(0,2)&&move.to===uci.slice(2,4)&&(move.promotion||'')===(uci[4]||''))||null;
}
function arrowSquare(sq){
 const cells=[...stage.querySelectorAll('.cell')];
 const i=cells.findIndex(cell=>cell.getAttribute('aria-label')?.startsWith(sq));
 if(i<0)return null;
 return {x:(i%8)*100+50,y:Math.floor(i/8)*100+50};
}
function drawArrow(move){
 dismissArrow();
 const from=arrowSquare(move.from),to=arrowSquare(move.to);
 if(!from||!to)return;
 const ns='http://www.w3.org/2000/svg';
 const el=tag=>document.createElementNS(ns,tag);
 const svg=el('svg');
 svg.classList.add('scenario-bestmove-arrow');
 svg.setAttribute('viewBox','0 0 800 800');
 svg.setAttribute('aria-hidden','true');
 svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;';
 const defs=el('defs'),marker=el('marker'),arrow=el('path');
 marker.id='jiho-scenario-arrowhead';
 // Fixed board-space dimensions: the SVG default scales markers by stroke width.
 marker.setAttribute('markerUnits','userSpaceOnUse');
 marker.setAttribute('viewBox','0 0 26 22');
 marker.setAttribute('markerWidth','26');
 marker.setAttribute('markerHeight','22');
 marker.setAttribute('refX','25');
 marker.setAttribute('refY','11');
 marker.setAttribute('orient','auto');
 arrow.setAttribute('d','M 0 0 L 26 11 L 0 22 Z');
 arrow.setAttribute('fill','#f9c846');
 marker.append(arrow);defs.append(marker);svg.append(defs);
 const line=el('line');
 line.setAttribute('x1',String(from.x));
 line.setAttribute('y1',String(from.y));
 // Leave a small, constant gap before the center of the destination square.
 const dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy);
 if(!length)return;
 const fraction=(length-12)/length;
 line.setAttribute('x2',String(from.x+dx*fraction));
 line.setAttribute('y2',String(from.y+dy*fraction));
 line.setAttribute('stroke','#f9c846');
 line.setAttribute('stroke-width','7');
 svg.setAttribute('opacity','0.82');
 line.setAttribute('stroke-linecap','round');
 line.setAttribute('marker-end','url(#jiho-scenario-arrowhead)');
 svg.append(line);stage.append(svg);
}
// Keep only a coherent search depth whose first PV agrees with bestmove.
function finalRows(move,requested){
 const root=move.from+move.to+(move.promotion||'');
 const depths=[...variants.keys()].sort((a,b)=>b-a);
 const depth=depths.find(d=>variants.get(d).get(1)?.pv[0]===root);
 if(depth===undefined)return [{rank:1,move,pv:[root],depth:null,type:null,value:null}];
 const rows=[],seen=new Set();
 const group=variants.get(depth);
 for(let rank=1;rank<=requested;rank++){
  const v=group.get(rank);if(!v||seen.has(v.pv[0]))continue;
  const candidate=findMove(currentChess,v.pv[0]);if(!candidate)continue;
  seen.add(v.pv[0]);rows.push({rank,move:candidate,...v});
 }
 return rows;
}
function scoreText(v){
 if(!v||v.type===null)return '평가점수 없음';
 if(v.type==='mate')return '메이트 '+v.value;
 return (v.value>=0?'+':'')+(v.value/100).toFixed(2)+' 폰 (현재 차례 기준)';
}
function selectResult(row){
 chosenMove=row.move;selectedRank=row.rank;
 applyButton.disabled=false;applyButton.textContent='▶ '+row.move.san+' 적용';
 drawArrow(row.move);
 const who=analysedFen.split(' ')[1]==='w'?'백':'흑';
 const heading=detail.querySelector('.scenario-result-heading');
 const explanation=detail.querySelector('.scenario-result-explanation');
 if(heading)heading.textContent='🏹 '+who+(row.rank===1?' 최선의 수: ':' 추천 '+row.rank+'순위: ')+row.move.san;
 if(explanation)explanation.textContent=row.move.from+' → '+row.move.to+' · '+(row.depth===null?'분석 깊이 미확인':'엔진 분석 깊이 '+row.depth)+' · '+scoreText(row);
 for(const entry of resultRows){
  entry.button.textContent=entry.rank===selectedRank?'선택됨':'보기';
  entry.button.setAttribute('aria-pressed',String(entry.rank===selectedRank));
 }
}
function displayBest(move,requested){
 const rows=finalRows(move,requested);
 bestResult=rows[0];
 detail.replaceChildren();resultRows=[];
 const heading=document.createElement('strong');heading.className='scenario-result-heading';
 const explanation=document.createElement('p');explanation.className='scenario-result-explanation';
 const note=document.createElement('p');
 note.textContent='추천 수를 선택하면 화살표·평가·적용 버튼이 함께 바뀌어. 같은 깊이에서 확인된 후보 '+rows.length+'/'+requested+'개를 표시해.';
 detail.append(heading,explanation,note);
 for(const v of rows){
  const replay=new Chess(analysedFen),sans=[];
  for(const u of v.pv.slice(0,8)){const m=findMove(replay,u);if(!m)break;sans.push(m.san);replay.move({from:m.from,to:m.to,promotion:m.promotion});}
  const row=document.createElement('div');row.className='pv-row';
  const label=document.createElement('span');label.textContent='#'+v.rank+' · '+v.move.san+' · '+scoreText(v)+(v.depth===null?'':' · D'+v.depth)+' · '+sans.join(' ');
  const pick=document.createElement('button');pick.type='button';
  pick.onclick=()=>{if(reviewCharged&&scenarioPositionKey(getPosition())===analysedKey&&member()?.id===reviewMemberId)selectResult(v);};
  resultRows.push({rank:v.rank,button:pick});row.append(label,pick);detail.append(row);
 }
 selectResult(bestResult);
 status('✅ Stockfish가 최선의 수를 찾았어!');
}
function analyze(){
 resetAnalysis();
 const position=getPosition(),fen=position.fen;
 const problem=validScenario(position);
 if(problem){status('⚠️ '+problem,true);detail.textContent='기물 배치를 수정하거나 실행 취소한 뒤 다시 분석해 줘. 무료 체험권은 사용하지 않았어.';return;}
 const user=member();
 if(!user||(!hasScenarioReviewUnlimited()&&user.scenarioReviewUsed)){
  status('🔒 '+(!user?'먼저 로그인해 줘.':'시나리오 RVC 1회 체험을 사용했어.'),true);
  detail.replaceChildren();
  const button=document.createElement('button');button.textContent='🛒 구매목록 → 시나리오 리뷰 무제한';
  button.onclick=()=>openAccount(user?'purchases':'signup');detail.append(button);
  return;
 }
 currentChess=new Chess(fen);
 analysedFen=fen;analysedKey=scenarioPositionKey(position);reviewMemberId=user.id;
 const id=++serial;
 runButton.disabled=true;
 stopButton.disabled=false;
 status('🤖 Stockfish 19 Lite 엔진 준비 중…');
 const milliseconds=Math.min(5000,Math.max(650,Number(depthInput.value)||1000));
 const multipv=[1,3,5].includes(Number(multiInput.value))?Number(multiInput.value):3;
 try{
  engine=new Worker('./stockfish-19-lite-single.js?v=scenario-bestmove-1');
  timer=setTimeout(()=>{
   if(id!==serial)return;
   closeEngine();runButton.disabled=false;
   status('⚠️ 분석이 오래 걸려 중단했어. 빠른 분석으로 다시 시도해 봐.',true);
  },Math.max(30000,milliseconds+20000));
  engine.onerror=()=>{
   if(id!==serial)return;
   closeEngine();runButton.disabled=false;
   status('⚠️ Stockfish 엔진을 불러오지 못했어. 연결을 확인해 줘.',true);
  };
  engine.onmessage=event=>{
   if(id!==serial||!engine||scenarioPositionKey(getPosition())!==analysedKey||member()?.id!==reviewMemberId)return;
   if(typeof event.data!=='string')return;
   for(const line of event.data.split('\n')){
    if(line.startsWith('jiho-engine-error')){closeEngine();runButton.disabled=false;status('⚠️ Stockfish 엔진 파일 다운로드 실패.',true);return;}
    if(line.startsWith('uciok')){engine?.postMessage('setoption name MultiPV value '+multipv);engine?.postMessage('isready');}
    else if(line.startsWith('readyok')){
     status('🔍 최선의 수를 계산하는 중…');
     engine?.postMessage('position fen '+analysedFen);
     engine?.postMessage('go movetime '+milliseconds);
    }else if(line.startsWith('info ')){
     const depth=line.match(/\bdepth (\d+)/);
     const score=line.match(/\bscore (cp|mate) (-?\d+)/);
     const pv=line.match(/\bpv ((?:[a-h][1-8][a-h][1-8][qrbn]?\s*)+)/);
     const rank=Number(line.match(/\bmultipv (\d+)/)?.[1]||1);
     if(depth&&score&&pv&&!/\b(?:lowerbound|upperbound)\b/.test(line)){
      const v={depth:Number(depth[1]),type:score[1],value:Number(score[2]),pv:pv[1].trim().split(/\s+/)};
      if(rank>=1&&rank<=multipv){
       if(!variants.has(v.depth))variants.set(v.depth,new Map());
       variants.get(v.depth).set(rank,v);
      }
     }
    }else if(line.startsWith('bestmove ')){
     const match=line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)(?:\s|$)/);
     const move=findMove(currentChess,match?.[1]);
     closeEngine();runButton.disabled=false;
     if(move){
      // Recheck the shared outcome immediately before spending a trial.
      const latest=getPosition(),problem=validScenario(latest);
      if(scenarioPositionKey(latest)!==analysedKey||member()?.id!==reviewMemberId)return;
      if(problem){status('⚠️ '+problem,true);return;}
      const access=useScenarioReview();if(!access.ok){status('🔒 '+access.message,true);return;}
      reviewCharged=true;displayBest(move,multipv);
     }else status('⚠️ 엔진이 합법적인 최선 수를 반환하지 않았어.',true);
     return;
    }
   }
  };
  engine.postMessage('uci');
 }catch(error){
  closeEngine();runButton.disabled=false;
  status('⚠️ 엔진 실행 오류: '+error.message,true);
 }
}
runButton.onclick=analyze;
stopButton.onclick=()=>{
 resetAnalysis();
 status('분석을 중단했어.');
};
applyButton.onclick=()=>{if(!chosenMove||!reviewCharged||scenarioPositionKey(getPosition())!==analysedKey||member()?.id!==reviewMemberId)return;const u=chosenMove.from+chosenMove.to+(chosenMove.promotion||'');if(!window.scenarioApplyLegalMove?.(u,analysedFen))status('⚠️ 추천 수를 적용할 수 없어.',true);};
window.addEventListener('jiho-scenario-position-changed',()=>{const key=scenarioPositionKey(getPosition());if(key!==observedKey){observedKey=key;resetAnalysis();}else if(chosenMove)drawArrow(chosenMove);});
window.addEventListener('jiho-account-change',()=>{if(reviewMemberId&&member()?.id!==reviewMemberId)resetAnalysis();});
window.addEventListener('pagehide',()=>{serial++;closeEngine();});
