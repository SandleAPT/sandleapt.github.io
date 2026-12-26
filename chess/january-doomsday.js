// January 2027 seasonal appearance. This module writes no storage, and never
// starts, stops, resets or modifies a chess game.
export const JANUARY_DOOMSDAY_START=Date.parse('2027-01-01T00:00:00+09:00');
export const JANUARY_DOOMSDAY_END=Date.parse('2027-02-01T00:00:00+09:00');
export function januaryDoomsdayMode(now=Date.now(),preview=false){
 if(!Number.isFinite(now))return null;
 if(now>=JANUARY_DOOMSDAY_START&&now<JANUARY_DOOMSDAY_END)return 'season';
 // Pre-release preview is cosmetic and never grants an entitlement.
 return preview&&now<JANUARY_DOOMSDAY_START?'preview':null;
}
const copy={
 ko:{preview:'1월 디자인 미리보기',exit:'미리보기 종료',season:'2027년 1월 한정 테마',previewLabel:'2027년 1월 관리자 미리보기'},
 en:{preview:'Preview January design',exit:'End preview',season:'January 2027 seasonal theme',previewLabel:'January 2027 admin preview'},
 es:{preview:'Vista previa de enero',exit:'Salir de la vista previa',season:'Tema de enero de 2027',previewLabel:'Vista previa de enero de 2027'},
 ja:{preview:'1月デザインのプレビュー',exit:'プレビュー終了',season:'2027年1月限定テーマ',previewLabel:'2027年1月管理者プレビュー'},
 de:{preview:'Januar-Design ansehen',exit:'Vorschau beenden',season:'Saison-Design Januar 2027',previewLabel:'Admin-Vorschau Januar 2027'}
};
export function initJanuaryDoomsdayTheme({
 member=()=>null,isAdmin=()=>false,languageFor=()=> 'ko',now=Date.now,
 doc=document,win=window,setTimer=setTimeout,clearTimer=clearTimeout
}={}){
 const root=doc.documentElement,button=doc.getElementById('januaryDoomsdayPreview'),
  banner=doc.getElementById('januaryDoomsdayBanner'),status=doc.getElementById('januaryDoomsdayStatus');
 let previewId=null,timer=null,stopped=false;
 const events=['jiho-account-change','jiho-language-changed','storage','focus'];
 function eligible(user,time){return !!user?.id&&isAdmin()===true&&time<JANUARY_DOOMSDAY_START;}
 function render(){
  if(stopped)return null;
  const user=member(),time=now(),allowed=eligible(user,time);
  if(!allowed||previewId!==user?.id)previewId=null;
  const mode=januaryDoomsdayMode(time,!!previewId),words=copy[languageFor(user?.id)]||copy.ko;
  if(mode)root.dataset.januaryDoomsday=mode;else delete root.dataset.januaryDoomsday;
  if(button){button.hidden=!allowed;button.textContent=previewId?words.exit:words.preview;button.setAttribute('aria-pressed',String(!!previewId));}
  if(banner)banner.hidden=!mode;
  if(status)status.textContent=mode==='preview'?words.previewLabel:words.season;
  clearTimer(timer);
  // Boundaries are in Korea time regardless of the device locale.
  const boundary=time<JANUARY_DOOMSDAY_START?JANUARY_DOOMSDAY_START:time<JANUARY_DOOMSDAY_END?JANUARY_DOOMSDAY_END:Infinity;
  timer=setTimer(render,Math.max(1,Math.min(60000,boundary-time)));
  return mode;
 }
 function toggle(){
  const user=member();if(!eligible(user,now()))return false;
  previewId=previewId===user.id?null:user.id;render();return true;
 }
 if(button)button.onclick=toggle;
 for(const event of events)win.addEventListener(event,render);
 doc.addEventListener('visibilitychange',render);
 render();
 return {render,toggle,destroy(){
  stopped=true;clearTimer(timer);for(const event of events)win.removeEventListener(event,render);
  doc.removeEventListener('visibilitychange',render);delete root.dataset.januaryDoomsday;
  if(button){button.hidden=true;button.onclick=null;}if(banner)banner.hidden=true;
 }};
}
