// Exact bounded-mate checker for the March puzzles. No answer-list lookup.
// A winning attack is existential; every legal defence must still lose.
const caches=new WeakMap();
const MAX_PLIES=7;
function fastKqk(game,attacker,left){
 const material=game.board().flat().filter(Boolean);
 return material.length===3&&material.filter(p=>p.type==='k').length===2&&
  material.some(p=>p.type==='q'&&p.color===attacker)&&
  Number(game.fen().split(' ')[4])+left<100&&game.history().length+left<=MAX_PLIES&&
  ['_moves','_makeMove','_undoMove','hash'].every(k=>typeof game[k]==='function');
}
function fastSolve(Chess,position,attacker,left){
 // Current multi-mate puzzles are KQK, <=7 half moves from a fresh FEN.
 // A third repetition needs at least 8 half moves; the 50-move clock
 // cannot expire here. Capturing the queen immediately draws K vs K.
 // Search a disposable board via the bundled engine's legal move generator
 // to avoid SAN formatting/history rebuilds on tens of thousands of nodes.
 const g=new Chess(position.fen());
 let memo=caches.get(Chess);
 if(!memo||memo.size>160000){memo=new Map();caches.set(Chess,memo);}
 function force(n){
  const k=attacker+':'+g.hash()+':'+n;
  if(memo.has(k))return memo.get(k);
  const attacking=g.turn()===attacker;
  let result;
  if(n===0)result=!attacking&&g.isCheckmate();
  else{
   const moves=g._moves();
   if(!moves.length)result=!attacking&&g.isCheck();
   else{
    const wins=m=>{
     if(m.captured==='q')return false;
     g._makeMove(m);
     try{return force(n-1);}finally{g._undoMove();}
    };
    result=attacking?moves.some(wins):moves.every(wins);
   }
  }
  memo.set(k,result);return result;
 }
 return force(left);
}
function publicSolve(g,attacker,left){
 // For other positions/engines, use public APIs and preserve repetition
 // history. Do not cache just by position when a draw depends on history.
 if(g.isCheckmate())return g.turn()!==attacker;
 if(left===0||g.isGameOver())return false;
 const wins=m=>{
  g.move(m);
  try{return publicSolve(g,attacker,left-1);}finally{g.undo();}
 };
 const moves=g.moves({verbose:true});
 return g.turn()===attacker?moves.some(wins):moves.every(wins);
}
export function canForceMate(Chess,game,attacker,left){
 if(!Number.isInteger(left)||left<0||left>MAX_PLIES)return false;
 if(game.isCheckmate())return game.turn()!==attacker;
 if(left===0||game.isGameOver())return false;
 if(fastKqk(game,attacker,left)){
  try{return fastSolve(Chess,game,attacker,left);}catch{/* compatible public fallback */}
 }
 return publicSolve(game,attacker,left);
}
