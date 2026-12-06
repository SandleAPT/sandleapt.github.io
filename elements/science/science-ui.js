/* CREL science mode interface */
function bootScience(root){
 const doc=root.document,$=id=>doc.getElementById(id),{elements,compounds,scienceCore}=root.CrelScience,core=scienceCore(elements,compounds),key="crel:science:v1";
 let progress=core.normalize(null),atoms={},current=null,answered=false,selected=elements[0],tab="table",busy=false;
 const bySymbol=new Map(elements.map(e=>[e.symbol,e]));
 function read(){try{return core.normalize(JSON.parse(root.localStorage.getItem(key)||"null"));}catch{return core.normalize(null);}}
 progress=read();
 async function award(delta){const run=()=>{progress=core.merge(core.merge(read(),progress),delta);try{root.localStorage.setItem(key,JSON.stringify(progress));}catch{$("saveNote").textContent="저장 공간을 사용할 수 없어. 현재 탭에서만 기록이 유지돼.";}return progress;};try{if(root.navigator?.locks?.request)await root.navigator.locks.request(key,run);else run();}catch{run();}renderProgress();paintTable();renderCompoundBook();}
 function el(tag,text,cls){const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
 function renderProgress(){$("masterCount").textContent=progress.mastered.length+" / 118";$("formulaCount").textContent=progress.formulas.length+" / "+compounds.length;$("masterBar").value=progress.mastered.length;}
 function paintTable(){const known=new Set(progress.mastered);for(const b of $("periodicGrid").querySelectorAll("[data-n]")){b.dataset.mastered=String(known.has(Number(b.dataset.n)));b.setAttribute("aria-label",b.dataset.label+(known.has(Number(b.dataset.n))?", 암기 완료":""));}}
 function showDetail(e){selected=e;$("elementDetail").replaceChildren(el("strong",e.n+" · "+e.symbol+" · "+e.name),el("span",e.period+"주기"+(e.group===null?" · "+(e.period===6?"란타넘족":"악티늄족"):" · "+e.group+"족")));$("tableToFormula").textContent=e.symbol+" 원자 조합에 추가";}
 function renderTable(){
  const grid=$("periodicGrid");for(const e of elements){const b=el("button",undefined,"atom-tile");b.type="button";b.dataset.n=e.n;b.dataset.kind=e.kind;b.dataset.label=e.n+"번 "+e.symbol+" "+e.name;b.style.gridRow=String(e.row);b.style.gridColumn=String(e.col);b.append(el("small",String(e.n)),el("strong",e.symbol),el("span",e.name));b.addEventListener("click",()=>showDetail(e));grid.append(b);}
  for(const [row,label] of [[6,"57–71"],[7,"89–103"]]){const marker=el("span",label,"series-marker");marker.style.gridRow=String(row);marker.style.gridColumn="3";grid.append(marker);}
  paintTable();showDetail(selected);
 }
 function switchTab(next){tab=next;for(const name of ["table","formula","quiz"]){$(name+"Pane").hidden=name!==tab;$(name+"Tab").setAttribute("aria-pressed",String(name===tab));}if(tab==="quiz"&&!current)newQuestion();}
 function renderAtoms(){
  const wrap=$("atomSelection");wrap.replaceChildren();
  for(const [s,n] of Object.entries(atoms)){const row=el("div",undefined,"atom-count");row.append(el("strong",s+" × "+n));for(const d of [-1,1]){const b=el("button",d===1?"+":"−","small-btn");b.type="button";b.setAttribute("aria-label",s+(d===1?" 한 개 추가":" 한 개 제거"));b.addEventListener("click",()=>{atoms=core.change(atoms,s,d);renderAtoms();});row.append(b);}wrap.append(row);}
  if(!Object.keys(atoms).length)wrap.append(el("p","원자 종류를 선택하고 개수를 늘려 보자.","muted"));
  $("checkFormula").disabled=!Object.keys(atoms).length||busy;
 }
 function renderTarget(){const c=compounds[Number($("formulaTarget").value)||0];$("targetName").textContent=c.name;$("targetHelp").textContent="화학식 "+c.formula+"의 원자 수(또는 원소 비율)를 맞춰 봐."; }
 function renderCompoundBook(){const known=new Set(progress.formulas),book=$("formulaBook");book.replaceChildren();for(const c of compounds)book.append(el("li",(known.has(c.formula)?"✓ ":"○ ")+c.formula+" · "+c.name));}
 async function checkFormula(){if(busy)return;const target=compounds[Number($("formulaTarget").value)||0],match=core.match(atoms);if(match?.formula!==target.formula){$("formulaFeedback").textContent=match?"이 조합은 "+match.formula+" ("+match.name+")야. 지금 목표와 달라.":"아직 맞지 않아. 아래 첨자가 원자의 개수 또는 비율을 나타내는지 살펴봐.";return;}busy=true;renderAtoms();$("formulaFeedback").textContent="정답! "+target.formula+" · "+target.name+" — "+target.fact;await award({formulas:[target.formula]});busy=false;renderAtoms();}
 function newQuestion(){answered=false;current=core.question(progress,$("quizRange").value,$("quizKind").value);const {target,type,options}=current;$("quizQuestion").textContent=type==="symbol"?target.name+"의 원소 기호는?":type==="name"?target.symbol+"의 원소 이름은?":target.symbol+" ("+target.name+")의 원자번호는?";$("quizFeedback").textContent="";$("quizNext").disabled=true;const wrap=$("quizAnswers");wrap.replaceChildren();for(const e of options){const b=el("button",type==="symbol"?e.symbol:type==="name"?e.name:String(e.n),"answer-btn");b.type="button";b.addEventListener("click",async()=>{if(answered)return;answered=true;for(const x of wrap.children)x.disabled=true;const right=e.n===target.n;b.dataset.correct=String(right);$("quizFeedback").textContent=(right?"정답! ":"아쉬워! 정답은 ")+target.n+"번 · "+target.symbol+" · "+target.name;if(right)await award({mastered:[target.n]});$("quizNext").disabled=false;});wrap.append(b);}}
 for(const name of ["table","formula","quiz"])$(name+"Tab").addEventListener("click",()=>switchTab(name));
 for(const e of elements){const opt=el("option",e.symbol+" · "+e.name);opt.value=e.symbol;$("atomType").append(opt);}
 for(const [i,c] of compounds.entries()){const opt=el("option",c.name+" ("+c.formula+")");opt.value=String(i);$("formulaTarget").append(opt);}
 $("addAtom").addEventListener("click",()=>{atoms=core.change(atoms,$("atomType").value,1);renderAtoms();});
 $("tableToFormula").addEventListener("click",()=>{atoms=core.change(atoms,selected.symbol,1);$("atomType").value=selected.symbol;switchTab("formula");renderAtoms();});
 $("clearAtoms").addEventListener("click",()=>{atoms={};$("formulaFeedback").textContent="";renderAtoms();});
 $("formulaTarget").addEventListener("change",()=>{atoms={};$("formulaFeedback").textContent="";renderAtoms();renderTarget();});
 $("checkFormula").addEventListener("click",checkFormula);$("quizNext").addEventListener("click",newQuestion);$("quizRange").addEventListener("change",newQuestion);$("quizKind").addEventListener("change",newQuestion);
 root.addEventListener?.("storage",e=>{if(e.key===key){progress=core.merge(progress,read());renderProgress();paintTable();renderCompoundBook();}});
 try{const raw=JSON.parse(root.localStorage.getItem("element-atlas:save:v1")||"null");doc.documentElement.dataset.theme=raw?.theme==="light"?"light":"dark";}catch{}
 renderTable();renderProgress();renderTarget();renderAtoms();renderCompoundBook();switchTab("table");
}
bootScience(globalThis);
