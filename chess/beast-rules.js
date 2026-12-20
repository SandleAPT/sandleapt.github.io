// Original animal strategy rules designed by the user. Independent of Chess.
import {validatePiece} from './dragon-rules.js?v=20261220-dragon';
const ORTH=[[0,-1],[1,0],[0,1],[-1,0]],DIAG=[[-1,-1],[1,-1],[1,1],[-1,1]],ALL=[...ORTH,...DIAG];
export const ANIMALS=Object.freeze({
 rhino:{name:'꼬뿔소',icon:'🦏',dirs:ORTH,range:1,mode:'both',immortal:true,note:'상하좌우 1칸 · 포획 불가 대상'},
 tiger:{name:'호랑이',icon:'🐅',dirs:DIAG,range:1,mode:'move',note:'대각선 1칸 이동하면서 출발점 정면 기물 포획(아군도 가능) · 대각선 포획 불가'},
 king:{name:'왕',icon:'👑',dirs:ALL,range:1,mode:'move',note:'8방향 1칸 · 포획 불가 · 잡히면 패배 / 적 끝줄 도착 시 승리'},
 turtle:{name:'거북이',icon:'🐢',dirs:[[0,-1]],range:1,mode:'both',note:'전진 1칸 · 아군은 거북이 칸을 빈칸처럼 이동/겹치기 · 위 기물 은신·포획 면역 · 거북이만 포획 · 적 끝줄에서 진화'},
 parrot:{name:'앵무새',icon:'🦜',dirs:DIAG,range:1,mode:'both',note:'대각선 1칸 이동·포획'},
 lion:{name:'사자',icon:'🦁',dirs:ORTH,range:1,mode:'both',note:'상하좌우 1칸 이동·포획'},
 builder:{name:'건설자',icon:'🔨',dirs:ORTH,range:1,mode:'both',note:'상하좌우 1칸 · 인접한 칸의 경계에 벽 설치'},
 owl:{name:'부엉이',icon:'🦉',dirs:DIAG,range:2,mode:'both',note:'대각선 최대 2칸'},
 assassin:{name:'암살자',icon:'🥷',dirs:[],range:0,mode:'both',note:'이동 불가 · 자기 차례마다 주변 적 하나를 제자리에서 암살'},
 boar:{name:'멧돼지',icon:'🐗',dirs:ORTH,range:2,mode:'both',note:'상하좌우 최대 2칸'}
});
export const PROMOTIONS=['owl','assassin','boar'];
export const baseLineup=(cols,variant='beast')=>variant==='land'?['lion','parrot','turtle']:(cols===4?['rhino','tiger','turtle','builder']:['rhino','tiger','turtle']);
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
// The top is still a normal {side,type}; any turtles under it are independent
// pieces. Every update creates fresh stack nodes, never mutates an old state.
export function cellPieces(cell){const out=[];for(let p=cell;p;p=p.under)out.push(p);return out;}
// Opponents see only a single turtle when allied pieces share its square.
export function visibleCell(cell,viewer){
 if(!cell||cell.side===viewer||!cell.under)return cell;
 return {side:cell.side,type:'turtle'};
}
export function visibleBeastState(s,viewer){
 return {...s,board:s.board.map(p=>visibleCell(p,viewer))};
}
export const pieceAt=(s,i,layer=0)=>cellPieces(s.board[i])[layer]||null;
function takeLayer(n,i,layer){
 const pieces=cellPieces(n.board[i]).map(({side,type})=>({side,type}));
 const [p]=pieces.splice(layer,1);
 n.board[i]=pieces.reduceRight((under,v)=>under?{...v,under}:v,null);return p;
}
const turtleSquare=(s,i,side)=>{const pieces=cellPieces(s.board[i]);return pieces.length>0&&pieces.every(p=>p.side===side&&p.type==='turtle');};
const emptyFor=(s,i,side)=>!s.board[i]||turtleSquare(s,i,side);
const immune=cell=>cell?.type==='rhino'&&!cell.under;
function putOn(n,i,p){const under=n.board[i];n.board[i]=under?{...p,under}:p;}
const farRank=(s,side,i)=>Math.floor(i/s.cols)===(side===0?0:3);
export function positionKey(s){
 return s.turn+'|'+s.board.map(p=>p?cellPieces(p).map(v=>v.side+':'+v.type).join('+'):'-').join('/')+'|'+s.hands.map(h=>[...h].sort().join(',')).join('/')+'|'+[...s.walls].sort().join(',');
}
export function createBeastGame(cols,lineup=null,custom=[],variant='beast'){
 lineup??=baseLineup(cols,variant);
 if(!['beast','land'].includes(variant)||![3,4].includes(cols)||(variant==='land'&&cols!==3)||!Array.isArray(lineup)||lineup.length!==cols||!Array.isArray(custom))throw Error('Invalid setup');
 const defs=Object.create(null);
 for(const p of custom){const v=validatePiece(p);if(v)defs[v.id]=v;}
 const defaults=baseLineup(cols,variant);
 if(lineup.some((t,i)=>t!==defaults[i]&&!Object.hasOwn(defs,t)))throw Error('Invalid lineup');
 const board=Array(4*cols).fill(null),back=[lineup[0],'king',lineup[1],...(cols===4?[lineup[3]]:[])];
 for(let x=0;x<cols;x++){board[3*cols+x]={side:0,type:back[x]};board[cols-1-x]={side:1,type:back[x]};}
 board[2*cols+1]={side:0,type:lineup[2]};board[2*cols-2]={side:1,type:lineup[2]};
 const s={cols,variant,board,custom:defs,hands:[[],[]],walls:[],turn:0,ply:0,assassinsUsed:[],result:null,repeats:{}};
 s.repeats[positionKey(s)]=1;return s;
}
function land(s,p,to,mode){
 const t=s.board[to];
 return emptyFor(s,to,p.side)?mode!=='capture':t.side!==p.side&&!immune(t)&&mode!=='move';
}
function tigerCapture(s,from,side){
 const [x,y]=xy(s,from),to=pos(s,x,y+(side===0?-1:1));
 return to>=0&&s.board[to]&&!immune(s.board[to])&&clearStep(s,from,to)?to:null;
}
function pushMove(s,list,from,to,mode,layer,p){
 if(!land(s,p,to,mode))return;
 const action={kind:'move',from,to,...(layer?{layer}:{}),...(p.type==='tiger'?{capture:tigerCapture(s,from,p.side)}:{})};
 if(p.type==='turtle'&&farRank(s,s.turn,to)){
  for(const promote of PROMOTIONS)list.push({...action,promote});
 }else list.push(action);
}
function rayMoves(s,from,def,list,layer,p){
 const [x,y]=xy(s,from),sign=p.side===0?1:-1;
 for(const [u,v] of def.dirs){
  const dx=u*sign,dy=v*sign;let previous=from;
  for(let k=1;k<=def.range;k++){
   const to=pos(s,x+dx*k,y+dy*k);if(to<0||!clearStep(s,previous,to))break;
   pushMove(s,list,from,to,def.mode,layer,p);
   if(!emptyFor(s,to,p.side))break;previous=to;
  }
 }
}
function customMoves(s,from,def,list,layer,p){
 const [x,y]=xy(s,from),sign=p.side===0?1:-1;
 for(const m of def.moves){
  const dx=m.x*sign,dy=m.y*sign,to=pos(s,x+dx,y+dy);if(to<0)continue;
  const straight=!dx||!dy||Math.abs(dx)===Math.abs(dy);
  if(straight){
   const d=Math.max(Math.abs(dx),Math.abs(dy)),u=Math.sign(dx),v=Math.sign(dy);
   let previous=from,blocked=false;
   for(let k=1;k<=d;k++){
    const next=pos(s,x+u*k,y+v*k);
    if(!clearStep(s,previous,next)){blocked=true;break;}
    if(k<d&&!emptyFor(s,next,p.side)&&!def.jump){blocked=true;break;}
    previous=next;
   }
   if(blocked)continue;
  }
  pushMove(s,list,from,to,m.mode,layer,p);
 }
}
function specialActions(s){
 const a=[];
 for(let from=0;from<s.board.length;from++){
  const p=s.board[from];if(p?.side!==s.turn||p.type!=='assassin'||s.assassinsUsed.includes(from))continue;
  const [x,y]=xy(s,from);
  for(const [dx,dy] of ALL){
   const to=pos(s,x+dx,y+dy),t=s.board[to];
   if(to>=0&&t&&t.side!==s.turn&&!immune(t)&&clearStep(s,from,to))a.push({kind:'assassinate',from,to});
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
  const stack=cellPieces(s.board[from]);
  for(let layer=0;layer<stack.length;layer++){
   const p=stack[layer];if(p.side!==s.turn)continue;
   // Multiple turtles on the same square are interchangeable.
   if(layer&&stack.slice(0,layer).some(v=>v.type===p.type&&v.side===p.side))continue;
   const def=pieceDef(s,p.type);
   if(ANIMALS[p.type])rayMoves(s,from,def,a,layer,p);else customMoves(s,from,def,a,layer,p);
   const [x,y]=xy(s,from);
   if(p.type==='builder'&&s.cols===4&&s.walls.length<CAP){
    for(const [dx,dy] of ORTH){const to=pos(s,x+dx,y+dy);if(to>=0&&!wallBetween(s,from,to))a.push({kind:'wall',from,to,...(layer?{layer}:{})});}
   }
  }
 }
 for(const type of new Set(s.hands[s.turn])){
  for(let to=0;to<s.board.length;to++)if(emptyFor(s,to,s.turn)&&!(type==='turtle'&&farRank(s,s.turn,to)))a.push({kind:'drop',type,to});
 }
 // Duplicate custom offsets (including extended hops) need only one UI action.
 return [...new Map(a.map(v=>[actionKey(v),v])).values()];
}
export const actionKey=a=>[a.kind,a.from??'',a.to??'',a.type??'',a.promote??'',a.layer??0].join('|');
function capture(n,site,side){
 const stack=cellPieces(n.board[site]);if(!stack.length||immune(n.board[site]))return;
 // Only the visible turtle is vulnerable while any other unit is hidden.
 const t=takeLayer(n,site,stack.length-1);
 if(t.type==='king')n.result={winner:1-t.side,reason:'왕 포획'};
 else n.hands[side].push(t.type);
}
const free=a=>a.kind==='assassinate';
function apply(s,a){
 const side=s.turn,n={...s,board:s.board.slice(),walls:s.walls.slice(),hands:s.hands.map(h=>h.slice()),assassinsUsed:s.assassinsUsed.slice(),result:null};
 if(a.kind==='move'){
  const p=pieceAt(n,a.from,a.layer??0);
  if(p.type==='tiger'&&a.capture!==null&&a.capture!==undefined)capture(n,a.capture,side);
  if(n.board[a.to]&&n.board[a.to].side!==side)capture(n,a.to,side);
  // After capturing a turtle, a protected piece may be revealed on the
  // target square. The attacker completes its turn without moving into
  // that occupied square; its original stack remains unchanged.
  if(!n.board[a.to]||n.board[a.to].side===side){
   takeLayer(n,a.from,a.layer??0);
   putOn(n,a.to,{side,type:a.promote||p.type});
   if(!n.result&&p.type==='king'&&farRank(n,side,a.to))n.result={winner:side,reason:'왕이 상대 진영 끝줄에 도착'};
  }
 }else if(a.kind==='drop'){
  n.hands[side].splice(n.hands[side].indexOf(a.type),1);putOn(n,a.to,{side,type:a.type});
 }else if(a.kind==='wall')n.walls.push(edgeKey(a.from,a.to));
 else{
  capture(n,a.to,side);n.assassinsUsed.push(a.from);
 }
 if(!free(a)){
  n.turn=1-side;n.ply=s.ply+1;n.assassinsUsed=[];
  const key=positionKey(n),count=(s.repeats[key]||0)+1;n.repeats={...s.repeats,[key]:count};
  if(!n.result&&(count>=3||n.ply>=160))n.result={winner:null,reason:count>=3?'같은 상태 3회 반복':'160턴 제한'};
 }
 if(!n.result&&!legalActions(n).length)n.result={winner:1-n.turn,reason:'가능한 행동 없음'};
 return n;
}
export function playBeastAction(s,a){
 if(!a)return null;const legal=legalActions(s).find(v=>actionKey(v)===actionKey(a));return legal?apply(s,legal):null;
}
const values={rhino:6,tiger:4,lion:4,parrot:4,king:0,turtle:3,builder:3,owl:5,assassin:5,boar:5};
function evaluate(s){
 let v=0;
 for(let i=0;i<s.board.length;i++)for(const p of cellPieces(s.board[i])){
  const sign=p.side===1?1:-1,y=Math.floor(i/s.cols),progress=p.side===0?3-y:y;
  v+=sign*((values[p.type]??4)*25+(p.type==='king'?progress*34:p.type==='turtle'?progress*12:0));
 }
 for(let side=0;side<2;side++)v+=(side===1?1:-1)*s.hands[side].reduce((n,t)=>n+(values[t]??4)*18,0);
 return v;
}
function priority(s,a){
 const p=pieceAt(s,a.from,a.layer??0),victims=a.kind==='assassinate'||a.kind==='move'&&s.board[a.to]?.side!==s.turn?cellPieces(s.board[a.to]).slice(-1):[];
 if(a.kind==='move'&&a.capture!==null&&a.capture!==undefined)victims.push(...cellPieces(s.board[a.capture]).slice(-1));
 if(victims.some(t=>t.type==='king'&&t.side===s.turn))return -10000;
 if(victims.some(t=>t.type==='king'&&t.side!==s.turn))return 10000;
 if(p?.type==='king'&&a.kind==='move'&&farRank(s,p.side,a.to))return 10000;
 return (a.kind==='assassinate'?70:0)+victims.reduce((sum,t)=>sum+(t.side!==s.turn?180:-40),0)+(a.promote?90:0)+(p?.type==='king'&&a.kind==='move'?15:0);
}
export function chooseBeastAI(s,difficulty='normal',random=Math.random){
 const real=legalActions(s);if(!real.length)return null;
 // Plan only on the information that the moving side can see. Actual legal
 // actions remain authoritative (e.g. a hidden immortal rhino blocks capture).
 const actual=new Map(real.map(a=>[actionKey(a),a]));
 s=visibleBeastState(s,s.turn);
 const moves=legalActions(s).filter(a=>actual.has(actionKey(a)));
 if(!moves.length)return real[0];
 const resolve=a=>actual.get(actionKey(a));
 // Immediate victory is preferred at every level.
 const order=(n,a)=>a.sort((x,y)=>priority(n,y)-priority(n,x));
 order(s,moves);
 const winning=moves.find(a=>priority(s,a)>=10000);if(winning)return resolve(winning);
 if(difficulty==='easy')return resolve(moves[Math.min(moves.length-1,Math.floor(random()*moves.length))]);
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
 return resolve(best);
}
