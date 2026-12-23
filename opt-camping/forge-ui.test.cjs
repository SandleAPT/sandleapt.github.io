const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),html=read('index.html'),game=read('game.js'),css=read('style.css');
const bench=html.slice(html.indexOf('id="benchPanel"'),html.indexOf('id="furnacePanel"')),furnace=html.slice(html.indexOf('id="furnacePanel"'),html.indexOf('class="forgeFooter"'));
for(const id of ['makeBench','placeBench','recoverBench','copperPick','ironPick','goldPick','makeSuit','combineGold','combineAmethyst','breakAmethyst'])assert(bench.includes('id="'+id+'"'),id);
for(const id of ['buildFurnace','placeFurnace','recoverFurnace','smelt','smeltCoal','smeltIron','makeCauldron','placeCauldron','recoverCauldron','meltGold','coolGold','makeComposite','placeComposite','recoverComposite','makeDiamond'])assert(furnace.includes('id="'+id+'"'),id);
for(const id of ['forgeProgress','forgeSaveStatus','forgeResult','closeForge','forgeStock','facilityStatus','recoverHint'])assert.equal(html.match(new RegExp('id="'+id+'"','g')).length,1,id);
assert(game.includes('$(id+"Panel").hidden=!selected'));assert(game.includes('ArrowLeft'));assert(css.includes('.forgeBody{min-height:0;overflow:auto'));assert(html.includes('role="tablist"'));
console.log('OPT forge tab controls and existing recipe IDs preserved');
