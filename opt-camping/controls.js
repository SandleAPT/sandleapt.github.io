globalThis.OPTControls = (function controlsFactory(){
 const CAMP={x:.5,y:-999.5},SPAWN={x:.5,y:-1001.5};
 function vector(dx,dy,r){if(!Number.isFinite(r)||r<=0||!Number.isFinite(dx)||!Number.isFinite(dy))return {x:0,y:0,kx:0,ky:0};const len=Math.hypot(dx,dy),f=len>r?r/len:1,kx=dx*f,ky=dy*f;if(len<r*.13)return {x:0,y:0,kx,ky};const strength=Math.min(1,(len/r-.13)/.87);return {x:dx/len*strength,y:-dy/len*strength,kx,ky};}
 function combine(x,y,v){if(x||y){const n=Math.hypot(x,y);return {x:x/n,y:y/n};}return {x:v.x,y:v.y};}
 function theme(v){return v==="light"?"light":"dark";}
 // Shared stamina lock; it is derived from the saved stamina on load, not persisted.
 const STAMINA=Object.freeze({max:100,guardDrain:20,runDrain:24,recovery:38,resume:25}),EPS=1e-9;
 const clampStamina=st=>Number.isFinite(st)?Math.max(0,Math.min(STAMINA.max,st)):STAMINA.max;
 const staminaLocked=st=>clampStamina(st)<STAMINA.resume-EPS;
 function staminaStep(st,exhausted,{guardPressed=false,runPressed=false,moving=false,water=false,enabled=true}={},dt=0){
  st=clampStamina(st);dt=Number.isFinite(dt)?Math.max(0,dt):0;exhausted=!!exhausted||st<=EPS;
  if(!enabled)return {st,exhausted,guard:false,run:false};
  if(exhausted){
   // No auto-restart or mode switching while either action remains held.
   if(!guardPressed&&!runPressed){st=Math.min(STAMINA.max,st+dt*STAMINA.recovery);if(st>=STAMINA.resume-EPS)exhausted=false;}
   return {st,exhausted,guard:false,run:false};
  }
  const guard=!!guardPressed,run=!!runPressed&&!!moving&&!water&&!guard;
  if(!guard&&!run)return {st:Math.min(STAMINA.max,st+dt*STAMINA.recovery),exhausted:false,guard:false,run:false};
  const cost=dt*(guard?STAMINA.guardDrain:STAMINA.runDrain);
  if(st<=cost+EPS)return {st:0,exhausted:true,guard:false,run:false};
  return {st:st-cost,exhausted:false,guard,run};
 }
 // Jump height is visual-only. Ground coordinates still use the normal world step.
 const JUMP=Object.freeze({duration:.66,height:24,landingDuration:.18});
 const canJumpOn=kind=>["grass","sand","core","cavefloor"].includes(kind);
 function createJump(){
  let elapsed=null,landing=0;
  function reset(){elapsed=null;landing=0;}
  function start(kind,enabled=true){if(!enabled||!canJumpOn(kind)||elapsed!==null)return false;elapsed=0;landing=0;return true;}
  function sample(){const progress=elapsed===null?0:Math.min(1,elapsed/JUMP.duration);return {active:elapsed!==null,height:elapsed===null?0:4*JUMP.height*progress*(1-progress),progress,landing:landing/JUMP.landingDuration};}
  function step(dt,kind,enabled=true){
   if(!enabled||!canJumpOn(kind)){reset();return sample();}
   dt=Number.isFinite(dt)?Math.max(0,dt):0;
   if(elapsed!==null){elapsed+=dt;if(elapsed>=JUMP.duration-1e-9){const excess=Math.max(0,elapsed-JUMP.duration);elapsed=null;landing=Math.max(0,JUMP.landingDuration-excess);}}
   else landing=Math.max(0,landing-dt);
   return sample();
  }
  return {start,step,reset,sample,get active(){return elapsed!==null;}};
 }
 function bind(el,knob,enabled=()=>true){let id=null,v=vector(0,0,1);function update(e){const r=el.getBoundingClientRect(),radius=Math.max(1,(Math.min(r.width,r.height)-knob.offsetWidth)/2-3);v=vector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,radius);knob.style.transform="translate("+v.kx+"px,"+v.ky+"px)";}function reset(){const old=id;id=null;v=vector(0,0,1);knob.style.transform="translate(0px,0px)";try{if(old!==null&&el.hasPointerCapture?.(old))el.releasePointerCapture(old);}catch(_){}}el.addEventListener("pointerdown",e=>{if(!enabled()||id!==null||(e.pointerType==="mouse"&&e.button!==0)||(!e.pointerType&&e.button!==0))return;e.preventDefault();id=e.pointerId;try{el.setPointerCapture(id);}catch(_){}update(e);});el.addEventListener("pointermove",e=>{if(e.pointerId===id){if(!enabled()){reset();return;}e.preventDefault();update(e);}});for(const type of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(type,e=>{if(e.pointerId===id)reset();});el.addEventListener("pointerleave",e=>{if(e.pointerId===id&&!el.hasPointerCapture?.(id))reset();});return {get value(){return v;},reset};}
 return {CAMP,SPAWN,vector,combine,theme,bind,STAMINA,staminaStep,staminaLocked,JUMP,canJumpOn,createJump};
})();
