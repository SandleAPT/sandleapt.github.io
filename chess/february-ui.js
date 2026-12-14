import { BIRTHDAY_ART } from './birthday-art.js';
import {CAMPING_CHAPTERS,februarySeason,birthdayDay,campingProgress,campingMove,birthdayReward} from './february-event.js?v=20261214';
const glyphs={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟︎'};
export function birthdayPiece(piece,glyph){
 const col='kqrbnp'.indexOf(piece.type),row=piece.color==='w'?0:1;
 const wrap=document.createElement('span');wrap.className='birthday-piece '+(row===0?'party-piece':'pirate-piece');
 if(col<0){wrap.textContent=glyph;return wrap;}
 const sprite=document.createElement('span');sprite.className='birthday-art-sprite';sprite.style.backgroundImage='url("'+BIRTHDAY_ART+'")';
 sprite.style.backgroundSize='600% 200%';sprite.style.backgroundPosition=(col*20)+'% '+(row*100)+'%';
 sprite.setAttribute('aria-hidden','true');wrap.append(sprite);return wrap;
}
export function initFebruary({Chess,member,isAdmin,grant,draw,openAccount}){
 const $=id=>document.getElementById(id),section=$('februaryEvent'),board=$('februaryBoard');if(!section)return;
 const style=document.createElement('style');style.textContent=`
body.birthday-theme{background:radial-gradient(ellipse at 15% 10%,#f4c7df45,transparent 45%),radial-gradient(ellipse at 80% 20%,#edd78f38,transparent 45%),#182036}
body.birthday-theme #board .square.party.light,.camp-square.party.light{background:#fff0d7!important}
body.birthday-theme #board .square.party.dark,.camp-square.party.dark{background:#e8a5c5!important}
body.birthday-theme #board .square.pirate.light,.camp-square.pirate.light{background:repeating-linear-gradient(0deg,#c3a37d 0 8px,#b29169 8px 9px)!important}
body.birthday-theme #board .square.pirate.dark,.camp-square.pirate.dark{background:repeating-linear-gradient(0deg,#50677b 0 8px,#41566b 8px 9px)!important}
body.birthday-theme #board{border-color:#e2ba72;box-shadow:0 0 15px #e8b8ca66}
.birthday-piece{width:100%;height:100%;display:grid;place-items:center;position:relative;pointer-events:none}
.birthday-art-sprite{display:block;width:95%;aspect-ratio:1;background-repeat:no-repeat;pointer-events:none;position:relative;z-index:1}.birthday-piece .piece{position:relative;font-size:clamp(22px,5vw,52px);line-height:1;z-index:1}
.birthday-decor{position:absolute;z-index:2;top:3%;right:4%;font-size:clamp(9px,2vw,20px);line-height:1}
.birthday-hat{right:auto;left:50%;top:1%;transform:translateX(-50%) rotate(-12deg);width:31%;height:31%;background:repeating-linear-gradient(125deg,#e4508c 0 4px,#ffd877 4px 8px);clip-path:polygon(50% 0,100% 100%,0 100%);filter:drop-shadow(0 1px 1px #59424b)}
.camp-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));max-width:360px;width:100%;margin:10px auto;aspect-ratio:1;border:2px solid #d5b779;border-radius:8px;overflow:hidden}
.camp-board[hidden]{display:none}.camp-board button.camp-square{padding:0;margin:0;border:0;border-radius:0;aspect-ratio:1;min-width:0;position:relative;display:grid;place-items:center}
.camp-board .camp-square.selected{box-shadow:inset 0 0 0 4px #f4e16f}.camp-board .camp-square.target:after{content:'';position:absolute;width:24%;aspect-ratio:1;border-radius:100%;background:#155e4877;z-index:3}
`;document.head.append(style);
 let selected=null,chapterKey='',themeChoice=null,accountKey='';
 const preview=()=>februarySeason()!=='active'&&isAdmin();
 const active=()=>februarySeason()==='active'||preview();
 const id=()=>member()?.id||null;
 const enabled=()=>active()&&(themeChoice??(februarySeason()==='active'));
 function notice(text){$('februaryMessage').textContent=text;}
 function render(){
  const who=id(),season=februarySeason(),pre=preview(),key=String(who)+':'+pre;
  if(key!==accountKey){accountKey=key;selected=null;chapterKey='';}
  const p=campingProgress(who,localStorage,pre),c=CAMPING_CHAPTERS[p.chapter];
  $('februaryStatus').textContent=pre?'관리자 미리보기 · 정식 기록과 분리':season==='active'?'2027년 2월 콜라보 진행 중':season==='ended'?'2월 이벤트 종료':'2027년 2월 1일 시작 예정';
  $('februaryChapter').textContent=p.completed?'🏆 OPT Camping 스토리 완료!':c.title;
  $('februaryStory').textContent=p.completed?'모든 체스를 완료했어. 아래에서 캠핑 업데이트 소식을 확인해 줘.':c.text+' '+c.goal;
  $('februaryProgress').textContent=p.chapter+'/'+CAMPING_CHAPTERS.length+' 챕터 완료';
  $('februaryUpdate').hidden=!p.completed;
  $('februaryTheme').disabled=!active();$('februaryTheme').textContent=enabled()?'🎂 생일 테마 끄기':'🎂 생일 테마 켜기';
  $('februaryGreeting').disabled=!active();
  $('februaryLogin').hidden=!!who||!active();
  $('februaryBirthday').textContent=birthdayDay()?'🎂 오늘 로그인하면 구매토큰 1개!':'🎂 2월 13일(KST) 접속 선물: 구매토큰 1개';
  board.hidden=!active()||!who||p.completed;
  const themeOn=enabled();if(document.body.classList.contains('birthday-theme')!==themeOn){document.body.classList.toggle('birthday-theme',themeOn);draw();}
  if(!board.hidden){
   const ckey=key+':'+p.chapter;if(ckey!==chapterKey){chapterKey=ckey;selected=null;}
   const game=new Chess(c.fen),targets=selected?game.moves({square:selected,verbose:true}):[];
   board.replaceChildren();
   for(let row=0;row<8;row++)for(let col=0;col<8;col++){
    const sq='abcdefgh'[col]+(8-row),piece=game.get(sq),cell=document.createElement('button');cell.type='button';
    cell.className='camp-square '+(row<4?'pirate':'party')+' '+((row+col)%2?'dark':'light');
    if(sq===selected)cell.classList.add('selected');if(targets.some(m=>m.to===sq))cell.classList.add('target');
    cell.setAttribute('aria-label',sq+(piece?' '+piece.color+piece.type:''));if(piece)cell.append(birthdayPiece(piece,glyphs[piece.color+piece.type]));
    cell.onclick=()=>{if(!active()||id()!==who||campingProgress(who,localStorage,preview()).chapter!==p.chapter)return;
     if(piece?.color===game.turn()){selected=sq;render();return;}
     const m=targets.find(x=>x.to===sq);if(!m)return;
     const result=campingMove(who,Chess,m.from+m.to+(m.promotion||''),{preview:preview()});
     notice(result.ok?'✨ 목표 달성! 다음 이야기로 이어져.':result.message);selected=null;render();
    };board.append(cell);
   }
  }
 }
 function reward(){
  if(birthdayReward(id(),grant,{admin:isAdmin()}))notice('🎁 생일 선물! 구매토큰 1개를 받았어!');
 }
 $('februaryTheme').onclick=()=>{themeChoice=!enabled();render();};
 $('februaryLogin').onclick=()=>openAccount('login');
 $('februaryGreeting').onclick=()=>{
  if(!active())return;
  const message=$('februaryGreetingText').value.trim();if(!message){notice('축하 메시지를 적어 줘.');return;}
  if(!confirm('GitHub 공개 게시글로 축하 메시지를 작성할까? 개인 정보는 넣지 말아 줘. 제출은 GitHub에서 직접 해야 해.'))return;
  const url='https://github.com/SandleAPT/sandleapt.github.io/issues/new?title='+encodeURIComponent('🎂 개발자 생일 축하')+'&body='+encodeURIComponent(message.slice(0,500));
  window.open(url,'_blank','noopener,noreferrer');notice('GitHub에서 Submit new issue를 누르면 축하 메시지가 게시돼.');
 };
 const refresh=()=>{reward();render();};
 window.addEventListener('jiho-account-change',refresh);window.addEventListener('jiho-chess-backup-restored',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 setInterval(refresh,60000);refresh();return {enabled,refresh};
}
