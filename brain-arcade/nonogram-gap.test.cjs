const assert=require('node:assert/strict'),H=require('./hidden-games.js');
function verifyGap(H,assert){
 const handlers={},cells=Array.from({length:25},(_,i)=>{
  const left=53+(i%5)*53,top=53+Math.floor(i/5)*53;
  return {dataset:{ng:'cell:'+i},style:{},textContent:'·',setAttribute(){},closest(){return this},getBoundingClientRect(){return {left,top,right:left+50,bottom:top+50}}};
 });
 let hit=null,capture=null,wins=0,html='',blur=null;
 const status={textContent:''},gap={closest(){return null}},doc={elementFromPoint(x,y){return hit},defaultView:{addEventListener(k,f){blur=f},removeEventListener(){blur=null}}};
 const root={ownerDocument:doc,contains:b=>cells.includes(b),querySelector:q=>q==='[data-ng-status]'?status:cells[Number(q.match(/cell:(\d+)/)?.[1])],addEventListener:(k,f)=>handlers[k]=f,removeEventListener:k=>delete handlers[k],setPointerCapture:id=>capture=id,hasPointerCapture:id=>capture===id,releasePointerCapture:()=>capture=null,set innerHTML(v){html=v},get innerHTML(){return html}};
 const dispose=H.mount(root,'nonogram',()=>wins++);
 const e=(i,extra={})=>{const c=cells[i],r=c.getBoundingClientRect();return {target:c,button:0,buttons:1,pointerId:1,pointerType:'mouse',clientX:r.left+25,clientY:r.top+25,preventDefault(){},...extra}};
 const down=(i,extra={})=>handlers.pointerdown(e(i,extra)),move=(i,extra={})=>{hit=cells[i];handlers.pointermove(e(i,extra))},miss=(x,y,extra={})=>{hit=gap;handlers.pointermove(e(0,{clientX:x,clientY:y,...extra}))},up=(i,extra={})=>handlers.pointerup(e(i,extra)),click=a=>handlers.click({detail:0,target:{closest:()=>({dataset:{ng:a}})}}),row=r=>cells.slice(r*5,r*5+5).map(c=>c.textContent).join('');
 // The precise regression: miss on an internal 3px gap, then skip cells.
 down(0);miss(104,78);move(4);assert.equal(row(0),'■■■■■');move(0);assert.equal(row(0),'■■■■■');up(4);assert.equal(capture,null);
 down(4);miss(263,78);move(0);up(0);assert.equal(row(0),'·····');
 // Vertical and diagonal gaps.
 down(0);miss(78,104);move(20);up(20);assert.equal([0,5,10,15,20].map(i=>cells[i].textContent).join(''),'■■■■■');
 down(0);miss(104,104);move(24);up(24);assert.equal([0,6,12,18,24].map(i=>cells[i].textContent).join(''),'·····');
 // Touch X marking and unmarking (touch move can report buttons=0).
 click('mark');const t={pointerType:'touch',buttons:0};down(5,t);miss(104,131,t);move(9,t);up(9,t);assert.equal(row(1),'×××××');
 down(9,t);miss(263,131,t);move(5,t);up(5,t);assert.equal(row(1),'·····');
 // Touch fill, erase and cancellation.
 click('fill');down(5,t);miss(104,131,t);move(9,t);up(9,t);assert.equal(row(1),'■■■■■');
 down(5,t);miss(104,131,t);move(9,t);handlers.pointercancel(e(9,t));assert.equal(row(1),'·····');assert.equal(capture,null);move(10,t);assert.equal(cells[10].textContent,'■');
 // Actual exit or clue area breaks interpolation, unlike a gap.
 down(2);miss(20,78);move(4);up(4);assert.equal(row(0),'··■·■');
 down(1);miss(131,20);move(3);up(3);assert.equal(row(0),'·■■■■'); // row clue path must not change the selected middle cell (already filled)
 down(2);up(2);assert.equal(row(0),'·■·■■');
 down(1);miss(131,20);move(3);up(3);assert.equal(row(0),'····■'); // no bridge through middle
 // Secondary pointer and mouse release must not keep painting.
 down(20);move(24,{pointerId:2});assert.equal(cells[24].textContent,'·');handlers.pointermove(e(24,{buttons:0}));assert.equal(capture,null);move(24);assert.equal(cells[24].textContent,'·');
 down(24);blur();assert.equal(capture,null);move(23);assert.equal(cells[23].textContent,'·');
 assert.equal(wins,0);dispose();assert.equal(Object.keys(handlers).length,0);assert.equal(blur,null);
}
verifyGap(H,assert);
console.log('PASS nonogram gap regression');