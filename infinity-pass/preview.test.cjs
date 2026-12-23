'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),css=fs.readFileSync(path.join(__dirname,'pass.css'),'utf8');
const Ads=require('../brain-arcade/house-ads.js');
const expected={
 chess:['전용 프로필 사진','전용 테마','전용 체스 봇','전용 체스판','전용 기물 스킨','프로필에 ♾️ 표시'],
 crel:['매일 무료 힌트 5개','전용 원소 조합 이펙트','미발견 원소의 실마리','전용 도감 테마'],
 arcade:['매일 광고 없이 점프권 5개','경험치 1.5배','전용 미니게임','골리엣 전용 음악 및 배경','인피니티 테마']
};
const links={chess:'/chess/',crel:'/elements/',arcade:'/brain-arcade/'};
let count=0;
for(const [id,list] of Object.entries(expected)){
 const card=html.match(new RegExp('id="'+id+'-benefits"[^>]*>([\\s\\S]*?)</article>'))?.[1];assert.ok(card,id);count++;
 assert.deepEqual([...card.matchAll(/<li>([^<]+)<\/li>/g)].map(m=>m[1]),list,id+' exact approved items');count++;
 assert.ok(card.includes('href="'+links[id]+'"'),id+' verified game link');count++;
}
assert.ok(html.includes('출시 준비 중')&&html.includes('아직 패스 발급과 혜택 해금은 시작되지 않았어'));count++;
assert.ok(!/<script|<form|<iframe|<input|<button/i.test(html),'pure static preview');count++;
assert.ok(!html.includes('행성 디자인 변경'),'no rejected planet customization');count++;
assert.ok(html.includes('pass.css?v=001')&&css.includes('@media(max-width:720px)'),'responsive stylesheet');count++;
assert.ok(Ads.link(Ads.catalog.find(a=>a.id==='infinity')).includes('href="/infinity-pass/"'),'ad links to verified preview');count++;
console.log('PASS',count);
