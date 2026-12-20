import {appendMovementArrows} from './movement-arrows.js?v=20261220-arrows';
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
