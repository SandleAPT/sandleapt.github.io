const a=require('node:assert/strict'),fs=require('node:fs');
require('./inventory.js');require('./mining.js');require('./forge.js');require('./combat.js');require('./world.js');
const I=OPTInventory,opts={swords:OPTCombat.SWORDS,eggs:OPTWorld.EGG_TYPES};
const p={wood:12,stone:5,berry:2,hp:70,coal:3,copper:4,ingots:8,iron:2,ironIngots:7,gold:3,liquidGold:1,goldFragments:2,goldIngots:4,amethyst:3,amethystFragments:8,diamondFragments:2,diamonds:1,boat:true,pickaxe:true,copperPickaxe:true,ironPickaxe:true,goldDurability:14,goldEquipped:true,swordTier:3,suit:true,bench:true,furnace:true,cauldron:true,composite:true,facilities:{bench:{x:1,y:2}},crystals:{fleet:true,ubol:true},ironMap:true,chessEggs:{board:true,w0:true}};
const original=JSON.stringify(p),list=I.items(p,opts),get=id=>list.find(i=>i.id===id);
a.equal(I.filter(list,'materials').length,16);for(const item of I.filter(list,'materials'))a.equal(item.count,p[item.id]);
a.equal(I.filter(list,'equipment').length,9);a.equal(I.filter(list,'quest').length,5);a.equal(new Set(list.map(i=>i.id)).size,list.length);
a.equal(get('sword').name,OPTCombat.SWORDS[3].name);a(get('sword').description.includes('24'));a.equal(get('basePick').status,'보관 중');a.equal(get('goldPick').status,'장착 중');a.equal(get('bench').status,'설치됨');a.equal(get('furnace').status,'가방에 보관');a.equal(get('berry').action.id,'eat');
a.equal(JSON.stringify(p),original,'view must not modify saves');
a(!I.items({...p,berry:0,goldDurability:0},opts).some(i=>i.id==='berry'||i.id==='goldPick'));a(I.items({...p,hp:100},opts).find(i=>i.id==='berry').action.disabled);
a.equal(I.items({},opts).length,0);
a.equal(I.items({...p,goldEquipped:false},opts).find(i=>i.id==='basePick').status,'장착 중');
a.equal(I.items({...p,goldEquipped:false},opts).find(i=>i.id==='goldPick').action.label,'금 곡괭이 장착');
// The view is connected to actual saved values, including restored legacy state.
const restored={};OPTMining.restore(restored,p);OPTForge.restore(restored,p);OPTCombat.restore(restored,p);OPTWorld.restoreExtras(restored,p);Object.assign(restored,{wood:p.wood,stone:p.stone,berry:p.berry,boat:p.boat,hp:p.hp,ironMap:p.ironMap});
a.deepEqual(I.items(restored,opts),list);
class El{
 constructor(){this.children=[];this.dataset={};this.attrs={};this.textContent='';this.listeners={};this.hidden=false;this.disabled=false;this.open=false;const c=new Set();this.classList={add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x)};}
 append(...e){this.children.push(...e);} replaceChildren(){this.children=[];}
 setAttribute(k,v){this.attrs[k]=v;} addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);} emit(k,e={}){for(const fn of this.listeners[k]||[])fn({target:this,...e});} click(){if(!this.disabled)this.emit('click');}showModal(){this.open=true;}close(){this.open=false;this.emit('close');}
}
const tabs=I.categories.map(([category])=>{const e=new El();e.dataset.category=category;return e;});
const grid=new El(),summary=new El(),empty=new El(),detailName=new El(),detailStatus=new El(),detailText=new El(),use=new El(),called=[];
const bind=I.bind({grid,tabs,summary,empty,detailName,detailStatus,detailText,use,invoke:id=>called.push(id),document:{createElement:()=>new El()}});
bind.update(list,true);a.equal(grid.children.length,list.length);a(summary.textContent.includes(list.length));a(empty.hidden);
const pick=id=>grid.children.find(e=>e.dataset.item===id);
pick('berry').click();a.equal(pick('berry').attrs['aria-pressed'],'true');a(detailName.textContent.includes('열매'));use.click();a.deepEqual(called,['eat']);
bind.update(list,false);use.click();a.deepEqual(called,['eat']);a(use.disabled);
bind.update(I.items({...p,berry:1},opts),true);a(detailStatus.textContent.includes('1개'));
tabs[2].click();a.equal(grid.children.length,9);a.equal(tabs[2].attrs['aria-pressed'],'true');pick('goldPick').click();use.click();a.deepEqual(called,['eat','goldToggle']);
tabs[3].click();a.equal(grid.children.length,5);a(use.hidden);bind.update([],true);a.equal(grid.children.length,0);a(!empty.hidden);a(use.hidden);a(use.disabled);
bind.update(list,true);bind.reset();a.equal(grid.children.length,list.length);
const dlg=new El();let callback=null;const motion=I.motion(dlg,{reduced:()=>false,setTimer:fn=>{callback=fn;return 1;},clearTimer:()=>{callback=null;}});
a(motion.open());a(!motion.open());a(motion.close());a(dlg.open);a(motion.closing);a(!motion.close());a(dlg.classList.contains('inv-closing'));
dlg.emit('animationend',{animationName:'other'});a(dlg.open);dlg.emit('animationend',{animationName:'invOut'});a(!dlg.open);a(!motion.closing);a.equal(callback,null);
motion.open();motion.close();callback();a(!dlg.open);a(!dlg.classList.contains('inv-closing'));
motion.open();motion.close();motion.close(true);a(!dlg.open);a.equal(callback,null);
motion.open();motion.close();dlg.close();a(!motion.closing);a.equal(callback,null);
const reduced=I.motion(new El(),{reduced:()=>true,setTimer:()=>{throw Error('no timer in reduced motion');}});a(reduced.open());a(reduced.close());a(!reduced.closing);
const html=fs.readFileSync(require.resolve('./index.html'),'utf8'),src=fs.readFileSync(require.resolve('./game.js'),'utf8'),css=fs.readFileSync(require.resolve('./style.css'),'utf8');
for(const id of ['bagDialog','inventory','oreBag','inventoryDetail','inventoryUse','invEmpty','closeBag','forgeBtn','eat','goldToggle','backupSave'])a.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
a(html.indexOf('inventory.js?v=024')<html.indexOf('game.js?v=024'));a(src.includes('OPTInventory.items(p,{swords:B.SWORDS,eggs:W.EGG_TYPES})'));a(src.includes('if(canAct()&&$("bagDialog").open&&!bagMotion.closing)$(id).click()'));a(src.includes('if(k==="i"'));a(src.includes('addEventListener("cancel"'));a(src.includes('bagMotion.close(true)'));a(css.includes('prefers-reduced-motion:reduce'));a(css.includes('@keyframes invIn'));a(css.includes('@keyframes invOut'));
console.log('OPT inventory: all item types, restored legacy state, counts, categories, selection, use gates, modal open/close and reduced motion passed');
