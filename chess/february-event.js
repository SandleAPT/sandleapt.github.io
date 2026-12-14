// February 2027 OPT Camping collaboration; browser-local, no real prizes.
export const BIRTHDAY_TOKEN_ID='event:developer-birthday:2027-02-13';
const PREFIX='jiho-february-camping-v1:';
export const CAMPING_CHAPTERS=Object.freeze([
 {title:'1. 외딴섬의 텐트',text:'생일 파티를 준비하던 킹이 외딴섬에 도착했다. 모험의 첫 길을 열자!',goal:'e폰을 두 칸 전진시켜.',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',uci:'e2e4'},
 {title:'2. 해적선의 등장',text:'해적들이 캠핑장의 길을 막았다. 나이트로 킹과 퀸을 동시에 공격해 길을 열자.',goal:'나이트 포크를 만들어.',fen:'3q3k/8/8/4N3/8/8/8/6K1 w - - 0 1',uci:'e5f7'},
 {title:'3. 크리스탈 섬의 문',text:'섬의 제단 앞에 도착했다. 룩으로 마지막 수를 찾아 문을 열자.',goal:'한 수 체크메이트를 만들어.',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',mate:true},
 {title:'4. King의 생일 캠프',text:'해적선이 떠나고 생일 캠프가 보인다. 마지막 체스를 완성하면 캠핑 업데이트 공개!',goal:'퀸으로 한 수 체크메이트를 만들어.',fen:'7k/8/5KQ1/8/8/8/8/8 w - - 0 1',mate:true}
]);
const blank=()=>({chapter:0,completed:false,completedAt:null});
export function februarySeason(date=new Date()){
 const t=+date,start=Date.parse('2027-01-31T15:00:00Z'),end=Date.parse('2027-02-28T15:00:00Z');
 return !Number.isFinite(t)||t<start?'upcoming':t<end?'active':'ended';
}
export function birthdayDay(date=new Date()){
 return +date>=Date.parse('2027-02-12T15:00:00Z')&&+date<Date.parse('2027-02-13T15:00:00Z');
}
export function campingProgress(id,storage=localStorage,preview=false){
 if(!id)return blank();
 try{
  const p=JSON.parse(storage.getItem(PREFIX+id+(preview?':preview':''))||'null');
  const chapter=Number.isInteger(p?.chapter)?Math.max(0,Math.min(CAMPING_CHAPTERS.length,p.chapter)):0;
  return {chapter,completed:chapter===CAMPING_CHAPTERS.length,completedAt:chapter===CAMPING_CHAPTERS.length&&typeof p?.completedAt==='string'?p.completedAt:null};
 }catch{return blank();}
}
export function campingMove(id,Chess,code,{date=new Date(),storage=localStorage,preview=false}={}){
 if(!id||!(februarySeason(date)==='active'||preview))return {ok:false,message:'2월 이벤트 기간에 참여해 줘.'};
 const p=campingProgress(id,storage,preview),chapter=CAMPING_CHAPTERS[p.chapter];
 if(!chapter)return {ok:false,message:'이미 스토리를 완료했어.'};
 const g=new Chess(chapter.fen),m=g.moves({verbose:true}).find(x=>x.from+x.to+(x.promotion||'')===code);
 if(!m)return {ok:false,message:'합법적인 수를 선택해 줘.'};
 g.move({from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})});
 if(chapter.mate?!g.isCheckmate():code!==chapter.uci)return {ok:false,message:'아깝다! 목표를 다시 확인해 봐.'};
 const next={chapter:p.chapter+1,completed:p.chapter+1===CAMPING_CHAPTERS.length,completedAt:null};
 if(next.completed)next.completedAt=date.toISOString();
 try{storage.setItem(PREFIX+id+(preview?':preview':''),JSON.stringify(next));return {ok:true,state:next};}
 catch{return {ok:false,message:'저장 실패. 기존 진행은 유지돼.'};}
}
export function birthdayReward(id,grant,{date=new Date(),admin=false}={}){
 if(!id||admin||!birthdayDay(date))return false;
 return grant(id,BIRTHDAY_TOKEN_ID)===true;
}
