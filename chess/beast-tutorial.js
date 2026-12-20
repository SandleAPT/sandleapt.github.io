import {createBeastGame,legalActions,playBeastAction,visibleCell,cellPieces,ANIMALS,wallBetween} from './beast-rules.js?v=20261220-land';
import {beastMark,beastPortrait,showBeastInfo} from './beast-art.js?v=20261220-info';
// Each exercise uses the actual game engine. An incorrect action leaves the
// puzzle intact, so the learner can try as often as they wish.
const piece=(side,type)=>({side,type});
const lesson=(title,info,board,goal,success,cols=3,variant='beast')=>({title,info,board,goal,success,cols,variant});
export const BEAST_LESSONS=[
 lesson('왕의 이동','내 왕을 선택하고 위 빈칸으로 한 칸 이동해.',[[10,piece(0,'king')],[0,piece(1,'king')]],a=>a.from===10&&a.to===7,'왕은 여덟 방향으로 한 칸 이동하지만 기물을 포획할 수 없어.'),
 lesson('호랑이의 동시 포획','호랑이를 대각선으로 이동해 바로 앞에 있는 상대 거북이를 잡아.',[[10,piece(0,'tiger')],[7,piece(1,'turtle')],[9,piece(0,'king')],[0,piece(1,'king')]],a=>a.from===10&&a.capture===7,'이동 전 정면 기물이 함께 잡혔어! 대각선은 이동만 가능해.'),
 lesson('앵무새의 대각선','앵무새로 대각선에 있는 상대 사자를 잡아.',[[10,piece(0,'parrot')],[6,piece(1,'lion')],[9,piece(0,'king')],[0,piece(1,'king')]],a=>a.from===10&&a.to===6,'앵무새는 대각선 한 칸 이동과 포획이 가능해.',3,'land'),
 lesson('사자의 직선','사자를 위로 한 칸 움직여 상대 앵무새를 잡아.',[[10,piece(0,'lion')],[7,piece(1,'parrot')],[9,piece(0,'king')],[0,piece(1,'king')]],a=>a.from===10&&a.to===7,'사자는 상하좌우 한 칸 이동하고 잡을 수 있어.',3,'land'),
 lesson('거북이와 은신','내 왕을 거북이와 같은 칸에 놓아 봐.',[[10,piece(0,'king')],[7,piece(0,'turtle')],[0,piece(1,'king')]],a=>a.from===10&&a.to===7,'왕이 은신했어! 상대 시점에서는 거북이만 보여. 아래 버튼으로 직접 확인해.'),
 lesson('은신 기물 보호','상대 거북이 칸을 내 사자로 공격해 봐.',[[10,piece(0,'lion')],[7,{...piece(1,'parrot'),under:piece(1,'turtle')}],[9,piece(0,'king')],[0,piece(1,'king')]],a=>a.from===10&&a.to===7,'거북이만 잡혔고 숨어 있던 앵무새는 살아남았어. 사자는 출발 칸에 남아.',3,'land'),
 lesson('거북이의 진화','거북이를 상대 끝줄로 전진시킨 뒤 부엉이·암살자·멧돼지 중 하나를 골라.',[[4,piece(0,'turtle')],[10,piece(0,'king')],[0,piece(1,'king')]],a=>a.from===4&&a.to===1&&!!a.promote,'거북이가 진화했어! 새로운 행마법이 생겼지.'),
 lesson('건설자의 벽','건설자를 선택하고 인접한 칸 사이에 벽을 설치해.',[[15,piece(0,'builder')],[12,piece(0,'king')],[0,piece(1,'king')]],a=>a.kind==='wall'&&a.from===15,'벽은 두 칸 사이를 양방향으로 막고, 양쪽 합쳐 최대 4개야.',4),
 lesson('왕의 승리','왕을 상대 끝줄에 도착시켜 승리해 봐.',[[4,piece(0,'king')],[11,piece(1,'king')]],a=>a.from===4&&a.to<3,'승리! 이제 신수 대전과 육상 대전을 즐겨 봐.')
];
export function tutorialPosition(lessonIndex){
 const l=BEAST_LESSONS[lessonIndex],s=createBeastGame(l.cols,null,[],l.variant);s.board.fill(null);for(const [i,p] of l.board)s.board[i]=structuredClone(p);s.repeats={};return s;
}
export function initBeastTutorial({mount,onPlay}){
 const root=document.createElement('section');root.id='beastTutorial';root.className='arena-embedded tutorial-panel';root.hidden=true;root.innerHTML=`
 <div class="tutorial-card"><div class="tutorial-meta"><strong data-t="step"></strong><span data-t="progress"></span></div>
 <h3 data-t="title"></h3><p data-t="instruction"></p>
 <div data-t="pieceInfo" class="dr-piece-info dr-inspector" aria-live="polite"></div>
 <div data-t="board" class="dr-board beast-board" aria-label="튜토리얼 게임판" role="group"></div>
 <div data-t="promotion" class="beast-promotion" hidden><strong>진화 선택</strong><div data-t="choices"></div></div>
 <p data-t="notice" class="dr-message" role="status" aria-live="polite"></p>
 <div class="tutorial-actions"><button data-t="wall" hidden>벽 설치</button><button data-t="view" hidden>상대 시점 보기</button><button data-t="retry">다시 하기</button><button data-t="next" class="dr-primary" disabled>다음 단계</button></div>
 <div data-t="nav" class="tutorial-nav" aria-label="연습 단계"></div></div>`;
 mount.append(root);
 const $=k=>root.querySelector('[data-t="'+k+'"]');
 let index=0,s=tutorialPosition(0),selected=null,inspected=null,pending=null,done=false,viewer=0,wall=false,notice='',completed=new Set();
 const say=(k,v)=>{$(k).textContent=v;};
 function restart(i=index){index=i;s=tutorialPosition(i);selected=null;inspected=null;pending=null;done=false;viewer=0;wall=false;notice='';render();}
 function accept(a){
  if(!BEAST_LESSONS[index].goal(a)){notice='그 수는 이번 연습의 목표가 아니야. 설명을 읽고 다시 시도해 봐.';selected=null;inspected=null;pending=null;wall=false;render();return;}
  const n=playBeastAction(s,a);if(!n)return;
  s=n;selected=null;inspected=null;pending=null;done=true;completed.add(index);notice=BEAST_LESSONS[index].success;render();
 }
 function render(){
  const l=BEAST_LESSONS[index],actions=done?[]:legalActions(s).filter(a=>a.from===selected&&(wall?a.kind==='wall':a.kind!=='wall'));
  say('step','연습 '+(index+1)+' / '+BEAST_LESSONS.length);say('progress','완료 '+completed.size+'개');say('title',l.title);say('instruction',l.info);say('notice',notice||'기물을 누르고 이동할 칸을 선택해.');
  const board=$('board');board.replaceChildren();board.style.setProperty('--cols',s.cols);
  for(let i=0;i<s.board.length;i++){
   const p=visibleCell(s.board[i],viewer),stack=cellPieces(p),x=i%s.cols,y=Math.floor(i/s.cols),b=document.createElement('button'),targets=actions.filter(a=>a.to===i);
   b.type='button';b.className='dr-cell'+((x+y)%2?' dr-dark':'')+(selected===i?' dr-selected':'')+(targets.length?' dr-target':'')+(stack.length>1?' beast-stacked':'');
   b.setAttribute('aria-label','ABCD'[x]+(4-y)+(p?' '+(p.side===0?'아쿠아 ':'코랄 ')+stack.map(q=>ANIMALS[q.type].name).join(' + '):' 빈 칸')+(targets.length?' 이동 가능':''));
   if(p)b.append(beastMark(p.type,ANIMALS[p.type],p.side,document));
   if(stack.length>1){const badge=document.createElement('span');badge.className='beast-stack-badge';badge.append(beastPortrait('turtle',ANIMALS.turtle,document));const l=document.createElement('span');l.textContent='거북이 · 은신';badge.append(l);b.append(badge);}
   if(x<s.cols-1&&wallBetween(s,i,i+1)){const e=document.createElement('span');e.className='beast-wall right';b.append(e);}
   if(y<3&&wallBetween(s,i,i+s.cols)){const e=document.createElement('span');e.className='beast-wall down';b.append(e);}
   if(targets.length){const dot=document.createElement('span');dot.className='dr-target-dot';b.append(dot);}
   b.onclick=()=>{if(done){inspected=p;showBeastInfo($('pieceInfo'),p,p?ANIMALS[p.type]:null,document);return;}if(targets.length){if(targets.length>1&&targets.every(a=>a.promote)){pending=targets;render();}else accept(targets[0]);return;}selected=p?.side===0?i:null;inspected=p;pending=null;wall=false;notice='';render();};board.append(b);
  }
  showBeastInfo($('pieceInfo'),inspected,inspected?ANIMALS[inspected.type]:null,document);
  $('wall').hidden=done||index!==7||selected===null;$('wall').textContent=wall?'벽 선택 취소':'벽 설치';
  $('promotion').hidden=!pending;$('choices').replaceChildren();
  if(pending)for(const a of pending){const b=document.createElement('button');b.type='button';b.append(beastPortrait(a.promote,ANIMALS[a.promote],document));const label=document.createElement('span');label.textContent=ANIMALS[a.promote].name;b.append(label);b.onclick=()=>accept(a);$('choices').append(b);}
  $('view').hidden=!done||index!==4;$('view').textContent=viewer===0?'상대 시점 보기':'내 시점 보기';
  $('next').disabled=!done;$('next').textContent=index===BEAST_LESSONS.length-1?'대국 시작':'다음 단계';
  const nav=$('nav');nav.replaceChildren();BEAST_LESSONS.forEach((q,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(completed.has(i)?'✓ ':'')+(i+1);b.title=q.title;b.setAttribute('aria-label',q.title);b.setAttribute('aria-pressed',String(i===index));b.onclick=()=>restart(i);nav.append(b);});
 }
 $('wall').onclick=()=>{wall=!wall;pending=null;render();};$('view').onclick=()=>{viewer=1-viewer;inspected=null;render();};
 $('retry').onclick=()=>restart();$('next').onclick=()=>{if(!done)return;if(index===BEAST_LESSONS.length-1)onPlay();else restart(index+1);};
 render();return {open(){root.hidden=false;},close(){root.hidden=true;}};
}
