/* OPT Camping furnace: fuel-specific batches, persistent single job. */
globalThis.OPTForge=(()=>{
 const FURNACE_STONE=8,ORE=1,FUEL=1,TIME=3000,INGOTS=3,HANDLE=2;
 const recipes={copper:{wood:1,coal:2},iron:{coal:1}};
 function restore(p,s){p.furnace=s?.furnace===true;p.ingots=Number.isSafeInteger(s?.ingots)&&s.ingots>=0?s.ingots:0;p.ironIngots=Number.isSafeInteger(s?.ironIngots)&&s.ironIngots>=0?s.ironIngots:0;p.copperPickaxe=s?.copperPickaxe===true;if(p.copperPickaxe)p.pickaxe=true;const j=s?.forgeJob;const metal=j?.metal==="iron"?"iron":"copper";p.forgeJob=p.furnace&&Number.isSafeInteger(j?.end)&&j.end>0?{end:j.end,metal,count:metal==="copper"&&j.count===2?2:1}:null;return p;}
 function build(p){if(p.furnace)return "already";if(p.stone<FURNACE_STONE)return "materials";p.stone-=FURNACE_STONE;p.furnace=true;return "ok";}
 function finish(p,now=Date.now()){if(!p.forgeJob||now<p.forgeJob.end)return false;const j=p.forgeJob;p.forgeJob=null;if(j.metal==="iron")p.ironIngots+=j.count;else p.ingots+=j.count;return true;}
 function start(p,now=Date.now(),fuel="wood",metal="copper"){const count=recipes[metal]?.[fuel];if(!["copper","iron"].includes(metal)||!["wood","coal"].includes(fuel)||!count)return "fuel";if(!p.furnace)return "furnace";if(p.forgeJob)return "busy";if(!Number.isFinite(p[metal])||p[metal]<count||!Number.isFinite(p[fuel])||p[fuel]<FUEL)return "materials";p[metal]-=count;p[fuel]-=FUEL;p.forgeJob={end:now+TIME,metal,count};return "ok";}
 function upgrade(p){if(p.copperPickaxe)return "already";if(p.ingots<INGOTS||p.wood<HANDLE)return "materials";p.ingots-=INGOTS;p.wood-=HANDLE;p.copperPickaxe=true;p.pickaxe=true;return "ok";}
 const cooldown=p=>p.copperPickaxe?350:850;
 return {FURNACE_STONE,ORE,FUEL,TIME,INGOTS,HANDLE,restore,build,finish,start,upgrade,cooldown};
})();