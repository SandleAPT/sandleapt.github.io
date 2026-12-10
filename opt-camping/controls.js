globalThis.OPTControls = (function controlsFactory(){
 const CAMP={x:.5,y:-999.5},SPAWN={x:.5,y:-1001.5};
 function vector(dx,dy,r){if(!Number.isFinite(r)||r<=0||!Number.isFinite(dx)||!Number.isFinite(dy))return {x:0,y:0,kx:0,ky:0};const len=Math.hypot(dx,dy),f=len>r?r/len:1,kx=dx*f,ky=dy*f;if(len<r*.13)return {x:0,y:0,kx,ky};const strength=Math.min(1,(len/r-.13)/.87);return {x:dx/len*strength,y:-dy/len*strength,kx,ky};}
 function combine(x,y,v){if(x||y){const n=Math.hypot(x,y);return {x:x/n,y:y/n};}return {x:v.x,y:v.y};}
 function theme(v){return v==="light"?"light":"dark";}
 function bind(el,knob){let id=null,v=vector(0,0,1);function update(e){const r=el.getBoundingClientRect(),radius=Math.max(1,(Math.min(r.width,r.height)-knob.offsetWidth)/2-3);v=vector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,radius);knob.style.transform="translate("+v.kx+"px,"+v.ky+"px)";}function reset(){id=null;v=vector(0,0,1);knob.style.transform="translate(0px,0px)";}el.addEventListener("pointerdown",e=>{if(id!==null||e.button!==0)return;e.preventDefault();id=e.pointerId;el.setPointerCapture(id);update(e);});el.addEventListener("pointermove",e=>{if(e.pointerId===id)update(e);});for(const type of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(type,e=>{if(e.pointerId===id)reset();});return {get value(){return v;},reset};}
 return {CAMP,SPAWN,vector,combine,theme,bind};
})();
