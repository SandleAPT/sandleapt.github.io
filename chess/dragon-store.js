// Account-local design library, independent of the chess/event save keys.
import {validatePiece} from './dragon-rules.js?v=20261220-dragon';
export const DESIGN_PREFIX='jiho-dragon-designs-v1:';
export function readDesigns(id,storage=localStorage){
 if(!id)return {rev:0,pieces:[]};
 try{
  const raw=storage.getItem(DESIGN_PREFIX+id);if(raw===null)return {rev:0,pieces:[]};
  const data=JSON.parse(raw);
  if(!Number.isSafeInteger(data?.rev)||data.rev<0||!Array.isArray(data.pieces)||data.pieces.length>24)return {broken:true,rev:0,pieces:[]};
  const pieces=data.pieces.map(validatePiece);
  if(pieces.some(p=>!p)||new Set(pieces.map(p=>p.id)).size!==pieces.length)return {broken:true,rev:0,pieces:[]};
  return {rev:data.rev,pieces};
 }catch{return {broken:true,rev:0,pieces:[]};}
}
export function saveDesign(id,design,expectedRev,storage=localStorage){
 if(!id)return {ok:false,message:'먼저 로그인해 줘.'};
 const p=validatePiece(design);if(!p)return {ok:false,message:'이름과 이동할 수 있는 칸을 확인해 줘.'};
 const previous=readDesigns(id,storage);
 if(previous.broken)return {ok:false,message:'기존 기록을 읽을 수 없어. 덮어쓰지 않았어.'};
 if(previous.rev!==expectedRev)return {ok:false,message:'다른 화면에서 기물이 변경됐어. 목록을 다시 열어 줘.'};
 const pieces=[...previous.pieces],i=pieces.findIndex(x=>x.id===p.id);
 if(i>=0)pieces[i]=p;
 else if(pieces.length>=24)return {ok:false,message:'기물은 최대 24개까지 만들 수 있어.'};
 else pieces.push(p);
 const state={rev:previous.rev+1,pieces};
 try{storage.setItem(DESIGN_PREFIX+id,JSON.stringify(state));return {ok:true,state};}
 catch{return {ok:false,message:'저장 공간을 확인해 줘. 기존 기물은 유지했어.'};}
}
