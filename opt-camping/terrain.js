/* Cached, pixel-art ground renderer. Game simulation and world generation stay separate. */
globalThis.OPTTerrain=(()=>{
 function create(W,Q,{tileSize=18,limit=32,canvasFactory=()=>document.createElement("canvas")}={}){
  const S=W.SIZE,T=tileSize,P=S*T,entries=new Map();let builds=0,hits=0,draws=0;
  const box=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  function build(cx,cy,tiles,diving){
   const canvas=canvasFactory();canvas.width=canvas.height=P;const c=canvas.getContext("2d");c.imageSmoothingEnabled=false;
   const nodes=[],extras=[],flowers=[],waves=[],fragments=[];
   const tileAt=(i,j)=>i>=0&&i<S&&j>=0&&j<S?tiles[j*S+i]:W.tile(cx*S+i,cy*S+j);
   for(let j=0;j<S;j++)for(let i=0;i<S;i++){
    const t=tiles[j*S+i],x=cx*S+i,y=cy*S+j,sx=i*T,sy=(S-1-j)*T,r=W.hash(x,y),d=W.hash(x+553,y-217);
    box(c,diving&&t.kind==="water"?"#16465b":t.color,sx,sy,T,T);
    if(t.kind==="water"){
     // Sea texture stays cached; a sparse set of highlights animates separately.
     const shores=[[0,1,0,0,T,3],[0,-1,0,T-3,T,3],[-1,0,0,0,3,T],[1,0,T-3,0,3,T]];
     for(const [dx,dy,px,py,pw,ph] of shores){if(tileAt(i+dx,j+dy).kind!=="water"){box(c,diving?"#32677a":"#5294a0",sx+px,sy+py,pw,ph);if(!diving)box(c,"#a5d3c8",sx+px+(pw===T?2:0),sy+py+(ph===T?2:0),pw===T?T-4:1,ph===T?T-4:1);}}
     if(r<.34)box(c,diving?"#26566d":"#31738b",sx+2+Math.floor(d*5),sy+3,9,1);
     if(r<.15)waves.push({x,y,r});
     if(diving&&W.fragment(x,y))fragments.push({x,y});
    }else if(t.kind==="wall"){
     box(c,"#0d122655",sx,sy+T-4,T,4);if(r>.45){box(c,"#c2b7d822",sx+3,sy+3,7,2);box(c,"#0d12264a",sx+9,sy+8,1,5);}
    }else if(t.kind==="cavefloor"){
     if(r>.45){box(c,"#e2d0ff24",sx+4,sy+4,3,2);box(c,"#18152a33",sx+10,sy+12,4,1);}
    }else if(t.kind==="sand"){
     box(c,r>.5?"#fff6d51c":"#6e624c12",sx,sy,T,T);
     if(r>.37){box(c,"#9f845749",sx+3,sy+4,2,1);box(c,"#fff8dc88",sx+10,sy+12,3,1);}
    }else if(t.kind==="grass"){
     box(c,r>.5?"#ffffff10":"#0000000c",sx,sy,T,T);
     if(r>.35){
      const palette=t.biome==="lital"?["#f0faff99","#829fbc66"]:t.biome==="fleet"?["#e4c78d88","#92724866"]:t.biome==="ubol"?["#e3c1fc99","#62447955"]:t.biome==="greply"?["#a2d98488","#245a3e99"]:["#c5dc8d99","#446d4277"];
      box(c,palette[1],sx+4,sy+11,6,1);box(c,palette[0],sx+5,sy+8,2,3);box(c,palette[0],sx+8,sy+6,1,5);
      if(d>.9)box(c,t.biome==="ubol"?"#ebcaff":t.biome==="lital"?"#ffffff":"#f5d49b",sx+10,sy+5,2,2);
     }
    }else if(t.kind==="core"&&r>.6){box(c,"#d8e8df44",sx+2,sy+2,T-4,1);box(c,"#5e7c7c44",sx+2,sy+T-3,T-4,1);}
    if(t.flower)flowers.push({x,y,kind:"flower",variant:t.flower});
    if(t.node){const kind=t.node==="wood"&&t.biome==="fleet"?"cactus":t.node==="wood"&&t.biome==="lital"?"pine":t.node==="wood"&&t.biome==="greply"?"jungleTree":t.node==="wood"&&t.biome==="ubol"?"crystalTree":t.node;nodes.push({x,y,t,kind,variant:r<.023?1:0});}
    const other=Q.at(W,x,y,t);if(other)extras.push({x,y,kind:other});
   }
   builds++;return {canvas,tiles,nodes,extras,flowers,waves,fragments};
  }
  function entry(cache,cx,cy,diving){const key=cx+","+cy+":"+(diving?1:0),tiles=cache.get(cx,cy);let e=entries.get(key);if(e?.tiles===tiles){hits++;entries.delete(key);}else{entries.delete(key);e=build(cx,cy,tiles,diving);}entries.set(key,e);while(entries.size>limit)entries.delete(entries.keys().next().value);return e;}
  function draw(ctx,cache,v,p,time,{nodeAvailable,miscAvailable}){
   const out=[],cl=Math.floor(v.xmin/S),cr=Math.floor(v.xmax/S),cb=Math.floor(v.ymin/S),ct=Math.floor(v.ymax/S),visible=o=>o.x>=v.xmin&&o.x<=v.xmax&&o.y>=v.ymin&&o.y<=v.ymax;
   const sx=x=>Math.floor(v.ox+x*T),sy=y=>Math.floor(v.oy-(y+1)*T);
   const add=o=>out.push({kind:o.kind,x:sx(o.x)+T/2,y:sy(o.y)+T-2,variant:o.variant||0});
   const now=Date.now();
   for(let cy=cb;cy<=ct;cy++)for(let cx=cl;cx<=cr;cx++){
    const e=entry(cache,cx,cy,!!p.diving);ctx.drawImage(e.canvas,sx(cx*S),Math.floor(v.oy-(cy+1)*P));draws++;
    for(const o of e.flowers)if(visible(o))add(o);
    for(const o of e.nodes)if(visible(o)&&nodeAvailable(o.x,o.y,o.t,now))add(o);
    for(const o of e.extras)if(visible(o)&&miscAvailable(o.x,o.y,o.kind,now))add(o);
    for(const o of e.fragments)if(visible(o)&&!p.fragmentMined?.[o.x+","+o.y])add({...o,kind:"fragment"});
    for(const o of e.waves){if(!visible(o))continue;const x=sx(o.x),y=sy(o.y),phase=Math.sin(time/850+o.r*35)*2;box(ctx,p.diving?"#74b1be36":"#b5e4e18a",x+3,y+9+phase,10,1);box(ctx,"#c3eee23d",x+6,y+11+phase,5,1);}
   }
   return out;
  }
  return {draw,clear(){entries.clear();},get stats(){return {size:entries.size,builds,hits,draws,max:limit};}};
 }
 return {create};
})();
