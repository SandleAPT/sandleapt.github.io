'use strict';
(function(){
 const patterns=['0010001110111110111000100','1101111111011100010000000','0010001110111110010000100','1000101010001000101010001','1111110001101011000111111'];
 function clues(line){const runs=line.join('').match(/1+/g);return runs?runs.map(x=>x.length):[0]}
 function hints(board){return {rows:Array.from({length:5},(_,r)=>clues(board.slice(r*5,r*5+5))),cols:Array.from({length:5},(_,c)=>clues(Array.from({length:5},(_,r)=>board[r*5+c])))}}
 function solved(board,target){return JSON.stringify(hints(board))===JSON.stringify(hints(target))}
 function watchIdle(doc,award,clock=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout){
  const events=['pointermove','mousemove','pointerdown','pointerup','keydown','keyup','wheel','touchstart','touchmove','touchend','scroll','click'];
  const win=doc.defaultView;let timer=null,since=null,stopped=false;
  const active=()=>!doc.hidden&&(typeof doc.hasFocus!=='function'||doc.hasFocus());
  function stop(){stopped=true;cancel(timer);for(const e of events)doc.removeEventListener(e,reset,true);doc.removeEventListener('visibilitychange',reset);win?.removeEventListener('blur',reset);win?.removeEventListener('focus',reset)}
  function check(){if(stopped||!active()){reset();return}const remain=600000-(clock()-since);if(remain<=0){stop();award()}else timer=schedule(check,remain)}
  function reset(){cancel(timer);since=null;if(!stopped&&active()){since=clock();timer=schedule(check,600000)}}
  for(const e of events)doc.addEventListener(e,reset,{capture:true,passive:true});doc.addEventListener('visibilitychange',reset);win?.addEventListener('blur',reset);win?.addEventListener('focus',reset);reset();return stop
 }
 function strokeCells(from,to){const cells=[];let x=from%5,y=Math.floor(from/5),tx=to%5,ty=Math.floor(to/5),dx=Math.abs(tx-x),dy=-Math.abs(ty-y),sx=x<tx?1:-1,sy=y<ty?1:-1,err=dx+dy;while(true){cells.push(y*5+x);if(x===tx&&y===ty)break;const e=2*err;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}return cells}
 function nonogram(root,onWin){let target,board,marks,mode=1,done=false,previous=-1,message='',stroke=null;const doc=root.ownerDocument;
  function cellIndex(el){const b=el?.closest?.('[data-ng^="cell:"]');if(!b||!root.contains(b)||b.disabled)return -1;const i=Number(b.dataset.ng.slice(5));return Number.isInteger(i)&&i>=0&&i<25?i:-1}
  function paint(i,value,kind){if(kind){board[i]=value;marks[i]=false}else{marks[i]=Boolean(value);board[i]=0}const b=root.querySelector('[data-ng="cell:'+i+'"]');if(b){b.textContent=board[i]?'■':marks[i]?'×':'·';b.setAttribute('aria-pressed',String(Boolean(board[i])));b.style.background=board[i]?'#526eaa':'';b.style.color=board[i]?'white':''}}
  function clearMessage(){message='';const el=root.querySelector('[data-ng-status]');if(el)el.textContent=''}
  function stop(e){if(!stroke||e&&e.pointerId!==stroke.id)return;const id=stroke.id;stroke=null;try{if(root.hasPointerCapture?.(id))root.releasePointerCapture(id)}catch{}}
  function down(e){const i=cellIndex(e.target);if(done||stroke||i<0||e.button!==0||e.isPrimary===false)return;e.preventDefault();stroke={id:e.pointerId,kind:mode,value:mode?1-board[i]:Number(!marks[i]),last:i,seen:new Set([i])};paint(i,stroke.value,stroke.kind);clearMessage();try{root.setPointerCapture(e.pointerId)}catch{}}
  function insideCellArea(x,y){
   // Bounds of the playable 5×5 cells, excluding the row/column clues.
   const first=root.querySelector('[data-ng="cell:0"]'),last=root.querySelector('[data-ng="cell:24"]');
   if(!first||!last)return false;
   const a=first.getBoundingClientRect(),b=last.getBoundingClientRect();
   return x>=a.left&&x<b.right&&y>=a.top&&y<b.bottom;
  }
  function move(e){if(!stroke||e.pointerId!==stroke.id)return;if(e.pointerType==='mouse'&&e.buttons===0){stop(e);return}const i=cellIndex(doc.elementFromPoint(e.clientX,e.clientY));if(i<0){if(!insideCellArea(e.clientX,e.clientY))stroke.last=-1;return}e.preventDefault();for(const j of strokeCells(stroke.last<0?i:stroke.last,i)){if(!stroke.seen.has(j)){stroke.seen.add(j);paint(j,stroke.value,stroke.kind)}}stroke.last=i}
  const blur=()=>stop();
  function fresh(){stop();let i=(previous+1+Math.floor(Math.random()*(patterns.length-1)))%patterns.length;previous=i;target=patterns[i].split('').map(Number);board=Array(25).fill(0);marks=Array(25).fill(false);done=false;message='';draw()}
  function draw(){const h=hints(target);root.innerHTML='<div class="panel"><h2>🧩 노노그램</h2><p>숫자만큼 연속된 칸을 칠해. 숫자 사이에는 빈칸이 필요해. 클릭하거나 드래그해서 연속으로 칠할 수 있어.</p><div class="row"><button data-ng="fill" '+(mode===1?'class="primary"':'')+'>■ 칠하기</button><button data-ng="mark" '+(mode===0?'class="primary"':'')+'>× 표시</button></div><div class="board" style="grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;max-width:420px;touch-action:none;user-select:none"><span></span>'+h.cols.map(c=>'<small style="text-align:center;white-space:pre-line">'+c.join('<br>')+'</small>').join('')+h.rows.map((r,i)=>'<small style="align-self:center;text-align:center">'+r.join(' ')+'</small>'+board.slice(i*5,i*5+5).map((v,j)=>{const k=i*5+j;return '<button data-ng="cell:'+k+'" aria-label="'+(i+1)+'행 '+(j+1)+'열" aria-pressed="'+Boolean(v)+'" '+(done?'disabled':'')+' style="aspect-ratio:1;padding:0;touch-action:none;user-select:none;'+(v?'background:#526eaa;color:white;':'')+'">'+(v?'■':marks[k]?'×':'·')+'</button>'}).join('')).join('')+'</div><div class="row"><button data-ng="check" class="primary" '+(done?'disabled':'')+'>정답 확인</button><button data-ng="new">새 문제</button></div><p role="status" data-ng-status>'+message+'</p></div>'}
  function click(e){const b=e.target.closest('[data-ng]');if(!b||b.disabled)return;const a=b.dataset.ng;if(a.startsWith('cell:')&&e.detail!==0)return;stop();if(a==='new'){fresh();return}if(a==='fill'||a==='mark')mode=a==='fill'?1:0;else if(a==='check'&&!done){done=solved(board,target);message=done?'🎉 완성! +20 XP':'아직 단서와 맞지 않는 줄이 있어.';if(done)onWin()}else if(a.startsWith('cell:')&&!done){const i=Number(a.slice(5));if(mode){board[i]=1-board[i];marks[i]=false}else{marks[i]=!marks[i];board[i]=0}message=''}draw()}
  root.addEventListener('click',click);root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);for(const e of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(e,stop);doc.defaultView?.addEventListener('blur',blur);fresh();return ()=>{stop();root.removeEventListener('click',click);root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);for(const e of ['pointerup','pointercancel','lostpointercapture'])root.removeEventListener(e,stop);doc.defaultView?.removeEventListener('blur',blur)}
 }
 function ballerina(root,onWin){
  const SURVIVE_MS=30000,MAX_GAP_MS=250,MAX_STEP_MS=20;
  let raf=null,runToken=0,last=null,elapsed=0,x=180,y=110,hp=5,objects=[],keys=new Set,spawnAt=0,inv=0,playing=false,closed=false,blurred=false,pageHidden=false,frozen=false;
  const doc=root.ownerDocument,win=doc.defaultView;
  const active=()=>!doc.hidden&&!blurred&&!pageHidden&&!frozen&&(typeof doc.hasFocus!=='function'||doc.hasFocus());
  function cancelFrame(){runToken++;if(raf!==null){cancelAnimationFrame(raf);raf=null}last=null}
  function queue(){if(closed||!playing||!active()||raf!==null)return;const token=runToken;raf=requestAnimationFrame(now=>{if(token!==runToken||closed||!playing)return;raf=null;frame(now)})}
  function hud(paused=false){const el=root.querySelector('#bal-hud');if(el)el.textContent=(paused?'⏸ 일시정지 · ':'')+Math.ceil((SURVIVE_MS-elapsed)/1000)+'초 · '+'♥'.repeat(hp)}
  function lifecycle(){if(closed)return;keys.clear();cancelFrame();if(playing){hud(!active());queue()}}
  const blur=()=>{blurred=true;lifecycle()},focus=()=>{blurred=false;lifecycle()},hidePage=()=>{pageHidden=true;lifecycle()},showPage=()=>{pageHidden=false;lifecycle()},freeze=()=>{frozen=true;lifecycle()},resume=()=>{frozen=false;lifecycle()};
  function menu(){root.innerHTML='<div class="panel"><h2>🩰 발레리나</h2><p>무대 위에서 움직이는 별을 피해 30초 동안 춤을 이어가! 기회 5개.</p><p>방향키 / WASD 또는 화면 방향 버튼</p><button data-bal="start" class="primary">공연 시작</button></div>'}
  function start(){if(playing||closed)return;playing=true;hp=5;objects=[];keys.clear();x=180;y=110;cancelFrame();elapsed=0;spawnAt=0;inv=0;root.innerHTML='<div class="panel"><h2>🩰 발레리나</h2><p id="bal-hud" role="status">30초 · ♥♥♥♥♥</p><canvas width="360" height="220" style="width:100%;max-width:500px;border-radius:12px;display:block;margin:auto;background:#17243c" aria-label="발레리나 회피 무대"></canvas><div class="row">'+[['up','↑'],['left','←'],['down','↓'],['right','→']].map(([a,t])=>'<button data-bal="'+a+'" style="touch-action:none" aria-label="'+a+'">'+t+'</button>').join('')+'</div></div>';hud(!active());queue()}
  function end(won){if(!playing||closed)return;playing=false;cancelFrame();keys.clear();root.innerHTML='<div class="panel"><h2>'+(won?'🎉 공연 성공! +20 XP':'공연 종료!')+'</h2><p>다시 도전해 볼까?</p><button data-bal="start" class="primary">다시 시작</button></div>';if(won)onWin()}
  // Only simulated, foreground intervals can earn survival time.
  function frame(now){
   if(!playing||closed)return;
   if(!active()){lifecycle();return}
   if(!Number.isFinite(now)){last=null;keys.clear();queue();return}
   if(last===null){last=now;draw();queue();return}
   const gap=now-last;last=now;
   // A stalled/locked browser must never simulate a long absence as a win.
   if(gap<0||gap>MAX_GAP_MS){keys.clear();draw();queue();return}
   const target=Math.min(SURVIVE_MS,elapsed+gap);
   while(elapsed<target){
    const next=Math.min(target,elapsed+MAX_STEP_MS),dt=(next-elapsed)/1000;
    elapsed=next;step(dt);
    if(hp<=0){end(false);return}
   }
   if(elapsed>=SURVIVE_MS){end(true);return}
   draw();queue()
  }
  function step(dt){
   const t=elapsed/1000;
   const dx=Number(keys.has('right'))-Number(keys.has('left')),dy=Number(keys.has('down'))-Number(keys.has('up')),norm=Math.hypot(dx,dy)||1;
   x=Math.max(12,Math.min(348,x+dx/norm*150*dt));y=Math.max(12,Math.min(208,y+dy/norm*150*dt));
   if(t>=spawnAt){const vertical=Math.random()<.5,side=Math.random()<.5;objects.push(vertical?{x:Math.random()*360,y:side?-12:232,vx:0,vy:side?95:-95}:{x:side?-12:372,y:Math.random()*220,vx:side?95:-95,vy:0});spawnAt=t+Math.max(.27,.7-t*.012)}
   for(const o of objects){o.x+=o.vx*dt;o.y+=o.vy*dt;if(elapsed>=inv&&Math.hypot(o.x-x,o.y-y)<17){hp--;inv=elapsed+1000;o.hit=true}}
   objects=objects.filter(o=>!o.hit&&o.x>-30&&o.x<390&&o.y>-30&&o.y<250)
  }
  function draw(){
   const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');ctx.clearRect(0,0,360,220);ctx.fillStyle='#17243c';ctx.fillRect(0,0,360,220);ctx.fillStyle='#f3ce78';
   for(const o of objects){ctx.beginPath();ctx.arc(o.x,o.y,7,0,Math.PI*2);ctx.fill()}
   ctx.globalAlpha=elapsed<inv?.45:1;ctx.fillStyle='#eaa8db';ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='white';ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('♪',x,y+5);ctx.globalAlpha=1;hud()
  }
  const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
  const key=(e,on)=>{const k=map[e.key]||map[String(e.key).toLowerCase()];if(playing&&active()&&k){e.preventDefault();if(on)keys.add(k);else keys.delete(k)}},down=e=>key(e,true),up=e=>key(e,false),clear=()=>keys.clear();
  function click(e){if(e.target.closest('[data-bal="start"]'))start()}
  function press(e){const k=e.target.closest('[data-bal]')?.dataset.bal;if(playing&&active()&&['up','down','left','right'].includes(k)){e.preventDefault();keys.add(k);e.target.setPointerCapture?.(e.pointerId)}}
  root.addEventListener('click',click);root.addEventListener('pointerdown',press);root.addEventListener('pointerup',clear);root.addEventListener('pointercancel',clear);root.addEventListener('lostpointercapture',clear);doc.addEventListener('keydown',down);doc.addEventListener('keyup',up);doc.addEventListener('visibilitychange',lifecycle);doc.addEventListener('freeze',freeze);doc.addEventListener('resume',resume);win?.addEventListener('blur',blur);win?.addEventListener('focus',focus);win?.addEventListener('pagehide',hidePage);win?.addEventListener('pageshow',showPage);menu();return ()=>{closed=true;playing=false;keys.clear();cancelFrame();root.removeEventListener('click',click);root.removeEventListener('pointerdown',press);root.removeEventListener('pointerup',clear);root.removeEventListener('pointercancel',clear);root.removeEventListener('lostpointercapture',clear);doc.removeEventListener('keydown',down);doc.removeEventListener('keyup',up);doc.removeEventListener('visibilitychange',lifecycle);doc.removeEventListener('freeze',freeze);doc.removeEventListener('resume',resume);win?.removeEventListener('blur',blur);win?.removeEventListener('focus',focus);win?.removeEventListener('pagehide',hidePage);win?.removeEventListener('pageshow',showPage)}
 }
 const api={clues,hints,solved,watchIdle,strokeCells,mount:(root,id,onWin)=>id==='nonogram'?nonogram(root,onWin):ballerina(root,onWin)};
 if(typeof module!=='undefined')module.exports=api;else window.BrainHidden=api;
})();