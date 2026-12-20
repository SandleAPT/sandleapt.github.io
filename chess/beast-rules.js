// Original animal strategy rules designed by the user. Independent of Chess.
import {validatePiece} from './dragon-rules.js?v=20261220-dragon';
const ORTH=[[0,-1],[1,0],[0,1],[-1,0]],DIAG=[[-1,-1],[1,-1],[1,1],[-1,1]],ALL=[...ORTH,...DIAG];
export const ANIMALS=Object.freeze({
 rhino:{name:'꼬뿔소',icon:'🦏',dirs:ORTH,range:1,mode:'both',immortal:true,note:'상하좌우 1칸 · 포획 불가 대상'},
 tiger:{name:'호랑이',icon:'🐅',dirs:DIAG,range:1,mode:'move',note:'대각선 1칸 · 정면 기물 무료 포획(아군도 가능)'},
 king:{name:'왕',icon:'👑',dirs:ALL,range:1,mode:'move',note:'8방향 1칸 · 포획 불가 · 잡히면 패배 / 적 끝줄 도착 시 승리'},
 turtle:{name:'거북이',icon:'🐢',dirs:[[0,-1]],range:1,mode:'both',note:'전진 1칸 · 아군은 거북이를 뛰어넘을 수 있음 · 적 끝줄에서 진화'},
 builder:{name:'건설자',icon:'🔨',dirs:ORTH,range:1,mode:'both',note:'상하좌우 1칸 · 인접한 칸의 경계에 벽 설치'},
 owl:{name:'부엉이',icon:'🦉',dirs:DIAG,range:2,mode:'both',note:'대각선 최대 2칸'},
 assassin:{name:'암살자',icon:'🥷',dirs:[],range:0,mode:'both',note:'이동 불가 · 자기 차례마다 주변 적 하나를 제자리에서 암살'},
 boar:{name:'멧돼지',icon:'🐗',dirs:ORTH,range:2,mode:'both',note:'상하좌우 최대 2칸'}
});
export const PROMOTIONS=['owl','assassin','boar'];
export const baseLineup=cols=>cols===4?['rhino','tiger','turtle','builder']:['rhino','tiger','turtle'];
export const pieceDef=(s,type)=>ANIMALS[type]||s.custom[type];
const CAP=4;
export const wallCountMax=CAP;
const pos=(s,x,y)=>x>=0&&x<s.cols&&y>=0&&y<4?y*s.cols+x:-1;
const xy=(s,i)=>[i%s.cols,Math.floor(i/s.cols)];
export const edgeKey=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
const adjacent=(s,a,b)=>{const [x,y]=xy(s,a),[u,v]=xy(s,b);return Math.abs(x-u)+Math.abs(y-v)===1;};
export const wallBetween=(s,a,b)=>adjacent(s,a,b)&&s.walls.includes(edgeKey(a,b));
function clearStep(s,a,b){
 if(a<0||b<0)return false;
 const [x,y]=xy(s,a),[u,v]=xy(s,b),dx=u-x,dy=v-y;
 if(Math.abs(dx)+Math.abs(dy)===1)return !wallBetween(s,a,b);
 if(Math.abs(dx)===1&&Math.abs(dy)===1){
  // A diagonal passes a corner. At least one of its two L-shaped routes
  // must remain open; walls do not disappear when moving diagonally.
  const c=pos(s,u,y),d=pos(s,x,v);
  return (!wallBetween(s,a,c)&&!wallBetween(s,c,b))||(!wallBetween(s,a,d)&&!wallBetween(s,d,b));
 }
 return false;
}
const farRank=(s,side,i)=>Math.floor(i/s.cols)===(side===0?0:3);
export function positionKey(s){
 return s.turn+'|'+s.board.map(p=>p?p.side+':'+p.type:'-').join('/')+'|'+s.hands.map(h=>[...h].sort().join(',')).join('/')+'|'+[...s.walls].sort().join(',');
}
export function createBeastGame(cols,lineup=baseLineup(cols),custom=[]){
 if(![3,4].includes(cols)||!Array.isArray(lineup)||lineup.length!==cols||!Array.isArray(custom))throw Error('Invalid setup');
 const defs=Object.create(null);
 for(const p of custom){const v=validatePiece(p);if(v)defs[v.id]=v;}
 const defaults=baseLineup(cols);
 if(lineup.some((t,i)=>t!==defaults[i]&&!Object.hasOwn(defs,t)))throw Error('Invalid lineup');
 const board=Array(4*cols).fill(null),back=[lineup[0],'king',lineup[1],...(cols===4?[lineup[3]]:[])];
 for(let x=0;x<cols;x++){board[3*cols+x]={side:0,type:back[x]};board[cols-1-x]={side:1,type:back[x]};}
 board[2*cols+1]={side:0,type:lineup[2]};board[2*cols-2]={side:1,type:lineup[2]};
 const s={cols,board,custom:defs,hands:[[],[]],walls:[],turn:0,ply:0,tigerUsed:false,assassinsUsed:[],result:null,repeats:{}};
 s.repeats[positionKey(s)]=1;return s;
}
function land(s,from,to,mode){
 const p=s.board[from],t=s.board[to];
 return t? t.side!==p.side&&t.type!=='rhino'&&mode!=='move':mode!=='capture';
}
function pushMove(s,list,from,to,mode){
 if(!land(s,from,to,mode))return;
 if(s.board[from].type==='turtle'&&farRank(s,s.turn,to)){
  for(const promote of PROMOTIONS)list.push({kind:'move',from,to,promote});
 }else list.push({kind:'move',from,to});
}
function rayMoves(s,from,def,list){
 const p=s.board[from],[x,y]=xy(s,from),sign=p.side===0?1:-1;
 for(const [u,v] of def.dirs){
  const dx=u*sign,dy=v*sign;let previous=from,max=def.range;
  for(let k=1;k<=max;k++){
   const to=pos(s,x+dx*k,y+dy*k);if(to<0||!clearStep(s,previous,to))break;
   const target=s.board[to];
   if(target?.side===p.side&&target.type==='turtle'){
    // Friendly turtle is a pass-through square, never a landing square.
    // A one-step mover may hop over exactly one adjacent friendly turtle.
    if(k===1&&def.range===1)max=2;previous=to;continue;
   }
   pushMove(s,list,from,to,def.mode);
   if(target)break;previous=to;
  }
 }
}
function customMoves(s,from,def,list){
 const p=s.board[from],[x,y]=xy(s,from),sign=p.side===0?1:-1;
 for(const m of def.moves){
  const dx=m.x*sign,dy=m.y*sign;
  let to=pos(s,x+dx,y+dy);if(to<0)continue;
  const straight=!dx||!dy||Math.abs(dx)===Math.abs(dy);
  if(straight){
   const d=Math.max(Math.abs(dx),Math.abs(dy)),u=Math.sign(dx),v=Math.sign(dy);
   let previous=from,blocked=false;
   for(let k=1;k<=d;k++){
    const next=pos(s,x+u*k,y+v*k);
    if(!clearStep(s,previous,next)){blocked=true;break;}
    const t=s.board[next];
    if(k<d&&t&&!(t.side===p.side&&t.type==='turtle')&&!def.jump){blocked=true;break;}
    previous=next;
   }
   if(blocked)continue;
   if(d===1&&s.board[to]?.side===p.side&&s.board[to].type==='turtle'){
    const next=pos(s,x+u*2,y+v*2);if(next<0||!clearStep(s,to,next))continue;to=next;
   }
  }
  // Non-radial custom leaps have no direct adjacent-edge crossing.
  pushMove(s,list,from,to,m.mode);
 }
}
function specialActions(s){
 const a=[];
 for(let from=0;from<s.board.length;from++){
  const p=s.board[from];if(p?.side!==s.turn||p.type!=='assassin'||s.assassinsUsed.includes(from))continue;
  const [x,y]=xy(s,from);
  for(const [dx,dy] of ALL){
   const to=pos(s,x+dx,y+dy),t=s.board[to];
   if(to>=0&&t&&t.side!==s.turn&&t.type!=='rhino'&&clearStep(s,from,to))a.push({kind:'assassinate',from,to});
  }
 }
 return a;
}
export function legalActions(s){
 if(s.result)return [];
 // Each assassin with an adjacent enemy must take one before the normal action.
 const mandatory=specialActions(s);if(mandatory.length)return mandatory;
 const a=[];
 for(let from=0;from<s.board.length;from++){
  const p=s.board[from];if(p?.side!==s.turn)continue;
  const def=pieceDef(s,p.type);
  if(ANIMALS[p.type])rayMoves(s,from,def,a);else customMoves(s,from,def,a);
  const [x,y]=xy(s,from);
  if(p.type==='tiger'&&!s.tigerUsed){
   const to=pos(s,x,y+(p.side===0?-1:1)),t=s.board[to];
   if(to>=0&&t&&t.type!=='rhino'&&clearStep(s,from,to))a.push({kind:'tiger',from,to});
  }
  if(p.type==='builder'&&s.cols===4&&s.walls.length<CAP){
   for(const [dx,dy] of ORTH){const to=pos(s,x+dx,y+dy);if(to>=0&&!wallBetween(s,from,to))a.push({kind:'wall',from,to});}
  }
 }
 for(const type of new Set(s.hands[s.turn])){
  for(let to=0;to<s.board.length;to++)if(!s.board[to]&&!(type==='turtle'&&farRank(s,s.turn,to)))a.push({kind:'drop',type,to});
 }
 // Duplicate custom offsets (including extended hops) need only one UI action.
 return [...new Map(a.map(v=>[actionKey(v),v])).values()];
}
export const actionKey=a=>[a.kind,a.from??'',a.to??'',a.type??'',a.promote??''].join('|');
function capture(n,site,side){
 const t=n.board[site];if(!t)return;
 n.board[site]=null;
 if(t.type==='king')n.result={winner:1-t.side,reason:'왕 포획'};
 else n.hands[side].push(t.type);
}
const free=a=>a.kind==='tiger'||a.kind==='assassinate';
function apply(s,a){
 const side=s.turn,n={...s,board:s.board.slice(),walls:s.walls.slice(),hands:s.hands.map(h=>h.slice()),assassinsUsed:s.assassinsUsed.slice(),result:null};
 if(a.kind==='move'){
  const p=n.board[a.from];capture(n,a.to,side);n.board[a.from]=null;n.board[a.to]={side,type:a.promote||p.type};
  if(!n.result&&p.type==='king'&&farRank(n,side,a.to))n.result={winner:side,reason:'왕이 상대 진영 끝줄에 도착'};
 }else if(a.kind==='drop'){
  n.hands[side].splice(n.hands[side].indexOf(a.type),1);n.board[a.to]={side,type:a.type};
 }else if(a.kind==='wall')n.walls.push(edgeKey(a.from,a.to));
 else{
  capture(n,a.to,side);
  if(a.kind==='tiger')n.tigerUsed=true;
  else n.assassinsUsed.push(a.from);
 }
 if(!free(a)){
  n.turn=1-side;n.ply=s.ply+1;n.tigerUsed=false;n.assassinsUsed=[];
  const key=positionKey(n),count=(s.repeats[key]||0)+1;n.repeats={...s.repeats,[key]:count};
  if(!n.result&&(count>=3||n.ply>=160))n.result={winner:null,reason:count>=3?'같은 상태 3회 반복':'160턴 제한'};
 }
 if(!n.result&&!legalActions(n).length)n.result={winner:1-n.turn,reason:'가능한 행동 없음'};
 return n;
}
export function playBeastAction(s,a){
 if(!a)return null;const legal=legalActions(s).find(v=>actionKey(v)===actionKey(a));return legal?apply(s,legal):null;
}
const values={rhino:6,tiger:4,king:0,turtle:3,builder:3,owl:5,assassin:5,boar:5};
function evaluate(s){
 let v=0;
 for(let i=0;i<s.board.length;i++){
  const p=s.board[i];if(!p)continue;const sign=p.side===1?1:-1,y=Math.floor(i/s.cols),progress=p.side===0?3-y:y;
  v+=sign*((values[p.type]??4)*25+(p.type==='king'?progress*34:p.type==='turtle'?progress*12:0));
 }
 for(let side=0;side<2;side++)v+=(side===1?1:-1)*s.hands[side].reduce((n,t)=>n+(values[t]??4)*18,0);
 return v;
}
function priority(s,a){
 const t=s.board[a.to],p=s.board[a.from];
 if(t?.type==='king'&&a.kind!=='wall')return t.side===s.turn?-10000:10000;
 if(p?.type==='king'&&a.kind==='move'&&farRank(s,p.side,a.to))return 10000;
 return (a.kind==='assassinate'?70:a.kind==='tiger'?40:0)+(t&&t.side!==s.turn&&a.kind!=='wall'?180:0)+(a.promote?90:0)+(p?.type==='king'&&a.kind==='move'?15:0);
}
export function chooseBeastAI(s,difficulty='normal',random=Math.random){
 const moves=legalActions(s);if(!moves.length)return null;
 // Immediate victory is preferred at every level.
 const order=(n,a)=>a.sort((x,y)=>priority(n,y)-priority(n,x));
 order(s,moves);
 const winning=moves.find(a=>priority(s,a)>=10000);if(winning)return winning;
 if(difficulty==='easy')return moves[Math.min(moves.length-1,Math.floor(random()*moves.length))];
 const hard=difficulty==='hard',depth=hard?3:2,limit=hard?4500:1300;
 let nodes=0;
 function search(n,d,extra,alpha,beta){
  nodes++;if(n.result)return n.result.winner===null?0:(n.result.winner===1?1:-1)*(100000+d);
  if(d<=0||extra<=0||nodes>=limit)return evaluate(n);
  const max=n.turn===1;let value=max?-Infinity:Infinity;
  for(const a of order(n,legalActions(n))){
   const v=search(apply(n,a),d-(free(a)?0:1),extra-1,alpha,beta);
   if(max){value=Math.max(value,v);alpha=Math.max(alpha,value);}else{value=Math.min(value,v);beta=Math.min(beta,value);}
   if(beta<=alpha||nodes>=limit)break;
  }return Number.isFinite(value)?value:evaluate(n);
 }
 let best=moves[0],value=s.turn===1?-Infinity:Infinity;
 for(const a of moves){
  const v=search(apply(s,a),depth-(free(a)?0:1),8,-Infinity,Infinity);
  if(s.turn===1?v>value:v<value){value=v;best=a;}
  if(nodes>=limit)break;
 }
 return best;
}
