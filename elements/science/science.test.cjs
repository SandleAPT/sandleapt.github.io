function verify(elements,compounds,scienceCore){
 const assert=(v,m)=>{if(!v)throw Error(m)},core=scienceCore(elements,compounds);
 assert(elements.length===118&&new Set(elements.map(e=>e.symbol)).size===118,"118 unique symbols");
 assert(elements.every((e,i)=>e.n===i+1&&e.col>=1&&e.col<=18&&e.row>=1&&e.row<=9),"positions");
 assert(new Set(elements.map(e=>e.row+":"+e.col)).size===118,"unique grid cells");
 assert(elements[0].symbol==="H"&&elements[25].symbol==="Fe"&&elements[117].symbol==="Og","known symbols");
 assert(elements[56].row===8&&elements[88].row===9&&elements[71].group===4,"lanthanide layout");
 assert(compounds.every(c=>Object.keys(c.atoms).every(s=>elements.some(e=>e.symbol===s))&&core.match(c.atoms)?.formula===c.formula),"formula matching");
 assert(core.match({H:1,O:1})===null&&core.match({O:1,H:2})?.formula==="H₂O","exact ratio");
 assert(core.change({H:1},"H",-1).H===undefined&&core.change({H:24},"H",1).H===24,"atom count");
 const q=core.question({mastered:[1]},"20","symbol",()=>0);assert(q.target.n===2&&q.options.length===4&&new Set(q.options.map(e=>e.n)).size===4,"quiz");
 assert(core.merge({mastered:[1]},{mastered:[2],formulas:["H₂O"]}).mastered.length===2,"progress merge");
 return {elements:elements.length,compounds:compounds.length};
}
const {elements,compounds,scienceCore}=require('./science-data.js');console.log('PASS science data and game logic',verify(elements,compounds,scienceCore));
