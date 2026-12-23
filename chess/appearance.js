// JIHO CHESS LAB appearance settings — browser-local, independent of game rules.
import {member,isAdmin,hasDinoTheme} from './account.js?v=account-full-language-20261203-6';
import {getGlitchEntitlement} from './glitch-mode.js';
// SVG piece assets: lichess-org/lila/public/piece (license notes in Lichess COPYING.md).
const STORAGE='jiho-chess-appearance-v2';
export const BOARD_THEMES=[
 {id:'classic',name:'🌿 기본 보드',light:'#eee3c9',dark:'#85a394'},
 {id:'walnut',name:'🪵 호두나무 보드',light:'#ecd3ad',dark:'#876145'},
 {id:'ocean',name:'🌊 바다 보드',light:'#d4eef9',dark:'#5d90b7'},
 {id:'space',name:'🌌 우주 보드',light:'#7980a8',dark:'#313653'},
 {id:'gold',name:'👑 황금 보드',light:'#fff0bb',dark:'#b99143'},
 {id:'dark',name:'🌑 한밤중 보드',light:'#a1a6b0',dark:'#3d4451'},
 {id:'pink',name:'💗 장미 보드',light:'#ffe9f0',dark:'#c785a4'},
 {id:'mono',name:'⚪ 흑백 보드',light:'#ededed',dark:'#8a8a8a'},
 {id:'forest',name:'🌲 숲 보드',light:'#d6e7cf',dark:'#59856c'},
 {id:'dino',name:'🦕 공룡 보드',light:'#dfc59b',dark:'#5e7650',locked:true},
 {id:'glitch',name:'👾 글리치 보드',light:'#9986d7',dark:'#38205e',locked:true}
];
export const PIECE_THEMES=[
 {id:'unicode',name:'♟️ 기본 기물 (문자)'},
 {id:'chessnut',name:'♞ 체스넛 기물 (SVG)'},
 {id:'fantasy',name:'🪄 판타지 기물 (SVG)'},
 {id:'spatial',name:'✨ 입체 기물 (SVG)'},
 {id:'rhosgfx',name:'🎮 RhosGFX 기물 (SVG)'},
 {id:'dino',name:'🦴 공룡 기물',locked:true},
 {id:'glitch',name:'👾 글리치 기물',locked:true}
];
export function glitchAllowed(){
 const u=member();
 // Re-evaluate every time: the account can switch to the admin profile
 // while Settings is already open.
 return !!(u&&(isAdmin()||getGlitchEntitlement(u.id,false).pack));
}
const themeAllowed=id=>id==='dino'?hasDinoTheme():id==='glitch'?glitchAllowed():true;
const boardIds=new Set(BOARD_THEMES.map(x=>x.id));
const pieceIds=new Set(PIECE_THEMES.map(x=>x.id));
let theme={board:'classic',pieces:'unicode'};
try{
 const saved=JSON.parse(localStorage.getItem(STORAGE)||'null');
 if(saved && boardIds.has(saved.board) && pieceIds.has(saved.pieces))theme={board:saved.board,pieces:saved.pieces};
}catch{}
// The saved choice is device-local. A different/guest account must never
// render the locked cosmetic until that account has redeemed the coupon.
const effectiveTheme=part=>themeAllowed(theme[part])?theme[part]:part==='board'?'classic':'unicode';
const css=`
/* Appearance theme variables only affect the board and chess pieces. */
#board{border-color:var(--chess-frame,#53606c)}
#board .square.light{background:var(--chess-light,#eee3c9)}
#board .square.dark{background:var(--chess-dark,#85a394)}
#board .square.selected{box-shadow:inset 0 0 0 100px var(--chess-selected,#f6e75c67)}
#board .square .piece-image{display:block;width:88%;height:88%;object-fit:contain;position:relative;z-index:1;pointer-events:none}
#board .square .piece-fallback{display:none}
#board .square .piece-fallback.is-visible{display:block}
#board .square .coord{color:var(--chess-label-light,#405146)}
#board .square.dark .coord{color:var(--chess-label-dark,#fff)}
#board .square .target{background:var(--chess-mark,#30564e8f)}
#board .square .target.capture{background:none;border-color:var(--chess-mark,#30564e8f)}
.chess-theme-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:10px 0}
.chess-theme-choice{display:flex;flex-direction:column;align-items:stretch!important;gap:7px;background:#15253a!important;border:2px solid #45566d!important;color:#ecf7f2!important;padding:8px!important;min-width:0;border-radius:11px;cursor:pointer}
.chess-theme-choice.chosen{border-color:#83dcb3!important;background:#224b42!important}
.chess-theme-choice span{font-size:11px;font-weight:700;line-height:1.3}
.chess-theme-preview{height:43px;display:grid;grid-template-columns:repeat(4,1fr);overflow:hidden;border-radius:6px}
.chess-theme-preview i{display:block;min-width:0}
.chess-theme-preview-pieces{display:flex;align-items:center;justify-content:center;min-height:52px;gap:2px}
.chess-theme-preview-pieces img{width:34px;height:40px;object-fit:contain}
.chess-theme-preview-pieces span{font-size:29px}
.chess-theme-description{color:#a8bac9!important;font-size:11px!important}
body[data-chess-piece-theme="glitch"] #board .piece{filter:drop-shadow(3px -2px #00eeff) drop-shadow(-3px 2px #fc35c9);text-shadow:2px 0 #06ffff,-2px 0 #ff48da;font-family:monospace,serif}
body[data-chess-board-theme="glitch"] #board{border-color:#a363ff;box-shadow:0 0 18px #8c44ff99}
/* Original local fossil/fern design. Keep every square, target and piece
   readable. An explicit Dinosaur selection takes visual priority over
   the Glitch skin, without disabling its gameplay markers or effects. */
body[data-chess-board-theme="dino"] #board{
 border-color:#7b5b3e;box-shadow:0 3px 12px #1b2f244d;
}
body[data-chess-board-theme="dino"] #board .square.light,
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+1),
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+3),
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+6),
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+8){
 background-color:#dfc59b;
 --dino-texture:linear-gradient(145deg,#fff9dd30,transparent 70%),repeating-linear-gradient(16deg,transparent 0 11px,#8c60350b 12px 13px);background-image:var(--dino-texture);
}
body[data-chess-board-theme="dino"] #board .square.dark,
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+2),
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+4),
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+5),
.chess-theme-preview[data-preview-theme="dino"] i:nth-child(8n+7){
 background-color:#5e7650;
 --dino-texture:linear-gradient(135deg,#b5cf7a16 0 20%,transparent 60%),repeating-linear-gradient(41deg,transparent 0 10px,#ddedb20a 11px 12px);background-image:var(--dino-texture);
}
body[data-chess-board-theme="dino"] #board .square.light:nth-child(9n+3){
 --dino-texture:radial-gradient(ellipse at 48% 48%,transparent 0 12%,#94673e25 13% 16%,transparent 17% 26%,#94673e20 27% 30%,transparent 31%),linear-gradient(145deg,#fff9dd30,transparent);background-image:var(--dino-texture);
}
body[data-chess-board-theme="dino"] #board .square.dark:nth-child(11n+2){
 --dino-texture:radial-gradient(ellipse at 24% 24%,#cbe1a228 0 7%,transparent 8%),
 radial-gradient(ellipse at 47% 20%,#cbe1a228 0 7%,transparent 8%),
 radial-gradient(ellipse at 67% 32%,#cbe1a228 0 7%,transparent 8%),
 radial-gradient(ellipse at 45% 46%,#cbe1a222 0 16%,transparent 17%);background-image:var(--dino-texture);
}
body[data-chess-board-theme="dino"].jiho-glitch-pack #board{border-color:#7b5b3e;box-shadow:0 3px 12px #1b2f244d}
body[data-chess-board-theme="dino"].jiho-glitch-pack #board .square.light{background-color:#dfc59b!important;background-image:var(--dino-texture)!important}
body[data-chess-board-theme="dino"].jiho-glitch-pack #board .square.dark{background-color:#5e7650!important;background-image:var(--dino-texture)!important}
body[data-chess-piece-theme="dino"].jiho-glitch-pack #board .square:not(.jiho-glitch-temporary) .piece{filter:none}
body[data-chess-board-theme="dino"] #board .square.dark .coord{color:#fff9e7}
body[data-chess-board-theme="dino"] #board .square.light .coord{color:#473b26}
body[data-chess-piece-theme="dino"] #board .piece,
.chess-theme-preview-pieces[data-preview-theme="dino"] .dino-stone{
 display:grid;place-items:center;width:82%;height:82%;border-radius:28% 24% 27% 25%;
 border:1px solid #755c3e;box-shadow:0 2px 3px #14281f55,inset 0 0 0 2px #ffffff20;
 font-size:clamp(20px,4vw,47px);line-height:1;text-shadow:none;
}
body[data-chess-piece-theme="dino"] #board .piece.pw,
.chess-theme-preview-pieces[data-preview-theme="dino"] .dino-stone.pw{
 background:radial-gradient(ellipse at 24% 18%,#ffeed0,#e0b56d 72%,#c8914a);color:#42301d;
}
body[data-chess-piece-theme="dino"] #board .piece.pb,
.chess-theme-preview-pieces[data-preview-theme="dino"] .dino-stone.pb{
 background:radial-gradient(ellipse at 25% 19%,#60724d,#34442f 72%,#213323);color:#ffebc4;border-color:#263e2b;
}
.chess-theme-preview-pieces[data-preview-theme="dino"] .dino-stone{width:28px;height:34px;font-size:22px}
@media(max-width:760px){body[data-chess-piece-theme="dino"] #board .piece{font-size:clamp(19px,7vw,42px)}}
.chess-theme-choice:disabled{opacity:.45;cursor:not-allowed}

@media(max-width:400px){.chess-theme-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
let ready=false;
function ensureCSS(){
 if(ready)return;
 const node=document.createElement('style');node.id='jiho-appearance-theme';node.textContent=css;
 document.head.append(node);ready=true;
}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(theme));}catch{}}
export function getAppearance(){return {...theme};}
export function setAppearance(part,value){
 if(!themeAllowed(value))return false;
 if(part==='board'&&boardIds.has(value))theme.board=value;
 else if(part==='pieces'&&pieceIds.has(value))theme.pieces=value;
 else return;
 save();applyAppearance();
 window.dispatchEvent(new Event('jiho-appearance-changed'));
 return true;
}
export function applyAppearance(){
 ensureCSS();
 const board=BOARD_THEMES.find(x=>x.id===effectiveTheme('board'))||BOARD_THEMES[0];
 const root=document.documentElement;
 root.style.setProperty('--chess-light',board.light);
 root.style.setProperty('--chess-dark',board.dark);
 root.style.setProperty('--chess-frame',board.dark);
 root.style.setProperty('--chess-selected','#f6e75c67');
 root.style.setProperty('--chess-mark',board.id==='space'?'#f3c4719a':'#30564e8f');
 root.style.setProperty('--chess-label-light',board.id==='space'?'#161b35':'#3e5145');
 root.style.setProperty('--chess-label-dark','#ffffff');
 document.body.dataset.chessBoardTheme=board.id;
 document.body.dataset.chessPieceTheme=effectiveTheme('pieces');
}
const base='https://raw.githubusercontent.com/lichess-org/lila/master/public/piece/';
export function pieceImageUrl(piece){
 const pieces=effectiveTheme('pieces');
 if(!piece||['unicode','glitch','dino'].includes(pieces))return null;
 const name=(piece.color==='w'?'w':'b')+piece.type.toUpperCase()+'.svg';
 return base+pieces+'/'+name;
}
export function makePiece(piece,glyph){
 const fallback=document.createElement('span');
 fallback.className='piece p'+piece.color;
 fallback.textContent=glyph;
 const url=pieceImageUrl(piece);
 if(!url)return fallback;
 const img=document.createElement('img');
 img.className='piece-image';
 img.src=url;
 img.alt=(piece.color==='w'?'백 ':'흑 ')+({k:'킹',q:'퀸',r:'룩',b:'비숍',n:'나이트',p:'폰'}[piece.type]||'기물');
 img.loading='eager';
 img.decoding='async';
 // A failed remote asset must leave a recognizable chess piece.
 img.onerror=()=>{
  img.remove();
  fallback.classList.add('is-visible','piece-fallback');
 };
 const wrap=document.createElement('span');
 wrap.style.cssText='display:grid;place-items:center;width:100%;height:100%;pointer-events:none';
 wrap.append(img,fallback);
 fallback.classList.add('piece-fallback');
 return wrap;
}
function boardPreview(item){
 const grid=document.createElement('div');grid.className='chess-theme-preview';grid.dataset.previewTheme=item.id;
 for(let i=0;i<8;i++){
  const cell=document.createElement('i');
  if(item.id!=='dino')cell.style.background=((Math.floor(i/4)+(i%4))%2===0?item.light:item.dark);
  grid.append(cell);
 }
 return grid;
}
function piecePreview(item){
 const el=document.createElement('div');el.className='chess-theme-preview-pieces';el.dataset.previewTheme=item.id;
 if(item.id==='dino'){for(const [glyph,color] of [['♔','pw'],['♞','pb'],['♕','pw']]){const stone=document.createElement('span');stone.className='dino-stone '+color;stone.textContent=glyph;el.append(stone);}return el;}
 if(item.id==='unicode'||item.id==='glitch'){el.innerHTML='<span>'+(item.id==='glitch'?'👾 ♞ ✨':'♔ ♞ ♛')+'</span>';return el;}
 for(const file of ['wK.svg','wN.svg','bQ.svg']){
  const image=document.createElement('img');
  image.src=base+item.id+'/'+file;
  image.alt='기물 미리보기';
  image.onerror=()=>{image.replaceWith(document.createTextNode(file[0]==='w'?'♔':'♛'));};
  el.append(image);
 }
 return el;
}
export function mountAppearanceSettings(parent){
 applyAppearance();
 const section=document.createElement('section');
 section.className='settings-section';
 section.innerHTML='<h3>🎨 체스판 & 말 디자인</h3><p class="chess-theme-description">고른 테마는 즉시 적용되고, 아이폰 Safari에 저장돼.</p><strong>체스판 테마</strong>';
 const boardGrid=document.createElement('div');boardGrid.className='chess-theme-grid';
 const pieceTitle=document.createElement('strong');pieceTitle.textContent='기물 디자인';
 const pieceGrid=document.createElement('div');pieceGrid.className='chess-theme-grid';
 const info=document.createElement('p');info.className='chess-theme-description';
 info.textContent='👾 글리치 보드와 글리치 기물는 관리자 계정에서 기본 제공돼. 일반 계정은 보스 해금과 GodMyGL 쿠폰이 필요해. SVG 기물은 Lichess 오픈소스 세트에서 제공돼.';
 const dinoInfo=document.createElement('p');dinoInfo.className='chess-theme-description';dinoInfo.textContent='🦕 공룡 보드와 공룡 기물은 공룡 테마 쿠폰을 사용하면 해금돼.';
 const create=(items,container,part)=>{
  for(const item of items){
   const btn=document.createElement('button');btn.type='button';
   const locked=!themeAllowed(item.id);
   btn.dataset.themePart=part;
   btn.dataset.themeId=item.id;
   btn.dataset.themeName=item.name;
   btn.disabled=locked;
   btn.className='chess-theme-choice'+(effectiveTheme(part)===item.id?' chosen':'');
   btn.append(part==='board'?boardPreview(item):piecePreview(item));
   const title=document.createElement('span');title.className='chess-theme-name';title.textContent=item.name+(locked?' 🔒':'');btn.append(title);
   btn.setAttribute('aria-pressed',String(effectiveTheme(part)===item.id));
   btn.onclick=()=>{
    if(!themeAllowed(item.id)){syncGlitchChoiceLocks();return;}
    setAppearance(part,item.id);
    for(const child of container.children){
     child.classList.toggle('chosen',child===btn);
     child.setAttribute('aria-pressed',String(child===btn));
    }
   };
   container.append(btn);
  }
 };
 create(BOARD_THEMES,boardGrid,'board');
 create(PIECE_THEMES,pieceGrid,'pieces');
 section.append(boardGrid,pieceTitle,pieceGrid,info,dinoInfo);
 parent.prepend(section);
 syncGlitchChoiceLocks();
}
// Account changes can occur AFTER the settings theme tiles were rendered.
// Update existing tiles instead of leaving an obsolete locked button behind.
export function syncGlitchChoiceLocks(){
 for(const button of document.querySelectorAll('.chess-theme-choice')){
  const {themeId,themePart,themeName}=button.dataset;
  const allowed=themeAllowed(themeId),selected=effectiveTheme(themePart)===themeId;
  button.disabled=!allowed;
  button.classList.toggle('chosen',selected);
  button.setAttribute('aria-pressed',String(selected));
  // Only rewrite labels that actually need a lock indicator.
  if(themeId==='dino'||themeId==='glitch'){
   const label=button.querySelector('.chess-theme-name');
   if(label)label.textContent=themeName+(allowed?'':' 🔒');
  }
 }
 applyAppearance();
}
// A settings panel can stay open while switching to the administrator profile.
window.addEventListener('jiho-account-change',syncGlitchChoiceLocks);
window.addEventListener('jiho-glitch-changed',syncGlitchChoiceLocks);
// Observe the existing settings dialog as it swaps views, without changing
// BGM, account, admin or feedback features.
export function connectAppearanceToSettings(){
 const target=document.getElementById('settingsBody');
 if(!target)return;
 const attach=()=>{
  if(!document.getElementById('bgmToggle'))return;
  if(target.querySelector('#jihoAppearanceSection'))return;
  mountAppearanceSettings(target);
  const section=target.querySelector('section.settings-section');
  if(section)section.id='jihoAppearanceSection';
 };
 const observer=new MutationObserver(attach);
 observer.observe(target,{childList:true});
 attach();
 return ()=>observer.disconnect();
}
applyAppearance();
