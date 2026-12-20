import {appendMovementArrows,customMoveText,renderPieceInfo} from './movement-arrows.js?v=20261220-info';
const animals=['rhino','tiger','king','turtle','builder','owl','assassin','boar'];
const land=['parrot','lion'];
export function beastPortrait(type,def,doc,illustrated=true){
 const e=doc.createElement('span'),i=animals.indexOf(type),j=land.indexOf(type);
 e.className='beast-portrait';e.setAttribute('aria-hidden','true');
 if(illustrated&&i>=0){e.className+=' beast-art';e.style.setProperty('--art-x',(i%4)*100/3+'%');e.style.setProperty('--art-y',i<4?'0%':'100%');}
 else if(illustrated&&j>=0){e.className+=' beast-land-art';e.style.setProperty('--art-x',j*100+'%');}
 else e.textContent=def.icon;
 return e;
}
export function beastMark(type,def,side,doc,illustrated=true){
 const el=doc.createElement('span');el.className='dr-piece beast-piece';el.style.setProperty('--team',side===0?'#5bd5d9':'#fa8d83');el.style.setProperty('--gem',def.color||'#f6e7b8');el.title=def.name;
 if(illustrated){el.className+=' beast-illustrated';el.append(beastPortrait(type,def,doc));const label=doc.createElement('span');label.className='beast-piece-name';label.textContent=def.name;el.append(label);appendMovementArrows(el,def,side,type,doc);}
 else el.textContent=def.icon;
 return el;
}

const rules={
 rhino:['상하좌우 1칸 이동·포획','어떤 기물에게도 잡히지 않아.'],
 tiger:['대각선 1칸 이동만 가능','이동 전 바로 앞의 기물을 동시에 포획해. 아군도 잡을 수 있지만 꼬뿔소는 못 잡고 대각선 포획도 불가능해.'],
 king:['상하좌우·대각선 1칸 이동만 가능','잡히면 패배, 상대 끝줄에 도착하면 승리. 다른 기물을 잡을 수 없어.'],
 turtle:['전방 1칸 이동·포획','아군이 같은 칸에 겹치면 은신해. 상대는 거북이만 볼 수 있고, 공격 시 거북이만 잡혀. 끝줄 도착 시 부엉이·암살자·멧돼지로 진화.'],
 parrot:['대각선 1칸 이동·포획','별도 특수능력 없음.'],
 lion:['상하좌우 1칸 이동·포획','별도 특수능력 없음.'],
 builder:['상하좌우 1칸 이동·포획','인접한 칸 사이에 벽 설치(한 차례 소모). 두 진영 합계 최대 4개. 양방향 통과 불가.'],
 owl:['대각선 최대 2칸 이동·포획','중간 칸이 막히면 더 멀리 이동할 수 없어(아군 거북이 제외).'],
 assassin:['이동 불가','자기 차례 시작에 주변 8방향의 포획 가능한 적 하나를 제자리에서 잡아. 이후 일반 차례를 진행해.'],
 boar:['상하좌우 최대 2칸 이동·포획','중간 칸이 막히면 더 멀리 이동할 수 없어(아군 거북이 제외).']
};
export function beastInfo(type,def,side){
 const [move,ability]=rules[type]||[customMoveText(def,side),def.jump?'기물을 뛰어넘을 수 있어.':'중간 칸이 막히면 통과할 수 없어(아군 거북이 제외).'];
 const movement=type==='turtle'?move+' (화면 '+(side===1?'아래':'위')+')':type==='tiger'?move+' (정면은 '+(side===1?'아래':'위')+')':move;
 return {name:def.icon+' '+def.name,movement,ability};
}
export function showBeastInfo(box,p,def,doc){renderPieceInfo(box,p?beastInfo(p.type,def,p.side):null,doc);}
