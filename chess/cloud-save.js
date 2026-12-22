// JIHO CHESS LAB — explicit player-controlled backup and sharing.
// No remote persistence: iOS users can choose iCloud Drive in the native Files/share sheet.
const PROFILE_FIELDS=['name','avatar','avatarLibrary','avatarPreset','avatarPackPurchased','trialUsed','scenarioPurchased','scenarioReviewPurchased','scenarioReviewUsed','postgameRvcUsed','premium','platinumPremium','diamondPremium','stockfishPurchased','usedCoupons'];
const ACCOUNT_KEY='jiho-chess-local-accounts-v1';
const perProfile=[
 ['coachElo','jiho-chess-coach-elo-v1:'],
 ['achievements','jiho-chess-achievements-v1:'],
 ['purchaseTokens','jiho-chess-purchase-tokens-v1:'],
 ['winterEvent','jiho-winter-event-v1:'],
 ['bombItem','jiho-chess-bomb-item-v1:'],
 ['januaryEvent','jiho-january-lucky-v1:'],
 ['februaryEvent','jiho-february-camping-v1:'],
 // Progress only: the local age/zodiac attributes are intentionally not backed up.
 ['marchEvent','jiho-march-2027-v1:'],
 ['glitch','jiho-glitch-v1:'],
 ['savedGame','jiho-chess-saved-game-v1-']
];
const globalKeys=[['appearance','jiho-chess-appearance-v2'],['settings','jiho-chess-settings-v1']];
function readJson(key){
 try{const data=localStorage.getItem(key);return data===null?null:JSON.parse(data);}catch{return null;}
}
// Restore an older backup without resurrecting a spent item on this device.
// Independent devices still require a server-authoritative wallet for global limits.
function mergeBombWallet(local,incoming){
 const normalize=p=>{const earned=Number.isInteger(p?.earned)?Math.max(0,Math.min(3,p.earned)):p?.bomb===1?1:0;const spent=Number.isInteger(p?.spent)?Math.max(0,Math.min(earned,p.spent)):0;return {earned,spent};};
 const a=normalize(local),b=normalize(incoming),earned=Math.max(a.earned,b.earned),spent=Math.max(a.spent,b.spent);
 return {earned,spent,bomb:earned-spent};
}
// Export only fields produced by marchProgress. Do not copy unrelated data.
function marchSnapshot(march){
 if(march==null)return null;
 if(!march||typeof march!=='object'||Array.isArray(march)||
    !Number.isInteger(march.stage)||march.stage<0||march.stage>8||
    !Number.isInteger(march.school)||march.school<0||march.school>3||
    !Array.isArray(march.gameIds)||march.gameIds.length>8||
    !march.gameIds.every(id=>typeof id==='string'&&/^battle-[a-f0-9]{32}$/.test(id))||
    !['win','puzzle','breakClear','skin'].every(key=>typeof march[key]==='boolean'))
  throw Error('3월 이벤트 기록 형식이 잘못됐어.');
 const {stage,win,puzzle,gameIds,breakClear,school,skin}=march;
 return {stage,win,puzzle,gameIds:[...new Set(gameIds)],breakClear,school,skin};
}
const limit=2000000;
export function createChessBackup(user,moves=[]){
 if(!user?.id||typeof user.id!=='string')throw Error('계정에 로그인한 뒤 CloudSave를 사용해 줘.');
 const profile={};for(const key of PROFILE_FIELDS)if(user[key]!==undefined)profile[key]=user[key];
 const entries={};for(const [kind,prefix] of perProfile){
  const value=readJson(prefix+user.id);entries[kind]=kind==='marchEvent'?marchSnapshot(value):value;
 }
 const global={};for(const [kind,key] of globalKeys)global[kind]=readJson(key);
 const backup={
  format:'jiho-chess-lab-backup',version:1,accountId:user.id,createdAt:new Date().toISOString(),
  profile,progress:entries,preferences:global,
  game:{moves:Array.isArray(moves)?moves.filter(m=>typeof m==='string'&&/^(?:[a-h][1-8][a-h][1-8][qrbn]?|bomb:[a-h][1-8])$/.test(m)).slice(0,5000):[]}
 };
 const content=JSON.stringify(backup,null,2);
 if(content.length>limit)throw Error('백업 파일이 너무 커. 프로필 사진 개수를 줄인 뒤 다시 시도해 줘.');
 return {content,filename:'JIHO_CHESS_LAB_CloudSave_'+new Date().toISOString().slice(0,10)+'.json'};
}
export function validateChessBackup(text,expectedId){
 if(typeof text!=='string'||text.length>limit)throw Error('올바른 크기의 백업 파일이 아니야.');
 let data;try{data=JSON.parse(text);}catch{throw Error('JSON 백업 파일을 읽을 수 없어.');}
 if(data?.format!=='jiho-chess-lab-backup'||data.version!==1)throw Error('JIHO CHESS LAB 백업 파일이 아니야.');
 if(!expectedId||data.accountId!==expectedId)throw Error('다른 계정의 백업이야. 저장한 계정으로 로그인해서 불러와 줘.');
 if(!data.profile||typeof data.profile!=='object'||Array.isArray(data.profile))throw Error('계정 정보 형식이 잘못됐어.');
 if(!data.progress||typeof data.progress!=='object'||Array.isArray(data.progress))throw Error('진행 정보 형식이 잘못됐어.');
 if(!data.game||!Array.isArray(data.game.moves)||data.game.moves.length>5000||
    !data.game.moves.every(m=>typeof m==='string'&&/^(?:[a-h][1-8][a-h][1-8][qrbn]?|bomb:[a-h][1-8])$/.test(m)))throw Error('백업 기보 형식이 잘못됐어.');
 if(data.progress.marchEvent!=null)data.progress.marchEvent=marchSnapshot(data.progress.marchEvent);
 return data;
}
export function importChessBackup(text,user,{restoreProfile,prepareMoves}={}){
 const data=validateChessBackup(text,user?.id);
 if(typeof prepareMoves!=='function'||typeof restoreProfile!=='function')throw Error('현재 게임이 복원을 지원하지 않아.');
 // Preparing checks every move without changing the current board. Apply only
 // after successful storage/profile writes; a failed restore must keep the game.
 const applyMoves=prepareMoves(data.game.moves);
 if(typeof applyMoves!=='function')throw Error('복구할 기보에 불법 수가 있어. 백업은 적용하지 않았어.');
 const restored={};for(const [kind,prefix] of perProfile){
  const value=data.progress[kind];
  if(value!==null&&value!==undefined&&typeof value==='object'&&!Array.isArray(value)){
   restored[prefix+user.id]=JSON.stringify(kind==='bombItem'?mergeBombWallet(readJson(prefix+user.id),value):value);
  }
 }
 for(const [kind,key] of globalKeys){
  const value=data.preferences?.[kind];
  if(value!==null&&value!==undefined&&typeof value==='object'&&!Array.isArray(value)){
   restored[key]=JSON.stringify(value);
  }
 }
 const rollback=new Map(Object.keys(restored).map(key=>[key,localStorage.getItem(key)]));
 const written=[];
 try{
  for(const [key,value] of Object.entries(restored)){localStorage.setItem(key,value);written.push(key);}
  if(!restoreProfile(data.profile)){
   throw Error('계정 데이터를 적용할 수 없어.');
  }
 }catch(error){
  for(const key of written.reverse()){const value=rollback.get(key);if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);}
  throw error;
 }
 applyMoves();
 window.dispatchEvent(new Event('jiho-token-balance-changed'));
 window.dispatchEvent(new Event('jiho-winter-event-updated'));
 window.dispatchEvent(new Event('jiho-chess-backup-restored'));
 return data;
}
// File reads are asynchronous: never transfer a backup into a changed account
// or interrupt a match that was started while the file was being read.
export async function importChessBackupFile(file,{getUser,isBusy,confirmReplace,restoreProfile,prepareMoves}){
 const user=getUser(),id=user?.id;
 if(!id)throw Error('먼저 계정에 로그인해 줘.');
 if(isBusy())throw Error('진행 중인 대국을 종료한 뒤 불러와 줘.');
 if(file.size>limit)throw Error('백업 파일이 너무 커.');
 const content=await file.text();
 const assertReady=()=>{
  if(getUser()?.id!==id||isBusy())throw Error('계정이나 대국 상태가 바뀌었어. 다시 시도해 줘.');
 };
 assertReady();
 if(!confirmReplace())return null;
 assertReady();
 return importChessBackup(content,getUser(),{restoreProfile,prepareMoves});
}
function fileBlob(content){return new Blob([content],{type:'application/json;charset=utf-8'});}
export function downloadChessBackup(backup){
 const url=URL.createObjectURL(fileBlob(backup.content)),a=document.createElement('a');
 a.href=url;a.download=backup.filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
 return true;
}
export async function shareChessBackup(backup){
 const file=new File([backup.content],backup.filename,{type:'application/json'});
 if(navigator.share&&navigator.canShare?.({files:[file]})){
  try{
   await navigator.share({files:[file],title:'JIHO CHESS LAB CloudSave'});
   return {ok:true,message:'공유창에서 iCloud Drive나 원하는 파일 저장 위치를 선택해 줘.'};
  }catch(e){
   if(e?.name==='AbortError')return {ok:false,message:'공유가 취소됐어. 저장된 파일은 없어.'};
   throw e;
  }
 }
 downloadChessBackup(backup);
 return {ok:true,message:'이 브라우저는 파일 공유를 지원하지 않아. 백업 파일을 다운로드했어. 필요하면 파일 앱에서 iCloud Drive로 옮겨 줘.'};
}
export async function shareChessLink(){
 const url='https://sandleapt.github.io/chess/';
 const text='여러분의 GitHub와 공유가 큰 힘이 됩니다! ♟️ JIHO CHESS LAB';
 if(navigator.share){
  try{await navigator.share({title:'JIHO CHESS LAB',text,url});return '친구에게 공유할 수 있는 창을 열었어!';}
  catch(e){if(e?.name==='AbortError')return '공유를 취소했어.';}
 }
 try{await navigator.clipboard.writeText(text+' '+url);return '게임 링크와 응원 문구를 복사했어!';}
 catch{ return '게임 주소: '+url; }
}
