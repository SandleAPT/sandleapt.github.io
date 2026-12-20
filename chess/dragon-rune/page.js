import {initAccount,member,isAdmin,openAccount,purchaseTokenBalance,redeemItemWithToken} from '../account.js?v=dragon-page-20261220';
import {tokenOwns} from '../purchase-tokens.js';
import {initBeastArena} from '../beast-arena.js?v=20261220-arrows';
import {initDragonArena} from '../dragon-arena.js?v=20261220-arrows';
const $=id=>document.getElementById(id),mount=$('arenaMount');
const modes={
 beast:['신수 대전','왕을 지키고 상대 진영 끝줄에 먼저 도달해.'],
 classic:['룬 대전','상대 핵심석을 잡거나 룬 에너지 3개를 먼저 모아.'],
 studio:['기물 제작소','기물의 모양과 이동 규칙을 직접 설계해.']
};
function refreshAccount(){
 const u=member();$('runeMember').textContent=u?.name||'게스트';$('runeMember').title=u?.name||'게스트';
 $('runeTokens').textContent=u?'구매토큰 '+purchaseTokenBalance()+'개':'무료 대국';
 $('runeLogin').hidden=!!u;
}
try{
 initAccount(refreshAccount,{allowGuest:true});
 $('runeLogin').onclick=()=>openAccount('login');
 window.addEventListener('jiho-account-change',refreshAccount);
 window.addEventListener('jiho-token-balance-changed',refreshAccount);
 window.addEventListener('storage',e=>{if(e.key?.startsWith('jiho-chess-purchase-tokens-v1:'))refreshAccount();});
 let current=null,beast=null,classic=null;
 function selectMode(next){
  if(!Object.hasOwn(modes,next))next='beast';if(next===current)return;
  if(next==='beast'){
   classic?.close();
   beast??=initBeastArena({member,tokenOwns,mount,openLegacy:()=>selectMode('studio')});
   beast.open();
  }else{
   beast?.close();
   classic??=initDragonArena({member,isAdmin,openAccount,tokenOwns,tokenBalance:purchaseTokenBalance,redeemToken:redeemItemWithToken,mount});
   classic.open(next==='studio'?'studio':'play');
  }
  current=next;for(const b of document.querySelectorAll('.mode-picker button'))b.setAttribute('aria-pressed',String(b.dataset.mode===next));
  $('modeTitle').textContent=modes[next][0];$('modeDescription').textContent=modes[next][1];
  $('gameShortcut').hidden=next==='studio';$('movementLegend').hidden=next==='studio';
  history.replaceState(null,'',location.pathname+location.search+(next==='beast'?'':'#'+next));
 }
 for(const b of document.querySelectorAll('.mode-picker button'))b.onclick=()=>selectMode(b.dataset.mode);
 selectMode(location.hash.slice(1)||'beast');refreshAccount();$('pageLoading').hidden=true;
}catch(error){$('pageLoading').textContent='게임을 열지 못했어. 새로고침 후 다시 시도해 줘.';console.error(error);}
