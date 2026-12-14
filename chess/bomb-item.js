// Fictional chess variant collectible. The first three completed Bomb Openings
// earn one item each; spending never resets the lifetime claim limit.
export const BOMB_OPENING=Object.freeze("e4 a5 a4 b5 b4 c5 c4 d5 d4 e5 f4 f5 g4 g5 h4 h5".split(" "));
const PREFIX="jiho-chess-bomb-item-v1:",LIMIT=3;
export function isBombOpening(moves,customFen=null){
 return !customFen&&Array.isArray(moves)&&moves.length===BOMB_OPENING.length&&BOMB_OPENING.every((san,i)=>moves[i]?.san===san);
}
export function bombInventory(id,storage=localStorage){
 if(!id)return {bomb:0,earned:0,spent:0};
 try{
  const p=JSON.parse(storage.getItem(PREFIX+id)||"null");
  const earned=Number.isInteger(p?.earned)?Math.max(0,Math.min(LIMIT,p.earned)):p?.bomb===1?1:0;
  const spent=Number.isInteger(p?.spent)?Math.max(0,Math.min(earned,p.spent)):0;
  return {bomb:earned-spent,earned,spent};
 }catch{return {bomb:0,earned:0,spent:0};}
}
function write(id,p,storage){try{storage.setItem(PREFIX+id,JSON.stringify(p));return true;}catch{return false;}}
export function claimBombItem(id,moves,{customFen=null,storage=localStorage}={}){
 if(!isBombOpening(moves,customFen))return {status:"not-opening"};
 if(!id)return {status:"login"};
 const p=bombInventory(id,storage);
 if(p.earned>=LIMIT)return {status:"limit"};
 p.earned++;p.bomb++;
 return {status:write(id,p,storage)?"ok":"error"};
}
export function spendBombItem(id,storage=localStorage){
 const p=bombInventory(id,storage);
 if(!id||!p.bomb)return false;
 p.spent++;p.bomb--;
 return write(id,p,storage);
}
// This is an explicitly non-standard turn, never a fake legal UCI move.
// Remove one opposing non-king piece, preserve other pieces, consume the turn,
// invalidate en passant and reset half-move count; removing a home rook also
// revokes its castling right. The acting king must not be left in check.
export function bombPosition(Chess,fen,square){
 if(!/^[a-h][1-8]$/.test(square||""))return null;
 try{
  const g=new Chess(fen),color=g.turn(),piece=g.get(square);
  if(g.isGameOver()||!piece||piece.color===color)return null;
  // King targeting is a terminal variant foul; retain the valid pre-foul FEN.
  if(piece.type==="k")return {fen:g.fen(),color,from:square,to:square,san:"💣 "+square+" · 반칙패",uci:"bomb:"+square,bomb:true,bombFoul:true,winner:color==="w"?"b":"w"};
  g.remove(square);
  if(g.isCheck())return null;
  const f=g.fen().split(" ");
  const revoke={a1:"Q",h1:"K",a8:"q",h8:"k"}[square];
  if(piece.type==="r"&&revoke)f[2]=f[2].replace(revoke,"")||"-";
  f[1]=color==="w"?"b":"w";f[3]="-";f[4]="0";if(color==="b")f[5]=String(Number(f[5])+1);
  const next=new Chess(f.join(" "));
  return {fen:next.fen(),color,from:square,to:square,san:"💣 "+square,uci:"bomb:"+square,bomb:true};
 }catch{return null;}
}
