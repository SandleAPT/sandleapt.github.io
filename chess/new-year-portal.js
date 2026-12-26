// One-night cosmetic portal. All times are Korean Standard Time.
// Countdown is derived from the current clock each tick, not a decrementing
// counter, so a suspended tab never loses or gains seconds.
export const PORTAL_START=Date.parse('2026-12-31T00:00:00+09:00');
export const NEW_YEAR=Date.parse('2027-01-01T00:00:00+09:00');
export function portalMode(now=Date.now(),preview=false){
 if(!Number.isFinite(now))return null;
 if(now>=PORTAL_START&&now<NEW_YEAR)return 'night';
 return preview&&now<PORTAL_START?'preview':null;
}
export function remainingToNewYear(now=Date.now()){
 const total=Number.isFinite(now)?Math.max(0,Math.ceil((NEW_YEAR-now)/1000)):0;
 return {hours:String(Math.floor(total/3600)).padStart(2,'0'),minutes:String(Math.floor(total/60)%60).padStart(2,'0'),seconds:String(total%60).padStart(2,'0'),arrived:total===0};
}
const COPY={
 ko:{title:'차원의 균열',night:'글리치 감지 · 차원 포탈이 열렸어!',preview:'관리자 미리보기 · 실제 새해까지 남은 시간',previewOn:'12/31 포탈 미리보기',previewOff:'포탈 미리보기 종료',enter:'차원 포탈 입장',busy:'진행 중인 대국을 끝낸 뒤 포탈에 들어와 줘.',destination:'2027년으로 이어지는 차원',count:'새해까지 남은 시간',h:'시간',m:'분',s:'초',leave:'포탈 나가기',arrival:'2027년, 새로운 차원이 열렸어!',continue:'2027년으로 이동',happy:'새해 복 많이 받아!'},
 en:{title:'Dimensional rift',night:'Glitch detected · the portal is open!',preview:'Admin preview · actual time until New Year',previewOn:'Preview Dec 31 portal',previewOff:'End portal preview',enter:'Enter the portal',busy:'Finish your current match before entering.',destination:'A dimension leading to 2027',count:'Time until New Year',h:'hours',m:'minutes',s:'seconds',leave:'Leave portal',arrival:'2027 · A new dimension has opened!',continue:'Enter 2027',happy:'Happy New Year!'},
 es:{title:'Grieta dimensional',night:'Anomalía detectada · ¡el portal está abierto!',preview:'Vista de administrador · tiempo real hasta Año Nuevo',previewOn:'Ver portal del 31/12',previewOff:'Cerrar vista previa',enter:'Entrar al portal',busy:'Termina la partida antes de entrar.',destination:'Una dimensión hacia 2027',count:'Tiempo hasta Año Nuevo',h:'horas',m:'minutos',s:'segundos',leave:'Salir del portal',arrival:'2027 · ¡Se ha abierto una nueva dimensión!',continue:'Entrar en 2027',happy:'¡Feliz Año Nuevo!'},
 ja:{title:'次元の裂け目',night:'異常を検知 · ポータルが開いた！',preview:'管理者プレビュー · 年越しまでの実時間',previewOn:'12/31ポータルのプレビュー',previewOff:'プレビュー終了',enter:'ポータルに入る',busy:'対局を終えてから入ってね。',destination:'2027年へ続く次元',count:'新年までの時間',h:'時間',m:'分',s:'秒',leave:'ポータルを出る',arrival:'2027年、新しい次元が開いた！',continue:'2027年へ',happy:'あけましておめでとう！'},
 de:{title:'Dimensionsriss',night:'Anomalie erkannt · das Portal ist offen!',preview:'Admin-Vorschau · echte Zeit bis Neujahr',previewOn:'Portal vom 31.12. ansehen',previewOff:'Vorschau beenden',enter:'Portal betreten',busy:'Beende zuerst deine laufende Partie.',destination:'Eine Dimension nach 2027',count:'Zeit bis Neujahr',h:'Stunden',m:'Minuten',s:'Sekunden',leave:'Portal verlassen',arrival:'2027 · Eine neue Dimension ist offen!',continue:'2027 betreten',happy:'Frohes neues Jahr!'}
};
export function initNewYearPortal({member=()=>null,isAdmin=()=>false,languageFor=()=> 'ko',canEnter=()=>true,onArrival=()=>{},
 now=Date.now,doc=document,win=window,setTimer=setTimeout,clearTimer=clearTimeout}={}){
 const $=id=>doc.getElementById(id),banner=$('newYearPortal'),dialog=$('newYearPortalDialog'),enter=$('newYearPortalEnter'),
 preview=$('newYearPortalPreview'),leave=$('newYearPortalLeave');
 if(!banner||!dialog||!enter||!leave)return null;
 let previewId=null,timer=null,arrived=false,stopped=false,busyNotice=false;
 const events=['jiho-account-change','jiho-language-changed','storage','focus'];
 const set=(id,value)=>{const node=$(id);if(node&&node.textContent!==value)node.textContent=value;};
 const eligible=(user,time)=>!!user?.id&&isAdmin()===true&&time<PORTAL_START;
 function render(){
  if(stopped)return null;
  const time=now(),user=member(),allowed=eligible(user,time);
  if(!allowed||previewId!==user?.id)previewId=null;
  const mode=portalMode(time,!!previewId),words=COPY[languageFor(user?.id)]||COPY.ko;
  banner.hidden=!mode;banner.dataset.mode=mode||'';
  set('newYearPortalTitle',words.title);set('newYearPortalDescription',mode==='preview'?words.preview:words.night);
  set('newYearPortalEnter',words.enter);set('newYearPortalNotice',busyNotice&&mode?words.busy:'');
  if(preview){preview.hidden=!allowed;preview.setAttribute('aria-pressed',String(!!previewId));set('newYearPortalPreview',previewId?words.previewOff:words.previewOn);}
  // Revoking preview while still before the real event must not leave it open.
  if(dialog.open&&!mode&&time<NEW_YEAR){dialog.close();return mode;}
  clearTimer(timer);
  if(dialog.open){
   const parts=remainingToNewYear(time);
   // Once midnight has happened, retain the arrival until the visitor leaves.
   if(parts.arrived&&!arrived){arrived=true;onArrival();}
   dialog.dataset.state=arrived?'arrived':'countdown';
   set('newYearPortalDialogTitle',arrived?'2027':words.destination);
   set('newYearPortalCountLabel',arrived?words.happy:words.count);
   set('newYearPortalHours',arrived?'00':parts.hours);set('newYearPortalMinutes',arrived?'00':parts.minutes);set('newYearPortalSeconds',arrived?'00':parts.seconds);
   set('newYearPortalHourLabel',words.h);set('newYearPortalMinuteLabel',words.m);set('newYearPortalSecondLabel',words.s);
   set('newYearPortalArrival',arrived?words.arrival:'');set('newYearPortalLeave',arrived?words.continue:words.leave);
   // Align countdown updates to the absolute target's one-second boundaries.
   if(!arrived){const remaining=NEW_YEAR-time;timer=setTimer(render,Math.max(1,remaining%1000||1000));return mode;}
  }
  const boundary=time<PORTAL_START?PORTAL_START:time<NEW_YEAR?NEW_YEAR:Infinity;
  timer=setTimer(render,Math.max(1,Math.min(60000,boundary-time)));
  return mode;
 }
 function open(){
  if(dialog.open)return true;
  const time=now(),user=member(),previewActive=eligible(user,time)&&previewId===user?.id;
  if(!portalMode(time,previewActive)||!canEnter()){busyNotice=true;render();return false;}
  busyNotice=false;arrived=false;
  try{dialog.showModal();}catch{return false;}
  render();return true;
 }
 function togglePreview(){
  const user=member();if(!eligible(user,now()))return false;
  previewId=previewId===user.id?null:user.id;busyNotice=false;render();return true;
 }
 function close(){if(dialog.open)dialog.close();}
 function closed(){
  const reached=arrived;arrived=false;busyNotice=false;render();
  if(reached)$('januaryDoomsdayBanner')?.focus?.({preventScroll:true});
 }
 enter.onclick=open;leave.onclick=close;if(preview)preview.onclick=togglePreview;
 dialog.addEventListener('close',closed);
 for(const name of events)win.addEventListener(name,render);
 doc.addEventListener('visibilitychange',render);
 render();
 return {render,open,close,togglePreview,destroy(){
  stopped=true;clearTimer(timer);
  if(dialog.open)dialog.close();dialog.removeEventListener('close',closed);
  for(const name of events)win.removeEventListener(name,render);
  doc.removeEventListener('visibilitychange',render);
  banner.hidden=true;enter.onclick=null;leave.onclick=null;
  if(preview){preview.hidden=true;preview.onclick=null;}
 }};
}
