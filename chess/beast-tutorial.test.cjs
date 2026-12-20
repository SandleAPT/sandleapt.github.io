// Actual engine exercise fixtures and UI navigation with isolated DOM.
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const rules=await import('./beast-rules.js'),art=await import('./beast-art.js'),tutorial=await import('./beast-tutorial.js');
 const {BEAST_LESSONS,tutorialPosition}=tutorial;
 assert.equal(BEAST_LESSONS.length,9);
 for(let i=0;i<BEAST_LESSONS.length;i++){const state=tutorialPosition(i),goal=rules.legalActions(state).find(BEAST_LESSONS[i].goal);assert.ok(goal,'legal goal '+i);assert.ok(rules.playBeastAction(state,goal));}
 const cells=new Map();
 class E{
  constructor(tag){this.tagName=tag;this.children=[];this.style={setProperty(){}};this.dataset={};this.attrs={};this.hidden=false;this.disabled=false;this.textContent='';}
  set innerHTML(s){for(const m of s.matchAll(/<(\w+)([^>]*data-t="([^"]+)"[^>]*)>/g)){const n=new E(m[1]);n.hidden=/\bhidden\b/.test(m[2]);cells.set(m[3],n);}}
  append(...s){this.children.push(...s);}
  replaceChildren(...s){this.children=s;}
  setAttribute(k,v){this.attrs[k]=v;}
  querySelector(s){return cells.get(s.match(/data-t="([^"]+)"/)?.[1]);}
 }
 const document={createElement:t=>new E(t)},mount=new E('div');let played=0;
 const src=fs.readFileSync(require('node:path').join(__dirname,'beast-tutorial.js'),'utf8').replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');
 const deps={...rules,...art,document};const init=new Function(...Object.keys(deps),src+';return initBeastTutorial;')(...Object.values(deps));
 const t=init({mount,onPlay:()=>played++}),node=k=>cells.get(k),board=()=>node('board').children;
 const infoText=e=>[e.textContent,...e.children.map(infoText)].join(' ');
 t.open();assert.equal(mount.children[0].hidden,false);assert.equal(node('next').disabled,true);
 // Incorrect but legal diagonal move must not alter the exercise.
 board()[10].onclick();assert.match(infoText(node('pieceInfo')),/왕.*행마법.*특수능력/);board()[6].onclick();assert.match(node('notice').textContent,/목표가 아니야/);assert.equal(node('next').disabled,true);
 const actions=[[10,7],[10,6],[10,6],[10,7],[10,7],[10,7],[4,1],[15,14],[4,1]];
 for(let i=0;i<actions.length;i++){
  const [from,to]=actions[i];board()[from].onclick();if(i===7)node('wall').onclick();board()[to].onclick();if(i===6){assert.equal(node('promotion').hidden,false);node('choices').children[0].onclick();}
  assert.equal(node('next').disabled,false,'done '+i);
  if(i===4){
   assert.match(board()[7].attrs['aria-label'],/왕 \+ 거북이/);
   node('view').onclick();board()[7].onclick();assert.match(infoText(node('pieceInfo')),/거북이/);assert.doesNotMatch(infoText(node('pieceInfo')),/👑/);assert.match(board()[7].attrs['aria-label'],/아쿠아 거북이/);assert.doesNotMatch(board()[7].attrs['aria-label'],/왕/);node('view').onclick();
  }
  if(i===5){assert.match(board()[7].attrs['aria-label'],/코랄 앵무새/);assert.match(board()[10].attrs['aria-label'],/아쿠아 사자/);}
  node('next').onclick();
 }
 assert.equal(played,1);assert.match(node('progress').textContent,/9개/);t.close();assert.equal(mount.children[0].hidden,true);
 console.log('Tutorial PASS: 9 real-action exercises, invalid retry, stealth perspective, reveal, promotion, wall, final win');
})().catch(e=>{console.error(e);process.exitCode=1});
