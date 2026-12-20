// Node integration test using actual UI logic + isolated DOM/timers/storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
(async()=>{
 const rules=await import('./beast-rules.js'),store=await import('./dragon-store.js'),arrows=await import('./movement-arrows.js'),art=await import('./beast-art.js');
 const nodes=new Map(),events=new Map(),timers=new Map();let timerId=0,account='u',legacy=0,unlocked=true;
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={setProperty(){}};this.attrs={};this.value='';this.hidden=false;this.disabled=false;this.textContent='';this.listeners={};}
  set innerHTML(html){this.html=html;for(const m of html.matchAll(/<(\w+)([^>]*data-b="([^"]+)"[^>]*)>/g)){const e=new Element(m[1]);e.hidden=/\bhidden\b/.test(m[2]);if(m[3]==='size')e.value='3';if(m[3]==='mode')e.value='ai';if(m[3]==='difficulty')e.value='normal';nodes.set(m[3],e);}}
  querySelector(s){return nodes.get(s.match(/data-b="([^"]+)"/)?.[1]);}
  querySelectorAll(s){const result=[];for(const n of this.children){if(n.tagName===s)result.push(n);result.push(...n.querySelectorAll(s));}return result;}
  append(...children){for(const c of children){if(this.tagName==='select'&&!this.children.length)this.value=c.value;this.children.push(c);}}
  replaceChildren(...c){this.children=[];this.textContent='';this.append(...c);}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,fn){this.listeners[k]=fn;}
  showModal(){this.open=true;}
  close(){this.open=false;this.listeners.close?.();}
 }
 const document={createElement:t=>new Element(t),body:new Element('body')};
 const window={addEventListener:(k,fn)=>{if(!events.has(k))events.set(k,[]);events.get(k).push(fn);},dispatchEvent:e=>{for(const f of events.get(e.type)||[])f(e);},confirm:()=>true};
 const map=new Map();globalThis.localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v))};
 const custom={id:'custom-star',name:'별',icon:'✦',color:'#f6bd62',jump:false,moves:[{x:0,y:-2,mode:'both'}]};assert.ok(store.saveDesign('u',custom,0).ok);
 const before=localStorage.getItem(store.DESIGN_PREFIX+'u');
 const deps={...rules,...store,...arrows,...art,document,window,setTimeout:fn=>{timers.set(++timerId,fn);return timerId;},clearTimeout:id=>timers.delete(id)};
 const init=new Function(...Object.keys(deps),clean(read('beast-arena.js'))+';return initBeastArena;')(...Object.values(deps));
 const c=init({member:()=>account?{id:account}:null,tokenOwns:()=>unlocked,openLegacy:()=>legacy++});
 const infoText=e=>[e.textContent,...e.children.map(infoText)].join(' ');
 const $=k=>nodes.get(k),cells=()=>$('board').children,click=(from,to)=>{cells()[from].onclick();assert.match(cells()[to].className,/dr-target/);cells()[to].onclick();};
 c.open();assert.equal(cells().length,12);cells()[11].onclick();assert.match(infoText($('pieceInfo')),/호랑이.*행마법.*대각선.*특수능력.*바로 앞/);cells()[11].onclick();cells()[7].onclick();assert.match(infoText($('pieceInfo')),/거북이.*전방.*은신.*진화/);cells()[7].onclick();assert.match(cells()[7].attrs['aria-label'],/거북이/);
 click(7,4);assert.match($('turn').textContent,/AI/);assert.equal(timers.size,1);const [tid,fn]=timers.entries().next().value;timers.delete(tid);fn();assert.match($('turnCount').textContent,/2턴/);
 $('mode').value='local';$('mode').onchange();$('newGame').onclick();
 click(10,7);assert.match(cells()[7].attrs['aria-label'],/아쿠아 거북이/);assert.doesNotMatch(cells()[7].attrs['aria-label'],/왕|겹침|은신/);assert.equal($('blueCount').textContent,'3개 보임');cells()[7].onclick();assert.match(infoText($('pieceInfo')),/거북이/);assert.doesNotMatch(infoText($('pieceInfo')),/왕이|👑/);
 click(2,5);assert.match(cells()[7].attrs['aria-label'],/왕 \+ 거북이 겹침 · 은신/);assert.equal($('blueCount').textContent,'4개');
 cells()[7].onclick();assert.equal($('stackChoices').hidden,false);
 const turtle=$('stackChoices').children.find(e=>e.textContent==='거북이');assert.ok(turtle&&!turtle.disabled);turtle.onclick();assert.match(cells()[4].className,/dr-target/);cells()[4].onclick();assert.match(cells()[7].attrs['aria-label'],/아쿠아 왕/);assert.doesNotMatch(cells()[7].attrs['aria-label'],/겹침/);
 $('newGame').onclick();
 click(7,4);assert.equal($('blueHand').children[0].textContent.includes('거북이'),true);
 click(1,3);click(4,1);assert.equal($('promotion').hidden,false);assert.equal($('promotionChoices').children.length,3);$('promotionChoices').children[0].onclick();assert.match(cells()[1].attrs['aria-label'],/부엉이/);
 $('blueHand').children[0].onclick();assert.equal($('blueHand').children[0].disabled,true);
 $('size').value='4';$('size').onchange();$('newGame').onclick();assert.equal(cells().length,16);
 const wall=(from,to,count)=>{cells()[from].onclick();assert.equal($('wallMode').hidden,false);$('wallMode').onclick();assert.match(cells()[to].className,/dr-target/);cells()[to].onclick();assert.equal($('walls').textContent,'벽 '+count+' / 4');};
 wall(15,14,1);assert.ok(cells()[14].children.some(e=>e.className==='beast-wall right'));wall(0,1,2);wall(15,11,3);wall(0,4,4);
 cells()[15].onclick();assert.equal($('wallMode').disabled,true);
 $('customLineup').querySelectorAll('select')[0].value=custom.id;$('newGame').onclick();assert.match(cells()[12].attrs['aria-label'],/별/);cells()[12].onclick();assert.match(infoText($('pieceInfo')),/위 2칸/);
 account='v';unlocked=false;window.dispatchEvent(new Event('jiho-account-change'));assert.match(cells()[12].attrs['aria-label'],/꼬뿔소/);
 assert.equal(localStorage.getItem(store.DESIGN_PREFIX+'u'),before);
 $('legacy').onclick();assert.equal(legacy,1);assert.equal(document.body.children[0].open,false);assert.equal(timers.size,0);
 // The standalone page mounts an inline section, not a modal.
 const mount=new Element('div');account='u';unlocked=true;
 const embedded=init({member:()=>({id:account}),tokenOwns:()=>unlocked,openLegacy:()=>legacy++,mount});
 assert.equal(mount.children[0].tagName,'section');assert.equal(mount.children[0].hidden,true);
 embedded.open();assert.equal(mount.children[0].hidden,false);assert.equal(cells().length,12);
 const artNode=cells()[9].children[0].children[0];assert.match(artNode.className,/beast-art/);
 const marks=i=>cells()[i].children[0].children.find(e=>e.className==='dr-movement-arrows').children;
 assert.equal(marks(9).length,4);assert.equal(marks(7)[0].dataset.y,'-1');assert.equal(marks(4)[0].dataset.y,'1');
 assert.ok(marks(0).some(e=>e.dataset.mode==='special'&&e.dataset.y==='1'));
 click(7,4);assert.equal(timers.size,1);embedded.close();assert.equal(mount.children[0].hidden,true);assert.equal(timers.size,0);
 embedded.open();assert.equal(timers.size,1);embedded.close();
 const landMount=new Element('div'),land=init({member:()=>({id:account}),tokenOwns:()=>unlocked,openLegacy:()=>legacy++,mount:landMount,variant:'land'});
 land.open();assert.equal(landMount.children[0].id,'landArena');assert.match(cells()[9].attrs['aria-label'],/사자/);assert.match(cells()[11].attrs['aria-label'],/앵무새/);cells()[11].onclick();assert.match(infoText($('pieceInfo')),/앵무새.*대각선.*특수능력/);
 assert.match(cells()[9].children[0].children[0].className,/beast-land-art/);
 assert.equal(cells().length,12);assert.equal($('walls').hidden,true);assert.doesNotMatch(landMount.children[0].html,/value="4"/);land.close();
 const html=read('index.html');assert.match(html,/id="dragonArenaOpen" href="\.\/dragon-rune\/" target="_blank"/);
 assert.match(read('dragon-rune/page.js'),/import .*from '\.\.\/beast-arena\.js\?v=20261220-info'/);
 console.log('Beast UI integration PASS: AI, two sizes, capture/hand, promotion chooser, four shared walls, custom lineup and legacy data preservation');
})().catch(e=>{console.error(e);process.exitCode=1;});
