globalThis.OPTMining=(()=>{
const ORES=["copper","iron","gold","amethyst","coal"],NAMES={wood:"나무",stone:"돌",berry:"열매",copper:"구리 광석",iron:"철 광석",gold:"금 광석",amethyst:"자수정 광석",coal:"석탄"},COST={wood:3,stone:2};
const isOre=k=>ORES.includes(k);
function restore(p,s){p.pickaxe=s?.pickaxe===true;p.mined={};if(s?.mined&&typeof s.mined==="object"&&!Array.isArray(s.mined))for(const [k,v] of Object.entries(s.mined))if(/^-?\d+,-?\d+$/.test(k)&&v===true)p.mined[k]=true;for(const k of ORES)p[k]=Number.isFinite(s?.[k])?Math.max(0,Math.floor(s[k])):0;p.crystals={};for(const k of ["fleet","lital","greply","ubol"])if(s?.crystals?.[k]===true)p.crystals[k]=true;return p;}
function available(p,x,y,t,now=Date.now()){if(!t.node)return false;const k=x+","+y;return isOre(t.node)?!p.mined[k]:(!p.used[k]||now-p.used[k]>=60000);}
function craft(p){if(p.pickaxe)return "already";if(p.wood<COST.wood||p.stone<COST.stone)return "materials";p.wood-=COST.wood;p.stone-=COST.stone;p.pickaxe=true;return "ok";}
// Tool ownership flags are booleans in persisted saves. Higher tiers retain lower-tier access.
function toolLevel(p){return p.ironPickaxe===true?3:p.copperPickaxe===true?2:p.pickaxe===true?1:0;}
function toolFailure(p,node){const level=toolLevel(p);if(node==="gold"&&level<3)return "iron_tool";if(node==="iron"&&level<2)return "copper_tool";if(isOre(node)&&level<1)return "tool";return null;}
const TOOL_MESSAGES=Object.freeze({copper_tool:"철 광석은 구리 곡괭이 이상으로만 캘 수 있어!",iron_tool:"금 광석은 철 곡괭이가 필요해!",tool:"광석을 캐려면 곡괭이가 필요해! 나무 3개 + 돌 2개."});
function failureMessage(status){return TOOL_MESSAGES[status]||null;}
function collect(p,x,y,t,now=Date.now()){if(!available(p,x,y,t,now))return {status:"empty"};const failure=toolFailure(p,t.node);if(failure)return {status:failure};const n=t.node==="wood"?2:1;p[t.node]+=n;const k=x+","+y;if(isOre(t.node))p.mined[k]=true;else p.used[k]=now;return {status:"ok",name:NAMES[t.node],n};}
const PUZZLES={fleet:{name:"플릿",question:"모래 제단에 2, 4, 8, 16, ?가 새겨져 있어. 다음 수는?",answers:["24","32","30","64"],correct:1},lital:{name:"라이털",question:"얼음 문에 A, C, E, G, ?가 새겨져 있어. 다음 글자는?",answers:["H","J","I","K"],correct:2},greply:{name:"그레플리",question:"세 개의 덩굴에 각각 3, 5, 7개의 열매가 있어. 모두 몇 개일까?",answers:["12","14","16","15"],correct:3},ubol:{name:"유볼",question:"수정빛이 빨강, 파랑, 보라, 빨강, 파랑으로 반복돼. 다음 색은?",answers:["보라","빨강","파랑","초록"],correct:0}};
function solve(p,id,i){const q=PUZZLES[id];if(!q||p.crystals[id]||i!==q.correct)return false;p.crystals[id]=true;return true;}
return {ORES,NAMES,COST,isOre,restore,available,craft,toolLevel,toolFailure,failureMessage,collect,PUZZLES,solve};
})();