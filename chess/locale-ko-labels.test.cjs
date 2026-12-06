const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dictionaries={'full-locales.js':'LOCALE_ROWS','locale-extra.js':'EXTRA_LOCALE_ROWS','locale-dynamic.js':'DYNAMIC_LOCALE_ROWS','locale-audit.js':'AUDIT_LOCALE_ROWS','locale-ko-labels.js':'KO_LABEL_ROWS'};
const names=['user-language.js',...Object.keys(dictionaries),'index.html','scenario.html','settings.js','appearance.js','admin-tools.js','glitch-mode.js','rvc-review.js'];
function run(sources){
 const keys=Object.values(dictionaries);
 const arrays=Object.entries(dictionaries).map(([file,key])=>new Function(sources[file].replace(/\bexport /g,'')+';return '+key+';')());
 const {translateGameText:t}=new Function(...keys,sources['user-language.js'].replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'')+';return {translateGameText};')(...arrays);
 let checks=0;
 for(const row of arrays.at(-1))for(const [i,code] of ['ko','en','es','ja','de'].entries()){assert.equal(t(row[0],code),row[i]);checks++;}
 for(const code of ['ko','en','es','ja','de'])for(const label of ['JIHO CHESS LAB','CREL','1.Nf3 d5 2.b3 c5 3.e4','e2e4','Stockfish','RVC','Elo','GodMyGL']){assert.equal(t(label,code),label);checks++;}
 for(const [file,labels] of Object.entries({'index.html':['🌌 스토리 모드','실시간 스톡피쉬 분석','프리즈너스 갬빗 · 노퍽 갬빗','☁️ 클라우드 저장'],'scenario.html':['시나리오 스튜디오 2.0 · 대규모 업데이트','>어두운 테마</option>','>밝은 테마</option>','>우주 테마</option>','>숲 테마</option>'],'settings.js':['음악 트랙 켜기 / 끄기','음악 파일 다운로드 (WAV)'],'appearance.js':['기본 보드','호두나무 보드','글리치 기물'],'admin-tools.js':['항상 RVC 분석 켜기 / 끄기'],'glitch-mode.js':['글리치 모드'],'rvc-review.js':['RVC · 대국 복습']}))for(const label of labels){assert.equal(sources[file].includes(label),true);checks++;}
 for(const file of ['index.html','scenario.html']){assert.equal(sources[file].includes('user-language.js?v=ko-labels-20261206'),true);checks++;}
 return {passed:checks,labels:arrays.at(-1).length};
}
module.exports={run,names};
if(require.main===module)console.log(JSON.stringify(run(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]))),null,2));
