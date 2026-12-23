// First-party game announcements only. No ad network, cookies or tracking.
export const ADS_START=Date.parse('2027-01-01T00:00:00+09:00');
export const AD_DURATION=6000;
export const HOUSE_ADS=Object.freeze([
 {name:'Brain Arcade',mark:'🧠',ko:'두뇌 미니게임에 도전해 봐!',en:'Challenge your brain with mini-games!',href:'../brain-arcade/',accent:'#7bacee',bg:'#203552'},
 {name:'CREL',mark:'🌌',ko:'원소를 조합하며 나만의 우주를 만들어 봐!',en:'Combine elements and build your universe!',href:'../elements/',accent:'#83dfbd',bg:'#183d3c'},
 {name:'Dragon Rune',mark:'🐉',ko:'드래곤과 룬의 세계로 모험을 떠나 봐!',en:'Adventure into a world of dragons and runes!',href:'./dragon-rune/',accent:'#f2c47d',bg:'#49324b'}
]);
const SESSION_PREFIX='jiho-chess-house-ad-session-v1:';
const ROTATION_KEY='jiho-chess-house-ad-rotation-v1';
export function shouldShowAd({now,accountId,owned,seen,busy,visible}){
 return now>=ADS_START&&!!accountId&&!owned&&!seen&&!busy&&visible;
}
export function nextHouseAd(storage){
 let index=0;
 try{
  const raw=Number(storage.getItem(ROTATION_KEY));
  index=Number.isSafeInteger(raw)&&raw>=0?raw%HOUSE_ADS.length:0;
  storage.setItem(ROTATION_KEY,String((index+1)%HOUSE_ADS.length));
 }catch{}
 return HOUSE_ADS[index];
}
export function advanceAdTime(remaining,elapsed,visible){
 return visible?Math.max(0,remaining-Math.max(0,Math.min(250,elapsed))):remaining;
}
export function installHouseAds({getMember,ownsAdFree,isBusy,languageFor=()=> 'ko'}){
 if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const seen=new Set();
 const sessionSeen=id=>{try{return seen.has(id)||sessionStorage.getItem(SESSION_PREFIX+id)==='1';}catch{return seen.has(id);}};
 const remember=id=>{seen.add(id);try{sessionStorage.setItem(SESSION_PREFIX+id,'1');}catch{}};
 const style=document.createElement('style');
 style.textContent=`
 .jiho-house-ad{box-sizing:border-box;width:min(92vw,420px);max-height:90dvh;overflow:auto;padding:0;border:1px solid #6b7b92;border-radius:24px;background:#131b29;color:#f5f8ff;box-shadow:0 24px 80px #0008;font:inherit}
 .jiho-house-ad::backdrop{background:#040b19d9}
 .jiho-house-ad *{box-sizing:border-box}
 .jiho-house-ad .ad-top{display:flex;justify-content:space-between;align-items:center;padding:16px 20px;color:#d4ddeb;font-size:13px;font-weight:700}
 .jiho-house-ad .ad-creative{margin:0 12px;padding:25px 20px 28px;text-align:center;border:1px solid var(--ad-accent);border-radius:18px;background:radial-gradient(ellipse at top,var(--ad-bg),#151d2d);color:#fff}
 .jiho-house-ad .ad-mark{font-size:66px;line-height:1.3;margin:4px auto 12px}
 .jiho-house-ad h2{margin:0 0 10px;color:var(--ad-accent);font-size:clamp(24px,7vw,32px);letter-spacing:-.04em}
 .jiho-house-ad p{margin:0 0 22px;font-size:15px;line-height:1.6;color:#eef3ff}
 .jiho-house-ad a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:12px 24px;border-radius:12px;background:var(--ad-accent);color:#121c2b;text-decoration:none;font-weight:800}
 .jiho-house-ad a:focus-visible{outline:3px solid #fff;outline-offset:3px}
 .jiho-house-ad .ad-foot{padding:16px 20px 20px;font-size:12px;color:#c4cedf;text-align:center}
 .jiho-house-ad .ad-track{height:5px;background:#384558;border-radius:5px;overflow:hidden;margin-bottom:12px}
 .jiho-house-ad .ad-fill{height:100%;width:100%;transform-origin:left;background:var(--ad-accent)}
 `;
 document.head.append(style);
 const dialog=document.createElement('dialog');
 dialog.className='jiho-house-ad';
 dialog.setAttribute('aria-labelledby','jihoHouseAdTitle');
 dialog.innerHTML='<div class="ad-top"><span></span><span role="timer"></span></div><div class="ad-creative"><div class="ad-mark" aria-hidden="true"></div><h2 id="jihoHouseAdTitle"></h2><p></p><a target="_blank" rel="noopener noreferrer" autofocus></a></div><div class="ad-foot"><div class="ad-track" aria-hidden="true"><div class="ad-fill"></div></div><span></span></div>';
 document.body.append(dialog);
 const q=s=>dialog.querySelector(s);
 let activeId=null,remaining=AD_DURATION,last=0,wasVisible=false,timer=null;
 function finish(completed){
  if(timer!==null){clearInterval(timer);timer=null;}
  if(completed&&activeId)remember(activeId);
  activeId=null;
  if(dialog.open)dialog.close();
 }
 function paint(){
  q('[role=timer]').textContent=Math.ceil(remaining/1000)+'s';
  q('.ad-fill').style.transform='scaleX('+remaining/AD_DURATION+')';
 }
 function tick(){
  if(!activeId)return;
  const user=getMember();
  if(user?.id!==activeId||ownsAdFree(activeId)){finish(false);return;}
  if(!dialog.open){finish(false);return;}
  const now=performance.now(),visible=!document.hidden;
  remaining=advanceAdTime(remaining,now-last,visible&&wasVisible);
  last=now;wasVisible=visible;
  paint();
  if(remaining<=0)finish(true);
 }
 function check(){
  if(activeId){tick();return;}
  const user=getMember(),id=user?.id;
  if(!shouldShowAd({now:Date.now(),accountId:id,owned:id&&ownsAdFree(id),seen:id&&sessionSeen(id),busy:isBusy(),visible:!document.hidden}))return;
  const ad=nextHouseAd(localStorage),en=languageFor(id)==='en';
  dialog.style.setProperty('--ad-accent',ad.accent);
  dialog.style.setProperty('--ad-bg',ad.bg);
  q('.ad-top span').textContent=en?'Game announcement':'게임 광고';
  q('.ad-mark').textContent=ad.mark;
  q('h2').textContent=ad.name;
  q('p').textContent=en?ad.en:ad.ko;
  q('a').href=ad.href;
  q('a').textContent=en?'Play now ↗':'바로가기 ↗';
  q('.ad-foot span').textContent=en?'Closes automatically · Ad removal in the token shop':'자동으로 닫혀 · 구매목록에서 광고 제거 가능';
  try{dialog.showModal();}catch{return;}
  activeId=id;remaining=AD_DURATION;last=performance.now();wasVisible=!document.hidden;
  paint();timer=setInterval(tick,100);
 }
 dialog.addEventListener('cancel',e=>{if(activeId)e.preventDefault();});
 // Reset the visible-time baseline when switching tabs; background time never counts.
 document.addEventListener('visibilitychange',()=>{if(activeId){last=performance.now();wasVisible=!document.hidden;}else check();});
 window.addEventListener('jiho-token-balance-changed',check);
 window.addEventListener('jiho-account-change',()=>setTimeout(check,0));
 window.addEventListener('storage',check);
 setInterval(check,2000);
 setTimeout(check,0);
}
