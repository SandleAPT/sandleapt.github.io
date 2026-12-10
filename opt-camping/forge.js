/* OPT Camping furnace & tool progression. One persistent job at a time. */
globalThis.OPTForge=(()=>{
 const FURNACE_STONE=8,ORE=1,FUEL=1,TIME=3000,INGOTS=3,HANDLE=2;
 function restore(p,s){p.furnace=s?.furnace===true;p.ingots=Number.isSafeInteger(s?.ingots)&&s.ingots>=0?s.ingots:0;p.copperPickaxe=s?.copperPickaxe===true;if(p.copperPickaxe)p.pickaxe=true;p.forgeJob=p.furnace&&Number.isSafeInteger(s?.forgeJob?.end)&&s.forgeJob.end>0?{end:s.forgeJob.end}:null;return p;}
 function build(p){if(p.furnace)return "already";if(p.stone<FURNACE_STONE)return "materials";p.stone-=FURNACE_STONE;p.furnace=true;return "ok";}
 function finish(p,now=Date.now()){if(!p.forgeJob||now<p.forgeJob.end)return false;p.forgeJob=null;p.ingots++;return true;}
 function start(p,now=Date.now(),fuel="wood"){if(fuel!=="wood"&&fuel!=="coal")return "fuel";if(!p.furnace)return "furnace";if(p.forgeJob)return "busy";if(p.copper<ORE||!Number.isFinite(p[fuel])||p[fuel]<FUEL)return "materials";p.copper-=ORE;p[fuel]-=FUEL;p.forgeJob={end:now+TIME};return "ok";}
 function upgrade(p){if(p.copperPickaxe)return "already";if(p.ingots<INGOTS||p.wood<HANDLE)return "materials";p.ingots-=INGOTS;p.wood-=HANDLE;p.copperPickaxe=true;p.pickaxe=true;return "ok";}
 const cooldown=p=>p.copperPickaxe?350:850;
 return {FURNACE_STONE,ORE,FUEL,TIME,INGOTS,HANDLE,restore,build,finish,start,upgrade,cooldown};
})();