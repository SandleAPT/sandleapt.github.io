/* Optional, backwards-compatible miscellaneous camping items. */
globalThis.OPTMisc=(()=>{
 const ITEMS={herb:{name:"야생 약초",icon:"🌿",description:"풀밭에서 발견해. 먹으면 HP 10 회복."},shell:{name:"조개껍데기",icon:"🐚",description:"섬의 모래사장에서 발견하는 수집품. 조개 장식 재료."},bandage:{name:"응급 붕대",icon:"🩹",description:"사용하면 HP 35 회복. 약초 2개와 나무 1개로 제작."},lantern:{name:"랜턴",icon:"🏮",description:"밤과 동굴에서 주변을 더 넓게 밝혀 줘. 가방에서 켜고 끌 수 있어."},charm:{name:"조개 장식",icon:"📿",description:"조개껍데기 3개와 나무 1개로 만든 탐험 기념품. 능력치 보너스 없음."}};
 const RECIPES={bandage:{herb:2,wood:1},lantern:{ingots:1,wood:2,coal:1},charm:{shell:3,wood:1}};
 const n=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 function restore(p,s){p.misc={};for(const k of Object.keys(ITEMS))p.misc[k]=n(s?.misc?.[k]);for(const k of ["lantern","charm"])p.misc[k]=Math.min(1,p.misc[k]);p.misc.lanternOn=p.misc.lantern>0&&s?.misc?.lanternOn===true;return p;}
 function at(W,x,y,t){if(!t||t.node||t.flower||t.biome==="emptyIsland"||!["grass","sand"].includes(t.kind))return null;const r=W.hash(x+9173,y-6147);return t.kind==="sand"?(r<.035?"shell":null):(["fleet","lital"].includes(t.biome)?null:r<.017?"herb":null);}
 const key=(x,y)=>"misc:"+x+","+y;
 function available(p,x,y,kind,now=Date.now()){return !!kind&&(p.used?.[key(x,y)]===undefined||now-p.used[key(x,y)]>=60000);}
 function nearest(p,W,atTile,max=3.2,now=Date.now()){let best=null;for(let y=Math.floor(p.y)-3;y<=Math.floor(p.y)+3;y++)for(let x=Math.floor(p.x)-3;x<=Math.floor(p.x)+3;x++){const d=Math.hypot(p.x-x-.5,p.y-y-.5);if(d>=max)continue;const kind=at(W,x,y,atTile(x,y));if(available(p,x,y,kind,now)){best={x,y,kind};max=d;}}return best;}
 function collect(p,W,x,y,t,now=Date.now()){const kind=at(W,x,y,t);if(!available(p,x,y,kind,now)||Math.hypot(p.x-x-.5,p.y-y-.5)>=3.2||p.misc[kind]>=Number.MAX_SAFE_INTEGER)return null;p.misc[kind]++;p.used[key(x,y)]=now;return kind;}
 const stock=(p,k)=>Object.hasOwn(ITEMS,k)?n(p.misc?.[k]):n(p[k]);
 function craftStatus(p,id,near){const cost=RECIPES[id];if(!cost)return "invalid";if(id!=="bandage"&&p.misc[id])return "already";if(!near)return "bench";if(p.misc[id]>=Number.MAX_SAFE_INTEGER)return "already";return Object.entries(cost).every(([k,v])=>stock(p,k)>=v)?"ok":"materials";}
 function craft(p,id,near){const state=craftStatus(p,id,near);if(state!=="ok")return state;for(const [k,v] of Object.entries(RECIPES[id])){if(Object.hasOwn(ITEMS,k))p.misc[k]-=v;else p[k]-=v;}p.misc[id]++;return "ok";}
 function use(p,id){if(!ITEMS[id]||!p.misc[id])return "invalid";if(id==="lantern"){p.misc.lanternOn=!p.misc.lanternOn;return "ok";}const heal=id==="herb"?10:id==="bandage"?35:0;if(!heal||p.hp>=100)return "invalid";p.misc[id]--;p.hp=Math.min(100,p.hp+heal);return "ok";}
 return {ITEMS,RECIPES,restore,at,available,nearest,collect,craftStatus,craft,use};
})();
