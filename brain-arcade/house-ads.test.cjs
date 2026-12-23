'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Ads=require('./house-ads.js');
let count=0;const eq=(a,b,l)=>{assert.deepEqual(a,b,l);count++},ok=(v,l)=>{assert.ok(v,l);count++};
const ids=['chess','crel','dragon','infinity'];
eq(Ads.catalog.map(a=>a.id),ids,'four creatives');
eq(Ads.catalog.map(a=>a.href),['/chess/','/elements/','/chess/dragon-rune/','/infinity-pass/'],'verified repo game paths');
for(let offset=0;offset<4;offset++){
 const next=Ads.createRotation(()=>offset/4),seen=Array.from({length:8},()=>next().id);
 eq(seen,Array.from({length:8},(_,i)=>ids[(offset+i)%4]),'fair round robin');
}
for(const a of Ads.catalog){
 const html=Ads.creative(a);
 ok(html.includes('data-house-ad="'+a.id+'"')&&html.includes(a.title),'creative rendered');
 ok(html.includes('자체 광고'),'disclosed own promotion');
 ok(!/<script|<iframe|<form|http[s]?:/i.test(html),'no trackers or payment forms');
 if(a.href){
  ok(html.includes('href="'+a.href+'" target="_blank" rel="noopener noreferrer"'),'safe navigation');
  ok(Ads.link(a,true).includes('compact'),'optional post-reward CTA');
 }else{
  throw Error('every ad now has an allowed info or game route');
 }
}
// Render only catalog-owned destinations, even with a forged object.
ok(Ads.link({id:'chess',href:'https://untrusted.invalid'}).includes('href="/chess/"'),'catalog-owned link only');
eq(Ads.link({id:'unknown',href:'https://untrusted.invalid'}),'','unknown rejected');
eq(Ads.creative(null),'','no unknown creative');
ok(Ads.creative(Ads.catalog[3]).includes('출시 예고')&&Ads.link(Ads.catalog[3]).includes('혜택 보기'),'pass teaser links to information');
const index=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
ok(index.includes('V0.8.7'),'cache version');
ok(index.indexOf('house-ads.js?v=087')>=0&&index.indexOf('house-ads.js?v=087')<index.indexOf('game.js?v=086'),'load catalog before game');
console.log('PASS',count);
