// Fictional collectible for the March event; no gameplay effects yet.
export const BOMB_OPENING=Object.freeze("e4 a5 a4 b5 b4 c5 c4 d5 d4 e5 f4 f5 g4 g5 h4 h5".split(" "));
const PREFIX="jiho-chess-bomb-item-v1:";
export function isBombOpening(moves,customFen=null){
 return !customFen&&Array.isArray(moves)&&moves.length===BOMB_OPENING.length&&BOMB_OPENING.every((san,i)=>moves[i]?.san===san);
}
export function bombInventory(id,storage=localStorage){
 if(!id)return {bomb:0};
 try{const p=JSON.parse(storage.getItem(PREFIX+id)||"null");return {bomb:p?.bomb===1?1:0};}catch{return {bomb:0};}
}
export function claimBombItem(id,moves,{customFen=null,storage=localStorage}={}){
 if(!isBombOpening(moves,customFen))return {status:"not-opening"};
 if(!id)return {status:"login"};
 if(bombInventory(id,storage).bomb)return {status:"owned"};
 try{storage.setItem(PREFIX+id,JSON.stringify({bomb:1}));return {status:"ok"};}catch{return {status:"error"};}
}
