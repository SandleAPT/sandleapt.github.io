// Evaluation stays White-centric; only its visual orientation follows the board.
export function evaluationBarState(score,flipped=false,playing=false,finished=false){
 const cp=score?.cp;
 const white=Number.isFinite(cp)?Math.max(5,Math.min(95,50+45*Math.tanh(cp/450))):50;
 return {white,black:100-white,flipped:!!flipped,hidden:!!playing&&!finished,top:flipped?'♔ 백':'♚ 흑',bottom:flipped?'♚ 흑':'♔ 백'};
}
export function updateEvaluationBar({bar,whiteBar,blackBar,top,bottom},score,flipped,playing,finished){
 const state=evaluationBarState(score,flipped,playing,finished);
 bar.hidden=state.hidden;
 bar.classList.toggle('flipped',state.flipped);
 whiteBar.style.height=state.white+'%';
 blackBar.style.height=state.black+'%';
 top.textContent=state.top;
 bottom.textContent=state.bottom;
 return state;
}
