// Dragon Rune: original, tiny abstract strategy game, independent of chess.
export const STUDIO_PRODUCT='dragon-studio';
export const ICONS=['✦','◆','⬟','✚','◈','▲','◉','✺','☾','⚡','✹','❖'];
export const COLORS=['#f6bd62','#77d8c8','#8eaafa','#e5a0f1','#f19c87','#c4d17b'];
const steps=(pairs)=>pairs.map(([x,y])=>({x,y,mode:'both'}));
export const CORE={id:'core',name:'핵심석',icon:'✦',color:'#f6bd62',jump:false,moves:steps([[0,-1],[1,0],[0,1],[-1,0]])};
export const DEFAULTS=[
 {id:'lance',name:'섬광창',icon:'▲',color:'#77d8c8',jump:false,moves:steps([[0,-1],[0,-2],[-1,0],[1,0]])},
 {id:'orbit',name:'궤도석',icon:'◉',color:'#8eaafa',jump:true,moves:steps([[-1,-1],[1,-1],[-1,1],[1,1],[-2,0],[2,0]])},
 {id:'wall',name:'수정벽',icon:'⬟',color:'#e5a0f1',jump:false,moves:steps([[-1,0],[1,0],[0,1],[-1,-1],[1,-1]])}
];
const clone=p=>({...p,moves:p.moves.map(m=>({...m}))});
export function validatePiece(p){
 if(!p||typeof p!=='object'||!/^custom-[a-z0-9-]{1,48}$/.test(p.id||'')||typeof p.name!=='string'||p.name.trim().length<1||p.name.trim().length>16||/[<>\x00-\x1f]/.test(p.name)||!ICONS.includes(p.icon)||!COLORS.includes(p.color)||typeof p.jump!=='boolean'||!Array.isArray(p.moves)||p.moves.length<1||p.moves.length>24)return null;
 const seen=new Set(),moves=[];
 for(const m of p.moves){
  if(!m||!Number.isInteger(m.x)||!Number.isInteger(m.y)||Math.abs(m.x)>2||Math.abs(m.y)>2||(!m.x&&!m.y)||!['both','move','capture'].includes(m.mode))return null;
  const key=m.x+','+m.y;if(seen.has(key))return null;seen.add(key);moves.push({x:m.x,y:m.y,mode:m.mode});
 }
 // A piece that can never move to an empty square is still a legitimate
 // capture-only custom piece. The mandatory core always retains mobility.
 return {id:p.id,name:p.name.trim(),icon:p.icon,color:p.color,jump:p.jump,moves};
}
export function validLineup(cols,ids,custom=[]){
 if(![3,4].includes(cols)||!Array.isArray(ids)||ids.length!==cols-1)return null;
 const pool=[...DEFAULTS,...custom.map(validatePiece).filter(Boolean)];
 const definitions=ids.map(id=>pool.find(p=>p.id===id));
 return definitions.every(Boolean)?definitions.map(clone):null;
}
export const defaultLineup=cols=>DEFAULTS.slice(0,cols-1).map(p=>p.id);
export function createGame(cols,ids=defaultLineup(cols),custom=[]){
 const lineup=validLineup(cols,ids,custom);
 if(!lineup)throw Error('Invalid arena setup');
 const back=[lineup[0],CORE,...lineup.slice(1)],board=Array(cols*4).fill(null);
 for(let x=0;x<cols;x++){
  board[3*cols+x]={side:0,def:clone(back[x])};
  board[cols-1-x]={side:1,def:clone(back[x])};
 }
 const state={cols,rows:4,board,turn:0,score:[0,0],ply:0,result:null};
 state.repetitions={[positionKey(state)]:1};
 return state;
}
export const rune=(cols,i)=>{const y=Math.floor(i/cols),x=i%cols;return (y===1||y===2)&&(cols===3?x===1:x===1||x===2);};
const gcd=(a,b)=>b?gcd(b,a%b):a;
export function movesFrom(s,from,side=s.turn){
 if(s.result||!Number.isInteger(from)||from<0||from>=s.board.length)return [];
 const p=s.board[from];if(!p||p.side!==side)return [];
 const x=from%s.cols,y=Math.floor(from/s.cols),sign=side===0?1:-1,legal=[];
 for(const m of p.def.moves){
  const dx=m.x*sign,dy=m.y*sign,tx=x+dx,ty=y+dy;
  if(tx<0||tx>=s.cols||ty<0||ty>=s.rows)continue;
  const to=ty*s.cols+tx,target=s.board[to];
  if(target?.side===side||(!target&&m.mode==='capture')||(target&&m.mode==='move'))continue;
  if(!p.def.jump){
   const g=gcd(Math.abs(dx),Math.abs(dy));let blocked=false;
   for(let k=1;k<g;k++)if(s.board[(y+dy*k/g)*s.cols+x+dx*k/g]){blocked=true;break;}
   if(blocked)continue;
  }
  legal.push({from,to});
 }
 return legal;
}
export function legalMoves(s,side=s.turn){
 const out=[];for(let i=0;i<s.board.length;i++)if(s.board[i]?.side===side)out.push(...movesFrom(s,i,side));return out;
}
export function positionKey(s){return s.turn+'|'+s.score.join(',')+'|'+s.board.map(p=>p?p.side+':'+p.def.id:'-').join('/');}
export function playMove(s,m){
 if(!m||!movesFrom(s,m.from).some(v=>v.to===m.to))return null;
 const board=s.board.slice(),piece=board[m.from],captured=board[m.to],side=s.turn,score=s.score.slice();
 board[m.from]=null;board[m.to]=piece;
 if(piece.def.id!=='core'&&rune(s.cols,m.to))score[side]++;
 const next={...s,board,score,turn:1-side,ply:s.ply+1,result:null};
 if(captured?.def.id==='core')next.result={winner:side,reason:'핵심석 점령'};
 else if(score[side]>=3)next.result={winner:side,reason:'룬 에너지 3개 획득'};
 else if(!legalMoves(next).length)next.result={winner:side,reason:'상대가 이동할 수 없음'};
 const key=positionKey(next),count=(s.repetitions?.[key]||0)+1;
 next.repetitions={...s.repetitions,[key]:count};
 if(!next.result&&(count>=3||next.ply>=100))next.result={winner:null,reason:count>=3?'같은 상태 3회 반복':'100턴 제한'};
 return next;
}
function heuristic(s){
 let value=(s.score[1]-s.score[0])*160;
 for(let i=0;i<s.board.length;i++){
  const p=s.board[i];if(!p)continue;
  const direction=p.side===1?1:-1,material=p.def.id==='core'?0:15+p.def.moves.length*3;
  const distance=Math.min(Math.abs(Math.floor(i/s.cols)-1),Math.abs(Math.floor(i/s.cols)-2));
  value+=direction*(material+(p.def.id==='core'?0:7-distance*3));
 }
 return value+2*(legalMoves(s,1).length-legalMoves(s,0).length);
}
// Bounded minimax: no external service or Stockfish needed. The same move
// generator validates human, AI and custom pieces.
export function chooseAI(s,difficulty='normal',random=Math.random){
 const options=legalMoves(s);if(!options.length)return null;
 if(difficulty==='easy')return options[Math.min(options.length-1,Math.floor(random()*options.length))];
 const depth=difficulty==='hard'?4:3,limit=difficulty==='hard'?6500:2400;let nodes=0;
 const terminal=(n,d)=>n.result.winner===null?0:(n.result.winner===1?1:-1)*(10000+d);
 const order=(n)=>legalMoves(n).sort((a,b)=>{
  const val=m=>(n.board[m.to]?.def.id==='core'?1000:n.board[m.to]?35:0)+(rune(n.cols,m.to)&&n.board[m.from].def.id!=='core'?100:0);
  return val(b)-val(a);
 });
 function search(n,d,alpha,beta){
  nodes++;if(n.result)return terminal(n,d);
  if(d<=0||nodes>=limit)return heuristic(n);
  const max=n.turn===1;let best=max?-Infinity:Infinity;
  for(const m of order(n)){
   const v=search(playMove(n,m),d-1,alpha,beta);
   if(max){best=Math.max(best,v);alpha=Math.max(alpha,best);}else{best=Math.min(best,v);beta=Math.min(beta,best);}
   if(beta<=alpha||nodes>=limit)break;
  }
  return best;
 }
 let best=options[0],value=s.turn===1?-Infinity:Infinity;
 for(const m of order(s)){
  const n=playMove(s,m),v=search(n,depth-1,-Infinity,Infinity);
  if(s.turn===1?v>value:v<value){value=v;best=m;}
  if(nodes>=limit)break;
 }
 return best;
}
