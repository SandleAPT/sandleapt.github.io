const a=require('node:assert/strict'),fs=require('node:fs');require('./world.js');require('./misc.js');require('./inventory.js');require('./combat.js');require('./save.js');
const W=OPTWorld,Q=OPTMisc,I=OPTInventory;
let p={x:.5,y:-999.5,hp:60,wood:20,ingots:4,coal:5,used:{},swordTier:3,bossWins:{fleet:true}};
Q.restore(p,null);a.deepEqual(p.misc,{herb:0,shell:0,bandage:0,lantern:0,charm:0,lanternOn:false});
for(const seed of [0,19,982738,4294967295]){
 W.setSeed(seed);W.setCave(null);const found={herb:[],shell:[]};
 for(let y=-1064;y<=-936;y++)for(let x=-64;x<=64;x++){const t=W.tile(x,y),id=Q.at(W,x,y,t);if(id){a(!t.node&&!t.flower);a(['grass','sand'].includes(t.kind));a.equal(id,Q.at(W,x,y,W.tile(x,y)));found[id].push([x,y]);}}
 a(found.herb.length>0&&found.shell.length>0);
 for(const id of ['herb','shell']){const [x,y]=found[id][0];p.x=x+.5;p.y=y+.5;p.used={};const old=p.misc[id];a.equal(Q.collect(p,W,x,y,W.tile(x,y),1000),id);a.equal(p.misc[id],old+1);a.equal(Q.collect(p,W,x,y,W.tile(x,y),1001),null);a.equal(Q.collect(p,W,x,y,W.tile(x,y),61000),id);p.x+=10;a.equal(Q.collect(p,W,x,y,W.tile(x,y),122000),null);}
}
a.equal(Q.at(W,0,0,{kind:'grass',biome:'emptyIsland'}),null);a.equal(Q.at(W,0,0,{kind:'water'}),null);a.equal(Q.at(W,0,0,{kind:'grass',node:'wood'}),null);
const safe=JSON.stringify(p);a.equal(Q.craft(p,'bandage',false),'bench');a.equal(JSON.stringify(p),safe);a.equal(Q.craft(p,'bandage',true),'ok');a.equal(p.wood,19);a.equal(p.misc.bandage,1);a.equal(Q.craft(p,'lantern',true),'ok');a.equal(p.ingots,3);a.equal(p.coal,4);a.equal(Q.craft(p,'lantern',true),'already');a.equal(Q.craft(p,'charm',true),'ok');
a.equal(Q.use(p,'bandage'),'ok');a.equal(p.hp,95);a.equal(Q.use(p,'herb'),'ok');a.equal(p.hp,100);const count=p.misc.herb;a.equal(Q.use(p,'herb'),'invalid');a.equal(p.misc.herb,count);
a.equal(Q.use(p,'lantern'),'ok');a(p.misc.lanternOn);a.equal(Q.use(p,'charm'),'invalid');a.equal(p.misc.charm,1);a.equal(p.swordTier,3);a.deepEqual(p.bossWins,{fleet:true});
const restored={};Q.restore(restored,OPTSave.decode(JSON.stringify(p)));a.deepEqual(restored.misc,p.misc);Q.restore(restored,{misc:{herb:-2,bandage:1.5,lantern:0,lanternOn:true}});a.equal(restored.misc.herb,0);a(!restored.misc.lanternOn);
const items=I.items(p,{swords:OPTCombat.SWORDS});a(I.filter(items,'misc').some(x=>x.id==='misc-lantern'&&x.action.id==='toggleLantern'));
const src=fs.readFileSync(require.resolve('./game.js'),'utf8'),html=fs.readFileSync(require.resolve('./index.html'),'utf8');
a(src.includes('Q.restore(p,s)'));a(src.includes('Q.collect(p,W,n.x,n.y'));a(src.includes('Q.craft(p,key,F.near(p,"bench"))'));a(src.includes('p.misc.lanternOn'));a(src.includes('["useHerb","useBandage","toggleLantern"'));a(html.includes('data-category="misc"'));a(html.indexOf('misc.js?v=')<html.indexOf('game.js?v='));
console.log('OPT miscellaneous: deterministic renewables, no resource replacement, crafting, HP limits, lantern, legacy/round-trip and inventory passed');
