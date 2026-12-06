import {LEVELS,ROUTES,storyAccess,chooseStory,RELEASE_AT} from './story-2027-core.js?v=20261206-1';

export function initStory2027({isAdmin=()=>false,now=()=>new Date()}={}){
 const $=id=>document.getElementById(id);
 const open=$('story2027Open'),dialog=$('story2027Dialog'),form=$('story2027Form'),result=$('story2027Result'),levelBox=$('story2027Levels');
 if(!open||!dialog||!form||!result||!levelBox)return;
 const access=()=>storyAccess(now(),isAdmin()===true);
 let selected=null,crelPlayed=null;
 function reset(){
  selected=null;crelPlayed=null;form.reset();form.hidden=false;result.hidden=true;
  $('story2027CrelLink').hidden=true;$('story2027Route').textContent='';$('story2027Level').textContent='';
 }
 function refresh(){
  const state=access(),locked=state==='locked';
  open.hidden=locked;open.disabled=locked;
  $('story2027Status').textContent=state==='preview'?'관리자 전용 미리보기':'2027 · 스토리';
  $('story2027Badge').textContent=state==='preview'?'관리자 미리보기 · 본편 준비 중':'정식 공개 · 본편 준비 중';
  if(locked){if(dialog.open)dialog.close();reset();}
  return state;
 }
 for(const level of LEVELS){
  const label=document.createElement('label');label.style.cssText='display:flex;align-items:center;gap:10px;padding:9px;border:1px solid #6b6089;border-radius:9px';
  const input=document.createElement('input');input.type='radio';input.name='storyLevel';input.value=level.id;input.required=true;
  input.addEventListener('change',()=>{if(input.checked)selected=level.id;});
  label.append(input,document.createTextNode(level.label));levelBox.append(label);
 }
 for(const input of form.querySelectorAll('input[name="storyCrel"]')){
  input.addEventListener('change',()=>{if(!input.checked)return;crelPlayed=input.value==='yes';$('story2027CrelLink').hidden=crelPlayed;});
 }
 open.onclick=()=>{if(refresh()==='locked')return;reset();if(!dialog.open)dialog.showModal();};
 $('story2027Close').onclick=()=>{if(dialog.open)dialog.close();};
 $('story2027Back').onclick=()=>{if(refresh()!=='locked')reset();};
 form.addEventListener('submit',event=>{
  event.preventDefault();if(refresh()==='locked')return;
  const choice=chooseStory(selected,crelPlayed);if(!choice)return;
  $('story2027Route').textContent=ROUTES[choice.route];
  $('story2027Level').textContent='선택한 실력: '+LEVELS.find(l=>l.id===choice.level).label;
  form.hidden=true;result.hidden=false;
 });
 dialog.addEventListener('close',reset);
 window.addEventListener('jiho-account-change',refresh);
 window.addEventListener('pageshow',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 refresh();
 // Keep an open page synchronized at the release boundary.
 const remaining=RELEASE_AT-+now();
 if(remaining>0){const timer=setInterval(()=>{if(+now()>=RELEASE_AT){refresh();clearInterval(timer);}},60000);}
 return {refresh};
}
