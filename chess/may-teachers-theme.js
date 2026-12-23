// May 2027 Teacher's Day: cosmetic, device-local, no real rewards or access changes.
export const MAY_START=Date.parse('2027-05-01T00:00:00+09:00');
export const MAY_END=Date.parse('2027-06-01T00:00:00+09:00');
const EARLY='jiho-may-early-member-v1:';
export function mayEarlyMember(user,storage=localStorage){
 const id=user?.id;
 if(typeof id!=='string')return false;
 const local=/^local-(\d{13})-\d+$/.exec(id);
 // The original local account ID already contains its signup timestamp.
 if(local)return Number(local[1])<MAY_START;
 // A GitHub ID does not identify when the player joined this chess lab.
 // Only a verified pre-May local membership observation is eligible.
 if(!/^github-\d+$/.test(id))return false;
 try{return storage.getItem(EARLY+id)==='1';}catch{return false;}
}
export function mayThemeMode(user,{now=Date.now(),admin=false,preview=false,storage=localStorage}={}){
 if(user?.id&&admin&&preview)return 'preview';
 if(Number.isFinite(now)&&now>=MAY_START&&now<MAY_END&&mayEarlyMember(user,storage))return 'season';
 return null;
}
const COPY={
 ko:{title:'스승의 날 · 5월 한정 디자인',thanks:'함께 배우고 성장한 모든 순간에 감사해.',preview:'5월 디자인 미리보기',stop:'미리보기 종료',previewTitle:'스승의 날 · 관리자 미리보기',archive:'이벤트 및 기록'},
 en:{title:"Teacher’s Day · May edition",thanks:'Thank you for every lesson and every move.',preview:'Preview May design',stop:'End preview',previewTitle:"Teacher’s Day · Admin preview",archive:"Events & records"}
};
// Move existing nodes (not clones) at theme transitions. This keeps controls,
// keyboard reading order, event listeners and saved game state intact.
export function applyMayLayout(active, doc=document){
 const shelf=doc.getElementById('mayEventShelf'),dock=doc.getElementById('mayModeDock'),
  toolbar=doc.getElementById('mayBoardToolbar'),bottom=doc.getElementById('mayBoardBottom'),
  anchor=doc.getElementById('mayToolbarAnchor');
 const events=['mayWinterEvent','marchProfile','marchEvent'].map(id=>doc.getElementById(id));
 if(!shelf||!dock||!toolbar||!bottom||!anchor||events.some(e=>!e))return;
 const focused=doc.activeElement,insideEvent=events.some(e=>e.contains(focused));
 const preserveFocus=insideEvent||toolbar.contains(focused);
 if(active){
  shelf.hidden=false;shelf.append(...events);shelf.open=insideEvent;
  bottom.after(toolbar);
 }else{
  dock.before(...events);shelf.hidden=true;shelf.open=false;
  anchor.after(toolbar);
 }
 if(preserveFocus&&focused?.isConnected)focused.focus?.({preventScroll:true});
}
export function initMayTeachersTheme({member,isAdmin,languageFor=()=> 'ko',onChange=()=>{},now=Date.now,storage=localStorage}){
 const root=document.documentElement,button=document.getElementById('mayTeachersPreview'),banner=document.getElementById('mayTeachersBanner'),
  title=document.getElementById('mayTeachersTitle'),thanks=document.getElementById('mayTeachersThanks'),exit=document.getElementById('mayTeachersExit');
 if(!button||!banner||!title||!thanks||!exit)return null;
 let previewId=null,previous=null,timer=null,stopped=false;
 const admin=()=>!!member()?.id&&isAdmin()===true;
 function render(){
  if(stopped)return null;
  const user=member(),allowed=admin();
  // Leaving admin mode or changing account must immediately drop preview.
  if(!allowed||previewId!==user?.id)previewId=null;
  const mode=mayThemeMode(user,{now:now(),admin:allowed,preview:!!previewId,storage});
  const copy=COPY[languageFor(user?.id)==='ko'?'ko':'en'];
  button.hidden=!allowed;button.textContent=previewId?copy.stop:copy.preview;
  button.setAttribute('aria-pressed',String(!!previewId));
  banner.hidden=!mode;exit.hidden=mode!=='preview';
  title.textContent=mode==='preview'?copy.previewTitle:copy.title;thanks.textContent=copy.thanks;exit.textContent=copy.stop;
  const summary=document.getElementById('mayEventSummary');if(summary)summary.textContent=copy.archive;
  if(mode)root.dataset.mayTeachersTheme=mode;else delete root.dataset.mayTeachersTheme;
  // Do not redraw/reset a game just because the timer checked a date.
  if(mode!==previous){if(!!mode!==!!previous)applyMayLayout(!!mode);previous=mode;onChange(mode);}
  clearTimeout(timer);
  const time=now(),boundary=time<MAY_START?MAY_START:time<MAY_END?MAY_END:Infinity;
  timer=setTimeout(render,Math.max(1,Math.min(60000,boundary-time)));
  return mode;
 }
 function toggle(){
  if(!admin())return false;
  const id=member().id;previewId=previewId===id?null:id;render();return true;
 }
 function end(){previewId=null;render();}
 button.onclick=toggle;exit.onclick=end;
 for(const name of ['jiho-account-change','jiho-language-changed','storage','focus'])window.addEventListener(name,render);
 document.addEventListener('visibilitychange',render);
 render();
 return {render,toggle,end,destroy(){stopped=true;clearTimeout(timer);for(const name of ['jiho-account-change','jiho-language-changed','storage','focus'])window.removeEventListener(name,render);document.removeEventListener('visibilitychange',render);delete root.dataset.mayTeachersTheme;if(previous)applyMayLayout(false);banner.hidden=true;button.hidden=true;exit.hidden=true;}};
}
