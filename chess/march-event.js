import {canForceMate} from './march-mate-solver.js?v=20261220-engine-mate';
// Local-only March 2027 Taekwondo event and optional age/zodiac profile.
// Never store or transmit the birth date: derive only the two event attributes.
export const MARCH_START=Date.parse('2027-03-01T00:00:00+09:00');
export const MARCH_END=Date.parse('2027-04-01T00:00:00+09:00');
const PREFIX='jiho-march-2027-v1:';
const PROFILE='jiho-event-attributes-2027-v1:';
const signs=['염소자리','물병자리','물고기자리','양자리','황소자리','쌍둥이자리','게자리','사자자리','처녀자리','천칭자리','전갈자리','사수자리'];
const zodiacCut=[20,19,21,20,21,21,23,23,23,23,22,22];
export function marchSeason(date=new Date()){
 const t=+date;return !Number.isFinite(t)||t<MARCH_START?'upcoming':t<MARCH_END?'active':'ended';
}
export function deriveEventAttributes(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const [y,m,d]=value.split('-').map(Number);
 const dt=new Date(Date.UTC(y,m-1,d));
 if(y<1900||m<1||m>12||d<1||dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d||Date.parse(value+'T00:00:00+09:00')>Date.now())return null;
 // Age at the KST opening date, not a continuously changing birthday record.
 const under18=y>2009||(y===2009&&(m>3||m===3&&d>1));
 const zodiac=signs[(m-1+(d>=zodiacCut[m-1]?1:0))%12];
 return {under18March:under18,zodiac};
}
export function eventAttributes(id,storage=localStorage){
 if(!id)return null;
 try{const p=JSON.parse(storage.getItem(PROFILE+id)||'null');
  return typeof p?.under18March==='boolean'&&signs.includes(p.zodiac)?{under18March:p.under18March,zodiac:p.zodiac}:null;
 }catch{return null;}
}
export function saveEventAttributes(id,date,storage=localStorage){
 if(!id)return {ok:false};
 const p=deriveEventAttributes(date);if(!p)return {ok:false};
 try{storage.setItem(PROFILE+id,JSON.stringify(p));return {ok:true,attributes:p};}catch{return {ok:false};}
}
export function removeEventAttributes(id,storage=localStorage){if(!id)return false;try{storage.removeItem(PROFILE+id);return true;}catch{return false;}}
const puzzles=[
 {goal:'1수 체크메이트',fen:'7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',mate:true},
 {goal:'나이트로 킹과 퀸을 포크해.',fen:'3q3k/8/8/4N3/8/8/8/6K1 w - - 0 1',line:['e5f7']},
 {goal:'비숍으로 킹 앞 나이트를 절대 핀해.',fen:'4k3/3n4/8/8/2B5/8/8/6K1 w - - 0 1',line:['c4b5']},
 {goal:'2수 이내 체크메이트',fen:'7k/8/5K2/4Q3/8/8/8/8 w - - 0 1',mateIn:2,line:['f6f7','h8h7','e5h5']},
 {goal:'퀸을 희생해서 질식 메이트를 완성해.',fen:'5r1k/6pp/4Q2N/8/8/8/8/K7 w - - 0 1',requiresMate:true,line:['e6g8','f8g8','h6f7']},
 {goal:'3수 이내 체크메이트',fen:'7k/8/8/4K3/3Q4/8/8/8 w - - 0 1',mateIn:3,line:['d4d7','h8g8','e5f6','g8f8','d7f7']},
 {goal:'Stockfish 깊이 20에서 확인한 수순의 백 최선수 5개를 찾아.',fen:'rnbqkbnr/8/8/pppppppp/PPPPPPPP/8/8/RNBQKBNR w KQkq - 0 9',line:['c4d5','g5f4','f1b5','c8d7','b4c5','d7b5','a4b5','h5g4','d4e5']},
 {goal:'최종 품새 · 4수 이내 체크메이트',fen:'7k/8/3K4/2Q5/8/8/8/8 w - - 0 1',mateIn:4,line:['d6e7','h8g7','c5g5','g7h7','e7f6','h7h8','g5g7']}
];
const belts=[['흰띠','⚪','#fff',250],['노란띠','🟡','#ffd34e',500],['초록띠','🟢','#39b96c',800],['파란띠','🔵','#4998f2',1200],['밤띠','🟤','#784c32',1600],['빨간띠','🔴','#e34c54',2000],['품띠','🔴⚫','#d53245',2500],['검은띠','⚫','#202127',3000]];
export const MARCH_RANKS=Object.freeze(belts.map(([name,icon,color,elo],i)=>Object.freeze({id:'march-tkd-'+i,name,icon,color,elo,puzzle:puzzles[i]})));
export const SCHOOL_PUZZLES=Object.freeze(puzzles.slice(0,3));
export const BREAK_PUZZLE={...puzzles[0],goal:'격파 · 30초 안에 한 수 메이트'};
const blank=()=>({stage:0,win:false,puzzle:false,gameIds:[],breakClear:false,school:0,skin:false});
export function marchProgress(id,storage=localStorage){
 if(!id)return blank();
 try{
  const raw=storage.getItem(PREFIX+id);if(!raw)return blank();
  const p=JSON.parse(raw);
  if(!Number.isInteger(p?.stage)||p.stage<0||p.stage>8||!Array.isArray(p.gameIds)||!Number.isInteger(p.school)||p.school<0||p.school>3)return {...blank(),broken:true};
  return {stage:p.stage,win:p.stage<8&&p.win===true,puzzle:p.stage<8&&p.puzzle===true,
   gameIds:[...new Set(p.gameIds.filter(x=>typeof x==='string'&&/^battle-[a-f0-9]{32}$/.test(x)))].slice(0,8),
   breakClear:p.breakClear===true,school:p.school,skin:p.stage>0&&p.skin===true};
 }catch{return {...blank(),broken:true};}
}
export function marchBot(id,date=new Date(),storage=localStorage){
 if(!id||marchSeason(date)!=='active')return null;
 const p=marchProgress(id,storage);return p.broken||p.win?null:MARCH_RANKS[p.stage]||null;
}
const fail=message=>({ok:false,message});
function write(id,p,storage){
 if(p.broken)return fail('저장 기록을 읽지 못했어. 기존 기록은 유지할게.');
 if(p.win&&p.puzzle&&p.stage<8){p.stage++;p.win=false;p.puzzle=false;}
 try{storage.setItem(PREFIX+id,JSON.stringify(p));return {ok:true,state:p};}
 catch{return fail('저장하지 못했어. 기존 기록은 유지돼.');}
}
export function recordMarchWin(id,match,{date=new Date(),storage=localStorage}={}){
 if(!id||marchSeason(date)!=='active')return fail('3월 이벤트 기간에만 참여할 수 있어.');
 const p=marchProgress(id,storage),bot=marchBot(id,date,storage);
 if(!bot||match?.botId!==bot.id||match.accountId!==id||match.official!==true||match.practice||match.resigned||!match.checkmate||
  !['w','b'].includes(match.player)||match.player!==match.result||!/^battle-[a-f0-9]{32}$/.test(match.gameId||'')||p.gameIds.includes(match.gameId))return fail('이번 대국은 승급 보상 대상이 아니야.');
 p.win=true;p.gameIds.push(match.gameId);return write(id,p,storage);
}
const moveCode=m=>m.from+m.to+(m.promotion||'');
export function puzzleStep(Chess,puzzle,codes){
 try{
  if(!puzzle||!Array.isArray(codes))return null;
  const g=new Chess(puzzle.fen),attacker=g.turn();
  const mateIn=puzzle.mate?1:puzzle.mateIn;
  const max=mateIn?2*mateIn-1:puzzle.line.length;
  if(!Number.isInteger(max)||max<1||mateIn&&mateIn>4||codes.length>max)return null;
  for(let i=0;i<codes.length;i++){
   const code=codes[i],attack=g.turn()===attacker;
   if(typeof code!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(code)||g.isGameOver())return null;
   if(!mateIn&&puzzle.line[i]!==code)return null;
   // First make the actual legal move. A genuine checkmate wins immediately,
   // even if it was never included in a prerecorded solution.
   if(moveCode(g.move({from:code.slice(0,2),to:code.slice(2,4),promotion:code[4]}))!==code)return null;
   // For a continuing attack, prove mate within the remaining moves against
   // every legal defence. Stalemates, draws and non-forcing moves fail.
   if(mateIn&&attack&&!canForceMate(Chess,g,attacker,max-i-1))return null;
  }
  if(mateIn){
   const complete=g.turn()!==attacker&&g.isCheckmate();
   if(codes.length&&!complete&&(codes.length===max||g.isGameOver()))return null;
   return {game:g,complete};
  }
  const complete=codes.length===max;
  if(complete&&puzzle.requiresMate&&!(g.turn()!==attacker&&g.isCheckmate()))return null;
  return {game:g,complete};
 }catch{return null;}
}
export function puzzleReply(Chess,puzzle,codes){
 const v=puzzleStep(Chess,puzzle,codes);
 if(!v||v.complete||codes.length%2!==1)return null;
 const legal=v.game.moves({verbose:true}).map(moveCode).sort();
 // Preserve the familiar training defense on the original line. On an alternate
 // winning line, any actual legal defense is valid (every defense was verified).
 const planned=puzzle.line?.[codes.length];
 if(planned&&codes.every((c,i)=>c===puzzle.line[i])&&legal.includes(planned))return planned;
 return puzzle.mateIn?legal[0]||null:null;
}
export function submitMarchPuzzle(id,Chess,kind,codes,{date=new Date(),storage=localStorage,stage,elapsedMs}={}){
 if(!id||marchSeason(date)!=='active')return fail('3월 이벤트 기간에만 참여할 수 있어.');
 const p=marchProgress(id,storage);if(p.broken)return fail('저장 기록을 읽지 못했어.');
 let puzzle=null;
 if(kind==='poomsae'&&stage===p.stage&&!p.puzzle)puzzle=MARCH_RANKS[p.stage]?.puzzle;
 if(kind==='school'&&stage===p.school&&eventAttributes(id,storage)?.under18March)puzzle=SCHOOL_PUZZLES[p.school];
 if(kind==='break'&&!p.breakClear&&Number.isFinite(elapsedMs)&&elapsedMs>=0&&elapsedMs<=30000)puzzle=BREAK_PUZZLE;
 if(!puzzle||!puzzleStep(Chess,puzzle,codes)?.complete)return fail('아직 목표를 완료하지 못했어.');
 if(kind==='poomsae')p.puzzle=true;else if(kind==='school')p.school++;else p.breakClear=true;
 return write(id,p,storage);
}
export function setMarchSkin(id,enabled,{date=new Date(),storage=localStorage}={}){
 const p=marchProgress(id,storage);if(!id||p.broken||!p.stage||marchSeason(date)==='upcoming')return fail('아직 띠 스킨을 얻지 못했어.');
 p.skin=enabled===true;return write(id,p,storage);
}
