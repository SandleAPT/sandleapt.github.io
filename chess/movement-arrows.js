// Display-only movement glyphs, derived from the same definitions as the engines.
// Coordinates are board-relative; the opposing side rotates 180 degrees.
const around=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
export function movementMarks(def,side,type=def.id){
 const sign=side===1?-1:1;
 const raw=[];
 if(Array.isArray(def.dirs)){
  for(const [x,y] of def.dirs)for(let n=1;n<=def.range;n++)raw.push({x:x*n,y:y*n,mode:def.mode});
  if(type==='tiger')raw.push({x:0,y:-1,mode:'special'});
  if(type==='assassin')for(const [x,y] of around)raw.push({x,y,mode:'special'});
 }else raw.push(...(def.moves||[]));
 const groups=new Map();
 for(const {x,y,mode} of raw){
  const distance=Math.max(Math.abs(x),Math.abs(y)),u=x/distance,v=y/distance;
  const key=u+','+v;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({x,y,mode,distance,u,v});
 }
 const result=[];
 for(const group of groups.values()){
  group.sort((a,b)=>a.distance-b.distance);
  // A two-step ray can share one double-chevron only if both distances
  // have exactly the same mode. Otherwise both exact destinations appear.
  const merged=group.length===2&&group[0].distance===1&&group[1].distance===2&&group[0].mode===group[1].mode;
  for(const m of merged?[group[1]]:group){
   const x=m.x*sign||0,y=m.y*sign||0,scale=group.length>1&&!merged&&m.distance===1?.45:1;
   result.push({x,y,mode:m.mode,count:m.distance,exact:m.distance===2&&!merged,
    left:50+m.u*sign*34*scale,top:50+m.v*sign*34*scale,angle:Math.atan2(y,x)*180/Math.PI});
  }
 }
 return result;
}
export function appendMovementArrows(piece,def,side,type,doc){
 const overlay=doc.createElement('span');overlay.className='dr-movement-arrows';overlay.setAttribute('aria-hidden','true');
 for(const m of movementMarks(def,side,type)){
  const mark=doc.createElement('span');mark.className='dr-movement-arrow';mark.dataset.mode=m.mode;mark.dataset.count=String(m.count);mark.dataset.exact=String(m.exact);mark.dataset.x=String(m.x);mark.dataset.y=String(m.y);
  mark.style.setProperty('--arrow-x',m.left+'%');mark.style.setProperty('--arrow-y',m.top+'%');mark.style.setProperty('--arrow-angle',m.angle+'deg');
  mark.textContent='›'.repeat(m.count);
  overlay.append(mark);
 }
 piece.append(overlay);
}

// Generic rule explanation, based on the same custom move vectors as the engine.
export function customMoveText(def,side){
 const groups=new Map(),sign=side===1?-1:1,labels={both:'이동·포획',move:'이동만',capture:'포획만'};
 for(const m of def.moves||[]){
  const x=m.x*sign,y=m.y*sign,parts=[];
  if(x)parts.push((x>0?'오른쪽':'왼쪽')+' '+Math.abs(x)+'칸');
  if(y)parts.push((y>0?'아래':'위')+' '+Math.abs(y)+'칸');
  if(!groups.has(m.mode))groups.set(m.mode,[]);
  groups.get(m.mode).push(parts.join('·'));
 }
 return [...groups].map(([mode,moves])=>labels[mode]+': '+moves.join(', ')).join(' / ');
}
export function renderPieceInfo(box,info,doc){
 box.replaceChildren();
 if(!info){box.textContent='기물을 누르면 행마법과 특수능력을 볼 수 있어.';return;}
 box.textContent='';
 const name=doc.createElement('strong');name.className='dr-info-name';name.textContent=info.name;
 const details=doc.createElement('div');details.className='dr-info-details';
 for(const [label,value] of [['행마법',info.movement],['특수능력',info.ability]]){
  const line=doc.createElement('div');line.className='dr-info-line';
  const key=doc.createElement('b');key.textContent=label;
  const text=doc.createElement('span');text.textContent=value;
  line.append(key,text);details.append(line);
 }
 box.append(name,details);
}
