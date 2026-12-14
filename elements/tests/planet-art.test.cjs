// CREL v1.5.6: run with node elements/tests/planet-art.test.cjs
const api = require("../planet-art.js");
let count = 0;
function check(value, message) {
  if (!value) throw new Error(message);
  count++;
}
const initial = ["fire", "water", "earth", "air"];
const req = [
  [],
  ["cloud"],
  ["cloud","plant","tree","forest"],
  ["cloud","plant","tree","forest","animal","bird","fish","insect"],
  ["cloud","plant","tree","forest","human","family","house"],
  ["plant","tree","forest","house","village","farm","tool","city","castle","windmill"],
  ["plant","tree","forest","house","city","factory","electricity","train","smoke"],
  ["plant","tree","forest","city","train","road","computer","internet"],
  ["plant","tree","cloud","city","rocket","satellite","spaceProbe"],
  ["plant","moon","moonbase","astronaut","moonRover"],
  ["plant","mars","marsbase","marsGreenhouse","marsHabitat","marsRover"],
  ["plant","moon","mars","station","galaxy","spaceship","saturn","ring"]
];
const boxes = [[8,0,352,216],[405,0,347,216],[790,0,347,216],[1180,0,349,216],
 [8,329,352,206],[405,329,347,206],[790,329,347,206],[1180,329,349,206],
 [8,655,352,226],[405,655,347,226],[790,655,347,226],[1180,655,349,226]];
const known = (...ids) => new Set([...initial, ...ids]);
const era = k => api.pickEra(k);
const feature = (svg, id) => svg.includes('data-feature="'+id+'"');
const markup = k => api.markup(k, 0);
function mockElement() {
 const title={textContent:""};
 return {title,el:{dataset:{},innerHTML:"",ownerDocument:{getElementById:id=>id==="worldArtStage"?title:null}}};
}
check(api.eraArt.length===12,"12 eras");
for(let i=0;i<req.length;i++){
 const e=api.eraArt[i];
 check([...e.needs].sort().join(",")===[...req[i]].sort().join(","),"declared requirements "+i);
 check(JSON.stringify(e.box)===JSON.stringify(boxes[i]),"original crop "+i);
 // Initial background is intentionally available before lava/stone; water aliases
 // share a single sea-or-ocean gate; Earth forms from plant rather than earthPlanet.
 if(i>0)for(const id of e.baked){
  if(["water","sea","ocean"].includes(id)){check(e.ocean,"water gate "+i);continue;}
  if(id==="earthPlanet"){check(e.needs.includes("plant"),"plant forms Earth");continue;}
  check(e.needs.includes(id),"ungated baked element "+i+": "+id);
 }
 for(const ocean of ["sea","ocean"]){
  const k=known(...req[i],...(i?[ocean]:[]));
  check(era(k)===i,"positive "+i+" "+ocean);
  const svg=markup(k);
  check(svg.includes('data-era-art="'+i+'"'),"displayed era "+i);
  check(svg.includes('viewBox="'+boxes[i].join(" ")+'"'),"displayed crop "+i);
  check(svg.includes('planet-eras.png?v=155'),"original atlas "+i);
  if(i){
   const noOcean=new Set(k);noOcean.delete(ocean);
   check(era(noOcean)===0,"ocean required "+i);
  }
  for(const id of req[i]){
   const missing=new Set(k);missing.delete(id);
   check(era(missing)!==i,"missing "+id+" must lock era "+i+" "+ocean);
   check(!markup(missing).includes('data-era-art="'+i+'"'),"missing "+id+" must lock image "+i);
  }
 }
}
const preForest=known("sea","cloud","plant","tree");
check(era(preForest)===1,"tree without forest remains water era");
check(feature(markup(preForest),"plant-green"),"green Earth while forest locked");
check(feature(markup(preForest),"tree"),"discovered tree still visible");
check(!feature(markup(preForest),"forest"),"undiscovered forest absent");
check(era(known("sea","cloud","plant","tree","forest"))===2,"forest unlocks plant artwork");
const industrial=known("sea",...req[6].filter(id=>id!=="smoke"));
check(era(industrial)!==6,"industrial smoke required");
const plant=known("plant");
check(era(plant)===0&&feature(markup(plant),"plant-green"),"plant alone immediately forms green Earth");
check(!feature(markup(known()),"plant-green"),"no green Earth before plant");
for(const id of ["moon","mars"]){
 const other=id==="moon"?"mars":"moon";
 const svg=markup(known(id));
 check(feature(svg,id),"independent "+id);
 check(!feature(svg,other),"no inferred "+other);
 check(!feature(markup(known("plant","city","rocket")),id),"no inferred "+id+" from progress");
}
check(feature(markup(known("moon","mars")),"moon")&&feature(markup(known("moon","mars")),"mars"),"both independent objects");
check(!feature(markup(known("moonbase")),"moonbase"),"base alone cannot imply moon");
check(!feature(markup(known("marsbase")),"marsbase"),"base alone cannot imply mars");
check(feature(markup(known("moon","moonbase")),"moonbase"),"moon base appears");
check(feature(markup(known("mars","marsbase")),"marsbase"),"Mars base appears");
const save=JSON.stringify([...preForest]);
markup(preForest);
check(JSON.stringify([...preForest])===save,"discovery set untouched");
// Avoid fetching HD artwork in this deterministic DOM-like test.
const savedFetch=globalThis.fetch;
globalThis.fetch=undefined;
try{
 const {el,title}=mockElement();
 api.render(el,plant,0);
 check(title.textContent==="식물의 탄생 · 지구 형성 · 1/12","plant-only display title");
 api.render(el,preForest,0);
 check(title.textContent==="식물의 탄생 · 지구 형성 · 2/12","tree-only fallback title");
 const prev=el.innerHTML;
 api.render(el,new Set([...preForest,"forest"]),0);
 check(title.textContent==="식물의 탄생 · 3/12"&&el.innerHTML!==prev,"forest immediately redraws");
 api.render(el,industrial,0);
 check(!el.innerHTML.includes('data-era-art="6"'),"no smoke, no industry display");
 api.render(el,new Set([...industrial,"smoke"]),0);
 check(el.innerHTML.includes('data-era-art="6"')&&title.textContent==="산업과 전기의 시대 · 7/12","smoke immediately redraws");
 // An unchanged set must not redraw due to the separate world timer/stage.
 const cache=el.dataset.art;
 el.innerHTML="sentinel";
 api.render(el,new Set([...industrial,"smoke"]),10);
 check(el.dataset.art===cache&&el.innerHTML==="sentinel","unchanged render cache");
 api.render(el,known("plant","moon"),0);
 check(feature(el.innerHTML,"moon")&&!feature(el.innerHTML,"mars"),"moon-only DOM");
 api.render(el,known("plant","mars"),0);
 check(feature(el.innerHTML,"mars")&&!feature(el.innerHTML,"moon"),"mars-only DOM");
}finally{globalThis.fetch=savedFetch;}
console.log("PASS: "+count+" checks across 12 eras, SVG output and render cache.");
