require("./world.js");require("./save.js");const a=require("node:assert/strict"),W=OPTWorld,S=OPTSave;
const snap=()=>JSON.stringify(W.islands());
W.setSeed(0);W.setIronMap(false);const legacy=snap();a.equal(W.ISLANDS[1].x,10000);a.equal(W.IRON.x,1050);
const old=W.restoreExtras({}, {chessEggs:{board:true,invalid:true}});a.equal(old.worldSeed,0);a.deepEqual(old.chessEggs,{board:true});
let flowers=0,layouts=new Set();
for(let seed=1;seed<=100;seed++){
 W.setSeed(seed);W.setIronMap(true);const first=snap(),eggs=JSON.stringify(W.eggs());layouts.add(first);
 a.equal(W.eggs().length,13);a.equal(new Set(W.eggs().map(e=>e.id)).size,13);
 a(W.ISLANDS.slice(1).every(i=>Math.hypot(i.x,i.y+1000)===10000));
 const islands=W.islands();for(let i=0;i<islands.length;i++)for(let j=0;j<i;j++)a(Math.hypot(islands[i].x-islands[j].x,islands[i].y-islands[j].y)>=128);
 a(W.caveEntrances().every(c=>W.tile(c.surfaceX,c.surfaceY).kind==="grass"));
 a(W.eggs().every(e=>W.tile(e.x,e.y).kind==="grass"&&!W.tile(e.x,e.y).node));
 const flower=islands.find(i=>i.id==="flowerIsland");if(flower){flowers++;let count=0;for(let x=-30;x<=30;x++)for(let y=-30;y<=30;y++)if(W.tile(flower.x+x,flower.y+y).flower)count++;a(count>0);}
 W.setIronMap(false);const pre=W.eggs();W.setIronMap(true);a(pre.every(e=>W.eggs().some(x=>JSON.stringify(x)===JSON.stringify(e))));
 W.setSeed(seed);a.equal(snap(),first);a.equal(JSON.stringify(W.eggs()),eggs);
}
a(layouts.size>90);a(flowers>10&&flowers<50);
W.setIronMap(false);W.setSeed(0);a.equal(snap(),legacy);const cache=W.cache(4),before=W.at(cache,350,-1000);W.setSeed(42);a.deepEqual(W.at(cache,350,-1000),W.tile(350,-1000));W.setSeed(0);a.deepEqual(W.at(cache,350,-1000),before);
const p=W.restoreExtras({},{}),e=W.eggs()[0];p.x=e.x+100;p.y=e.y;a.equal(W.collectEgg(p),null);p.x=e.x+.5;p.y=e.y+.5;a.equal(W.collectEgg(p).id,e.id);a.equal(W.collectEgg(p),null);a(W.restoreExtras({},JSON.parse(JSON.stringify(p))).chessEggs[e.id]);W.setCave("normal");a.equal(W.eggs().length,0);a.equal(W.collectEgg(p),null);W.setCave(null);
console.log("OPT seed, island, flower and chess egg tests passed; flower worlds: "+flowers+"/100");
