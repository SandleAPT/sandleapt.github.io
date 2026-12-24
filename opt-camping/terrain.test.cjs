const a=require('node:assert/strict'),fs=require('node:fs');require('./world.js');require('./misc.js');require('./terrain.js');require('./mining.js');
const W=OPTWorld,Q=OPTMisc,M=OPTMining,T=18;
let painted=0,blits=0,created=0;const context=()=>({fillRect(){painted++;},drawImage(){blits++;}});
const rend=OPTTerrain.create(W,Q,{tileSize:T,limit:32,canvasFactory(){created++;return {width:0,height:0,getContext:context};}});
const cache=W.cache(96),ctx=context(),p={x:.5,y:-999.5,used:{},mined:{},fragmentMined:{},diving:false};Q.restore(p,null);
const view=(x,y,w=390,h=720)=>({w,h,ox:w/2-x*T,oy:h/2+y*T,xmin:Math.floor(x-w/(2*T))-1,xmax:Math.ceil(x+w/(2*T))+1,ymin:Math.floor(y-h/(2*T))-1,ymax:Math.ceil(y+h/(2*T))+1});
const hooks={nodeAvailable:(x,y,t,now)=>M.available(p,x,y,t,now),miscAvailable:(x,y,k,now)=>Q.available(p,x,y,k,now)};
W.setSeed(0);W.setCave(null);let v=view(p.x,p.y);
const first=rend.draw(ctx,cache,v,p,0,hooks),stats=rend.stats; a(stats.builds>0);a.equal(created,stats.builds);a(stats.size<=32);
const second=rend.draw(ctx,cache,v,p,16,hooks);a.deepEqual(second,first);a.equal(rend.stats.builds,stats.builds);a.equal(rend.stats.hits,stats.draws);a(rend.stats.draws-stats.draws<(v.xmax-v.xmin+1)*(v.ymax-v.ymin+1)/20);
const old=new Set();for(let y=v.ymin;y<=v.ymax;y++)for(let x=v.xmin;x<=v.xmax;x++){const t=W.tile(x,y),other=Q.at(W,x,y,t);if(M.available(p,x,y,t))old.add([t.node==="wood"&&t.biome==="fleet"?"cactus":t.node==="wood"&&t.biome==="lital"?"pine":t.node,Math.floor(v.ox+x*T)+T/2,Math.floor(v.oy-(y+1)*T)+T-2].join(","));if(other)old.add([other,Math.floor(v.ox+x*T)+T/2,Math.floor(v.oy-(y+1)*T)+T-2].join(","));if(t.flower)old.add(["flower",Math.floor(v.ox+x*T)+T/2,Math.floor(v.oy-(y+1)*T)+T-2].join(","));}
a.deepEqual(new Set(first.map(o=>[o.kind,o.x,o.y].join(","))),old);
const node=first.find(e=>e.kind==="wood"||e.kind==="berry"||e.kind==="stone");a(node);const x=Math.round((node.x-T/2-v.ox)/T),y=Math.round((v.oy-(node.y-T+2))/T-1);p.used[x+","+y]=Date.now();const after=rend.draw(ctx,cache,v,p,32,hooks);a(!after.some(o=>o.x===node.x&&o.y===node.y&&o.kind===node.kind));a.equal(rend.stats.builds,stats.builds);p.used={};
W.setSeed(1234);rend.draw(ctx,cache,v,p,48,hooks);a(rend.stats.builds>stats.builds);const beforeCave=rend.stats.builds;W.setCave("normal");v=view(200000,200000);rend.draw(ctx,cache,v,p,64,hooks);a(rend.stats.builds>beforeCave);W.setCave(null);
W.setSeed(0);p.diving=true;v=view(72,-1000);let under=rend.draw(ctx,cache,v,p,80,hooks);let fragment=under.find(o=>o.kind==="fragment");a(fragment);const fx=Math.round((fragment.x-T/2-v.ox)/T),fy=Math.round((v.oy-(fragment.y-T+2))/T-1);p.fragmentMined[fx+","+fy]=true;under=rend.draw(ctx,cache,v,p,96,hooks);a(!under.some(o=>o.kind==="fragment"&&o.x===fragment.x&&o.y===fragment.y));p.diving=false;v=view(72,-1000);a(!rend.draw(ctx,cache,v,p,112,hooks).some(o=>o.kind==="fragment"));
for(let x=0;x<2000;x+=100)rend.draw(ctx,cache,view(x,-1000),p,128,hooks);a(rend.stats.size<=32);
const src=fs.readFileSync(require.resolve('./game.js'),'utf8'),html=fs.readFileSync(require.resolve('./index.html'),'utf8');a(src.includes('terrain.draw(ctx,cache'));a(src.includes('ResizeObserver'));a(!src.includes('for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++)'));const terrainScript=html.search(/terrain\.js\?v=\d+/),gameScript=html.search(/game\.js\?v=\d+/);a(terrainScript>=0&&gameScript>terrainScript);
console.log('OPT terrain: static chunk reuse, visible nodes match legacy, dynamic gather/depletion, seed/cave invalidation, diving fragments and LRU bounds passed');
console.log('Ground blits per stationary frame:',stats.draws,'vs',((view(.5,-999.5).xmax-view(.5,-999.5).xmin+1)*(view(.5,-999.5).ymax-view(.5,-999.5).ymin+1)),'legacy tile draws before decorative layers.');

