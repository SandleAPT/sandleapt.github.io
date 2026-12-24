/* Inventory is a view of existing player state, never a second inventory or save. */
globalThis.OPTInventory=(()=>{
 const categories=[["all","전체"],["materials","재료"],["equipment","장비"],["quest","탐험"],["misc","기타"]];
 const materials=[
  ["wood","🪵","나무","배, 도구 및 시설을 만드는 재료."],["stone","🪨","돌","곡괭이와 시설을 만드는 재료."],["berry","🍓","열매","먹으면 HP가 최대 20 회복돼."],
  ["coal","⚫","석탄","용광로에서 사용하는 연료."],["copper","🟠","구리 광석","용광로에서 구리 주괴로 제련."],["ingots","🟧","구리 주괴","구리 도구와 검 제작 재료."],
  ["iron","🪨","철 광석","용광로에서 철 주괴로 제련."],["ironIngots","⬜","철 주괴","철 도구 및 시설 제작 재료."],["gold","🟡","금 광석","가마솥에서 액체 금으로 녹일 수 있어."],["liquidGold","🟨","액체 금","바다에서 식히면 금 주괴가 돼."],
  ["goldFragments","✨","금조각","작업대에서 2개를 합쳐 금 주괴 1개 제작."],["goldIngots","🟨","금 주괴","금 곡괭이와 복합용광로 제작 재료."],
  ["amethyst","🔮","자수정","작업대에서 가공할 수 있어."],["amethystFragments","🟣","자수정 조각","5개를 합쳐 자수정 1개 제작. 다이아몬드 제련 재료."],["diamondFragments","🔹","다이아몬드 조각","복합용광로에서 다이아몬드로 제련."],["diamonds","💎","다이아몬드","복합용광로로 제련한 희귀 보석."]
 ];
 function items(p,{swords=[],eggs=[]}={}){
  const list=[],add=(id,category,icon,name,count,description,status="",action=null)=>{
   if(Number.isFinite(count)&&count>0)list.push({id,category,icon,name,count,description,status,action});
  };
  for(const [id,icon,name,description] of materials)add(id,"materials",icon,name,p[id],description,"",id==="berry"?{id:"eat",label:"열매 먹기",disabled:p.hp>=100}:null);
  const eq=(id,icon,name,owned,description,status="",action=null)=>add(id,"equipment",icon,name,owned?1:0,description,status,action);
  eq("boat","🛶","배",p.boat,"바다에 진입하면 자동으로 탑승해.","보유");
  const gold=p.goldDurability>0,activeGold=gold&&p.goldEquipped===true;
  const base=p.ironPickaxe?"철":p.copperPickaxe?"구리":p.pickaxe?"돌":null;
  if(base)eq("basePick","⛏️",base+" 곡괭이",true,"현재 보유한 일반 곡괭이.",activeGold?"보관 중":"장착 중",activeGold?{id:"goldToggle",label:"철 곡괭이 장착",disabled:false}:null);
  eq("goldPick","⛏️","금 곡괭이",gold,"광석 채굴 시 내구도가 감소해. 내구도 "+p.goldDurability+"/30.",activeGold?"장착 중":"보관 중",gold?{id:"goldToggle",label:activeGold?"철 곡괭이로 교체":"금 곡괭이 장착",disabled:false}:null);
  const sword=swords[p.swordTier];if(sword)eq("sword","⚔️",sword.name,true,"공격력 "+sword.damage+". 가장 높은 단계의 검이 자동 장착돼.","장착 중");
  eq("suit","🤿","잠수복",p.suit,"바다에서 잠수 버튼을 눌러 사용해.",p.diving?"사용 중":"보유");
  for(const [id,icon,name] of [["bench","🛠️","작업대"],["furnace","🔥","용광로"],["cauldron","🥘","가마솥"],["composite","💠","복합용광로"]]){
   const placed=!!p.facilities?.[id];eq(id,icon,name,p[id]||placed,placed?"월드에 설치되어 있어. 가까이에서 사용하거나 회수할 수 있어.":"시설 / 제작 메뉴에서 설치할 수 있어.",placed?"설치됨":"가방에 보관");
  }
  for(const [id,icon,name] of [["fleet","🟡","플릿 크리스탈"],["lital","🔷","라이털 크리스탈"],["greply","🟢","그레플리 크리스탈"],["ubol","🟣","유볼 크리스탈"]])add("crystal-"+id,"quest",icon,name,p.crystals?.[id]?1:0,"섬의 제단에서 획득한 크리스탈.");
  add("ironMap","quest","🗺️","철철섬 지도",p.ironMap?1:0,"철철섬의 위치를 알려 주는 지도.");
  for(const e of eggs)add("egg-"+e.id,"quest",e.glyph,e.name,p.chessEggs?.[e.id]?1:0,"JIHO CHESS LAB 숨겨진 수집품.");
  for(const [id,icon,name,desc] of [["herb","🌿","야생 약초","사용하면 HP 10 회복."],["shell","🐚","조개껍데기","모래사장에서 모은 조개 장식 재료."],["bandage","🩹","응급 붕대","사용하면 HP 35 회복."],["lantern","🏮","랜턴","밤과 동굴에서 주변을 밝혀 줘."],["charm","📿","조개 장식","탐험 기념품. 능력치 효과는 없어."]]){
   const action=id==="herb"?{id:"useHerb",label:"약초 사용",disabled:p.hp>=100}:id==="bandage"?{id:"useBandage",label:"붕대 사용",disabled:p.hp>=100}:id==="lantern"?{id:"toggleLantern",label:p.misc?.lanternOn?"랜턴 끄기":"랜턴 켜기",disabled:false}:null;
   add("misc-"+id,"misc",icon,name,p.misc?.[id],desc,id==="lantern"?(p.misc?.lanternOn?"켜짐":"꺼짐"):"",action);
  }
  return list;
 }
 function filter(list,category){return category==="all"?list:list.filter(i=>i.category===category);}
 function bind({grid,tabs,summary,empty,detailName,detailStatus,detailText,use,invoke,document:doc=globalThis.document}){
  let list=[],category="all",selected=null,enabled=false,signature="",buttons=new Map();
  function detail(){
   const visible=filter(list,category);
   if(!visible.some(i=>i.id===selected))selected=visible[0]?.id??null;
   const item=visible.find(i=>i.id===selected);
   for(const [id,b] of buttons)b.setAttribute("aria-pressed",String(id===selected));
   detailName.textContent=item?item.icon+" "+item.name:"아이템 없음";
   detailStatus.textContent=item?[item.count+"개",item.status].filter(Boolean).join(" · "):"";
   detailText.textContent=item?item.description:"이 분류에서 획득한 아이템이 여기에 표시돼.";
   use.hidden=!item?.action;use.disabled=!enabled||!item?.action||!!item?.action.disabled;
   use.textContent=item?.action?.label||"사용";
  }
  function render(){
   const visible=filter(list,category);grid.replaceChildren();buttons=new Map();
   empty.hidden=visible.length!==0;
   for(const item of visible){
    const b=doc.createElement("button");b.type="button";b.className="invSlot";b.dataset.item=item.id;
    const glyph=doc.createElement("span");glyph.className="invGlyph";glyph.textContent=item.icon;glyph.setAttribute("aria-hidden","true");
    const name=doc.createElement("span");name.className="invName";name.textContent=item.name;
    const count=doc.createElement("span");count.className="invCount";count.textContent=item.count.toLocaleString("ko-KR");
    b.setAttribute("aria-label",item.name+" "+item.count+"개"+(item.status?" · "+item.status:""));
    b.append(glyph,name,count);b.addEventListener("click",()=>{selected=item.id;detail();});grid.append(b);buttons.set(item.id,b);
   }
   detail();
  }
  for(const tab of tabs){tab.addEventListener("click",()=>{category=tab.dataset.category;selected=null;for(const t of tabs)t.setAttribute("aria-pressed",String(t===tab));render();grid.scrollTop=0;});}
  use.addEventListener("click",()=>{const a=list.find(i=>i.id===selected)?.action;if(enabled&&a&&!a.disabled)invoke(a.id);});
  function update(next,canUse){
   enabled=!!canUse;const nextSignature=JSON.stringify(next);
   if(nextSignature!==signature){signature=nextSignature;list=next;summary.textContent="보유 아이템 "+list.length+"종";render();}
   else detail();
  }
  function reset(){category="all";selected=null;for(const t of tabs)t.setAttribute("aria-pressed",String(t.dataset.category==="all"));render();grid.scrollTop=0;}
  return {update,reset};
 }
 // Keep the native modal open during the exit animation, preserving input gating.
 function motion(dialog,{reduced=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches,delay=180,setTimer=setTimeout,clearTimer=clearTimeout}={}){
  let timer=null,closing=false;
  function reset(){if(timer!==null)clearTimer(timer);timer=null;closing=false;dialog.classList.remove("inv-closing");}
  function finish(){reset();if(dialog.open)dialog.close();}
  dialog.addEventListener("close",()=>{if(!dialog.open)reset();});
  dialog.addEventListener("animationend",e=>{if(closing&&e.target===dialog&&e.animationName==="invOut")finish();});
  return {
   open(){if(dialog.open)return false;reset();dialog.showModal();return true;},
   close(immediate=false){if(!dialog.open)return false;if(immediate||reduced()){finish();return true;}if(closing)return false;closing=true;dialog.classList.add("inv-closing");timer=setTimer(finish,delay+40);return true;},
   get closing(){return closing;}
  };
 }
 return {categories,items,filter,bind,motion};
})();
