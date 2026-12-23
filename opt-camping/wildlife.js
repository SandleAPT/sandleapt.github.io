/* OPT Camping: seed-stable, bounded surface wildlife and day/night cycle. */
globalThis.OPTWildlife=(()=>{
 const CYCLE=120,DAY_END=80,TAU=Math.PI*2;
 const dayTime=s=>Number.isFinite(s?.dayTime)&&s.dayTime>=0?s.dayTime%CYCLE:0;
 const night=t=>dayTime({dayTime:t})>=DAY_END;
 const species={start:["rabbit","deer","bird"],fleet:["lizard","bird"],lital:["fox","bird"],greply:["deer","bird","lizard"],ubol:["rabbit","fox"],copperIsland:["lizard","bird"],emptyIsland:["bird","rabbit"],ironIsland:["fox","bird"],flowerIsland:["rabbit","bird","deer"]};
 const colors={rabbit:"#f4ead6",deer:"#be895d",bird:"#ffcb70",lizard:"#84bd77",fox:"#eb9775",slime:"#9f8dda",wisp:"#6cbed3"};
 const rand=(seed,i)=>{let x=(seed+Math.imul(i+1,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296;};
 const land=(w,x,y,id)=>{const t=w.tile(x,y);return (t.kind==="grass"||t.kind==="sand")&&t.biome===id;};
 function spawn(w,island,isNight){
  const seed=(w.getSeed()+Math.imul(Math.round(island.x),31)+Math.imul(Math.round(island.y),53))>>>0,types=isNight?["slime","wisp"]:species[island.id]||["bird"];
  const result=[],count=isNight?5:10;
  for(let i=0;i<count;i++){
   for(let j=0;j<40;j++){const a=rand(seed,i*97+j*2+(isNight?701:0))*TAU,r=6+rand(seed,i*97+j*2+1+(isNight?701:0))*36,x=island.x+Math.cos(a)*r,y=island.y+Math.sin(a)*r;
    if(!land(w,x,y,island.id)||w.tile(x,y).node||result.some(e=>Math.hypot(e.x-x,e.y-y)<4)||(isNight&&island.id==="start"&&r<12))continue;
    result.push({id:island.id+":"+(isNight?"n":"d")+i,kind:types[i%types.length],hostile:isNight,x,y,homeX:x,homeY:y,angle:rand(seed,300+i)*TAU,turn:1+rand(seed,401+i)*3,step:0,hp:isNight?20:0,maxHp:isNight?20:0});break;
   }
  }
  return result;
 }
 function create(){
  let key="",actors=[];
  function reset(){key="";actors=[];}
  function update(p,dt,w,enabled=true){
   const island=!p.cave?w.islands().find(a=>Math.hypot(p.x-a.x,p.y-a.y)<90):null;
   const n=night(p.dayTime),next=island?[w.getSeed(),island.id,n].join(":"):"";
   if(next!==key){key=next;actors=island?[...spawn(w,island,false),...(n?spawn(w,island,true):[])]:[];}
   if(!island||!enabled)return actors;
   for(const e of actors){
    if(e.hp===0&&e.hostile)continue;
    e.turn-=dt;if(e.turn<=0){e.turn=1.8+Math.random()*2.7;e.angle+=(Math.random()-.5)*2.8;}
    const away=Math.hypot(e.x-e.homeX,e.y-e.homeY);
    if(away>5)e.angle=Math.atan2(e.homeY-e.y,e.homeX-e.x);
    const speed=e.kind==="bird"?2.1:e.hostile?1.1:1.35,dx=Math.cos(e.angle)*speed*dt,dy=Math.sin(e.angle)*speed*dt;
    if(land(w,e.x+dx,e.y+dy,island.id)&&!w.tile(e.x+dx,e.y+dy).node){e.x+=dx;e.y+=dy;e.step+=dt*9;}else{e.angle+=Math.PI;e.turn=.4;}
   }
   return actors;
  }
  return {update,reset,get actors(){return actors;}};
 }
 function draw(ctx,e,x,y,scale=1){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);
  const c=colors[e.kind]||"#cabba4",bob=Math.sin(e.step||0)*1.2,face=Math.cos(e.angle||0)>=0?1:-1;
  ctx.fillStyle="#15232855";ctx.fillRect(-8,-2,16,3);
  ctx.scale(face,1);ctx.translate(0,-Math.round(bob));
  const r=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  if(e.kind==="bird"){r(c,-6,-9,11,6);r("#f9ead1",-4,-10,4,4);r(c,2,-13,6,7);r("#e6a35a",8,-9,3,2);r("#2c3336",6,-11,1,1);r("#b07745",-2,-3,1,3);r("#b07745",3,-3,1,3);}
  else if(e.kind==="slime"||e.kind==="wisp"){r(c,-7,-10,14,10);r(c,-5,-13,10,3);r("#e4dfff",-3,-9,2,3);r("#e4dfff",3,-9,2,3);r("#302c50",-3,-8,1,2);r("#302c50",3,-8,1,2);r("#ffffff55",-5,-12,4,2);if(e.kind==="wisp"){r(c,-9,-8,3,5);r(c,6,-8,3,5);}}
  else{r(c,-8,-10,13,7);r(c,3,-14,7,8);r("#132b35",7,-12,1,1);r("#514335",-5,-4,2,4);r("#514335",2,-4,2,4);
   if(e.kind==="rabbit"){r(c,4,-21,2,8);r(c,8,-20,2,7);r("#e7aaae",8,-19,1,4);r("#fff4dd",-10,-9,4,4);}
   else if(e.kind==="deer"){r("#8c694c",4,-20,2,7);r("#8c694c",8,-20,2,7);r("#f6e2bd",-5,-8,2,2);r("#f6e2bd",-1,-8,2,2);}
   else if(e.kind==="fox"){r(c,-11,-9,5,5);r("#fff2dc",-13,-9,3,3);r(c,4,-17,2,4);r(c,8,-17,2,4);r("#fff2dc",5,-7,5,2);}
   else{r(c,-13,-7,7,3);r("#abd899",-8,-10,10,2);}
  }
  ctx.restore();
 }
 return {CYCLE,DAY_END,dayTime,night,species,spawn,create,draw,land};
})();
