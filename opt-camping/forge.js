/* OPT Camping installed facilities and metal progression. Game-only recipes. */
globalThis.OPTForge=(()=>{
 const FURNACE_STONE=8,ORE=1,FUEL=1,TIME=3000,INGOTS=3,HANDLE=2,GOLD_TIME=6000,DIAMOND_TIME=5000,GOLD_MAX=30;
 const recipes={copper:{wood:1,coal:2},iron:{coal:1}};
 const costs={composite:{ironIngots:4,goldIngots:2},goldPick:{goldIngots:3,wood:2},bench:{wood:5},furnace:{stone:8},cauldron:{ironIngots:4},suit:{ironIngots:3,wood:2},ironPick:{ironIngots:3,wood:2}};
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const position=v=>v&&Number.isSafeInteger(v.x)&&Number.isSafeInteger(v.y)&&Math.abs(v.x)<1e7&&Math.abs(v.y)<1e7?{x:v.x,y:v.y}:null;
 function restore(p,s){p.furnace=s?.furnace===true;p.ingots=count(s?.ingots);p.ironIngots=count(s?.ironIngots);p.goldIngots=count(s?.goldIngots);p.liquidGold=count(s?.liquidGold);p.goldFragments=count(s?.goldFragments);p.copperPickaxe=s?.copperPickaxe===true;p.ironPickaxe=s?.ironPickaxe===true;if(p.ironPickaxe)p.copperPickaxe=true;if(p.copperPickaxe)p.pickaxe=true;p.bench=s?.bench===true;p.cauldron=s?.cauldron===true;p.composite=s?.composite===true;p.suit=s?.suit===true;p.diving=s?.diving===true&&p.suit;p.facilities={bench:position(s?.facilities?.bench),furnace:position(s?.facilities?.furnace),cauldron:position(s?.facilities?.cauldron),composite:position(s?.facilities?.composite)};if(p.facilities.bench)p.bench=true;if(p.facilities.furnace)p.furnace=true;if(p.facilities.cauldron)p.cauldron=true;if(p.facilities.composite)p.composite=true;p.fragmentMined={};if(s?.fragmentMined&&typeof s.fragmentMined==="object")for(const [k,v] of Object.entries(s.fragmentMined))if(/^-?\d+,-?\d+$/.test(k)&&v===true)p.fragmentMined[k]=true;const j=s?.forgeJob,metal=j?.metal==="diamond"?"diamond":j?.metal==="iron"?"iron":j?.metal==="gold"?"gold":"copper";p.forgeJob=(metal==="diamond"?p.composite:metal==="gold"?p.cauldron||p.furnace:p.furnace)&&Number.isSafeInteger(j?.end)&&j.end>0?{end:j.end,metal,count:metal==="copper"&&j.count===2?2:1}:null;return p;}
 function affordable(p,c){return Object.entries(c).every(([k,n])=>count(p[k])>=n);}
 function spend(p,c){if(!affordable(p,c))return false;for(const [k,n] of Object.entries(c))p[k]-=n;return true;}
 function near(p,k){const a=p.facilities?.[k];return !!a&&Math.hypot(p.x-a.x-.5,p.y-a.y-.5)<=3.5;}
 function make(p,k){if(!["bench","furnace","cauldron","composite","suit"].includes(k))return "invalid";if(p[k])return "already";if(k!=="bench"&&!near(p,"bench"))return "bench";if(!spend(p,costs[k]))return "materials";p[k]=true;return "ok";}
 function build(p){return make(p,"furnace");}
 function place(p,k,world){if(!["bench","furnace","cauldron","composite"].includes(k)||!p[k]||p.facilities[k])return "invalid";if(k!=="bench"&&!near(p,"bench"))return "bench";if(world.tile(p.x,p.y).kind==="water")return "land";const x0=Math.floor(p.x),y0=Math.floor(p.y),opts=[];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=x0+dx,y=y0+dy,d=Math.hypot(x+.5-p.x,y+.5-p.y);if(d<.85||d>2.7)continue;const t=world.tile(x,y);if(!["grass","sand"].includes(t.kind)||t.node||Object.values(p.facilities).some(a=>a&&a.x===x&&a.y===y)||world.islands().some(a=>Math.hypot(x-a.x,y-a.y)<3.5))continue;opts.push({x,y,d});}opts.sort((a,b)=>a.d-b.d);if(!opts.length)return "space";const {x,y}=opts[0];p.facilities[k]={x,y};return "ok";}
 // Ownership is the existing boolean; a coordinate means installed, null means carried.
 // Do not refund materials or create a second item when picking a facility up.
 const facilityKinds=["bench","furnace","cauldron","composite"];
 function recoverStatus(p,k){
   if(!facilityKinds.includes(k)||!p[k]||!p.facilities?.[k])return "invalid";
   if(p.forgeJob)return "busy";
   if(!near(p,k))return "far";
   return "ok";
 }
 function recover(p,k){
   const result=recoverStatus(p,k);
   if(result!=="ok")return result;
   p.facilities[k]=null;
   return "ok";
 }
 function finish(p,now=Date.now()){if(!p.forgeJob||now<p.forgeJob.end)return false;const j=p.forgeJob;p.forgeJob=null;if(j.metal==="diamond")p.diamonds+=j.count;else if(j.metal==="iron")p.ironIngots+=j.count;else if(j.metal==="gold")p.liquidGold+=j.count;else p.ingots+=j.count;return true;}
 function start(p,now=Date.now(),fuel="wood",metal="copper"){const n=recipes[metal]?.[fuel];if(!["copper","iron"].includes(metal)||!["wood","coal"].includes(fuel)||!n)return "fuel";if(!near(p,"furnace"))return "furnace";if(p.forgeJob)return "busy";if(!spend(p,{[metal]:n,[fuel]:1}))return "materials";p.forgeJob={end:now+TIME,metal,count:n};return "ok";}
 function meltGold(p,now=Date.now()){if(!near(p,"cauldron"))return "cauldron";if(p.forgeJob)return "busy";if(!spend(p,{gold:1,wood:1}))return "materials";p.forgeJob={end:now+GOLD_TIME,metal:"gold",count:1};return "ok";}
 function coolGold(p,world){if(world.tile(p.x,p.y).kind!=="water")return "water";if(!spend(p,{liquidGold:1}))return "materials";p.goldIngots++;return "ok";}
 function combineGold(p){if(!near(p,"bench"))return "bench";if(!spend(p,{goldFragments:2}))return "materials";p.goldIngots++;return "ok";}
 function upgrade(p){if(p.copperPickaxe)return "already";if(!near(p,"bench"))return "bench";if(!spend(p,{ingots:INGOTS,wood:HANDLE}))return "materials";p.copperPickaxe=true;p.pickaxe=true;return "ok";}
 function upgradeIron(p){if(p.ironPickaxe)return "already";if(!near(p,"bench"))return "bench";if(!spend(p,costs.ironPick))return "materials";p.ironPickaxe=true;p.copperPickaxe=true;p.pickaxe=true;return "ok";}
 function toggleDive(p,world){if(!p.suit)return "suit";if(world.tile(p.x,p.y).kind!=="water")return "water";p.diving=!p.diving;return "ok";}
 function fragment(p,world,x,y){return world.fragment(x,y)&&!p.fragmentMined[x+","+y];}
 function collectFragment(p,world,x,y){if(!p.suit||!p.diving||world.tile(p.x,p.y).kind!=="water"||Math.hypot(p.x-x-.5,p.y-y-.5)>3.2||!fragment(p,world,x,y))return false;p.fragmentMined[x+","+y]=true;p.goldFragments++;return true;}
 function upgradeGold(p){if(p.goldDurability>0)return "already";if(!near(p,"bench"))return "bench";if(!p.ironPickaxe)return "iron_pick";if(!spend(p,costs.goldPick))return "materials";p.goldDurability=GOLD_MAX;p.goldEquipped=true;return "ok";}
 function toggleGold(p){if(!(p.goldDurability>0))return "invalid";p.goldEquipped=!p.goldEquipped;return "ok";}
 function combineAmethyst(p){if(!near(p,"bench"))return "bench";if(!spend(p,{amethystFragments:5}))return "materials";p.amethyst++;return "ok";}
 function breakAmethyst(p){if(!near(p,"bench"))return "bench";if(!spend(p,{amethyst:1}))return "materials";p.diamondFragments++;return "ok";}
 function diamond(p,now=Date.now()){if(!near(p,"composite"))return "composite";if(p.forgeJob)return "busy";if(!spend(p,{diamondFragments:1,amethystFragments:1}))return "materials";p.forgeJob={end:now+DIAMOND_TIME,metal:"diamond",count:1};return "ok";}
 const cooldown=p=>p.goldEquipped&&p.goldDurability>0?160:p.ironPickaxe?220:p.copperPickaxe?350:850;
 return {FURNACE_STONE,ORE,FUEL,TIME,GOLD_TIME,DIAMOND_TIME,INGOTS,HANDLE,costs,restore,affordable,near,make,build,place,recoverStatus,recover,finish,start,meltGold,coolGold,combineGold,upgrade,upgradeIron,upgradeGold,toggleGold,combineAmethyst,breakAmethyst,diamond,toggleDive,fragment,collectFragment,cooldown};
})();