// January 2027: one item per lucky bundle. Account-local, no real prizes.
export const JAN_ITEMS=Object.freeze([{id:'coin',name:'행운의 동전',icon:'🪙'},{id:'charm',name:'새해 소원 카드',icon:'💌'},{id:'star',name:'행운의 별',icon:'⭐'}]);
const PREFIX='jiho-january-lucky-v1:';
const validGame=id=>typeof id==='string'&&/^battle-[0-9a-f]{32}$/.test(id);
const empty=()=>({bundles:0,items:[],decemberClaimed:false,gameIds:[],completed:false,completedAt:null});
export function januarySeason(date=new Date()){
 const d=+date,start=Date.parse('2026-12-31T15:00:00Z'),end=Date.parse('2027-01-31T15:00:00Z');
 return !Number.isFinite(d)||d<start?'upcoming':d<end?'active':'ended';
}
export function januaryProgress(id,storage=localStorage){
 const p=empty();if(!id)return p;
 try{
  const r=JSON.parse(storage.getItem(PREFIX+id)||'null');if(!r||typeof r!=='object')return p;
  p.items=JAN_ITEMS.map(x=>x.id).filter(x=>Array.isArray(r.items)&&r.items.includes(x));
  p.bundles=Math.max(0,Math.min(JAN_ITEMS.length-p.items.length,Number.isSafeInteger(r.bundles)?r.bundles:0));
  p.decemberClaimed=r.decemberClaimed===true;
  p.gameIds=Array.isArray(r.gameIds)?[...new Set(r.gameIds.filter(validGame))].slice(0,3):[];
  p.completed=r.completed===true&&p.items.length===JAN_ITEMS.length;
  p.completedAt=p.completed&&typeof r.completedAt==='string'?r.completedAt:null;
 }catch{}
 return p;
}
function write(id,p,storage){
 try{storage.setItem(PREFIX+id,JSON.stringify(p));return {ok:true,state:p};}catch{return {ok:false,message:'기록을 저장하지 못했어. 다시 시도해 줘.'};}
}
export function januaryAction(id,action,{date=new Date(),storage=localStorage,decemberBundle=false,match=null}={}){
 if(!id)return {ok:false,message:'로그인한 뒤 참여해 줘.'};
 if(januarySeason(date)!=='active')return {ok:false,message:'2027년 1월에만 참여할 수 있어.'};
 const p=januaryProgress(id,storage);
 if(p.completed)return {ok:false,message:'이미 복주머니 사진을 완성했어!'};
 const capacity=JAN_ITEMS.length-p.items.length-p.bundles;
 if(action==='claim'){
  if(!decemberBundle||p.decemberClaimed||capacity<=0)return {ok:false,message:'받을 수 있는 12월 보따리가 없어.'};
  p.decemberClaimed=true;p.bundles++;
 }else if(action==='win'){
  if(capacity<=0||!validGame(match?.gameId)||match.resigned||match.practice||match.official!==true||match.player!==match.result||!['w','b'].includes(match.player)||p.gameIds.includes(match.gameId))return {ok:false,message:'새 보따리 보상 대상이 아니야.'};
  p.gameIds.push(match.gameId);p.bundles++;
 }else if(action==='open'){
  if(!p.bundles||p.items.length>=JAN_ITEMS.length)return {ok:false,message:'먼저 보따리를 얻어 줘.'};
  const item=JAN_ITEMS.find(x=>!p.items.includes(x.id));p.bundles--;p.items.push(item.id);
  const out=write(id,p,storage);return out.ok?{...out,item}:out;
 }else if(action==='photo'){
  if(p.items.length!==JAN_ITEMS.length)return {ok:false,message:'복주머니를 먼저 채워 줘.'};
  p.completed=true;p.completedAt=date.toISOString();
 }else return {ok:false,message:'알 수 없는 행동이야.'};
 return write(id,p,storage);
}
