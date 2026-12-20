// Node UI integration test with DOM/storage/timer doubles (no live account).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),clean=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
(async()=>{
 const rules=await import('./dragon-rules.js'),store=await import('./dragon-store.js'),arrows=await import('./movement-arrows.js');
 const nodes=new Map(),events=new Map(),timers=new Map();let timerId=0,account='u',login=0;
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.style={setProperty(){}};this.attrs={};this.value='';this.checked=false;this.hidden=false;this.disabled=false;this.textContent='';this.listeners={};}
  set innerHTML(html){
   for(const m of html.matchAll(/<(\w+)([^>]*data-dr="([^"]+)"[^>]*)>/g)){
    const e=new Element(m[1]);e.hidden=/\bhidden\b/.test(m[2]);if(m[3]==='size')e.value='3';if(m[3]==='mode')e.value='ai';if(m[3]==='difficulty')e.value='normal';nodes.set(m[3],e);
   }
  }
  querySelector(s){return nodes.get(s.match(/data-dr="([^"]+)"/)?.[1]);}
  querySelectorAll(s){const result=[];for(const n of this.children){if(n.tagName===s)result.push(n);result.push(...n.querySelectorAll(s));}return result;}
  append(...children){for(const c of children){if(this.tagName==='select'&&!this.children.length)this.value=c.value;this.children.push(c);}}
  replaceChildren(...c){this.children=[];this.textContent='';this.append(...c);}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(k,fn){this.listeners[k]=fn;}
  showModal(){this.open=true;}
  close(){this.open=false;this.listeners.close?.();}
 }
 const document={createElement:t=>new Element(t),body:new Element('body')};
 const window={addEventListener:(k,fn)=>{if(!events.has(k))events.set(k,[]);events.get(k).push(fn);},dispatchEvent:e=>{for(const f of events.get(e.type)||[])f(e);},confirm:()=>true};globalThis.window=window;
 const data=new Map(),localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};globalThis.localStorage=localStorage;
 const wallet=new Function('localStorage','window','Event',clean(read('purchase-tokens.js'))+';return {tokenWallet,tokenOwns,grantAchievementToken,redeemPurchaseToken};')(localStorage,window,Event);
 wallet.grantAchievementToken('u','fixture-token');
 const deps={...rules,...store,...arrows,document,window,setTimeout:fn=>{timers.set(++timerId,fn);return timerId;},clearTimeout:id=>timers.delete(id)};
 const init=new Function(...Object.keys(deps),clean(read('dragon-arena.js'))+';return initDragonArena;')(...Object.values(deps));
 const controller=init({member:()=>account?{id:account}:null,isAdmin:()=>false,openAccount:()=>login++,tokenOwns:wallet.tokenOwns,tokenBalance:()=>wallet.tokenWallet(account).balance,redeemToken:product=>wallet.redeemPurchaseToken(account,product)});
 const infoText=e=>[e.textContent,...e.children.map(infoText)].join(' ');
 const $=k=>nodes.get(k),cells=()=>$('board').children;
 controller.open();assert.equal(cells().length,12);
 cells()[9].onclick();assert.match(infoText($('pieceInfo')),/섬광창.*행마법.*위 2칸.*특수능력/);assert.match(cells()[6].className,/dr-target/);cells()[6].onclick();
 assert.match($('turn').textContent,/AI/);assert.equal(timers.size,1);const [tid,fn]=timers.entries().next().value;timers.delete(tid);fn();assert.match($('turnCount').textContent,/2턴/);
 $('size').value='4';$('size').onchange();$('mode').value='local';$('mode').onchange();$('newGame').onclick();assert.equal(cells().length,16);
 $('studioTab').onclick();assert.equal($('editor').hidden,true);$('unlock').onclick();assert.equal($('editor').hidden,false);assert.equal(wallet.tokenWallet('u').balance,0);
 $('unlock').onclick();assert.equal(wallet.tokenWallet('u').spent,1);
 $('name').value='테스트 별';$('pattern').children[7].onclick();$('pattern').children[7].onclick();$('pattern').children[13].onclick();$('jump').checked=true;$('savePiece').onclick();
 assert.match($('studioMessage').textContent,/저장했어/);const p=store.readDesigns('u').pieces[0];assert.equal(p.name,'테스트 별');assert.equal(p.moves[0].mode,'move');assert.equal(p.jump,true);
 $('playTab').onclick();$('lineup').querySelectorAll('select')[0].value=p.id;$('newGame').onclick();
 assert.match(cells()[12].attrs['aria-label'],/테스트 별/);assert.match(cells()[3].attrs['aria-label'],/테스트 별/);cells()[12].onclick();assert.match(cells()[8].className,/dr-target/);
 $('studioTab').onclick();controller.close();controller.open();$('studioTab').onclick();assert.equal($('editor').hidden,false);assert.equal($('library').children.length,1);
 account='v';window.dispatchEvent(new Event('jiho-account-change'));assert.equal($('editor').hidden,true);assert.equal($('unlock').disabled,true);assert.deepEqual(store.readDesigns('v').pieces,[]);
 account=null;window.dispatchEvent(new Event('jiho-account-change'));$('unlock').onclick();assert.equal(login,1);
 assert.equal(timers.size,0);assert.equal(document.body.children[0].open,false);
 assert.equal(wallet.tokenWallet('u').spent,1);
 // Embedded studio opens without a modal; the account prompt does not hide the page.
 const mount=new Element('div');
 const inline=init({member:()=>account?{id:account}:null,isAdmin:()=>false,openAccount:()=>login++,tokenOwns:wallet.tokenOwns,tokenBalance:()=>wallet.tokenWallet(account).balance,redeemToken:product=>wallet.redeemPurchaseToken(account,product),mount});
 inline.open('studio');assert.equal(mount.children[0].tagName,'section');assert.equal(mount.children[0].hidden,false);
 $('unlock').onclick();assert.equal(login,2);assert.equal(mount.children[0].hidden,false);
 account='u';window.dispatchEvent(new Event('jiho-account-change'));inline.open('studio');assert.equal($('editor').hidden,false);assert.equal(wallet.tokenWallet('u').spent,1);
 inline.open('play');assert.equal($('gamePane').hidden,false);
 const arrowsOn=i=>cells()[i].children[0].children.find(e=>e.className==='dr-movement-arrows').children;
 assert.ok(arrowsOn(9).some(e=>e.textContent==='››'&&e.dataset.y==='-2'));
 assert.ok(arrowsOn(2).some(e=>e.textContent==='››'&&e.dataset.y==='2'));inline.close();assert.equal(mount.children[0].hidden,true);
 console.log('UI integration PASS: 3x4/4x4, AI reply, token once, movement editor, saved lineup, account separation, login, close cancels AI');
})().catch(e=>{console.error(e);process.exitCode=1;});
