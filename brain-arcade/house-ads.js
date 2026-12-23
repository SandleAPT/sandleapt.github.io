'use strict';
// Only first-party, static promotions. No ad networks, tracking, or purchases.
(function(root){
 const catalog=Object.freeze([
  Object.freeze({id:'chess',title:'JIHO CHESS LAB',name:'체스웹',headline:'한 수 앞을 내다봐!',body:'체스 대국, 오프닝 연습, 코치와 함께 실력을 키워 봐.',href:'/chess/',mark:'♞'}),
  Object.freeze({id:'crel',title:'CREL',name:'크렐',headline:'원소에서 우주까지!',body:'원소를 조합해 새로운 발견을 만들고, 나만의 세계를 발전시켜 봐.',href:'/elements/',mark:'✦'}),
  Object.freeze({id:'dragon',title:'DRAGON RUNE',name:'드래곤 룬',headline:'나만의 기물로 전략 대결!',body:'신수 대전, 룬 대전, 육상 대전에서 새로운 전술을 펼쳐 봐.',href:'/chess/dragon-rune/',mark:''}),
  Object.freeze({id:'infinity',title:'INFINITY PASS',name:'인피니티 패스',headline:'여러 게임에서 특급 혜택!',body:'체스웹 · 크렐 · 브레인 아케이드 등. 출시 예정 특급 혜택을 확인해 봐.',href:'/infinity-pass/',mark:'∞'})
 ]);
 // Random starting point, then every creative once before repeating.
 function createRotation(random=Math.random){let i=Math.floor(random()*catalog.length)%catalog.length;return ()=>{const ad=catalog[i];i=(i+1)%catalog.length;return ad}}
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function trusted(ad){return catalog.find(x=>x.id===ad?.id)}
 function link(ad,compact=false){const a=trusted(ad);if(!a?.href)return '';return '<a class="house-ad-link'+(compact?' compact':'')+'" href="'+esc(a.href)+'" target="_blank" rel="noopener noreferrer">'+esc(a.name)+(a.id==='infinity'?' 혜택 보기 ↗':' 바로가기 ↗')+'</a>'}
 function creative(ad){const a=trusted(ad);if(!a)return '';return '<article class="house-ad-creative house-ad-'+a.id+'" data-house-ad="'+a.id+'"><div class="house-ad-art" aria-hidden="true"><span>'+esc(a.mark)+'</span></div><div class="house-ad-copy"><span class="house-ad-label">'+(a.id==='infinity'?'자체 광고 · 출시 예고':'자체 광고')+'</span><h3>'+esc(a.title)+'</h3><strong>'+esc(a.headline)+'</strong><p>'+esc(a.body)+'</p>'+link(a)+'</div></article>'}
 const api={catalog,createRotation,creative,link};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.BrainHouseAds=api;
})(typeof window==='object'?window:globalThis);
