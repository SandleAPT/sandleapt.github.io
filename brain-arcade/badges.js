'use strict';
function createBadges(){
 const catalog=[
 {id:'memory',game:'memory',name:'Memory Master',icon:'🧠',level:30,desc:'숫자 기억왕 레벨 30 도달'},
 {id:'pattern',game:'pattern',name:'Pattern Master',icon:'🧩',level:30,desc:'패턴 마스터 레벨 30 도달'},
 {id:'math',game:'math',name:'Math Master',icon:'➗',level:30,desc:'암산 챌린지 레벨 30 도달'},
 {id:'color',game:'color',name:'Color Master',icon:'🎨',level:30,desc:'컬러 트릭 레벨 30 도달'},
 {id:'slide',game:'slide',name:'Slide Master',icon:'🔀',level:10,desc:'슬라이드넘버 레벨 10 도달'},
 {id:'creation',game:'creation',name:'Creation Master',icon:'🔮',level:30,desc:'크리에이션 레벨 30 도달'},
 {id:'merge4096',game:'merge',name:'4096',icon:'💎',desc:'4096 타일 만들기'},
 {id:'cubeSudoku',game:'sudoku',name:'Cube “Sudoku”',icon:'🧊',desc:'독립형 큐브 스도쿠 6면 모두 완성'},
 {id:'3dSudoku',game:'sudoku',name:'3D “Sudoku”',icon:'🌐',desc:'연결형 4×4×4 스도쿠 64칸 완성'},
 {id:'secret',game:'secret',name:'시크릿 “시크릿 박스”',icon:'🎁',desc:'시크릿 박스 10라운드 완료',secret:true},
 {id:'golietFailure20',game:'goliet',name:'실패는 성공의 어머니이다.',icon:'🌱',desc:'골리엣 20판 연속 실패',secret:true}
 ];
 const ids=new Set(catalog.map(b=>b.id));
 function normalize(raw){return [...new Set(Array.isArray(raw)?raw.filter(x=>ids.has(x)):[])]}
 function sync(save,event){const before=normalize(save.badges),owned=new Set(before);
  for(const b of catalog)if(b.level&&(Number(save.levels?.[b.game])||1)>=b.level)owned.add(b.id);
  if(save.secretCampaign?.badge===true)owned.add('secret');if(save.goliet?.streak>=20)owned.add('golietFailure20');
  if(event==='merge4096'||event==='cubeSudoku'||event==='3dSudoku')owned.add(event);
  save.badges=[...owned];return catalog.filter(b=>owned.has(b.id)&&!before.includes(b.id))
 }
 function progress(save,game,event){if(!['sudoku','merge'].includes(game))save.levels[game]=Math.min(100,(Number(save.levels[game])||1)+1);return sync(save,event)}
 function owned(save,game){return catalog.filter(b=>(!game||b.game===game)&&save.badges?.includes(b.id))}
 function gallery(save){return '<section class="badge-gallery"><h2>🏅 배지 컬렉션 <small>'+owned(save).length+' / '+catalog.length+'</small></h2><div class="badge-grid">'+catalog.map(b=>{const has=save.badges.includes(b.id);return '<div class="badge-item '+(has?'badge-owned':'badge-locked')+'"><span class="badge-medal">'+(has?b.icon:b.secret?'?':'🔒')+'</span><strong>'+(b.secret&&!has?'시크릿 배지':b.name)+'</strong><small>'+(b.secret&&!has?'숨겨진 조건':b.desc)+'</small>'+(has?'<small class="badge-earned">✓ 획득</small>':b.level?'<small>Lv. '+(save.levels[b.game]||1)+' / '+b.level+'</small>':'<small>미획득</small>')+'</div>'}).join('')+'</div></section>'}
 return {catalog,normalize,sync,progress,owned,gallery}
}
if(typeof module!=='undefined')module.exports=createBadges();else window.BrainBadges=createBadges();
