/* CREL v1.5.2 */
function installSettingsFocus(root){
 const doc=root.document,dialog=doc.getElementById("settingsDialog"),opener=doc.getElementById("settingsOpen");
 if(!dialog||!opener)return null;
 const tabbables=()=>[...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(e=>!e.disabled&&e.tabIndex>=0&&!e.hidden&&!e.closest?.('[hidden],[inert]')&&(typeof e.getClientRects!=="function"||e.getClientRects().length>0));
 function focusFirst(){(tabbables()[0]||dialog).focus?.();}
 function onKey(e){if(!dialog.open||e.key!=="Tab")return;const items=tabbables(),i=items.indexOf(doc.activeElement);if(!items.length){e.preventDefault();dialog.focus?.();return;}if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===items.length-1){e.preventDefault();(e.shiftKey?items.at(-1):items[0]).focus();}}
 dialog.addEventListener("keydown",onKey);
 doc.addEventListener?.("focusin",e=>{if(dialog.open&&!dialog.contains(e.target))focusFirst();});
 dialog.addEventListener("close",()=>{if(!dialog.open&&!doc.querySelector?.("dialog[open]"))opener.focus?.();});
 return {open(){if(!dialog.open){dialog.showModal();focusFirst();}},close(){if(dialog.open)dialog.close();}};
}
function installShortcuts(root){
 const doc=root.document;
 if(!doc||typeof doc.addEventListener!=="function")return;
 const actions={"1":"clear","2":"reuse","0":"settingsOpen"};
 const held=new Set();let shiftCandidate=null;
 const code=e=>e.code||e.key;
 const editable=el=>!!el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/i.test(el.tagName||"")||!!el.closest?.("input,textarea,select,[contenteditable]:not([contenteditable='false']),[role='textbox'],[role='combobox'],[role='spinbutton']"));
 const blocked=e=>e.defaultPrevented||e.isComposing||e.keyCode===229||editable(e.target)||editable(doc.activeElement)||!!doc.querySelector?.("dialog[open]")||doc.hidden===true;
 const modified=e=>e.ctrlKey||e.altKey||e.metaKey;
 function trigger(id,e){
  const b=doc.getElementById(id);if(!b||b.disabled||typeof b.click!=="function")return;
  e.preventDefault();b.click();
 }
 function reset(){held.clear();shiftCandidate=null;}
 function down(e){
  const k=code(e);
  if(e.key==="Shift"){
   if(e.repeat)return;
   if(shiftCandidate!==null||held.size||blocked(e)||modified(e))shiftCandidate=null;
   else shiftCandidate=k;
   held.add(k);return;
  }
  shiftCandidate=null;held.add(k);
  if(e.repeat||blocked(e)||modified(e)||e.shiftKey)return;
  const id=actions[e.key];if(id)trigger(id,e);
 }
 function up(e){
  const k=code(e);held.delete(k);
  if(e.key!=="Shift")return;
  const solo=shiftCandidate===k;shiftCandidate=null;
  if(solo&&!held.size&&!blocked(e)&&!modified(e)&&!e.shiftKey)trigger("hint",e);
 }
 doc.addEventListener("keydown",down);
 doc.addEventListener("keyup",up);
 doc.addEventListener("pointerdown",()=>{shiftCandidate=null;});
 doc.addEventListener("compositionstart",reset);
 doc.addEventListener("visibilitychange",reset);
 root.addEventListener?.("blur",reset);
}
function boot(root){
 "use strict";
 const {data,makeEngine}=root.ElementAtlas,engine=makeEngine(data),prefsApi=root.ElementAtlasPreferences.makePreferences(data),doc=root.document,$=id=>doc.getElementById(id),key="element-atlas:save:v1",total=Object.keys(data.elements).length;
 const syncFactory=root.CrelSaveSync?.saveSync||(typeof module==="object"&&module.exports?require("./save-sync.js").saveSync:null);
 const sync=syncFactory(root,key);let raw=null;
 try{raw=sync.read();}catch{}
 const synth=root.ElementAtlasSynthesis?.synthesis(data);if(synth)synth.restore(raw?.generatedRecipes);
 let settings={theme:raw?.theme==="light"?"light":"dark",purchased:raw?.purchased===true,infinite:raw?.purchased===true&&raw?.infinite===true};
 let state=engine.normalize(raw),prefs=prefsApi.normalize(raw,state),slots=Array(5).fill(null),last=null,filter="전체",book=false;
 let saveEpoch=sync.epoch(raw),lastSnapshot=null,saveSerial=0,failedPatches=[];
 const capture=()=>({ ...state,...prefs,...settings,saveEpoch,generatedRecipes:synth?synth.records.map(r=>({...r})):[] });
 lastSnapshot=capture();
 const story=root.CrelStoryUI&&$("storyDialog")?root.CrelStoryUI(root,ids=>{const next=ids.filter(id=>Object.hasOwn(data.elements,id)&&!state.discovered.includes(id));if(next.length){state={...state,discovered:[...state.discovered,...next]};save();renderAll();}}):null;
 function adopt(saved){
   if(!saved)return;
   const old=capture(),changedEpoch=sync.epoch(saved)!==saveEpoch;
   if(changedEpoch&&synth)synth.clear();
   if(synth)synth.restore(saved.generatedRecipes);
   saveEpoch=sync.epoch(saved);state=engine.normalize(saved);prefs=prefsApi.normalize(saved,state);
   settings={theme:saved.theme==="light"?"light":"dark",purchased:saved.purchased===true,infinite:saved.purchased===true&&saved.infinite===true};
   if(changedEpoch){slots=Array(5).fill(null);last=null;}
   else{slots=slots.map(id=>state.discovered.includes(id)?id:null);if(last&&!state.discovered.includes(last))last=null;}
   lastSnapshot=capture();
   if(JSON.stringify(old)!==JSON.stringify(lastSnapshot)){renderSettings();renderAll(false);}
 }
 function save(reset=false){
   const serial=++saveSerial;
   if(reset){saveEpoch=root.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);failedPatches=[];}
   const next=capture(),patch=sync.delta(lastSnapshot,next,reset);lastSnapshot=next;
   // Retries preserve unsaved deltas when local storage temporarily fails.
   const batch=[...failedPatches,patch];failedPatches=[];
   function run(i){const p=batch[i];sync.write(p,(stored,pending)=>{
     if(i+1<batch.length){run(i+1);return;}
     if(serial===saveSerial&&pending===0){adopt(stored);$("saveStatus").textContent="이 기기에 자동 저장 · 탭 간 동기화";}
   },()=>{failedPatches.push(...batch.slice(i));$("saveStatus").textContent="저장 공간을 사용할 수 없어. 이 탭을 닫으면 기록이 사라질 수 있어.";});}
   run(0);
 }
 function refreshShared(){if(sync.pending||failedPatches.length)return;try{adopt(sync.read());}catch{}}
 root.addEventListener?.("storage",ev=>{if(ev.key===key||ev.key===null)refreshShared();});
 root.addEventListener?.("focus",refreshShared);
 function renderSettings(){
   if(!$("theme"))return;
   doc.documentElement.dataset.theme=settings.theme;$("theme").value=settings.theme;
   doc.querySelector('meta[name="theme-color"]')?.setAttribute("content",settings.theme==="light"?"#f4f7fb":"#101d2d");
   $("mockBuy").disabled=settings.purchased;$("mockBuy").textContent=settings.purchased?"✓ 모의 구매 완료":"모의 구매 · 무료";
   $("infinite").disabled=!settings.purchased;$("infinite").checked=settings.infinite;
   $("modeStatus").textContent=settings.infinite?"무한 모드 ON · 실제 결제 없음":settings.purchased?"무한 모드 OFF · 생성한 원소는 유지돼.":"모의 구매 후 활성화할 수 있어.";
 }
 function node(tag,cls,txt){const el=doc.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
 const rarity=(function rarity(data){const depth=new Map(data.initial.map(id=>[id,0]));let changed=true;while(changed){changed=false;for(const [k,id] of Object.entries(data.recipes)){const [a,b]=k.split("+");if(!depth.has(a)||!depth.has(b))continue;const d=1+Math.max(depth.get(a),depth.get(b));if(d<(depth.get(id)??Infinity)){depth.set(id,d);changed=true;}}}const names=["일반","희귀","레어","에픽","전설","레전더리","시크릿"],colors=["#9ca3af","#22c55e","#3b82f6","#a855f7","#f59e0b","#ef4444","#ec4899"];return id=>{const d=depth.get(id);const rank=d===undefined?0:d<=2?0:d<=4?1:d<=6?2:d<=8?3:d<=10?4:d<12?5:6;return {rank,name:names[rank],color:colors[rank]};};})(data);
 function decorateRarity(el,id){const r=rarity(id);el.dataset.rarity=String(r.rank);el.style.setProperty("--rarity",r.color);el.title=r.name+" · "+data.elements[id].name;}
 function label(id){const e=data.elements[id];return e.icon+" "+e.name;}
 function message(str,good=false){$("message").textContent=str;$("message").classList.toggle("good",good);}
 function renderSlots(){
   slots.forEach((id,i)=>{const el=$("slot"+i);el.replaceChildren(node("span","",id?data.elements[id].icon:"＋"),node("small","",id?data.elements[id].name:"원소 "+(i+1)));el.classList.toggle("selected",!!id);el.setAttribute("aria-label",id?label(id)+" 제거":"원소 "+(i+1)+" 빈 칸");});
   const el=$("result");if(last)decorateRarity(el,last);else{delete el.dataset.rarity;el.style.removeProperty("--rarity");el.removeAttribute("title");}el.replaceChildren(node("span","",last?data.elements[last].icon:"?"),node("small","",last?data.elements[last].name:"발견"));el.classList.toggle("found",!!last);
   $("combine").disabled=slots.filter(Boolean).length<2;$("reuse").disabled=!last;
   for(const b of doc.querySelectorAll("[data-element]"))b.classList.toggle("picked",slots.includes(b.dataset.element));
 }
 function choose(id,i){
   if(!state.discovered.includes(id))return;
   if(i===undefined){
     // A third tap starts a fresh pair; explicit drag-and-drop still targets its slot.
     if(slots.every(Boolean))slots=Array(5).fill(null); i=slots.indexOf(null);
   }
   slots[i]=id;last=null;renderSlots();
   if(slots.filter(Boolean).length>=2)message("준비 완료! 조합하기를 눌러 봐.");else message(label(id)+" 선택 · 원소를 하나 더 골라 봐.");
 }
 function bindEvolutionPress(b,id,click){
 let timer=null,x=0,y=0,suppress=false;
 const cancel=()=>{if(timer!==null)root.clearTimeout(timer);timer=null;};
 b.addEventListener("pointerdown",e=>{cancel();suppress=false;if(e.button!==0)return;x=e.clientX;y=e.clientY;timer=root.setTimeout(()=>{timer=null;suppress=true;openEvolution(id);},500);});
 b.addEventListener("pointermove",e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>10)cancel();});
 for(const event of ["pointerup","pointercancel","pointerleave","dragstart"])b.addEventListener(event,cancel);
 b.addEventListener("contextmenu",e=>{e.preventDefault();cancel();suppress=true;openEvolution(id);});
 b.addEventListener("click",e=>{if(suppress){suppress=false;e.preventDefault();return;}click();});
 b.addEventListener("keydown",e=>{if(e.key==="F2"||e.key==="ContextMenu"){e.preventDefault();openEvolution(id);}});
 b.title=(b.title?b.title+" · ":"")+"꾹 누르기 / 우클릭: 진화 트리";
 }
 function bindElement(b,id){b.type="button";b.dataset.element=id;b.setAttribute("aria-label",data.elements[id].name+" 선택");bindEvolutionPress(b,id,()=>choose(id));b.draggable=true;b.addEventListener("dragstart",ev=>{ev.dataTransfer.setData("text/plain",id);ev.dataTransfer.effectAllowed="copy";});}
 function renderFavorites(){
   const wrap=$("favorites"),left=wrap.scrollLeft;wrap.replaceChildren();
   for(const id of prefs.favorites){const e=data.elements[id],b=node("button","favorite-chip"+(slots.includes(id)?" picked":""));b.append(node("span","emoji",e.icon),node("span","favorite-name",e.name));decorateRarity(b,id);bindElement(b,id);wrap.append(b);}
   if(!prefs.favorites.length)wrap.append(node("span","favorite-empty","도감의 ☆를 눌러 원소를 추가해."));
   wrap.scrollLeft=left;$("favoriteCount").textContent=String(prefs.favorites.length);
 }
 function updateFavorite(id){
   prefs=prefsApi.toggle(prefs,id,state);save();renderFavorites();
   if(prefs.sort==="favorites"){renderCollection();return;}
   for(const b of $("collection").querySelectorAll("[data-favorite]"))if(b.dataset.favorite===id)paintStar(b,id);
 }
 function paintStar(b,id){const on=prefs.favorites.includes(id);b.textContent=on?"★":"☆";b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",data.elements[id].name+" 즐겨찾기 "+(on?"해제":"추가"));b.title=data.elements[id].name+" 즐겨찾기 "+(on?"해제":"추가");}
 function renderCollection(){
   const wrap=$("collection"),q=$("search").value.trim().toLowerCase(),knownSet=new Set(state.discovered);
   let ids=Object.keys(data.elements).filter(id=>(book||knownSet.has(id))&&(filter==="전체"||data.elements[id].group===filter)&&(!q||(knownSet.has(id)&&(data.elements[id].name+" "+id).toLowerCase().includes(q))));
   ids=prefsApi.order(ids,prefs,state);
   const previous=new Map([...wrap.children].filter(c=>c.dataset.card).map(c=>[c.dataset.card,c]));
   const cards=[];
   for(const id of ids){
     const e=data.elements[id],known=knownSet.has(id);let card=previous.get(id);
     if(!card||card.dataset.known!==String(known)){
       card=node("div","element-card");card.dataset.card=id;card.dataset.known=String(known);
       const b=node("button","tile");b.type="button";b.disabled=!known;
       b.append(node("span","emoji",known?e.icon:"❔"),node("span","",known?e.name:"미발견"),node("small","",known?e.group+" · "+rarity(id).name:e.group));if(known)decorateRarity(b,id);card.append(b);
       if(known){bindElement(b,id);const star=node("button","favorite-toggle");star.type="button";star.dataset.favorite=id;paintStar(star,id);star.addEventListener("click",()=>updateFavorite(id));card.append(star);}
       else b.setAttribute("aria-label","미발견 "+e.group+" 원소");
     }
     if(known){card.children[0].classList.toggle("picked",slots.includes(id));paintStar(card.children[1],id);}
     cards.push(card);
   }
   if(!cards.length)cards.push(node("p","empty","해당하는 원소가 없어."));
   // Retain existing card nodes when selecting or updating; only reorder changed nodes.
   for(let i=0;i<cards.length;i++)if(wrap.children[i]!==cards[i])wrap.insertBefore(cards[i],wrap.children[i]||null);
   while(wrap.children.length>cards.length)wrap.lastElementChild.remove();
   for(const b of $("filters").children)b.setAttribute("aria-pressed",String(b.textContent===filter));
 }
 function renderAll(updateStory=true){
   const n=synth?state.discovered.filter(id=>synth.baseIds.has(id)).length:state.discovered.length;$("count").textContent=n+" / "+total;$("progress").value=n;$("progress").max=total;if($("aiCount"))$("aiCount").textContent="AI 원소 "+(state.discovered.length-n)+"종"+(settings.infinite?" · 무한 모드 ON":"");$("rank").textContent=n===total?"✦ 세계의 창조자":n>=300?"세계 설계자":n>=200?"우주 탐험가":n>=100?"문명 설계자":n>=30?"원소 연구자":n>=15?"견습 연구자":"초보 탐험가";$("attempts").textContent=state.attempts+"회 시도";$("book").setAttribute("aria-pressed",String(book));$("book").textContent=book?"발견 원소만":"전체 도감";
   $("sort").value=prefs.sort;renderFavorites();renderCollection();renderSlots();const history=$("history");history.replaceChildren();
   if(!state.history.length)history.append(node("p","muted","아직 발견 기록이 없어. 첫 원소를 만들어 봐!"));
   for(const h of state.history.slice(0,12)){const line=node("div","historyrow");line.append(node("span","",label(h.a)+" + "+label(h.b)),node("strong","","→ "+label(h.result)));history.append(line);}
   if(story&&updateStory)story.update(state.discovered);
 }
 function combine(){
   if(slots.filter(Boolean).length<2)return;
   const inputs=slots.filter(Boolean),results=[],pairs=[];let fresh=false;
   for(let i=0;i<inputs.length;i++)for(let j=i+1;j<inputs.length;j++)pairs.push([inputs[i],inputs[j]]);
   for(const [a,b] of pairs){if(results.length>=3)break;const out=synth?synth.combine(engine,state,a,b,settings.infinite):engine.combine(state,a,b);state=out.state;if(out.result&&!results.includes(out.result)){results.push(out.result);fresh ||= out.status==="new";}}
   last=results[0]||null;
   message(results.length?(fresh?"✦ 새로운 발견! ":"조합 결과: ")+results.map(label).join(" · "):"가능한 조합을 찾지 못했어.",fresh);
   save();renderAll();
 }
 for(const g of ["전체",...data.groups]){const b=node("button","",g);b.type="button";b.addEventListener("click",()=>{filter=g;renderCollection();});$("filters").append(b);}
 for(let i=0;i<5;i++){const el=$("slot"+i);el.addEventListener("click",()=>{slots[i]=null;last=null;renderSlots();});el.addEventListener("dragover",ev=>{ev.preventDefault();el.classList.add("dragover");});el.addEventListener("dragleave",()=>el.classList.remove("dragover"));el.addEventListener("drop",ev=>{ev.preventDefault();el.classList.remove("dragover");choose(ev.dataTransfer.getData("text/plain"),i);});}
 $("clear").addEventListener("click",()=>{slots=Array(5).fill(null);last=null;message("원소를 선택해서 새 조합을 시작해!");renderSlots();});
 $("combine").addEventListener("click",combine);
 $("reuse").addEventListener("click",()=>{if(last){slots=[last,null,null,null,null];last=null;message("새로운 재료를 하나 더 선택해 봐.");renderSlots();}});
 const hintBank=root.CrelHintBank?.createHintBank(root);
 let hintBusy=false,hintRenderId=0,hintChannel=null;
 try{if(root.BroadcastChannel)hintChannel=new root.BroadcastChannel("crel:hints:v2");}catch{}
 function hintBadge(n){const badge=$("hintCount"),button=$("hint");if(badge)badge.textContent=(n==null?"?":n)+"/5";button.setAttribute("aria-label",n==null?"힌트 저장소 확인 필요":"힌트 "+n+"개 남음");button.title=n==null?"힌트 저장소 확인 필요 · 다시 시도":"힌트 "+n+"/5 · 매일 자정 2개 충전 · Shift";}
 async function renderHints(){
   const id=++hintRenderId;$("hint").disabled=hintBusy;
   try{if(!hintBank)throw Error("Hint module missing");const current=await hintBank.read();if(id===hintRenderId)hintBadge(current.count);}
   catch{if(id===hintRenderId)hintBadge(null);}
 }
 const evolutionOpen=node("button","secondary","🌳 진화 트리");$("book").after(evolutionOpen);
 let evolutionPage=0,evolutionFocus=null,evolutionRender=0;
 function evolutionRoutes(){const known=new Set(state.discovered);return Object.entries(data.recipes).filter(([k,id])=>{const [a,b]=k.split("+");return known.has(a)&&known.has(b)&&data.elements[id];});}
 function openEvolution(id){if(!state.discovered.includes(id))return;evolutionFocus=id;evolutionPage=0;$("evolutionSearch").value="";if($("periodicDialog").open)$("periodicDialog").close();if(!$("evolutionDialog").open)$("evolutionDialog").showModal();renderEvolution();}
 async function renderEvolution(){
 const serial=++evolutionRender,focus=evolutionFocus,known=new Set(state.discovered),wrap=$("evolutionContent");let revealed=[];
 try{revealed=(await hintBank.read()).revealed||[];}catch{}
 if(serial!==evolutionRender)return;
 const visible=new Set(revealed),q=$("evolutionSearch").value.trim().toLowerCase();
 const routes=evolutionRoutes().filter(([k,id])=>k.split("+").includes(focus)&&(known.has(id)||visible.has(k+"="+id))&&(!q||[...k.split("+"),id].some(x=>data.elements[x].name.toLowerCase().includes(q))));
 const pages=Math.max(1,Math.ceil(routes.length/12));evolutionPage=Math.max(0,Math.min(evolutionPage,pages-1));
 wrap.replaceChildren();$("evolutionPage").textContent=(evolutionPage+1)+" / "+pages+" · "+routes.length+"개 경로";$("evolutionPrev").disabled=evolutionPage===0;$("evolutionNext").disabled=evolutionPage>=pages-1;
 $("evolutionTitle").textContent="🌳 "+(focus?label(focus):"원소")+" 진화 트리";
 const branches=node("div","evo-branches");
 function tile(id,extra=""){const b=node("button","evo-node "+extra,label(id));b.type="button";b.disabled=!known.has(id);if(!b.disabled){decorateRarity(b,id);b.addEventListener("click",()=>openEvolution(id));}return b;}
 for(const [k,id] of routes.slice(evolutionPage*12,evolutionPage*12+12)){const [a,b]=k.split("+"),partner=a===focus?b:a,branch=node("div","evo-branch"+(!known.has(id)?" revealed":""));branch.append(tile(id,"evo-result"),node("div","evo-stem"),node("span","evo-plus","+"),tile(partner),node("div","evo-stem"));branches.append(branch);}
 if(routes.length)wrap.append(branches,node("div","evo-trunk"));else wrap.append(node("p","muted","아직 발견한 진화 경로가 없어. 힌트로 하나 공개할 수 있어."));
 if(focus)wrap.append(tile(focus,"evo-root"));
 }
 evolutionOpen.addEventListener("click",()=>openEvolution(slots.find(Boolean)||state.discovered[0]));
 $("evolutionClose").addEventListener("click",()=>$("evolutionDialog").close());
 $("evolutionSearch").addEventListener("input",()=>{evolutionPage=0;renderEvolution();});
 $("evolutionPrev").addEventListener("click",()=>{evolutionPage--;renderEvolution();});
 $("evolutionNext").addEventListener("click",()=>{evolutionPage++;renderEvolution();});
 $("evolutionHint").addEventListener("click",()=>$("hint").click());
 $("hint").addEventListener("click",async()=>{
   if(hintBusy)return;
   if(!hintBank){message("힌트 기능을 불러오지 못했어. 새로고침해 줘.");return;}
   hintBusy=true;$("hint").disabled=true;++hintRenderId;
   try{const known=new Set(state.discovered),candidates=evolutionRoutes().filter(([k,id])=>!known.has(id)&&rarity(id).rank!==6&&(!$("evolutionDialog").open||k.split("+").includes(evolutionFocus))).map(([k,id])=>k+"="+id);
     const result=await hintBank.reveal(candidates);hintBadge(result.count);
     if(result.ok){message("💡 새로운 진화 경로 공개! · 남은 힌트 "+result.count+"개",true);try{hintChannel?.postMessage("changed");}catch{}const focus=result.route.split("=")[0].split("+")[0];if(!$("evolutionDialog").open)openEvolution(focus);else{evolutionPage=0;$("evolutionSearch").value="";await renderEvolution();}}
     else message(result.reason==="no-route"?"공개할 새 경로가 없어. 원소를 더 발견해 봐.":"힌트를 모두 사용했어. 매일 자정에 2개씩 충전돼!");
   }catch{hintBadge(null);message("힌트를 저장하지 못했어. 다시 시도해 줘.");}
   finally{hintBusy=false;renderHints();}
 });
 if(hintChannel)hintChannel.onmessage=renderHints;
 root.addEventListener?.("focus",renderHints);
 doc.addEventListener?.("visibilitychange",()=>{if(!doc.hidden)renderHints();});
 root.setInterval?.(renderHints,30000);
 renderHints();
 const periodicOpen=node("button","secondary","주기율표");$("book").after(periodicOpen);
 periodicOpen.addEventListener("click",()=>{const wrap=$("periodicContent"),known=new Set(state.discovered);wrap.replaceChildren();for(const [i,g] of data.groups.entries()){const ids=Object.keys(data.elements).filter(id=>data.elements[id].group===g);if(!ids.length)continue;wrap.append(node("h3","",g+" · "+ids.filter(id=>known.has(id)).length+"/"+ids.length));const grid=node("div","periodic-grid");for(const id of ids){const e=data.elements[id],b=node("button","",known.has(id)?e.icon+" "+e.name:"?");b.disabled=!known.has(id);b.style.borderColor="hsl("+i*40+" 65% 50%)";if(!b.disabled){decorateRarity(b,id);bindEvolutionPress(b,id,()=>{$("periodicDialog").close();choose(id);});}grid.append(b);}wrap.append(grid);}$("periodicDialog").showModal();});
 $("periodicClose").addEventListener("click",()=>$("periodicDialog").close());$("periodicZoom").addEventListener("input",()=>{$("periodicContent").style.setProperty("--cell",$("periodicZoom").value+"px");});
 const worldKey="crel:world:v1",worldDialog=$("worldDialog");let world={supplied:[],age:0,stage:0};
 try{const v=JSON.parse(root.localStorage.getItem(worldKey)||"null");if(v&&Array.isArray(v.supplied)&&Number.isSafeInteger(v.age)&&v.age>=0&&Number.isInteger(v.stage)&&v.stage>=0&&v.stage<12)world=v;}catch{}
 const eras=["태초의 세계","자연 형성","생명 탄생","문명 발전","우주 시대","달 개척 시대","화성 개척 시대","궤도 도시 시대","성간 항해 시대","외계 문명 시대","은하 문명 시대","우주 연합 시대"],requirements=[["earth","water","air"],["life","plant"],["human","house"],["rocket","space"],["moonbase","satellite"],["marsbase","marsCity"],["orbitalCity","orbitalPower"],["deepSpaceShip","interstellarRoute"],["exoplanetCity","alienAlliance"],["galacticCivilization","dysonSwarm"],["cosmicCivilization","cosmicGarden"]],thresholds=[10,30,60,120,180,240,330,450,600,800,1100];
 function worldSave(next){try{root.localStorage.setItem(worldKey,JSON.stringify(next));world=next;return true;}catch{$("worldStatus").textContent="세계 저장 실패 · 다시 시도해 줘.";return false;}}
const worldFeatures=[["water","🌊"],["mountain","⛰️"],["volcano","🌋"],["cloud","☁️"],["rain","🌧️"],["snow","❄️"],["rainbow","🌈"],["tree","🌳"],["forest","🌲"],["flower","🌻"],["plant","🌿"],["animal","🦌"],["bird","🐦"],["fish","🐟"],["human","🧍"],["family","👨‍👩‍👧"],["house","🏠"],["village","🏘️"],["city","🏙️"],["farm","🌾"],["road","🛣️"],["car","🚗"],["train","🚂"],["electricity","⚡"],["lamp","💡"],["factory","🏭"],["windmill","🌬️"],["rocket","🚀"],["satellite","🛰️"],["moon","🌙"]];const worldShapes={"water":"<path d=\"M70 150Q120 120 170 160T280 150L290 230Q180 300 70 230Z\" fill=\"#38a9df\"/>","mountain":"<path d=\"M55 190L100 95 145 190 180 130 215 190Z\" fill=\"#75849b\"/><path d=\"M82 133L100 95 118 133 100 125Z\" fill=\"#fff\"/>","electricity":"<g stroke=\"#f9d65b\" stroke-width=\"3\" fill=\"none\"><path d=\"M-16 16V-18M16 16V-18M-23 -12H-9M9 -12H23M-16 -12Q0 0 16 -12\"/><path d=\"M0 -25L-7 -12H1L-3 0 10 -16H2Z\" fill=\"#ffe16a\"/></g>","family":"<g stroke=\"#24354a\" stroke-width=\"2\"><circle cx=\"-12\" cy=\"-12\" r=\"5\" fill=\"#f4c29a\"/><path d=\"M-18 14V-3Q-12 -8 -6 -3V14\" fill=\"#e7799b\"/><circle cx=\"12\" cy=\"-12\" r=\"5\" fill=\"#f4c29a\"/><path d=\"M6 14V-3Q12 -8 18 -3V14\" fill=\"#5fa9e8\"/><circle cy=\"0\" r=\"4\" fill=\"#f4c29a\"/><path d=\"M-5 16V7Q0 3 5 7V16\" fill=\"#f6d66a\"/></g>","tree":"<path d=\"M-3 15V-5H3V15\" fill=\"#805332\"/><circle cy=\"-10\" r=\"15\" fill=\"#45a85b\"/><circle cx=\"-9\" cy=\"-3\" r=\"9\" fill=\"#68c86a\"/>","house":"<path d=\"M-17 15V-6H17V15Z\" fill=\"#ffe0ad\"/><path d=\"M-23 -5L0 -24 23 -5Z\" fill=\"#d96759\"/><path d=\"M-4 15V3H5V15\" fill=\"#765144\"/>","city":"<g fill=\"#779bd0\" stroke=\"#344e78\"><path d=\"M-24 16V-15H-8V16M-7 16V-28H8V16M9 16V-8H24V16\"/><path d=\"M-20 -8H-12M-20 0H-12M-3 -20H4M-3 -10H4M-3 0H4M13 0H20\" stroke=\"#fff0a1\" stroke-width=\"3\"/></g>","cloud":"<g fill=\"#eaf5ff\"><circle cx=\"-12\" r=\"10\"/><circle cy=\"-7\" r=\"14\"/><circle cx=\"14\" r=\"10\"/><rect x=\"-22\" y=\"0\" width=\"46\" height=\"10\" rx=\"5\"/></g>"};const worldPoints=[[0,0],[-95,-30],[-45,-65],[75,-100],[105,-55],[-105,-85],[0,-110],[-70,10],[-105,30],[-35,35],[-20,-20],[70,35],[95,-30],[0,90],[35,10],[65,65],[-65,65],[-20,75],[25,-55],[-90,80],[0,45],[25,75],[-25,100],[85,5],[45,-15],[95,45],[-65,-25],[125,-125],[-130,-120],[135,-85]];
 function drawWorld(){const discovered=new Set([...state.discovered,...world.supplied]),active=worldFeatures.filter(([id])=>discovered.has(id)),key=active.map(x=>x[0]).join(",")+"|"+world.stage;if($("worldPlanet").dataset.art===key)return;$("worldPlanet").dataset.art=key;
 const green=discovered.has("plant")||discovered.has("tree"),wet=discovered.has("water");
 const layers=worldFeatures.map(([id,emoji],i)=>{if(!discovered.has(id))return "";const [x,y]=worldPoints[i];if(id==="water"||id==="mountain")return worldShapes[id];return '<g transform="translate('+(180+x)+' '+(180+y)+')">'+(worldShapes[id]||'<text text-anchor="middle" dominant-baseline="central" font-size="29">'+emoji+'</text>')+'</g>';}).join("");
 $("worldPlanet").innerHTML='<svg viewBox="0 0 360 360" role="img" aria-label="발견한 원소가 쌓이는 행성"><defs><radialGradient id="crelPlanet"><stop stop-color="'+(green?'#a4d779':'#d8b78c')+'"/><stop offset="1" stop-color="'+(green?'#347d59':'#78614c')+'"/></radialGradient><clipPath id="crelPlanetClip"><circle cx="180" cy="180" r="133"/></clipPath></defs><rect width="360" height="360" rx="18" fill="#101d35"/><g fill="#fff" opacity=".65"><circle cx="25" cy="55" r="2"/><circle cx="310" cy="40" r="2"/><circle cx="330" cy="240" r="2"/><circle cx="45" cy="310" r="2"/></g><circle cx="180" cy="180" r="140" fill="#426c99" opacity=".5"/><circle cx="180" cy="180" r="133" fill="url(#crelPlanet)"/><g clip-path="url(#crelPlanetClip)">'+layers+'</g></svg>'; }
 function worldRender(){const stage=world.stage;drawWorld();$("worldEra").textContent=eras[stage];$("worldAge").textContent=world.age+"년";$("worldSupplied").textContent=world.supplied.filter(id=>data.elements[id]).map(label).join(" · ")||"아직 공급한 원소가 없어";$("worldGoal").textContent=stage===eras.length-1?"우주 연합 시대 도달!": "다음 시대: "+requirements[stage].map(id=>data.elements[id]?label(id):id).join(" + ")+" · "+thresholds[stage]+"년";const select=$("worldSelect"),prev=select.value;select.replaceChildren();for(const id of state.discovered.filter(id=>!world.supplied.includes(id))){const option=node("option","",label(id));option.value=id;select.append(option);}if([...select.options].some(o=>o.value===prev))select.value=prev;$("worldSupply").disabled=!select.options.length;}
 const worldOpen=node("button","secondary","🌍 세계 창조");$("book").after(worldOpen);
 worldOpen.addEventListener("click",()=>{worldRender();worldDialog.showModal();});$("worldClose").addEventListener("click",()=>worldDialog.close());
 $("worldSupply").addEventListener("click",()=>{const id=$("worldSelect").value;if(!state.discovered.includes(id)||world.supplied.includes(id))return;if(worldSave({...world,supplied:[...world.supplied,id]})){$("worldStatus").textContent=label(id)+" 공급 완료";worldRender();}});
 root.setInterval(()=>{if(!worldDialog.open||doc.hidden)return;let next={...world,age:world.age+1};if(next.stage<eras.length-1&&next.age>=thresholds[next.stage]&&requirements[next.stage].every(id=>state.discovered.includes(id)||next.supplied.includes(id)))next.stage++;if(worldSave(next)){if(next.stage!==Number($("worldPlanet").dataset.stage)){$("worldPlanet").dataset.stage=String(next.stage);}worldRender();}},1000);
 $("book").addEventListener("click",()=>{book=!book;renderAll();});
 $("search").addEventListener("input",renderCollection);
 $("sort").addEventListener("change",()=>{if(prefsApi.sorts.includes($("sort").value)){prefs={...prefs,sort:$("sort").value};save();renderCollection();}});
 $("reset").addEventListener("click",()=>{if(!root.confirm("이 게임의 발견 기록과 즐겨찾기를 초기화할까?"))return;if(synth)synth.clear();if(story)story.reset();state=engine.normalize(null);prefs=prefsApi.normalize(null,state);slots=Array(5).fill(null);last=null;book=false;filter="전체";$("search").value="";save(true);message("새로운 세계가 열렸어!");renderAll();});
 if($("settingsOpen")){
   const focus=installSettingsFocus(root);
   $("settingsOpen").addEventListener("click",()=>focus?focus.open():$("settingsDialog").showModal());
   $("settingsClose").addEventListener("click",()=>focus?focus.close():$("settingsDialog").close());
   $("theme").addEventListener("change",()=>{settings.theme=$("theme").value==="light"?"light":"dark";renderSettings();save();});
   $("mockBuy").addEventListener("click",()=>{if(settings.purchased)return;if(!root.confirm("무료 모의 구매를 진행할까? 실제 결제는 발생하지 않아."))return;settings.purchased=true;settings.infinite=true;renderSettings();renderAll();save();});
   $("infinite").addEventListener("change",()=>{settings.infinite=settings.purchased&&$("infinite").checked;renderSettings();renderAll();save();});
 }
 installShortcuts(root);
 renderSettings();renderAll();save();
}
if(typeof module==='object'&&module.exports)module.exports={boot,installShortcuts,installSettingsFocus};else boot(globalThis);
