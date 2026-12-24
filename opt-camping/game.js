(async()=>{"use strict";
const W=OPTWorld,$=id=>document.getElementById(id),canvas=$("world"),ctx=canvas.getContext("2d"),cache=W.cache(96),key="opt-camping:save:v1",keys=new Set(),touch=new Map(),T=18;
const E=OPTWildlife,ecology=E.create(),B=OPTCombat,battle=B.create(),FX=OPTCombatFX,A=OPTArt,C=OPTControls,jump=C.createJump(),M=OPTMining,F=OPTForge,Q=OPTMisc,joystick=C.bind($("joystick"),$("stickKnob"),()=>canMove()),themeKey="opt-camping:theme:v1";
let p,session,confirmed,journal=null,volatileRecovery=null,recoveryHold=false,skipRecovery=false,ready=false,saveError=false,pending=false,blocked=false,queuedHint=null,queuedForge=null,pendingSave=null,queuedExit=false,staminaExhausted=false;
const seedParam=new URLSearchParams(window.location.search).get("worldSeed"),slot=seedParam===null?null:Number(seedParam);const newSeed=slot===null?W.randomSeed():slot;
const fresh=()=>({...C.SPAWN,hp:100,st:100,wood:0,stone:0,berry:0,boat:false,used:{},target:"core"});
function applyState(s){jump.reset();p=fresh();p.dayTime=E.dayTime(s);ecology.reset();B.restore(p,s);battle.reset();W.restoreExtras(p,s);if(s===null)p.worldSeed=newSeed;W.setSeed(p.worldSeed);M.restore(p,null);F.restore(p,null);p.ironMap=false;W.setIronMap(false);W.restoreCave(p,null);
 if(s){for(const k of ["x","y","hp","st","wood","stone","berry"])if(Number.isFinite(s[k]))p[k]=s[k];p.hp=Math.min(100,Math.max(1,p.hp));p.st=Math.min(100,Math.max(0,p.st));for(const k of ["wood","stone","berry"])p[k]=Math.max(0,Math.floor(p[k]));p.boat=s.boat===true;M.restore(p,s);F.restore(p,s);p.ironMap=s.ironMap===true;W.setIronMap(p.ironMap);W.restoreCave(p,s);p.used=s.used&&typeof s.used==="object"&&!Array.isArray(s.used)?s.used:{};p.target=typeof s.target==="string"?s.target:"core";if(!p.boat&&!p.diving&&W.tile(p.x,p.y).kind==="water"){p.x=C.SPAWN.x;p.y=C.SPAWN.y;}}
 Q.restore(p,s);staminaExhausted=C.staminaLocked(p.st);
}
function status(text){$("saveStatus").textContent=text;$("forgeSaveStatus").textContent=text;$("puzzleSaveStatus").textContent=text;}
function setBlocked(reason){blocked=true;saveError=true;status(reason);$("reloadSave").hidden=false;$("hint").textContent=reason;}
$("reloadSave").onclick=()=>window.location.reload();
try{if(seedParam!==null&&(!/^\d+$/.test(seedParam)||!W.validSeed(slot)||slot===0))throw Error("invalid_seed");session=await OPTSave.open(globalThis.indexedDB,()=>slot===null?localStorage.getItem(key):null,slot);const loaded=OPTSave.decode(session.raw);if(slot!==null&&loaded&&loaded.worldSeed!==slot)throw Error("wrong_world");applyState(loaded);confirmed=JSON.stringify(p);if(!loaded){const result=await session.commit(confirmed);if(result.status!=="ok"&&result.status!=="unchanged")throw Error("world_creation_conflict");}status("🛡️ 저장 보호 활성화 · #"+session.revision);}
catch(e){setBlocked("저장소를 열 수 없어. 기존 저장은 건드리지 않았어. 저장 권한을 확인하고 다시 열어 줘.");return;}
$("backupSave").hidden=false;$("backupSave").onclick=()=>{const blob=new Blob([confirmed],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="opt-camping-seed-"+p.worldSeed+"-confirmed-"+session.revision+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
function exportSnapshot(raw,name){const url=URL.createObjectURL(new Blob([raw],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
try{journal=OPTSave.recovery(localStorage,slot,globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));}catch{}
function recoveryEntries(){const list=journal?.list(session.revision,session.raw)||[];if(volatileRecovery&&volatileRecovery.raw!==session.raw)list.unshift({...volatileRecovery,key:null,restorable:OPTSave.canRestore(volatileRecovery,session.revision,session.raw)});return list.filter(e=>{try{return OPTSave.decode(e.raw).worldSeed===p.worldSeed;}catch{return false;}});}
function refreshRecovery(){
 const list=recoveryEntries(),select=$("recoveryChoice"),old=select.value;select.replaceChildren();
 for(const e of list){const option=document.createElement("option");option.value=e.key||"volatile";option.textContent=new Date(e.at).toLocaleString("ko-KR")+" · "+(e.restorable?"복구 가능":"충돌 백업");select.append(option);}
 if(list.some(e=>(e.key||"volatile")===old))select.value=old;
 $("recoveryPanel").hidden=!list.length;
 const chosen=list.find(e=>(e.key||"volatile")===select.value)||list[0];
 $("recoverPending").disabled=pending||!chosen?.restorable||(blocked&&!recoveryHold);
 $("downloadPending").disabled=!chosen;
 $("skipRecovery").hidden=!recoveryHold;
 return chosen;
}
function releaseRecoveryHold(){recoveryHold=false;blocked=false;saveError=false;skipRecovery=true;$("reloadSave").hidden=true;status("🛡️ 저장 보호 활성화 · #"+session.revision);refreshRecovery();}
$("recoveryChoice").onchange=refreshRecovery;
$("downloadPending").onclick=()=>{const e=refreshRecovery();if(e)exportSnapshot(e.raw,"opt-camping-unsaved-seed-"+p.worldSeed+"-"+e.at+".json");};
$("skipRecovery").onclick=()=>{if(recoveryHold&&!pending&&confirm("현재 저장을 그대로 사용하고 미완료 기록은 백업으로 남길까?"))releaseRecoveryHold();};
$("recoverPending").onclick=async()=>{
 const e=refreshRecovery();if(pending||!e?.restorable||(blocked&&!recoveryHold))return;
 if(!confirm("미완료 저장을 복구할까? 같은 세계의 동일한 저장 순번일 때만 적용돼."))return;
 pending=true;refreshRecovery();
 try{
  const result=await session.commit(e.raw);
  if(result.status!=="ok"&&result.status!=="unchanged")throw Error(result.status);
  if(e.key)journal?.discard(e.key,e.raw);if(volatileRecovery?.raw===e.raw)volatileRecovery=null;
  applyState(OPTSave.decode(e.raw));confirmed=e.raw;pending=false;releaseRecoveryHold();
  status("🛡️ 미완료 저장 복구 완료 · #"+session.revision);
 }catch(error){pending=false;recoveryHold=false;setBlocked("복구 중 저장이 변경됐거나 저장에 실패했어. 원본과 복구 백업은 유지돼. 다시 열어 줘.");refreshRecovery();}
};
function canAct(){return !pending&&!blocked&&ready;}
function canMove(){return ready&&!blocked&&!modalOpen();}
function gated(fn){return (...args)=>{if(canAct()&&!$("bagDialog").classList.contains("inv-closing"))return fn(...args);};}
let theme="dark";try{theme=C.theme(localStorage.getItem(themeKey));}catch(e){}
function applyTheme(){document.documentElement.dataset.theme=theme;$("themeBtn").textContent=theme==="light"?"☀️":"🌙";$("themeBtn").setAttribute("aria-label","테마 변경: "+(theme==="light"?"라이트":"다크"));}applyTheme();$("themeBtn").onclick=()=>{theme=theme==="light"?"dark":"light";applyTheme();try{localStorage.setItem(themeKey,theme);}catch(e){notify("테마 저장에 실패했어. 현재 화면에는 적용됐어.");}};
function notify(s){if(pending){queuedHint=s;return;}if(!blocked)$("hint").textContent=s;}
async function save(manual=false){
 if(!canAct())return false;
 const now=Date.now();for(const k of Object.keys(p.used))if(now-p.used[k]>60000)delete p.used[k];
 const raw=JSON.stringify(p);const recoveryRecord={base:session.revision,baseRaw:session.raw,raw,at:Date.now()};const journaled=raw===session.raw||journal?.stage(raw,session.revision,session.raw)===true;if(!journaled)volatileRecovery=recoveryRecord;pendingSave=recoveryRecord;pending=true;queuedHint=$("hint").textContent;queuedForge=$("forgeResult").textContent;status("💾 저장 중…");$("hint").textContent="저장 중…";if($("forge").open)$("forgeResult").textContent="저장 중…";
 try{const result=await session.commit(raw);
 if(result.status!=="ok"&&result.status!=="unchanged")throw Error(result.status);
 confirmed=raw;journal?.discard(journal.key,raw);if(volatileRecovery?.raw===raw)volatileRecovery=null;saveError=false;pending=false;status("🛡️ 저장 완료 · #"+session.revision);refreshRecovery();
 $("hint").textContent=manual?"이 기기에 안전하게 저장했어.":queuedHint||"저장 완료";
 if(queuedForge!==null)$("forgeResult").textContent=queuedForge;return true;
 }catch(e){pending=false;applyState(JSON.parse(confirmed));clear();for(const id of ["forge","puzzle","resident","map","collection","bagDialog"])if($(id).open)$(id).close();setBlocked((e.message==="conflict"?"다른 탭이 먼저 저장했어. 최신 저장은 유지했어.":"저장 실패! 마지막 확인된 상태로 돌아갔어.")+(raw===recoveryRecord.baseRaw?" 이 탭에는 새로 저장할 진행이 없었어. 다시 열어 줘.":journaled?" 미완료 진행은 복구 백업에서 확인해 줘.":" 미완료 진행은 이 탭에만 남아 있어. 탭을 닫기 전에 백업을 받아 줘."));refreshRecovery();return false;}
 finally{queuedHint=null;queuedForge=null;pendingSave=null;if(queuedExit){queuedExit=false;if(!blocked&&JSON.stringify(p)!==session.raw)queueMicrotask(()=>save());}}
}
// A lifecycle event can arrive while a transaction is in flight. Capture the
// latest position/state synchronously and allow recovery on either exact base.
function saveOnExit(){
 if(!ready||blocked)return;
 if(!pending){save();return;}
 if(!pendingSave)return;
 const raw=JSON.stringify(p);
 if(raw===pendingSave.raw)return;
 const base=pendingSave.base,baseRaw=pendingSave.baseRaw,afterRaw=pendingSave.raw===baseRaw?undefined:pendingSave.raw;
 const rec={base,baseRaw,afterRaw,raw,at:Date.now()};
 if(journal?.stage(raw,base,baseRaw,afterRaw)!==true)volatileRecovery=rec;
 queuedExit=true;
}
function available(x,y,t){return M.available(p,x,y,t);}
function nearest(oreOnly=false){let hit=null,best=3.2;for(let y=Math.floor(p.y)-3;y<=Math.floor(p.y)+3;y++)for(let x=Math.floor(p.x)-3;x<=Math.floor(p.x)+3;x++){const t=W.at(cache,x,y),d=Math.hypot(x+.5-p.x,y+.5-p.y);if(d<best&&available(x,y,t)&&(!oreOnly||M.isOre(t.node))){best=d;hit={x,y,t};}}return hit;}
function modalOpen(){return $("map").open||$("puzzle").open||$("forge").open||$("resident").open||$("collection").open||$("bagDialog").open;}
function openPuzzle(a){clear();const q=M.PUZZLES[a.id];$("puzzleName").textContent=q.name+" 크리스탈 제단";$("puzzleQuestion").textContent=q.question;$("puzzleAnswers").replaceChildren();$("puzzleResult").textContent=p.crystals[a.id]?"이미 크리스탈을 획득했어!":"";for(const [i,text] of q.answers.entries()){const b=document.createElement("button");b.textContent=text;b.disabled=!!p.crystals[a.id];b.onclick=gated(()=>{if(M.solve(p,a.id,i)){$("puzzleResult").textContent="크리스탈 저장 중…";for(const btn of $("puzzleAnswers").children)btn.disabled=true;save().then(ok=>{if(ok)$("puzzleResult").textContent=q.name+" 크리스탈 획득!";});}else $("puzzleResult").textContent="다시 생각해 봐!";});$("puzzleAnswers").append(b);}$("puzzle").showModal();}
$("closePuzzle").onclick=()=>$("puzzle").close();$("puzzle").addEventListener("close",clear);
function openResident(){clear();$("residentText").textContent=p.ironMap?"철철섬 지도는 이미 네 것이야. 동쪽으로 항해해 봐!":"안녕, 여행자! 동쪽에 철이 가득한 철철섬이 있단다. 이 지도를 가져가!";$("takeMap").textContent=p.ironMap?"닫기":"🗺️ 철철섬 지도 받기";$("resident").showModal();}
$("takeMap").onclick=()=>{if(W.grantMap(p)){p.target="ironIsland";save();notify("철철섬 발견! 지도에 새로운 섬이 나타났어.");}$("resident").close();};$("resident").addEventListener("close",clear);
let nextMine=0;
function gather(oreOnly=false){if(!canAct()||modalOpen())return;if(!oreOnly){const egg=W.collectEgg(p);if(egg){notify("✨ 이스터에그 발견! "+egg.name+" ("+Object.keys(p.chessEggs).length+"/13)");save();return;}}if(p.diving&&W.tile(p.x,p.y).kind==="water"){let best=null,dist=3.2;for(let y=Math.floor(p.y)-3;y<=Math.floor(p.y)+3;y++)for(let x=Math.floor(p.x)-3;x<=Math.floor(p.x)+3;x++){const d=Math.hypot(p.x-x-.5,p.y-y-.5);if(d<dist&&F.fragment(p,W,x,y)){dist=d;best={x,y};}}if(best&&F.collectFragment(p,W,best.x,best.y)){save();notify("금조각 +1!");}else notify("반짝이는 바닷속 금조각 가까이 가 봐.");return;}if(!oreOnly&&Math.hypot(p.x,p.y)<8){notify("코어 발견! 크리스탈 "+Object.keys(p.crystals).length+"/4. 장착 및 최종 디자인은 다음 개발 단계야.");return;}if(!oreOnly&&W.tile(p.x,p.y).biome==="emptyIsland"){openResident();return;}const a=W.ISLANDS.slice(1).find(a=>Math.hypot(p.x-a.x,p.y-a.y)<5);if(!oreOnly&&a){openPuzzle(a);return;}const h=nearest(oreOnly);if(!oreOnly){const n=Q.nearest(p,W,(x,y)=>W.at(cache,x,y),h?Math.hypot(p.x-h.x-.5,p.y-h.y-.5):3.2);if(n){const kind=Q.collect(p,W,n.x,n.y,W.at(cache,n.x,n.y));if(kind){notify(Q.ITEMS[kind].name+" +1");save();return;}}}if(!h){notify(oreOnly?"가까운 광석으로 이동해 줘.":"가까운 나무, 돌, 열매 또는 광석으로 이동해 줘.");return;}const ore=M.isOre(h.t.node);const mode=oreOnly?"mine":"gather",hand=h.t.node==="amethyst"&&!oreOnly;const blocked=M.failureMessage(M.toolFailure(p,h.t.node,mode));if(blocked){notify(blocked);return;}if(ore&&!hand&&M.toolLevel(p)>0&&performance.now()<nextMine){notify("곡괭이를 다시 휘두를 준비 중이야!");return;}const result=M.collect(p,h.x,h.y,h.t,Date.now(),mode);const message=M.failureMessage(result.status);if(message){notify(message);return;}if(result.status==="ok"){notify(result.name+" +"+result.n+(result.broken?" · 금 곡괭이가 부서져 철 곡괭이로 돌아왔어!":""));if(ore&&!hand)nextMine=performance.now()+F.cooldown(p);save();}}
function attack(){
 if(!canAct()||modalOpen())return;
 const r=battle.attack(p,ecology.actors,W,performance.now(),facing);
 if(r.status==="cooldown")return;
 if(r.status==="sword")notify("제작대에서 검을 만들어 줘.");
 else if(r.status==="land")notify("검은 지상의 육지에서 사용할 수 있어.");
 else if(r.status==="miss")notify("몬스터 가까이에서 검을 휘둘러 봐.");
 else if(r.status==="bossWin"){notify(r.name+" 격파! · 수호자 "+Object.keys(p.bossWins).length+"/4");save();}
 else if(r.status==="win")notify("밤 몬스터를 물리쳤어!");
 else notify(r.name+" · 남은 HP "+r.hp);
}
function retreat(){
 p.hp=50;p.st=100;staminaExhausted=false;p.x=C.SPAWN.x;p.y=C.SPAWN.y;p.cave=null;p.diving=false;W.setCave(null);clear();ecology.reset();battle.reset();
 notify("쓰러져 텐트로 돌아왔어. 가방과 장비는 모두 그대로야.");save();
}
$("attack").onclick=attack;
function caveAction(){if(!canAct()||modalOpen())return;const ok=p.cave?W.leave(p):W.enter(p);if(ok){clear();save();notify(p.cave?"동굴에 들어왔어! 입구 근처에서 다시 나갈 수 있어.":"지상으로 돌아왔어.");}else notify(p.cave?"동굴 입구로 돌아가서 나가 줘.":"동굴 입구 가까이 이동해 줘.");}
$("caveAction").onclick=caveAction;$("goldToggle").onclick=()=>{if(F.toggleGold(p)==="ok"){save();notify(p.goldEquipped?"금 곡괭이 장착!":"철 곡괭이 장착!");}};
$("gather").onclick=()=>gather();$("mine").onclick=()=>gather(true);$("pickaxe").onclick=()=>{const r=M.craft(p);if(r==="ok"){notify("곡괭이 제작 완료! 이제 광석을 캘 수 있어.");save();}else if(r==="materials")notify("나무 3개와 돌 2개가 필요해.");};$("craft").onclick=()=>{if(p.boat)return;if(p.wood<8){notify("나무 8개가 필요해.");return;}p.wood-=8;p.boat=true;notify("배 완성! 바다에 들어가면 자동으로 탑승해.");save();};$("eat").onclick=()=>{if(p.berry<=0||p.hp>=100){notify("열매가 없거나 이미 체력이 가득 찼어.");return;}p.berry--;p.hp=Math.min(100,p.hp+20);save();};$("save").onclick=()=>save(true);$("eatQuick").onclick=$("eat").onclick;
for(const [id,key] of [["useHerb","herb"],["useBandage","bandage"],["toggleLantern","lantern"]])$(id).onclick=()=>{if(Q.use(p,key)==="ok"){notify(key==="lantern"?(p.misc.lanternOn?"랜턴을 켰어.":"랜턴을 껐어."):Q.ITEMS[key].name+" 사용!");save();}};
const bagMotion=OPTInventory.motion($("bagDialog"));
const inventory=OPTInventory.bind({grid:$("oreBag"),tabs:$("bagDialog").querySelectorAll("[data-category]"),summary:$("inventory"),empty:$("invEmpty"),detailName:$("invDetailName"),detailStatus:$("invDetailStatus"),detailText:$("invDetailText"),use:$("inventoryUse"),invoke:id=>{if(canAct()&&$("bagDialog").open&&!bagMotion.closing)$(id).click();}});
function refreshInventory(){inventory.update(OPTInventory.items(p,{swords:B.SWORDS,eggs:W.EGG_TYPES}),canAct()&&!bagMotion.closing);}
function openBag(){if(!canAct()||modalOpen())return;clear();refreshInventory();inventory.reset();bagMotion.open();}
function closeBag(){clear();bagMotion.close();refreshInventory();}
$("bagBtn").onclick=openBag;$("closeBag").onclick=closeBag;$("bagDialog").addEventListener("cancel",e=>{e.preventDefault();closeBag();});$("bagDialog").addEventListener("close",clear);
function forgeMessage(s){if(pending){queuedForge=s;return;}if(!blocked)$("forgeResult").textContent=s;}
const facilityNames={bench:"작업대",furnace:"용광로",cauldron:"가마솥",composite:"복합용광로",suit:"잠수복"};
const errors={composite:"설치된 복합용광로 근처로 이동해 줘.",iron_pick:"철 곡괭이를 먼저 제작해 줘.",far:"회수하려면 시설 가까이(3.5블록 이내)로 이동해 줘.",bench:"설치된 작업대 가까이에서 사용할 수 있어.",furnace:"설치된 용광로 가까이로 가 줘.",cauldron:"설치된 가마솥 가까이로 가 줘.",materials:"재료가 부족해.",land:"육지에서 설치해 줘.",space:"주변에 빈 공간이 없어. 조금 이동해 봐.",water:"바다에 들어간 뒤 사용할 수 있어.",busy:"다른 제련 작업이 진행 중이야.",already:"이미 제작했어.",invalid:"먼저 제작하거나 설치 여부를 확인해 줘.",fuel:"이 광석에는 사용할 수 없는 연료야.",suit:"잠수복이 필요해."};
function actionResult(r,success){const msg=r==="ok"?success:errors[r]||"지금은 사용할 수 없어.";if(r==="ok")save();forgeMessage(msg);notify(msg);refreshForge();}
function refreshForge(now=Date.now()){const j=p.forgeJob,remaining=j?Math.max(0,j.end-now):0,bench=F.near(p,"bench"),furnace=F.near(p,"furnace"),cauldron=F.near(p,"cauldron"),water=W.tile(p.x,p.y).kind==="water";
$("forgeStock").textContent="나무 "+p.wood+" · 돌 "+p.stone+" · 석탄 "+p.coal+" | 구리 광석 "+p.copper+" / 주괴 "+p.ingots+" · 철 광석 "+p.iron+" / 주괴 "+p.ironIngots+" · 금 광석 "+p.gold+" / 액체 "+p.liquidGold+" / 조각 "+p.goldFragments+" / 주괴 "+p.goldIngots+" | 자수정 "+p.amethyst+" · 자수정 조각 "+p.amethystFragments+" · 다이아몬드 조각 "+p.diamondFragments+" · 다이아몬드 "+p.diamonds;
$("facilityStatus").textContent=["bench","furnace","cauldron","composite"].map(k=>{const a=p.facilities[k];return facilityNames[k]+": "+(a?"("+a.x+", "+a.y+")"+(F.near(p,k)?" · 가까움":" · 멀리 있음"):p[k]?"가방에 보관 중 · 설치 가능":"미제작");}).join(" | ");
for(const [k,m,b,r] of [["bench","makeBench","placeBench","recoverBench"],["furnace","buildFurnace","placeFurnace","recoverFurnace"],["cauldron","makeCauldron","placeCauldron","recoverCauldron"],["composite","makeComposite","placeComposite","recoverComposite"]]){$(m).disabled=p[k]||(k!=="bench"&&!bench)||!F.affordable(p,F.costs[k]);$(m).textContent=p[k]?facilityNames[k]+" 제작 완료":facilityNames[k]+" 제작";$(b).disabled=!p[k]||!!p.facilities[k]||water||!!p.cave||(k!=="bench"&&!bench);$(b).textContent=p.facilities[k]?facilityNames[k]+" 설치 완료":p[k]?facilityNames[k]+" 설치 / 재설치":facilityNames[k]+" 설치";const state=F.recoverStatus(p,k);$(r).disabled=state!=="ok";$(r).textContent=state==="busy"?facilityNames[k]+" 회수 (제련 중)":state==="far"?facilityNames[k]+" 회수 (멀리 있음)":facilityNames[k]+" 회수";}
$("recoverHint").textContent=j?"제련 중에는 모든 시설을 회수할 수 없어. 완료 후 다시 시도해 줘.":"시설 3.5블록 이내에서 회수 · 재설치 무료 · 용광로와 가마솥은 작업대 근처에서 설치.";
$("smelt").disabled=!furnace||!!j||p.copper<1||p.wood<1;$("smeltCoal").disabled=!furnace||!!j||p.copper<2||p.coal<1;$("smeltIron").disabled=!furnace||!!j||p.iron<1||p.coal<1;
$("copperPick").disabled=p.copperPickaxe||!bench||p.ingots<3||p.wood<2;$("copperPick").textContent=p.copperPickaxe?"구리 곡괭이 제작 완료":"구리 곡괭이 제작";
$("ironPick").disabled=p.ironPickaxe||!bench||!F.affordable(p,F.costs.ironPick);$("ironPick").textContent=p.ironPickaxe?"철 곡괭이 장착 완료":"철 곡괭이 제작";
$("meltGold").disabled=!cauldron||!!j||p.gold<1||p.wood<1;$("coolGold").disabled=!water||p.liquidGold<1;$("makeSuit").disabled=p.suit||!bench||!F.affordable(p,F.costs.suit);$("makeSuit").textContent=p.suit?"잠수복 보유":"잠수복 제작";$("combineGold").disabled=!bench||p.goldFragments<2;
$("goldPick").disabled=p.goldDurability>0||!p.ironPickaxe||!bench||!F.affordable(p,F.costs.goldPick);$("goldPick").textContent=p.goldDurability>0?"금 곡괭이 보유 · "+p.goldDurability+"/30":"금 곡괭이 제작";
$("combineAmethyst").disabled=!bench||p.amethystFragments<5;$("breakAmethyst").disabled=!bench||p.amethyst<1;$("makeDiamond").disabled=!F.near(p,"composite")||!!j||p.diamondFragments<1||p.amethystFragments<1;
for(const [tier,id] of [[1,"woodSword"],[2,"copperSword"],[3,"ironSword"]]){
 const sword=B.SWORDS[tier];$(id).disabled=p.swordTier>=tier||!bench||!F.affordable(p,sword.cost);$(id).textContent=p.swordTier===tier?sword.name+" 장착 중":p.swordTier>tier?sword.name+" (상위 검 보유)":sword.name+" 제작";
}
for(const [id,key] of [["makeBandage","bandage"],["makeLantern","lantern"],["makeCharm","charm"]])$(id).disabled=Q.craftStatus(p,key,bench)!=="ok";
$("forgeProgress").max=j?.metal==="diamond"?F.DIAMOND_TIME:j?.metal==="gold"?F.GOLD_TIME:F.TIME;$("forgeProgress").value=j?Math.max(0,$("forgeProgress").max-remaining):0;
if(j&&!pending&&!blocked)$("forgeResult").textContent=(j.metal==="diamond"?"다이아몬드 제련 중":j.metal==="gold"?"금 녹이는 중":j.metal==="iron"?"철 제련 중":"구리 제련 중")+" · "+(remaining/1000).toFixed(1)+"초";
}
function tickForge(){if(!canAct())return;const j=p.forgeJob;if(F.finish(p)){save();const msg=(j.metal==="diamond"?"다이아몬드":j.metal==="gold"?"액체 금":j.metal==="iron"?"철 주괴":"구리 주괴")+" +"+j.count+" · 완료!";notify(msg);forgeMessage(msg);}if($("forge").open)refreshForge();}
function showForgeTab(name,focus=false){
 const bench=name==="bench";
 for(const [id,selected] of [["bench",bench],["furnace",!bench]]){
  $(id+"Tab").setAttribute("aria-selected",String(selected));$(id+"Tab").tabIndex=selected?0:-1;$(id+"Panel").hidden=!selected;
 }
 $("forgeSubtitle").textContent=bench?"장비 및 재료 제작":"시설 설치 및 금속 제련";
 $("forge").querySelector(".forgeBody").scrollTop=0;
 if(focus)$(name+"Tab").focus();
}
for(const name of ["bench","furnace"]){
 const tab=$(name+"Tab");tab.onclick=()=>showForgeTab(name);
 tab.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","Home","End"].includes(e.key)){e.preventDefault();showForgeTab(e.key==="Home"?"bench":e.key==="End"?"furnace":name==="bench"?"furnace":"bench",true);}});
}
$("forgeBtn").onclick=()=>{clear();if($("bagDialog").open)bagMotion.close(true);forgeMessage("");tickForge();refreshForge();$("forge").showModal();};
$("closeForge").onclick=()=>$("forge").close();$("forge").addEventListener("close",clear);
for(const [k,m,b,r] of [["bench","makeBench","placeBench","recoverBench"],["furnace","buildFurnace","placeFurnace","recoverFurnace"],["cauldron","makeCauldron","placeCauldron","recoverCauldron"],["composite","makeComposite","placeComposite","recoverComposite"]]){$(m).onclick=()=>actionResult(F.make(p,k),facilityNames[k]+" 제작 완료!");$(b).onclick=()=>actionResult(F.place(p,k,W),facilityNames[k]+" 설치 완료!");$(r).onclick=()=>actionResult(F.recover(p,k),facilityNames[k]+" 회수 완료! 가방에 보관했어. 무료로 다시 설치할 수 있어.");}
$("smelt").onclick=()=>actionResult(F.start(p,Date.now(),"wood"),"구리 제련 시작!");$("smeltCoal").onclick=()=>actionResult(F.start(p,Date.now(),"coal"),"구리 2개 제련 시작!");$("smeltIron").onclick=()=>actionResult(F.start(p,Date.now(),"coal","iron"),"철 제련 시작!");
$("copperPick").onclick=()=>actionResult(F.upgrade(p),"구리 곡괭이 장착!");$("ironPick").onclick=()=>actionResult(F.upgradeIron(p),"철 곡괭이 장착!");$("meltGold").onclick=()=>actionResult(F.meltGold(p),"금 녹이기 시작!");
$("coolGold").onclick=$("coolQuick").onclick=()=>actionResult(F.coolGold(p,W),"금 주괴 +1!");$("makeSuit").onclick=()=>actionResult(F.make(p,"suit"),"잠수복 제작 완료!");$("combineGold").onclick=()=>actionResult(F.combineGold(p),"금 주괴 +1!");
$("dive").onclick=()=>actionResult(F.toggleDive(p,W),p.diving?"잠수 종료!":"잠수 시작! 반짝이는 금조각을 찾아봐.");
$("goldPick").onclick=()=>actionResult(F.upgradeGold(p),"금 곡괭이 장착! 내구도 30회.");$("combineAmethyst").onclick=()=>actionResult(F.combineAmethyst(p),"자수정 +1!");$("breakAmethyst").onclick=()=>actionResult(F.breakAmethyst(p),"다이아몬드 조각 +1!");$("makeDiamond").onclick=()=>actionResult(F.diamond(p),"다이아몬드 제련 시작!");
for(const [tier,id] of [[1,"woodSword"],[2,"copperSword"],[3,"ironSword"]])$(id).onclick=()=>actionResult(B.craft(p,tier,F),B.SWORDS[tier].name+" 제작 및 장착!");
for(const [id,key] of [["makeBandage","bandage"],["makeLantern","lantern"],["makeCharm","charm"]])$(id).onclick=()=>actionResult(Q.craft(p,key,F.near(p,"bench")),Q.ITEMS[key].name+" 제작 완료!");
setInterval(tickForge,100);
const mapping={w:"up",arrowup:"up",s:"down",arrowdown:"down",a:"left",arrowleft:"left",d:"right",arrowright:"right",shift:"run"," ":"guard"};
function clear(){keys.clear();touch.clear();joystick.reset();jump.reset();document.querySelectorAll(".held").forEach(b=>b.classList.remove("held"));}
function tryJump(){return jump.start(W.tile(p.x,p.y).kind,canMove());}
$("jump").addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;e.preventDefault();tryJump();});
$("jump").onclick=e=>{if(e.detail===0)tryJump();};
window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(k==="i"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(!modalOpen()||$("bagDialog").open)){e.preventDefault();if(!e.repeat){if($("bagDialog").open)closeBag();else openBag();}return;}if(!canMove()){return;}if(mapping[k]){e.preventDefault();keys.add(mapping[k]);}if(!e.repeat&&k==="e")gather();if(!e.repeat&&k==="f")gather(true);if(!e.repeat&&k==="m")openMap();if(!e.repeat&&k==="c")caveAction();if(!e.repeat&&k==="j")attack();if(k==="k"){e.preventDefault();if(!e.repeat)tryJump();}});
window.addEventListener("keyup",e=>{keys.delete(mapping[e.key.toLowerCase()]);});
document.querySelectorAll("[data-key]").forEach(b=>{const end=e=>{touch.delete(e.pointerId);if(!Array.from(touch.values()).includes(b.dataset.key))b.classList.remove("held");};b.addEventListener("pointerdown",e=>{if(!canMove()||(e.pointerType==="mouse"&&e.button!==0))return;e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}touch.set(e.pointerId,b.dataset.key);b.classList.add("held");});b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);b.addEventListener("lostpointercapture",end);b.addEventListener("pointerleave",e=>{if(!b.hasPointerCapture?.(e.pointerId))end(e);});});
window.addEventListener("blur",clear);window.addEventListener("orientationchange",clear);document.addEventListener("visibilitychange",()=>{if(document.hidden){clear();saveOnExit();}});window.addEventListener("pagehide",saveOnExit);setInterval(()=>save(),15000);
const active=k=>keys.has(k)||Array.from(touch.values()).includes(k);
const targets=()=>[{id:"core",name:"코어",...W.CORE},...W.islands()];let localMap=true;
function destination(){return targets().find(a=>a.id===p.target)||targets()[0];}
function drawMap(){const mc=$("mapCanvas"),m=mc.getContext("2d");m.clearRect(0,0,320,320);m.fillStyle="#245e79";m.fillRect(0,0,320,320);const mx=x=>localMap?45+x/5:160+x/85,my=y=>localMap?155-(y+1000)/5:150-y/85;m.strokeStyle="#7399a6";m.beginPath();m.moveTo(160,10);m.lineTo(160,307);m.moveTo(10,my(-1000));m.lineTo(310,my(-1000));m.stroke();for(const a of targets()){if(mx(a.x)<8||mx(a.x)>312||my(a.y)<8||my(a.y)>312)continue;m.fillStyle=a.color||"#e2e5de";m.beginPath();m.arc(mx(a.x),my(a.y),a.id==="core"?4:8,0,Math.PI*2);m.fill();m.fillStyle="white";m.font="11px sans-serif";m.textAlign="center";m.fillText(a.name,mx(a.x),my(a.y)+(a.id==="core"?-9:20));}m.fillStyle="#ffdc75";m.fillRect(Math.max(2,Math.min(314,mx(p.x)-3)),Math.max(2,Math.min(314,my(p.y)-3)),6,6);$("target").textContent="목표: "+destination().name;}
function openMap(){if(!canAct())return;if(p.cave){notify("동굴 입구로 돌아가면 지상 지도를 볼 수 있어.");return;}clear();$("destinations").replaceChildren();for(const a of targets()){const b=document.createElement("button");b.textContent=a.name;b.onclick=gated(()=>{p.target=a.id;$("target").textContent="목표: "+a.name;save();});$("destinations").append(b);}drawMap();$("map").showModal();}
$("mapScale").onclick=()=>{localMap=!localMap;drawMap();};
function showCollection(){if(!canAct())return;clear();$("collectionItems").replaceChildren();let count=0;for(const e of W.EGG_TYPES){const found=p.chessEggs[e.id]===true;if(found)count++;const item=document.createElement("div");item.className="eggSlot"+(found?" found":"");item.textContent=found?e.glyph+" "+e.name:"? · 미발견";$("collectionItems").append(item);}$("collectionCount").textContent=count+"/13"+(count===13?" · 체스 컬렉션 완성!":" · 숨겨진 유물을 찾아봐.");$("chessLink").hidden=count===0;$("collection").showModal();}
$("collectionBtn").onclick=showCollection;$("closeCollection").onclick=()=>$("collection").close();$("collection").addEventListener("close",clear);
function openSeed(value){if(!canAct())return;const url=new URL(window.location.href);url.searchParams.set("worldSeed",String(value));url.searchParams.set("v","025");window.open(url.href,"_blank","noopener");}
$("randomWorld").onclick=()=>openSeed(W.randomSeed());
$("seedWorld").onclick=()=>{const v=$("seedInput").value.trim(),n=Number(v);if(!/^\d+$/.test(v)||!W.validSeed(n)||n===0){$("seedNotice").textContent="1~4294967295 사이의 정수 시드를 입력해 줘.";return;}openSeed(n);};
$("mainWorld").onclick=()=>{const url=new URL(window.location.href);url.searchParams.delete("worldSeed");url.searchParams.set("v","025");window.open(url.href,"_blank","noopener");};
$("worldSeedLabel").textContent="세계 시드: "+(p.worldSeed===0?"0 · 클래식":p.worldSeed)+(slot===null?" · 기본 저장":" · 별도 저장");

$("mapBtn").onclick=openMap;$("closeMap").onclick=()=>$("map").close();$("map").addEventListener("close",clear);
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.setTransform(d,0,0,d,0,0);return {w:r.width,h:r.height};}
let last=performance.now(),hudTime=0,facing='s',walkTime=0,residentSeen=false;
function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;let dx=Number(active("right"))-Number(active("left")),dy=Number(active("up"))-Number(active("down"));const motion=C.combine(dx,dy,joystick.value);dx=motion.x;dy=motion.y;let moving=!!(dx||dy),water=W.tile(p.x,p.y).kind==="water";
const stamina=C.staminaStep(p.st,staminaExhausted,{guardPressed:active("guard"),runPressed:active("run"),moving,water,enabled:canMove()},dt),{guard,run}=stamina;
if(canMove()){const justExhausted=!staminaExhausted&&stamina.exhausted;p.st=stamina.st;staminaExhausted=stamina.exhausted;if(justExhausted)notify("탈진! 방어와 달리기 버튼을 놓고 스태미나 25까지 회복해 줘.");p.dayTime=(p.dayTime+dt)%E.CYCLE;if(moving){const speed=water&&p.diving?5:water&&p.boat?A.SPEED:guard?2.5:run?11:6;facing=A.direction(dx,dy,facing);const px=p.x,py=p.y;W.step(p,dx*speed*dt,dy*speed*dt,p.boat||p.diving);if(W.tile(p.x,p.y).kind!=="water")p.diving=false;walkTime+=Math.hypot(p.x-px,p.y-py)*3;}}
if(canAct()&&!modalOpen()&&!p.ironMap&&W.tile(p.x,p.y).biome==="emptyIsland"&&!residentSeen){residentSeen=true;openResident();}if(W.tile(p.x,p.y).biome!=="emptyIsland")residentSeen=false;
const wildlife=ecology.update(p,dt,W,canMove());
const hit=battle.update(p,wildlife,W,dt,now,canMove()&&canAct(),guard);
if(hit){if(hit.retreat)retreat();else{notify(hit.name+" · HP -"+hit.damage+(guard?" (방어)":""));save();}}
const jumpFrame=jump.step(dt,W.tile(p.x,p.y).kind,canMove());
const {w,h}=resize(),ox=w/2-p.x*T,oy=h/2+p.y*T;const xmin=Math.floor(p.x-w/(2*T))-1,xmax=Math.ceil(p.x+w/(2*T))+1,ymin=Math.floor(p.y-h/(2*T))-1,ymax=Math.ceil(p.y+h/(2*T))+1;
ctx.fillStyle="#26617a";ctx.fillRect(0,0,w,h);const scenery=[];ctx.imageSmoothingEnabled=false;
for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){const t=W.at(cache,x,y),sx=Math.floor(ox+x*T),sy=Math.floor(oy-(y+1)*T),r=W.hash(x,y);ctx.fillStyle=t.color;ctx.fillRect(sx,sy,T+1,T+1);if(t.kind==="wall"){ctx.fillStyle="#0d12264a";ctx.fillRect(sx,sy+T-4,T,4);if(r>.62){ctx.fillStyle="#b1a2cf19";ctx.fillRect(sx+2,sy+3,T-5,2);}}else if(t.kind==="cavefloor"){if(r>.5){ctx.fillStyle="#e2d0ff18";ctx.fillRect(sx+3,sy+5,3,2);ctx.fillRect(sx+10,sy+12,4,1);}}else if(t.kind==="water"){if(p.diving){ctx.fillStyle="#16465b";ctx.fillRect(sx,sy,T+1,T+1);if(F.fragment(p,W,x,y))scenery.push({kind:"fragment",x:sx+T/2,y:sy+T-2});}if(r<.22){ctx.fillStyle="#83c3ce55";const wave=Math.sin(now/800+r*20)*2;ctx.fillRect(sx+3,sy+9+wave,10,1);ctx.fillStyle="#b4e4d72a";ctx.fillRect(sx+6,sy+11+wave,5,1);}}else{ctx.fillStyle=r<.5?"#ffffff0b":"#00000008";ctx.fillRect(sx,sy,T,T);if(t.kind==="grass"&&r>.65){ctx.fillStyle="#bed2a077";ctx.fillRect(sx+5,sy+9,2,3);ctx.fillRect(sx+8,sy+7,1,4);if(r>.97){ctx.fillStyle="#f5d7a8";ctx.fillRect(sx+8,sy+6,2,2);}}if(t.kind==="sand"&&r>.68){ctx.fillStyle="#a17e4b33";ctx.fillRect(sx+3,sy+4,2,1);ctx.fillRect(sx+12,sy+13,1,2);}}if(t.flower){scenery.push({kind:"flower",x:sx+T/2,y:sy+T-2,variant:t.flower});}const misc=Q.at(W,x,y,t);if(Q.available(p,x,y,misc))scenery.push({kind:misc,x:sx+T/2,y:sy+T-2});if(available(x,y,t)){const kind=t.node==="wood"&&t.biome==="fleet"?"cactus":t.node==="wood"&&t.biome==="lital"?"pine":t.node;scenery.push({kind,x:sx+T/2,y:sy+T-2,variant:r<.023?1:0});}}
for(const a of targets()){const x=ox+a.x*T,y=oy-a.y*T;if(x<-80||x>w+80||y<-80||y>h+80)continue;ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillStyle="#142c34d9";ctx.fillRect(x-48,y-32,96,20);ctx.fillStyle="#fff1cc";ctx.fillText(a.name,x,y-18);if(a.id==="core"){ctx.strokeStyle="#e8eee7";ctx.setLineDash([4,4]);ctx.strokeRect(x-12,y-12,24,24);ctx.setLineDash([]);}}
for(const [i,a] of W.ISLANDS.slice(1).entries()){const x=ox+a.x*T,y=oy-a.y*T;if(x>-50&&x<w+50&&y>-50&&y<h+50)scenery.push({kind:"shrine",x,y:y+10,variant:i});}
for(const [kind,a] of Object.entries(p.facilities)){if(!a)continue;const x=ox+(a.x+.5)*T,y=oy-(a.y+.5)*T;if(x>-60&&x<w+60&&y>-60&&y<h+60)scenery.push({kind,x,y:y+9});}
for(const e of W.eggs()){if(p.chessEggs[e.id])continue;const x=ox+(e.x+.5)*T,y=oy-(e.y+.5)*T;if(x>-40&&x<w+40&&y>-40&&y<h+40)scenery.push({kind:"chessEgg",x,y:y+5,variant:e.variant});}
const portals=p.cave?W.CAVES.filter(a=>a.id===p.cave).map(a=>({x:a.x,y:a.y,id:a.id})):W.caveEntrances().map(a=>({x:a.surfaceX,y:a.surfaceY,id:a.id}));for(const a of portals){const x=ox+(a.x+.5)*T,y=oy-(a.y+.5)*T;if(x>-65&&x<w+65&&y>-65&&y<h+65)scenery.push({kind:"caveGate",x,y:y+10,variant:a.id==="amethyst"?1:0});}
const npcX=ox+W.EMPTY.x*T,npcY=oy-W.EMPTY.y*T;if(npcX>-50&&npcX<w+50&&npcY>-50&&npcY<h+50)scenery.push({kind:"resident",x:npcX,y:npcY+9});
const campX=ox+C.CAMP.x*T,campY=oy-C.CAMP.y*T;if(campX>-65&&campX<w+65&&campY>-65&&campY<h+65)scenery.push({kind:"tent",x:campX,y:campY+14});
water=W.tile(p.x,p.y).kind==="water";
const actor={kind:water&&p.diving?"diver":water&&p.boat?"boat":"player",x:w/2,y:h/2+9,variant:facing,phase:moving&&canMove()?(Math.floor(walkTime)%3):0};
for(const e of wildlife){const x=ox+e.x*T,y=oy-e.y*T;if(x>-35&&x<w+35&&y>-35&&y<h+35&&(!e.hostile||e.hp>0))scenery.push({kind:"wildlife",x,y:y+5,entity:e});}
if(battle.boss){const e=battle.boss,x=ox+e.x*T,y=oy-e.y*T;if(x>-50&&x<w+50&&y>-50&&y<h+50)scenery.push({kind:"boss",x,y:y+8,entity:e});}
scenery.push(actor);scenery.sort((a,b)=>a.y-b.y);
for(const s of scenery){
 if(s.kind==="wildlife")FX.drawEnemy(ctx,s.entity,s.x,s.y,now,(x,y)=>E.draw(ctx,s.entity,x,y));
 else if(s.kind==="boss")FX.drawEnemy(ctx,s.entity,s.x,s.y,now,(x,y)=>B.drawBoss(ctx,s.entity,x,y));
 else if(s===actor&&s.kind==="player"){
  A.drawJumpGround(ctx,s.x,s.y,jumpFrame);
  FX.drawPlayer(ctx,(x,y,dir,phase)=>A.draw(ctx,jumpFrame.active?"jumpPlayer":"player",x,y,dir,phase),s.x,s.y-jumpFrame.height,facing,s.phase,p.swordTier,guard,battle.swing,battle.playerImpact,now);
 }
 else A.draw(ctx,s.kind,s.x,s.y,s.variant||0,s.phase||0);
}
if(!p.cave&&E.night(p.dayTime)){if(p.misc.lanternOn&&!water){const light=ctx.createRadialGradient(w/2,h/2,30,w/2,h/2,150);light.addColorStop(0,"#12274a00");light.addColorStop(1,"#12274a55");ctx.fillStyle=light;}else ctx.fillStyle="#12274a55";ctx.fillRect(0,0,w,h);}
if(p.cave){const glow=ctx.createRadialGradient(w/2,h/2,p.misc.lanternOn?100:40,w/2,h/2,Math.max(p.misc.lanternOn?140:60,Math.max(w,h)*.65));glow.addColorStop(0,"#00000000");glow.addColorStop(1,p.cave==="amethyst"?"#150b2d99":"#10191f99");ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);}
if(battle.hitEffect&&!p.cave){const hit=battle.hitEffect;FX.impact(ctx,ox+hit.x*T,oy-hit.y*T-15,hit,now);}
if(battle.playerImpact&&actor.kind==="player")FX.impact(ctx,w/2,h/2-12-jumpFrame.height,battle.playerImpact,now,true);
if(now-hudTime>100){hudTime=now;const d=destination(),vx=d.x-p.x,vy=d.y-p.y,angle=Math.atan2(vx,vy)*180/Math.PI,dir=["북","북동","동","남동","남","남서","서","북서"][(Math.round(angle/45)+8)%8];const biome=W.BIOMES[W.tile(p.x,p.y).biome];$("locationText").textContent=p.cave?(W.CAVES.find(a=>a.id===p.cave).name+" · 지하 탐험\n입구까지 "+Math.round(Math.hypot(p.x-W.CAVES.find(a=>a.id===p.cave).x-.5,p.y-W.CAVES.find(a=>a.id===p.cave).y-.5))+"블록"+(saveError?" · 저장 오류":"")):(biome?biome.name+" · ":"")+"("+Math.floor(p.x)+", "+Math.floor(p.y)+") · "+(water?(p.diving?"잠수":"항해"):"육지")+" · "+(E.night(p.dayTime)?"🌙 밤":"☀️ 낮")+"\n청크 "+cache.size+"/96 · 목표 "+d.name+" "+dir+" "+Math.round(Math.hypot(vx,vy)).toLocaleString()+"블록"+(saveError?" · 저장 오류":"");$("bossStatus").hidden=!battle.boss||Math.hypot(p.x-battle.boss.x,p.y-battle.boss.y)>15;
if(!$("bossStatus").hidden){const boss=battle.boss;$("bossStatus").textContent=boss.name+" · "+(boss.engaged?"HP "+boss.hp+"/"+boss.maxHp:"검으로 도전")+" · 격파 "+Object.keys(p.bossWins).length+"/4";}
$("jump").disabled=jump.active||!C.canJumpOn(W.tile(p.x,p.y).kind)||!canMove();$("jump").textContent=jump.active?"공중":"↑ 점프";
$("attack").disabled=!p.swordTier||water||!!p.cave||blocked;$("attack").textContent=p.swordTier?"⚔️ 공격":"검 필요";
$("swordInfo").textContent=(p.swordTier?B.SWORDS[p.swordTier].name+" · 공격력 "+B.SWORDS[p.swordTier].damage:"제작대에서 검을 만들 수 있어.")+" · 수호자 "+Object.keys(p.bossWins).length+"/4";
$("hp").value=p.hp;$("st").value=p.st;$("hpText").textContent=Math.round(p.hp);$("stText").textContent=Math.round(p.st)+(staminaExhausted?(active("guard")||active("run")?" · 탈진":" · 회복"):"");$("controls").dataset.exhausted=String(staminaExhausted);$("craft").disabled=p.boat||p.wood<8;$("craft").textContent=p.boat?"🛶 배 보유":"🛶 배 제작 (나무 8)";$("eat").disabled=$("eatQuick").disabled=p.berry===0||p.hp===100;$("pickaxe").disabled=p.pickaxe||p.wood<3||p.stone<2;$("pickaxe").textContent=M.goldActive(p)?"⛏️ 금 곡괭이":p.ironPickaxe?"⛏️ 철 곡괭이":p.copperPickaxe?"⛏️ 구리 곡괭이":p.pickaxe?"⛏️ 돌 곡괭이 보유":"⛏️ 돌 곡괭이 (나무 3 · 돌 2)";$("caveAction").hidden=!p.cave&&!W.nearbyEntrance(p);$("caveAction").textContent=p.cave?"🚪 동굴 나가기":"🕳️ "+(W.nearbyEntrance(p)?.name||"동굴")+" 입장";$("goldHud").hidden=p.goldDurability<=0;$("goldDurability").value=p.goldDurability;$("goldInfo").textContent="금 곡괭이 "+p.goldDurability+"/30 "+(p.goldEquipped?"· 장착 중":"· 보관 중");$("goldToggle").textContent=p.goldEquipped?"철 곡괭이 사용":"금 곡괭이 사용";$("dive").hidden=!p.suit||!water;$("dive").textContent=p.diving?"🤿 수면으로":"🤿 잠수";$("coolQuick").hidden=!water||p.liquidGold<1;$("collectionBtn").hidden=Object.keys(p.chessEggs).length===0;$("collectionBtn").textContent="♟️ "+Object.keys(p.chessEggs).length+"/13";if($("bagDialog").open)refreshInventory();}
requestAnimationFrame(frame);}
// All state-changing static controls share the same save gate. Dynamic answers/map buttons are gated at creation.
for(const id of ["useHerb","useBandage","toggleLantern","makeBandage","makeLantern","makeCharm","takeMap","goldToggle","gather","mine","caveAction","pickaxe","craft","eat","save","forgeBtn","makeBench","placeBench","recoverBench","buildFurnace","placeFurnace","recoverFurnace","makeCauldron","placeCauldron","recoverCauldron","makeComposite","placeComposite","recoverComposite","smelt","smeltCoal","smeltIron","copperPick","ironPick","meltGold","coolGold","coolQuick","makeSuit","combineGold","dive","goldPick","combineAmethyst","breakAmethyst","makeDiamond","mapBtn","collectionBtn","randomWorld","seedWorld","mainWorld","bagBtn","eatQuick","attack","woodSword","copperSword","ironSword"]){$(id).onclick=gated($(id).onclick);}
window.addEventListener("beforeunload",e=>{if(pending||volatileRecovery){e.preventDefault();e.returnValue="";}});
if(!skipRecovery&&recoveryEntries().some(e=>e.restorable)){recoveryHold=true;blocked=true;status("미완료 저장 발견 · 복구하거나 현재 기록으로 계속해 줘.");}
refreshRecovery();ready=true;tickForge();requestAnimationFrame(frame);
})().catch(e=>{const el=document.getElementById("saveStatus");if(el)el.textContent="게임 초기화 실패 · 기존 저장 유지 · 새로고침해 줘.";});