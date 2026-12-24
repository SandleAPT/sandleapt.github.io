/* Presentation only: no damage, movement, timers, cooldown or save mutation. */
globalThis.OPTCombatFX=(()=>{
 const {MODES,DURATION,WINDUP,FOLLOW_THROUGH,SWEEP_START,SWEEP_END,DEFEAT_FADE,contactAt}=OPTCombat.TIMING;
 const facingAngle={e:0,s:Math.PI/2,w:Math.PI,n:-Math.PI/2};
 const colors=[null,["#ad7848","#f3ce91"],["#b56743","#ffd3a2"],["#899db4","#eef9ff"]];
 const clamp=n=>Math.max(0,Math.min(1,n)),lerp=(a,b,t)=>a+(b-a)*t;
 function progress(at,now,length){return Number.isFinite(at)&&now>=at&&now-at<length?clamp((now-at)/length):null;}
 function face(angle){return Math.abs(Math.cos(angle))>Math.abs(Math.sin(angle))?(Math.cos(angle)>0?"e":"w"):(Math.sin(angle)>0?"s":"n");}
 function pose(swing,now){
  if(!swing||!Object.hasOwn(DURATION,swing.mode))return null;
  const t=progress(swing.at,now,DURATION[swing.mode]);if(t===null)return null;
  const base=swing.angle,length=DURATION[swing.mode],wind=now<swing.at+length*WINDUP,finish=now>swing.at+length*FOLLOW_THROUGH,phase=clamp(wind?t/WINDUP:finish?(t-FOLLOW_THROUGH)/(1-FOLLOW_THROUGH):(t-WINDUP)/(FOLLOW_THROUGH-WINDUP));
  let angle=base,reach=3,lift=0,lean=0;
  if(swing.mode==="slash"||swing.mode==="backslash"){
   const sign=swing.mode==="slash"?1:-1;
   angle=base+sign*(wind?lerp(-.7,SWEEP_START,phase):finish?lerp(SWEEP_END,.48,phase):lerp(SWEEP_START,SWEEP_END,phase));
   lean=wind?-2:finish?lerp(4,0,phase):Math.sin(phase*Math.PI)*4;reach=wind?1:4;
  }else if(swing.mode==="thrust"){
   angle=base;reach=wind?lerp(2,-5,phase):finish?lerp(13,2,phase):lerp(-5,13,Math.sin(phase*Math.PI/2));lean=wind?-2:finish?lerp(5,0,phase):Math.sin(phase*Math.PI/2)*5;
  }else{
   angle=base+(wind?lerp(-.55,-1.55,phase):finish?lerp(.6,.15,phase):lerp(-1.55,.6,phase));
   lift=wind?lerp(0,-7,phase):finish?0:lerp(-7,0,phase);lean=wind?-1:finish?lerp(4,0,phase):4*phase;reach=wind?0:5;
  }
  return {mode:swing.mode,t,angle,base,reach,lift,lean,face:face(base),trail:!wind&&!finish};
 }
 function line(ctx,x1,y1,x2,y2,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
 function arc(ctx,x,y,r,a,b,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke();}
 function blade(ctx,x,y,angle,tier,length){
  const c=colors[tier];if(!c)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  // Pixel-edged hilt and tapered blade, across the local +x axis.
  ctx.fillStyle="#493725";ctx.fillRect(-5,-2,8,4);ctx.fillStyle="#e2ba77";ctx.fillRect(1,-5,3,10);
  ctx.beginPath();ctx.moveTo(4,-3);ctx.lineTo(length-4,-3);ctx.lineTo(length,0);ctx.lineTo(length-4,3);ctx.lineTo(4,3);ctx.closePath();ctx.fillStyle=c[0];ctx.fill();
  line(ctx,5,-1,length-3,-1,c[1],1.5);ctx.restore();
 }
 function drawPlayer(ctx,paint,x,y,facing,phase,tier,guard,swing,impact,now){
  const q=pose(swing,now),hurt=impact&&progress(impact.at,now,260),a=q?q.base:(facingAngle[facing]??0);
  let dx=q?Math.cos(a)*q.lean:0,dy=q?Math.sin(a)*q.lean+q.lift:0;
  if(hurt!==null&&hurt!==false&&hurt!==undefined){const n=Math.sin(hurt*Math.PI)*(impact.guarded?2:5);dx+=Math.cos(impact.angle)*n;dy+=Math.sin(impact.angle)*n;}
  const px=x+dx,py=y+dy;ctx.save();
  paint(px,py,q?q.face:facing,guard?0:phase);
  if(tier){
   const angle=q?q.angle:guard?a+Math.PI*.5:a+.65,reach=q?q.reach:guard?3:0;
   const hx=px+Math.cos(a)*(6+reach),hy=py-14+Math.sin(a)*(5+reach);
   if(q?.trail){
    ctx.globalAlpha=.62*(1-q.t);
    if(q.mode==="thrust"){line(ctx,hx-Math.cos(a)*19,hy-Math.sin(a)*19,hx+Math.cos(a)*25,hy+Math.sin(a)*25,"#e4f6ff",3);line(ctx,hx,hy,hx+Math.cos(a)*29,hy+Math.sin(a)*29,"#ffffff",1);}
    else if(q.mode==="overhead"){arc(ctx,px,py-11,29,q.angle-1,q.angle+.35,"#fff5d8",4);arc(ctx,px,py-11,32,q.angle-.65,q.angle+.2,"#ffffff",1.5);}
    else{const sign=q.mode==="slash"?1:-1;arc(ctx,px,py-13,27,q.angle-(sign>0?1.15:.1),q.angle+(sign>0?.1:1.15),"#fff3ce",3);arc(ctx,px,py-13,30,q.angle-.4,q.angle+.4,"#ffffff",1);}
    ctx.globalAlpha=1;
   }
   // Connect the sword grip to the existing character, including the longer thrust pose.
   const sx=px+Math.cos(a)*3,sy=py-14+Math.sin(a)*3;
   line(ctx,sx,sy,hx-Math.cos(angle)*2,hy-Math.sin(angle)*2,"#486c63",4);
   line(ctx,hx-Math.cos(angle)*3,hy-Math.sin(angle)*3,hx,hy,"#e4b484",3);
   blade(ctx,hx,hy,angle,tier,16+tier*2);
  }
  if(guard){
   // The visible guard is the effective, stamina-funded action (never the raw held key).
   arc(ctx,px,py-12,18,a-1.45,a+1.45,"#ffe0a3",2.5);
   arc(ctx,px,py-12,21,a-.95,a+.95,"#9ddbd8",1.5);
  }
  ctx.restore();
 }
 function enemyPose(e,now){const hit=e.hitVisual,attack=e.attackVisual,ht=hit?progress(hit.at,now,240):null,at=attack?progress(attack.at,now,300):null;
  const recoil=ht===null?0:Math.sin(ht*Math.PI)*(e.kind==="boss"?4:5),lunge=at===null?0:Math.sin(at*Math.PI)*(e.kind==="boss"?5:4);
  return {dx:(hit?Math.cos(hit.angle)*recoil:0)+(attack?Math.cos(attack.angle)*lunge:0),dy:(hit?Math.sin(hit.angle)*recoil:0)+(attack?Math.sin(attack.angle)*lunge:0),hit:ht,attack:at};
 }
 function drawEnemy(ctx,e,x,y,now,paint){
  const q=enemyPose(e,now),px=x+q.dx,py=y+q.dy;
  ctx.save();
  const alpha=ctx.globalAlpha;
  const fade=Number.isFinite(e.defeatedAt)?1-clamp((now-e.defeatedAt)/DEFEAT_FADE):1;
  ctx.globalAlpha=alpha*fade;
  if(e.kind==="slime"&&q.attack!==null){const squash=Math.sin(q.attack*Math.PI)*.28;ctx.save();ctx.translate(px,py);ctx.scale(1+squash,1-squash);paint(0,0);ctx.restore();}
  else if(e.kind==="wisp"&&q.attack!==null)paint(px,py-Math.sin(q.attack*Math.PI)*5);
  else paint(px,py);
  if(q.hit!==null){ctx.globalAlpha=alpha*fade*(1-q.hit)*.8;arc(ctx,px,py-13,e.kind==="boss"?22:13,0,Math.PI*2,"#fff4ce",1.7);ctx.globalAlpha=1;}
  if(q.attack!==null){
   const angle=e.attackVisual.angle,color=({fleet:"#f4cb7f",lital:"#b7f0ff",greply:"#b5e994",ubol:"#e4b0ff"})[e.id]||"#c9bbf4";
   ctx.globalAlpha=alpha*fade*(1-q.attack)*.9;const r=e.kind==="boss"?25:15;arc(ctx,px,py-10,r+q.attack*10,angle-.85,angle+.85,color,3);
   // Biome-specific shapes are cosmetic, not additional attacks.
   for(let i=0;i<3;i++){
    const a=angle+(i-1)*.45,rr=r+q.attack*13,ex=px+Math.cos(a)*rr,ey=py-10+Math.sin(a)*rr;
    if(e.id==="fleet"){ctx.fillStyle=color;ctx.fillRect(ex-2,ey-2,4,4);ctx.fillRect(ex-Math.sin(a)*5,ey+Math.cos(a)*5,2,2);}
    else if(e.id==="lital"){line(ctx,ex-Math.cos(a)*8,ey-Math.sin(a)*8,ex,ey,color,2);line(ctx,ex,ey,ex-Math.cos(a+.7)*5,ey-Math.sin(a+.7)*5,color,1.5);}
    else if(e.id==="greply"){arc(ctx,ex,ey,6+q.attack*3,a-1.4,a+1.4,color,2);}
    else if(e.id==="ubol"){ctx.beginPath();ctx.moveTo(ex+Math.cos(a)*5,ey+Math.sin(a)*5);ctx.lineTo(ex-Math.sin(a)*3,ey+Math.cos(a)*3);ctx.lineTo(ex-Math.cos(a)*5,ey-Math.sin(a)*5);ctx.lineTo(ex+Math.sin(a)*3,ey-Math.cos(a)*3);ctx.closePath();ctx.fillStyle=color;ctx.fill();}
    else line(ctx,ex-Math.cos(a)*5,ey-Math.sin(a)*5,ex,ey,color,2);
   }
  }
  ctx.restore();
 }
 function impact(ctx,x,y,event,now,player=false){
  if(!event)return;const t=progress(event.at,now,event.defeated?560:420);if(t===null)return;
  ctx.save();ctx.globalAlpha=1-t;
  const col=event.guarded?"#b7f3ee":player?"#ffca91":event.defeated?"#ffe4a2":"#fff3d2",radius=7+t*(event.defeated?29:15);
  for(let i=0;i<(event.defeated?8:4);i++){const a=(event.angle||0)+i*Math.PI/(event.defeated?4:2),r=radius;line(ctx,x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45,x+Math.cos(a)*r,y+Math.sin(a)*r,col,2);}
  ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillStyle="#26343bd0";ctx.fillText((event.guarded?"방어 ":"")+"-"+event.damage,x+1,y-13-t*20+1);ctx.fillStyle=col;ctx.fillText((event.guarded?"방어 ":"")+"-"+event.damage,x,y-13-t*20);ctx.restore();
 }
 return {MODES,DURATION,contactAt,pose,enemyPose,drawPlayer,drawEnemy,impact};
})();
