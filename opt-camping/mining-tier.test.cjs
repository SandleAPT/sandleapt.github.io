require("./world.js");require("./mining.js");require("./forge.js");
const a=require("node:assert/strict"),W=OPTWorld,M=OPTMining,F=OPTForge;
const make=s=>{const p=M.restore({wood:10,stone:10,berry:0,used:{}},s);F.restore(p,s);return p;};
const tiers=[{}, {pickaxe:true}, {pickaxe:true,copperPickaxe:true}, {pickaxe:true,copperPickaxe:true,ironPickaxe:true}];
for(const [i,s] of tiers.entries()){
 for(const [node,min,fail] of [["copper",1,"tool"],["coal",1,"tool"],["iron",2,"copper_tool"],["gold",3,"iron_tool"],["amethyst",4,"gold_tool"]]){
  const p=make(s),t={node},before=JSON.stringify(p);
  const result=M.collect(p,5,-9,t,1000);
  if(i<min){a.equal(result.status,fail);a.equal(JSON.stringify(p),before);a(M.available(p,5,-9,t,1001));a(M.failureMessage(fail));}
  else{a.equal(result.status,"ok");a.equal(p[node],1);a.equal(p.mined["5,-9"],true);a.equal(M.collect(p,5,-9,t,900000).status,"empty");a.equal(p[node],1);}
 }
}
const p=make({pickaxe:true,iron:4,ingots:2,ironIngots:3,furnace:true,forgeJob:{end:5000,metal:"iron",count:1},crystals:{fleet:true},mined:{"1,2":true}});
const before=JSON.stringify(p);a.equal(M.collect(p,8,9,{node:"iron"},1000).status,"copper_tool");a.equal(JSON.stringify(p),before);
p.copperPickaxe=true;a.equal(M.collect(p,8,9,{node:"iron"},1001).status,"ok");const restored=make(JSON.parse(JSON.stringify(p)));a.equal(restored.iron,5);a(restored.copperPickaxe);a(restored.crystals.fleet);a(restored.mined["1,2"]&&restored.mined["8,9"]);a.equal(restored.ingots,2);a.deepEqual(restored.forgeJob,{end:5000,metal:"iron",count:1});a(F.finish(restored,5000));a.equal(restored.ironIngots,4);a(!F.finish(restored,5000));
const invalid=make({pickaxe:true});invalid.copperPickaxe="true";a.equal(M.collect(invalid,1,1,{node:"iron"}).status,"copper_tool");a.equal(M.failureMessage("copper_tool"),"철 광석은 구리 곡괭이 이상으로만 캘 수 있어!");
W.setIronMap(true);let spot;for(let x=-40;x<=40&&!spot;x++)for(let y=-40;y<=40;y++){const t=W.tile(W.IRON.x+x,W.IRON.y+y);if(t.node==="iron"){spot={x:W.IRON.x+x,y:W.IRON.y+y,t};break;}}a(spot);const miner=make({pickaxe:true});a.equal(M.collect(miner,spot.x,spot.y,spot.t).status,"copper_tool");miner.copperPickaxe=true;a.equal(M.collect(miner,spot.x,spot.y,spot.t).status,"ok");W.setIronMap(false);
console.log("OPT mining tier regression passed");