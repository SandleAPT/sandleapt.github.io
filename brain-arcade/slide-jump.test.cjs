'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const C=require('./core.js'),B=require('./badges.js'),V=require('./visuals.js'),S=require('./secret-campaign.js'),FX=require('./effects.js'),Ads=require('./house-ads.js');
const source=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
let checks=0;
function check(value,label){assert.ok(value,label);checks++}
function eq(actual,expected,label){assert.deepEqual(actual,expected,label);checks++}
function distance(i,z,n){return Math.abs(Math.floor(i/n)-Math.floor(z/n))+Math.abs(i%n-z%n)}
function parity(b,n){let inv=0,tiles=b.filter(Boolean);for(let i=0;i<tiles.length;i++)for(let j=i+1;j<tiles.length;j++)if(tiles[i]>tiles[j])inv++;return (inv+(n%2===0?Math.floor(b.indexOf(0)/n):0))%2}
function swap(b,i,z){let a=b.slice();[a[i],a[z]]=[a[z],a[i]];return a}
for(let n=3;n<=8;n++){
 for(let z=0;z<n*n;z++)for(let i=0;i<n*n;i++){
  const allowed=C.slideJumpAllowed(i,z,n);eq(allowed,distance(i,z,n)===3,'exact jump distance '+n);
  if(allowed){const goal=Array.from({length:n*n},(_,j)=>j===n*n-1?0:j+1),b=swap(goal,z,n*n-1);eq(parity(b,n),parity(swap(b,i,z),n),'jump preserves solvability parity '+n)}
 }
}
for(const invalid of [-1,9,10,1.2,NaN,undefined])check(!C.slideJumpAllowed(invalid,5,3),'invalid tile rejected');
check(C.slideJumpAllowed(0,5,3),'screenshot tile 4 to blank');
check(!C.slideJumpAllowed(0,4,3),'two-step diagonal would change parity');
const sample=[4,8,6,1,3,0,7,2,5],goal=[1,2,3,4,5,6,7,8,0];
function boot(initial=sample,level=1){
 const key='brain-arcade:save:v1',saved={[key]:JSON.stringify({xp:620,wins:31,best:77,levels:{slide:level},badges:['patience'],secretCampaign:{badge:true}})};
 const handlers={},els={},timers=new Map();let now=0,tid=0, focused=true;const grid=[];
 function cell(i){return {dataset:{slide:String(i)},style:{},classList:{add(){},remove(){}},getBoundingClientRect(){return {left:(i%3)*100,top:Math.floor(i/3)*100}}}}
 for(let i=0;i<9;i++)grid.push(cell(i));
 const el=id=>els[id]||(els[id]={innerHTML:'',hidden:false,style:{},classList:{add(){},toggle(){}},dataset:{},children:id==='slide-board'?grid:[],addEventListener(k,fn){handlers[id+':'+k]=fn},setPointerCapture(){},querySelectorAll(){return []}});
 const doc={hidden:false,hasFocus:()=>focused,getElementById:el,querySelector:()=>el('footer'),documentElement:{dataset:{}},addEventListener(k,fn){(handlers['doc:'+k]??=[]).push(fn)}};
 const core={...C,slide:()=>({n:3,b:initial.slice(),goal:goal.join(),near:(i,z)=>distance(i,z,3)===1})};
 const win={BrainHouseAds:{...Ads,createRotation:()=>Ads.createRotation(()=>0)},BrainCore:core,BrainBadges:B,BrainVisuals:V,BrainSecretCampaign:{normalize:S.normalize},BrainEffects:{...FX,audio:()=>({set(){},play(){},unlock(){}})},addEventListener(k,fn){handlers['win:'+k]=fn}};
 const set=(fn,ms)=>{timers.set(++tid,{fn,at:now+ms});return tid},clear=id=>timers.delete(id);
 new Function('window','document','localStorage','setTimeout','clearTimeout','performance',source)(win,doc,{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},set,clear,{now:()=>now});
 function click(d,detail=0){handlers['app:click']({detail,target:{closest:()=>({dataset:d})}})}
 function advance(ms,stall=false){const end=now+ms;if(stall)now=end;let steps=0;while(true){let next=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;if(++steps>10000)throw Error('timer loop');if(!stall)now=next[1].at;timers.delete(next[0]);next[1].fn()}now=end}
 function pointer(i,dx,dy,cancel=false){const e={button:0,pointerId:1,clientX:0,clientY:0,target:{closest:()=>grid[i]},preventDefault(){}};handlers['app:pointerdown'](e);if(dx||dy)handlers['app:pointermove']({...e,clientX:dx,clientY:dy});handlers['app:'+(cancel?'pointercancel':'pointerup')]({...e,clientX:dx,clientY:dy})}
 const html=()=>el('app').innerHTML;
 const board=()=>[...html().matchAll(/data-slide="\d+"[^>]*>(\d*)<\/button>/g)].map(m=>+m[1]);
 const targets=()=>[...html().matchAll(/data-slide="(\d+)"[^>]*class="jump-target"/g)].map(m=>+m[1]);
 const moves=()=>Number(html().match(/이동 (\d+)회/)?.[1]);
 const view={click,advance,pointer,html,board,targets,moves,read:()=>JSON.parse(saved[key]),watch:()=>click({action:'slide-ad'}),hide(){doc.hidden=true;for(const fn of handlers['doc:visibilitychange']||[])fn()},blur(){focused=false;handlers['win:blur']()},home:()=>el('home').onclick(),stale:()=>[...timers.values()][0]?.fn,show(){doc.hidden=false;focused=true},key(k){for(const fn of handlers['doc:keydown']||[])fn({key:k,target:{tagName:'BODY'},preventDefault(){}})}};
 click({game:'slide'});return view;
}
function earn(x){x.watch();x.advance(5000);check(x.html().includes('점프권 1회'),'credit shown')}
let x=boot();
eq(x.board(),sample,'initial board');x.click({slide:'0'});eq(x.board(),sample,'without credit no distant movement');
x.watch();x.advance(4900);eq(x.targets(),[],'not earned early');x.click({slide:'2'});eq(x.board(),sample,'board blocked during viewing');
x.advance(100);eq(x.targets(),[0,6],'exact highlighted tiles');eq(x.read().xp,620,'ad is not completion XP');
x.click({slide:'7'});eq(x.board(),sample,'invalid highlighted distance rejected');eq(x.targets(),[0,6],'invalid does not consume credit');
x.pointer(0,0,0);eq(x.board(),swap(sample,0,5),'screenshot jump by tap');eq(x.moves(),1,'counts as one move');eq(x.targets(),[],'credit consumed');x.click({slide:'5'});eq(x.board(),swap(sample,0,5),'cannot reuse consumed jump');
x=boot();earn(x);x.pointer(0,200,100,true);eq(x.board(),sample,'cancel drag unchanged');eq(x.targets(),[0,6],'cancel drag retains credit');x.pointer(0,180,90);eq(x.board(),swap(sample,0,5),'drag jump');eq(x.targets(),[],'drag spends once');
x=boot();earn(x);x.key('ArrowDown');eq(x.board(),swap(sample,2,5),'normal arrow move');eq(x.moves(),1,'normal move count');check(x.html().includes('점프권 1회'),'normal move retains credit');
x=boot();x.watch();x.advance(31000,true);eq(x.targets(),[],'31-second stalled timer not rewarded');x.advance(5000);eq(x.targets(),[0,6],'five actual seconds after stall earns');
x=boot();x.watch();x.advance(2000);const stale=x.stale();x.click({action:'slide-ad-cancel'});stale();x.advance(10000);eq(x.targets(),[],'cancel invalidates stale timer');
x=boot();x.watch();x.advance(2000);x.hide();x.advance(10000);x.show();eq(x.targets(),[],'hidden tab cancels reward');
x=boot();x.watch();x.advance(2000);x.blur();x.advance(10000);x.show();eq(x.targets(),[],'blur cancels reward');
x=boot();x.watch();const staleRestart=x.stale();x.click({action:'restart'});staleRestart();x.advance(10000);eq(x.targets(),[],'restart invalidates previous ad');earn(x);x.click({action:'restart'});eq(x.targets(),[],'unused credit resets with puzzle');
x=boot();x.watch();const staleHome=x.stale();x.home();staleHome();x.advance(10000);x.click({game:'slide'});eq(x.targets(),[],'home invalidates previous ad');
x=boot([1,2,3,4,0,5,6,7,8]);x.watch();check(!x.html().includes('id="slide-ad-time"'),'center blank cannot buy unavailable jump');
x=boot(swap(goal,1,8),9);earn(x);x.click({slide:'8'});eq(x.board(),goal,'jump can finish puzzle');eq(x.read().xp,640,'same +20 XP');eq(x.read().wins,32,'one win');eq(x.read().levels.slide,10,'level advances');check(x.read().badges.includes('slide'),'level 10 badge unchanged');check(x.read().badges.includes('patience'),'other badge unchanged');eq(x.read().best,77,'other save unchanged');x.click({slide:'8'});x.watch();x.advance(10000);eq(x.read().xp,640,'finished board cannot reward twice');
// Four first-party ad cards rotate without changing the reward rules.
x=boot();
const adIds=['chess','crel','dragon','infinity','chess'],links=['/chess/','/elements/','/chess/dragon-rune/','/infinity-pass/','/chess/'];
for(let i=0;i<adIds.length;i++){
 x.watch();check(x.html().includes('data-house-ad="'+adIds[i]+'"'),'advertised creative '+adIds[i]);
 check(links[i]?x.html().includes('href="'+links[i]+'" target="_blank" rel="noopener noreferrer"'):!x.html().includes('house-ad-link'),'direct route only for existing games');
 if(adIds[i]==='infinity')check(x.html().includes('출시 예고')&&x.html().includes('혜택 보기'),'pass teaser is honest');
 x.advance(4900);eq(x.targets(),[],'no early reward');
 x.advance(100);eq(x.targets(),[0,6],'same five-second jump for every ad');
 check(links[i]?x.html().includes('href="'+links[i]+'"'):!x.html().includes('house-ad-link'),'optional link stays after reward');
 x.click({action:'restart'});eq(x.board(),sample,'new puzzle with intact board');
}
eq(x.read().xp,620,'viewing ads never grants XP');eq(x.read().wins,31,'viewing ads never grants wins');
console.log('PASS',checks);
