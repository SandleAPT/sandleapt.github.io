(function(){
"use strict";
const $=id=>document.getElementById(id), view=$("view"), status=$("status"), crumb=$("crumb");
let store,folder=null,mode="library",editor=null,reading=null,saveTimer=null;
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(text,fn,cls)=>{const b=node("button",cls,text);b.type="button";b.addEventListener("click",fn);return b;};
const append=(n,...children)=>{for(const c of children)n.append(c);return n;};
const announce=(msg,error=false)=>{status.textContent=msg;status.classList.toggle("error",error);};
const guard=fn=>{try{return fn();}catch(e){announce(e.message||"저장하지 못했어요.",true);return null;}};
const findFolder=(data,id)=>data.folders.find(f=>f.id===id);
const date=x=>new Date(x).toLocaleDateString("ko-KR");
function dialog(title,label,value,options,onConfirm){
 const d=node("dialog"),form=node("form"),h=node("h2","",title),l=node("label","",label),input=node(options?"select":"input");input.id="dialog-value";l.htmlFor=input.id;
 if(options){for(const option of options){const o=node("option","",option.label);o.value=option.value;input.append(o);}input.value=value;}
 else {input.value=value;input.maxLength=300;input.required=true;}
 const actions=node("div","dialog-actions"),cancel=button("취소",()=>d.close()),ok=node("button","primary","확인");ok.type="submit";
 append(actions,cancel,ok);append(form,h,l,input,actions);d.append(form);document.body.append(d);
 form.addEventListener("submit",e=>{e.preventDefault();if(!options&&!input.value.trim())return;try{onConfirm(input.value);d.close();}catch(err){announce(err.message,true);let p=d.querySelector(".error");if(!p){p=node("p","error");form.insertBefore(p,actions);}p.textContent=err.message;}});
 d.addEventListener("close",()=>d.remove());d.showModal();input.focus();if(!options)input.select();
}
function canLeave(){return !editor||!editor.dirty||flush();}
function nav(next,id=null){if(!canLeave())return;clearTimeout(saveTimer);editor=null;reading=null;mode=next;if(next==="library")folder=id;else if(next==="read")reading=id;render();}
function renderCrumb(data){
 crumb.replaceChildren();crumb.append(button("내 라이브러리",()=>nav("library",null)));
 if(mode==="published"){crumb.append(node("span","","/ 공개 작품"));return;}
 const path=[];let p=folder;while(p!==null){const f=findFolder(data,p);if(!f)break;path.unshift(f);p=f.parent;}
 for(const f of path){crumb.append(node("span","","/"),button(f.name,()=>nav("library",f.id)));}
 if(mode==="editor")crumb.append(node("span","","/ 집필"));if(mode==="read")crumb.append(node("span","","/ 읽기"));
}
function section(name,count){const n=node("div","section-title");return append(n,node("h2","",name),node("span","count",count+"개"));}
function optionsFor(data,exclude){
 const opts=[{value:"",label:"내 라이브러리"}];
 function walk(parent,depth){for(const f of data.folders.filter(x=>x.parent===parent)){if(f.id===exclude)continue;opts.push({value:f.id,label:"　".repeat(depth)+f.name});walk(f.id,depth+1);}}
 walk(null,0);return opts;
}
function folderCard(data,f){
 const card=node("article","folder"),open=button("",()=>nav("library",f.id),"folder-open");
 append(open,node("span","folder-icon","▰"),node("span","folder-name",f.name),node("span","meta",data.docs.filter(d=>d.folder===f.id).length+"개 원고 · "+data.folders.filter(x=>x.parent===f.id).length+"개 폴더"));
 const actions=node("div","card-actions");
 append(actions,button("이름 변경",()=>dialog("폴더 이름 변경","폴더 이름",f.name,null,v=>{store.renameFolder(f.id,v);render();announce("폴더 이름을 변경했어요.");})),button("이동",()=>dialog("폴더 이동","대상 폴더",f.parent||"",optionsFor(data,f.id),v=>{store.moveFolder(f.id,v||null);render();announce("폴더를 옮겼어요.");})),button("삭제",()=>{if(confirm("빈 폴더를 삭제할까요?"))guard(()=>{store.removeFolder(f.id);render();announce("폴더를 삭제했어요.");});},"danger"));
 return append(card,open,actions);
}
function docCard(data,d){
 const card=node("article","doc"),open=button("",()=>nav("read",d.id),"doc-open");
 append(open,node("div","page-preview",d.body||"아직 작성한 내용이 없어요."),node("span","doc-name",d.title),node("span","meta",date(d.updated)+" · "+d.body.length.toLocaleString()+"자"));
 const actions=node("div","card-actions");
 append(actions,button("편집",()=>openEditor(d.id)),button("이동",()=>dialog("원고 이동","대상 폴더",d.folder||"",optionsFor(data),v=>{store.moveDoc(d.id,v||null);render();announce("원고를 옮겼어요.");})),button("삭제",()=>{if(confirm("이 글을 삭제할까요? 삭제하면 백업 없이는 복구할 수 없어요."))guard(()=>{store.removeDoc(d.id);render();announce("원고를 삭제했어요.");});},"danger"));
 return append(card,open,actions);
}
function newDoc(){guard(()=>{const d=store.addDoc(folder);openEditor(d.id);});}
function showLibrary(data){
 const f=findFolder(data,folder),folders=data.folders.filter(x=>x.parent===folder),docs=data.docs.filter(d=>d.folder===folder);
 const hero=node("div","hero"),intro=node("div"),tools=node("div","toolbar");
 append(intro,node("h1","",f?f.name:"나의 라이브러리"),node("p","",f?"이 폴더의 원고를 읽거나 이어서 써 봐.":"오늘은 어떤 이야기를 써 볼까?"));
 append(tools,button("+ 새 폴더",()=>dialog("새 폴더","폴더 이름","",null,v=>{store.addFolder(folder,v);render();announce("폴더를 만들었어요.");})),button("+ 새 글",newDoc,"primary"));append(hero,intro,tools);view.append(hero);
 view.append(section("폴더",folders.length));if(folders.length){const grid=node("div","grid");for(const item of folders)grid.append(folderCard(data,item));view.append(grid);}else view.append(node("div","empty","아직 하위 폴더가 없어요."));
 view.append(section("원고",docs.length));if(docs.length){const grid=node("div","grid");for(const item of docs)grid.append(docCard(data,item));view.append(grid);}else view.append(node("div","empty",folder==="ghost"?"이전 원고 전문을 아직 찾지 못했어요. 찾으면 여기에 넣을 수 있어.":"새 글을 만들어 첫 문장을 써 봐."));
}
function showPublished(){
 const hero=node("div","hero"),intro=node("div");append(intro,node("h1","","공개 작품"),node("p","","GitHub에 게시된 원본은 개인 서재에서 편집해도 바뀌지 않아."));hero.append(intro);view.append(hero);
 const grid=node("div","grid");
 for(const [name,sub,desc,url] of [["죽음의 수레바퀴","연재 중 · 1~3화","새해의 밤, 크로스에게 들려온 정체불명의 목소리.","wheel/"],["귀신의 혼돈","1~9화 집필 기록","원고를 확보한 뒤 공개 작품에 추가할 예정이야.",null]]){const c=node("article","pub"),cover=node("div","cover"+(url?"":" ghost")),content=node("div","pub-content");append(cover,node("small","",sub),node("h2","",name));content.append(node("p","",desc));if(url){const a=node("a","","읽기");a.href=url;content.append(a);}append(c,cover,content);grid.append(c);}view.append(grid);
}
function openEditor(id){if(!canLeave())return;guard(()=>{const d=store.read().docs.find(x=>x.id===id);if(!d)throw Error("글을 찾을 수 없어요.");editor={id:d.id,rev:d.rev,title:d.title,body:d.body,dirty:false,folder:d.folder};folder=d.folder;mode="editor";render();});}
function flush(){clearTimeout(saveTimer);if(!editor||!editor.dirty)return true;try{const d=store.saveDoc(editor.id,editor.rev,editor.title,editor.body);editor.rev=d.rev;editor.dirty=false;announce("저장 완료");return true;}catch(e){announce(e.message+" · 새 원고로 저장 버튼을 이용해 주세요.",true);return false;}}
function schedule(){editor.dirty=true;announce("저장 중…");clearTimeout(saveTimer);saveTimer=setTimeout(flush,450);}
function copyEditor(){guard(()=>{const d=store.addDoc(editor.folder,editor.title.trim()||"제목 없는 글",editor.body);editor.dirty=false;openEditor(d.id);announce("새 원고로 저장했어요.");});}
function showEditor(){
 const wrapper=node("div","editor"),top=node("div","editor-top"),left=node("div","actions"),right=node("div","actions");
 append(left,button("← 목록",()=>nav("library",folder)),button("읽기",()=>nav("read",editor.id)));append(right,button("새 원고로 저장",copyEditor),button("저장",()=>{if(flush())announce("저장 완료");},"primary"));append(top,left,right);
 const paper=node("div","editor-paper"),titleLabel=node("label","","제목");titleLabel.htmlFor="titleInput";const t=node("input","title-input");t.id="titleInput";t.placeholder="제목 없는 글";t.maxLength=300;t.value=editor.title;
 const bodyLabel=node("label","","본문");bodyLabel.htmlFor="bodyInput";const b=node("textarea","body-input");b.id="bodyInput";b.placeholder="첫 문장을 써 내려가 보자.";b.value=editor.body;b.spellcheck=false;
 const count=node("span","",b.value.length.toLocaleString()+"자"),foot=node("div","editor-foot");append(foot,node("span","","자동 저장 · 이 기기에만 보관"),count);append(paper,titleLabel,t,bodyLabel,b,foot);
 t.addEventListener("input",()=>{editor.title=t.value;schedule();});b.addEventListener("input",()=>{editor.body=b.value;count.textContent=b.value.length.toLocaleString()+"자";schedule();});append(wrapper,top,paper);view.append(wrapper);
}
function showRead(data){
 const d=data.docs.find(x=>x.id===reading);if(!d){nav("library",folder);return;}
 folder=d.folder;const wrapper=node("div","editor"),top=node("div","editor-top"),actions=node("div","actions");append(actions,button("← 목록",()=>nav("library",folder)),button("편집",()=>openEditor(d.id),"primary"));append(top,actions,node("span","meta",date(d.updated)+" · "+d.body.length.toLocaleString()+"자"));
 const paper=node("article","reading-paper");paper.append(node("h1","",d.title));if(!d.body)paper.append(node("p","meta","아직 작성한 내용이 없어요."));else for(const line of d.body.split(/\n\s*\n/)){paper.append(line.trim()==="***"?node("hr"):node("p","",line));}append(wrapper,top,paper);view.append(wrapper);
}
function render(){guard(()=>{const data=store.read();if(folder!==null&&!findFolder(data,folder)&&mode==="library")folder=null;view.replaceChildren();$("libraryBtn").classList.toggle("active",mode!=="published");$("publishedBtn").classList.toggle("active",mode==="published");if(mode==="editor")showEditor();else if(mode==="read")showRead(data);else if(mode==="published")showPublished();else showLibrary(data);renderCrumb(data);});}
$("libraryBtn").onclick=()=>nav("library",null);$("publishedBtn").onclick=()=>nav("published");
$("exportBtn").onclick=()=>{if(!canLeave())return;guard(()=>{const blob=new Blob([JSON.stringify(store.read(),null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download="novel-library-"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);announce("백업 파일을 만들었어요.");});};
$("importBtn").onclick=()=>{if(canLeave())$("importFile").click();};
$("importFile").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{const raw=await f.text();if(!canLeave())return;const imported=store.mergeBackup(raw);nav("library",imported.id);announce("백업을 새 폴더로 가져왔어요. 기존 글은 그대로예요.");}catch(err){announce("가져오기 실패: "+err.message,true);}});
window.addEventListener("storage",e=>{if(e.key===NovelStore.KEY){if(mode==="editor"){announce("다른 탭에서 글이 변경되었어요. 저장 상태를 확인해 주세요.");}else render();}});
window.addEventListener("beforeunload",e=>{if(editor&&editor.dirty&&!flush()){e.preventDefault();e.returnValue="";}});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&editor&&editor.dirty)flush();});
try{store=NovelStore.create(localStorage,NovelSeed);store.init();render();announce("이 기기에 자동 저장");}catch(e){announce("저장소를 열 수 없어요. 기존 자료는 덮어쓰지 않았어요.",true);view.append(node("p","empty","브라우저 저장 공간을 확인한 뒤 다시 열어 주세요."));}
})();