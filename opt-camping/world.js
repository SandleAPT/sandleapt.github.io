globalThis.OPTWorld = (function worldFactory(){
 const SIZE=16, ISLANDS=[{id:"start",name:"외딴섬",x:0,y:-1000,r:64,color:"#6c9c56"},{id:"fleet",name:"플릿섬",x:10000,y:-1000,r:64,color:"#b5a35e"},{id:"lital",name:"라이털섬",x:-10000,y:-1000,r:64,color:"#709eab"},{id:"greply",name:"그레플리섬",x:0,y:-11000,r:64,color:"#508f65"},{id:"ubol",name:"유볼섬",x:0,y:9000,r:64,color:"#a08abb"}],CORE={x:0,y:0};
 const BIOMES={start:{name:"온대 숲",ground:["#6c9c56"],sand:"#dbc68c",ore:"copper"},fleet:{name:"황금빛 사막",ground:["#c6a66b","#d2b77e","#b79b62"],sand:"#efd49c",ore:"copper"},lital:{name:"빙설 고원",ground:["#c5dce0","#adcbd3","#dce9e6"],sand:"#a7c5d0",ore:"iron"},greply:{name:"깊은 밀림",ground:["#3c7551","#4b8958","#598d53"],sand:"#c8ba84",ore:"gold"},ubol:{name:"보랏빛 수정지대",ground:["#877ca5","#9e8ab5","#766b99"],sand:"#c9b6c9",ore:"amethyst"}};
 const COPPER={id:"copperIsland",name:"구리섬",x:350,y:-1000,r:64,color:"#b67c54"},EMPTY={id:"emptyIsland",name:"텅빈섬",x:700,y:-1000,r:64,color:"#c7bda4"},IRON={id:"ironIsland",name:"철철섬",x:1050,y:-1000,r:64,color:"#818d99"};
 let ironMap=false,revision=0,cave=null,seed=0,flower=null,eggCache=null;
 const originals=[...ISLANDS,COPPER,EMPTY,IRON].map(a=>({x:a.x,y:a.y}));
 const FLOWER={id:"flowerIsland",name:"꽃섬",x:450,y:-1380,r:64,color:"#e3a0bd"};
 const validSeed=v=>Number.isInteger(v)&&v>=0&&v<=4294967295;
 function randomSeed(){return Math.floor(Math.random()*4294967295)+1;}
 function seeded(v,i){let x=(v+Math.imul(i+1,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296;}
 function setSeed(v){if(!validSeed(v))throw Error("invalid_seed");seed=v;const all=[...ISLANDS,COPPER,EMPTY,IRON];all.forEach((a,i)=>Object.assign(a,originals[i]));
 if(seed){const rotations=[[10000,0],[9600,2800],[9600,-2800],[9360,3520],[9360,-3520]];const [x,y]=rotations[Math.floor(seeded(seed,0)*rotations.length)];
 for(const [i,dx,dy] of [[1,x,y],[2,-x,-y],[3,y,-x],[4,-y,x]]){all[i].x=dx;all[i].y=-1000+dy;}
 for(let i=5;i<8;i++){all[i].x=originals[i].x+Math.floor(seeded(seed,i)*81)-40;all[i].y=-1000+Math.floor(seeded(seed,i+20)*161)-80;}}
 flower=seed===0||seeded(seed,41)<.30?{...FLOWER,x:450+(seed?Math.floor(seeded(seed,42)*101)-50:0),y:-1380+(seed?Math.floor(seeded(seed,43)*101)-50:0)}:null;
 CAVES[0].surfaceX=ISLANDS[0].x+16;CAVES[0].surfaceY=ISLANDS[0].y;CAVES[1].surfaceX=IRON.x+16;CAVES[1].surfaceY=IRON.y;
 eggCache=null;revision++;
 }
 function getSeed(){return seed;}
 const EGG_TYPES=[{id:"board",name:"체스판",glyph:"▦"},...["백","흑"].flatMap((side,i)=>["킹","퀸","룩","비숍","나이트","폰"].map((name,j)=>({id:(i?"b":"w")+j,name:side+" "+name,glyph:(i?["♚","♛","♜","♝","♞","♟"]:["♔","♕","♖","♗","♘","♙"])[j]})))];
 function eggs(){if(cave)return [];if(eggCache)return eggCache;
 const all=[...ISLANDS,COPPER,EMPTY,IRON],out=[];for(let i=0;i<EGG_TYPES.length;i++){const a=all[i%all.length];if(a===IRON&&!ironMap)continue;
 for(let j=0;j<300;j++){const x=a.x+Math.floor(seeded(seed+991,i*701+j*2)*85)-42,y=a.y+Math.floor(seeded(seed+991,i*701+j*2+1)*85)-42;const t=tile(x,y);if(t.kind!=="grass"||t.node||Math.hypot(x-a.x,y-a.y)<8||caveEntrances().some(c=>Math.hypot(x-c.surfaceX,y-c.surfaceY)<4)||out.some(e=>Math.hypot(x-e.x,y-e.y)<5))continue;out.push({...EGG_TYPES[i],x,y,variant:i});break;}}
 eggCache=out;return out;
 }
 function restoreExtras(p,s){p.worldSeed=validSeed(s?.worldSeed)?s.worldSeed:0;p.chessEggs={};for(const e of EGG_TYPES)if(s?.chessEggs?.[e.id]===true)p.chessEggs[e.id]=true;return p;}
 function nearbyEgg(p){if(cave)return null;return eggs().find(e=>!p.chessEggs?.[e.id]&&Math.hypot(p.x-e.x-.5,p.y-e.y-.5)<=2.8)||null;}
 function collectEgg(p){const e=nearbyEgg(p);if(!e)return null;p.chessEggs[e.id]=true;return e;}
 const CAVES=[{id:'normal',name:'동굴',x:200000,y:200000,surfaceX:16,surfaceY:-1000},{id:'amethyst',name:'자수정 동굴',x:200100,y:200000,surfaceX:1066,surfaceY:-1000,requiresMap:true}];
 function setCave(id){const next=CAVES.find(a=>a.id===id)||null;if(cave!==next){cave=next;revision++;}}
 function caveEntrances(){return CAVES.filter(a=>!a.requiresMap||ironMap);}
 function nearbyEntrance(p){return !cave&&caveEntrances().find(a=>Math.hypot(p.x-a.surfaceX-.5,p.y-a.surfaceY-.5)<=3.2);}
 function enter(p){const a=nearbyEntrance(p);if(!a)return false;p.cave=a.id;p.x=a.x+.5;p.y=a.y+.5;p.diving=false;setCave(a.id);return true;}
 function leave(p){if(!cave||p.cave!==cave.id||Math.hypot(p.x-cave.x-.5,p.y-cave.y-.5)>3.2)return false;const a=cave;setCave(null);p.cave=null;p.x=a.surfaceX+.5;p.y=a.surfaceY+.5;return true;}
 function restoreCave(p,s){const a=caveEntrances().find(a=>a.id===s?.cave);p.cave=a?a.id:null;setCave(p.cave);if(a&&tile(p.x,p.y).kind!=='cavefloor'){p.x=a.x+.5;p.y=a.y+.5;}return p;}
 function setIronMap(v){v=!!v;if(ironMap!==v){ironMap=v;eggCache=null;revision++;}}
 function islands(){return [...ISLANDS,COPPER,EMPTY,...(ironMap?[IRON]:[]),...(flower?[flower]:[])];}
 function grantMap(p){if(p.ironMap)return false;p.ironMap=true;setIronMap(true);return true;}
 Object.assign(BIOMES,{copperIsland:{name:"구리섬",ground:["#b67c54","#a96e48","#c89464"],sand:"#dbb98c",ore:"copper"},emptyIsland:{name:"텅빈섬",ground:["#c7bda4","#bfb497"],sand:"#e0d5b8",ore:null},ironIsland:{name:"철철섬",ground:["#818d99","#717f8a","#a0a7ac"],sand:"#b8b9b7",ore:"iron"}});
 BIOMES.lital.ore="coal";BIOMES.flowerIsland={name:"꽃섬",ground:["#81a96c","#91b77e","#a4bc83"],sand:"#f0d7af",ore:null};setSeed(0);
 function hash(x,y){let n=(Math.imul(x,374761393)+Math.imul(y,668265263)^Math.imul(seed,0x45d9f3b))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
 function tile(x,y){x=Math.floor(x);y=Math.floor(y);if(cave){const dx=x-cave.x,dy=y-cave.y,d=Math.hypot(dx,dy),h=hash(x,y),edge=23+2*Math.sin(Math.atan2(dy,dx)*5);if(d>edge)return {kind:'wall',color:cave.id==='amethyst'?'#2a203c':'#242d36',node:null,biome:cave.id};let node=null;if(d>3){if(cave.id==='amethyst'){if(h<.18)node='amethyst';else if(h<.23)node='stone';}else if(h<.065)node='stone';else if(h<.11)node='coal';else if(h<.15)node='copper';else if(h<.19)node='gold';}return {kind:'cavefloor',color:cave.id==='amethyst'?(h<.5?'#534363':'#594a70'):(h<.5?'#47525a':'#505b62'),node,biome:cave.id};}if(Math.hypot(x,y)<=5)return {kind:"core",color:"#a3aaa5",node:null,biome:"core"};for(const a of islands()){const dx=x-a.x,dy=y-a.y;if(Math.abs(dx)>=64||Math.abs(dy)>=64)continue;const ang=Math.atan2(dy,dx),edge=57+4*Math.sin(ang*5)+2*Math.cos(ang*9),d=Math.hypot(dx,dy);if(d>=edge)continue;const beach=d>edge-5,b=BIOMES[a.id];let node=null;const h=hash(x,y),pattern=Math.floor((Math.sin(dx*.13)+Math.cos(dy*.17)+2)/4*b.ground.length);if(!beach&&d>3){if(a.id==="flowerIsland"){if(h<.035)node="wood";else if(h<.06)node="berry";}else if(a.id==="copperIsland"||a.id==="ironIsland"){if(h<.10)node=b.ore;else if(h<.18)node="coal";}else if(a.id!=="emptyIsland"){if(h<.045)node="wood";else if(h<.065)node="stone";else if(h<.078)node="berry";else if(h<.095)node=b.ore;else if(h<.115)node="coal";}}return {kind:beach?"sand":"grass",color:beach?b.sand:b.ground[Math.min(pattern,b.ground.length-1)],node,biome:a.id,...(a.id==="flowerIsland"&&!beach&&!node&&h>.55?{flower:1+Math.floor(h*997)%5}:{})};}return {kind:"water",color:"#26617a",node:null,biome:"ocean"};}
 function fragment(x,y){x=Math.floor(x);y=Math.floor(y);if(hash(x+9187,y-1723)>.035)return false;for(const a of islands()){const d=Math.hypot(x-a.x,y-a.y);if(d>=65&&d<=85)return tile(x,y).kind==="water";}return false;}
 function cache(max=64){const map=new Map();let rev=revision;return {get(cx,cy){if(rev!==revision){map.clear();rev=revision;}const key=cx+","+cy;if(map.has(key)){const hit=map.get(key);map.delete(key);map.set(key,hit);return hit;}const tiles=[];for(let j=0;j<SIZE;j++)for(let i=0;i<SIZE;i++)tiles.push(tile(cx*SIZE+i,cy*SIZE+j));map.set(key,tiles);while(map.size>max)map.delete(map.keys().next().value);return tiles;},get size(){if(rev!==revision){map.clear();rev=revision;}return map.size;}};}
 function at(c,x,y){const ix=Math.floor(x),iy=Math.floor(y),cx=Math.floor(ix/SIZE),cy=Math.floor(iy/SIZE);return c.get(cx,cy)[(iy-cy*SIZE)*SIZE+ix-cx*SIZE];}
 function step(p,dx,dy,boat){const dist=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(dist/.4));for(let i=0;i<n;i++){const x=p.x+dx/n,y=p.y+dy/n;const k=tile(x,y).kind;if(k==="wall"||(!boat&&k==="water"))break;p.x=x;p.y=y;}return p;}
 return {SIZE,ISLANDS,CORE,BIOMES,validSeed,randomSeed,setSeed,getSeed,EGG_TYPES,eggs,restoreExtras,nearbyEgg,collectEgg,COPPER,EMPTY,IRON,islands,setIronMap,grantMap,CAVES,setCave,caveEntrances,nearbyEntrance,enter,leave,restoreCave,hash,tile,fragment,cache,at,step};
})();
