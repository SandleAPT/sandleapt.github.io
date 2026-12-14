/* CREL painted raster artwork with vector fallback for additional discoveries. */
(function(root){
const house=(roof="#df826b",wall="#ffe0ad")=>'<path d="M-20 17V-9H20V17Z" fill="'+wall+'" stroke="#765f79" stroke-width="1.5"/><path d="M-26 -7L0 -27 26 -7Z" fill="'+roof+'"/><rect x="-5" y="2" width="10" height="15" fill="#96735d"/><rect x="8" y="-3" width="8" height="8" fill="#90d9ff"/>';
const city='<g fill="#a2c7f0" stroke="#52688d" stroke-width="2"><path d="M-30 20V-12H-12V20M-10 20V-36H10V20M12 20V-20H30V20"/><path d="M-24 -5H-18M-24 5H-18M-4 -28H4M-4 -16H4M-4 -4H4M-4 8H4M18 -12H24M18 0H24" stroke="#ffe6a2" stroke-width="4"/></g>';
const tree='<path d="M-3 20V-8H4V20" fill="#8d6245"/><path d="M0 -32Q-22 -30 -19 -12Q-30 8 -9 12Q17 19 24 -1Q30 -24 0 -32Z" fill="#299469"/><path d="M-14 -12Q-14 -26 0 -25Q13 -20 8 -9" fill="#86d989"/>';
const cloud='<path d="M-27 4Q-33 -11 -17 -13Q-15 -29 2 -23Q16 -27 23 -10Q40 0 24 10H-19Q-28 10 -27 4Z" fill="#e8f6ff" stroke="#a4c9e5" stroke-width="2"/>';
const rocket='<g transform="rotate(25)"><path d="M0 -38Q22 -21 12 12H-12Q-22 -21 0 -38Z" fill="#eff7ff" stroke="#7e9bc2" stroke-width="2"/><path d="M-12 3L-23 19 -9 15M12 3L23 19 9 15" fill="#ea827c"/><circle cy="-15" r="7" fill="#6bc8ef"/><path d="M-7 15L0 35 7 15" fill="#ffd076"/></g>';
const satellite='<g transform="rotate(-25)" stroke="#9ebce4" stroke-width="2"><rect x="-35" y="-12" width="25" height="24" fill="#4269b4"/><rect x="10" y="-12" width="25" height="24" fill="#4269b4"/><path d="M-23 -12V12M23 -12V12M-35 0H-10M10 0H35"/><rect x="-10" y="-13" width="20" height="26" rx="4" fill="#e1edf9"/><path d="M0 -13V-27M-10 -27Q0 -16 10 -27" fill="none"/></g>';
const base='<path d="M-37 16Q-29 -17 -10 -17Q12 -17 19 16Z" fill="#dce9f6" stroke="#8aa9c8" stroke-width="2"/><path d="M-25 10Q-20 -6 -10 -6Q2 -6 8 10Z" fill="#72badb"/><rect x="18" y="-3" width="20" height="19" rx="3" fill="#b9d2eb"/><path d="M28 -3V-20M22 -20H36" stroke="#f0e4a7" stroke-width="3"/>';
const ring='<ellipse rx="43" ry="20" fill="none" stroke="#8cb5f7" stroke-width="8" transform="rotate(-23)"/><ellipse rx="43" ry="20" fill="none" stroke="#e7f1ff" stroke-width="2" transform="rotate(-23)"/><circle r="16" fill="#659bd8"/>';
const galaxy='<g fill="none" stroke-linecap="round"><ellipse rx="44" ry="20" transform="rotate(-23)" stroke="#9c89f4" stroke-width="8" opacity=".65"/><path d="M-39 15Q-15 -32 20 -14Q47 3 15 13Q-16 24 -20 1Q-22 -12 6 -8" stroke="#e0c5ff" stroke-width="4"/></g><circle r="7" fill="#fff0b6"/>';
const person=(x,y,c,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" stroke="#263b58" stroke-width="1.5"><circle cy="-13" r="7" fill="#f6c6a0"/><rect x="-8" y="-4" width="16" height="20" rx="5" fill="'+c+'"/><path d="M-4 16V24M4 16V24" fill="none"/></g>';
const art={
mountain:'<path d="M-42 22L-12 -36 8 -8 26 -24 52 22Z" fill="#7083a5"/><path d="M-24 -14L-12 -36 2 -16 -11 -20Z M17 -9L26 -24 36 -8 26 -12Z" fill="#f1f8ff"/>',
volcano:'<path d="M-35 24L-9 -25H9L35 24Z" fill="#705a71"/><path d="M-9 -25L-3 -12 2 -20 8 -7 15 8 4 5 -4 -10Z" fill="#ff8050"/><path d="M0 -25Q-18 -42 -5 -50T6 -66" fill="none" stroke="#ffaf80" stroke-width="7" opacity=".7"/>',
cloud,rain:cloud+'<path d="M-12 14L-18 30M2 14L-4 30M16 14L10 30" stroke="#71d4ff" stroke-width="3"/>',snow:'<g stroke="#effaff" stroke-width="3"><path d="M0 -18V18M-16 -9L16 9M-16 9L16 -9"/></g>',rainbow:'<g fill="none" stroke-width="4"><path d="M-25 9A25 25 0 0 1 25 9" stroke="#ff8a83"/><path d="M-20 9A20 20 0 0 1 20 9" stroke="#ffd76a"/><path d="M-15 9A15 15 0 0 1 15 9" stroke="#89d7aa"/><path d="M-10 9A10 10 0 0 1 10 9" stroke="#8db8ff"/></g>',
tree,forest:'<g transform="translate(-18 3) scale(.8)">'+tree+'</g><g transform="translate(16 -2)">'+tree+'</g>',flower:'<path d="M0 16V-6M0 7Q-15 -3 -15 6Q-8 13 0 7" fill="#5dc98c" stroke="#278b64" stroke-width="2"/><g fill="#f790b0"><circle cy="-14" r="7"/><circle cx="-8" cy="-6" r="7"/><circle cx="8" cy="-6" r="7"/><circle cy="2" r="7"/></g><circle cy="-6" r="5" fill="#ffda78"/>',plant:'<path d="M0 19Q0 -8 19 -19Q25 3 0 4Q-23 1 -19 -17Q-2 -13 0 9" fill="#61c980" stroke="#2c9464" stroke-width="2"/>',
animal:'<g fill="#c58c57" stroke="#775438" stroke-width="2"><ellipse cx="-4" cy="2" rx="18" ry="10"/><path d="M6 -3L15 -19 23 -16 24 -3 10 5M-15 8V20M-4 10V20M9 7V20M17 -19L14 -30M21 -19L26 -30" fill="none"/><circle cx="20" cy="-11" r="1.8" fill="#332736"/></g>',bird:'<path d="M-25 0Q-9 -24 0 -5Q12 -24 25 0Q8 -8 0 10Q-8 -8 -25 0Z" fill="#f4d0a0" stroke="#866d81" stroke-width="2"/>',fish:'<path d="M-24 0Q-4 -23 16 0Q-4 23 -24 0L-36 -12V12Z" fill="#6cd6d9" stroke="#2d8cb5" stroke-width="2"/><circle cx="7" cy="-2" r="2.5" fill="#163149"/>',
human:person(0,0,"#76b7ed"),family:person(-17,-2,"#ec91ad")+person(17,-3,"#76b7ed")+person(0,8,"#ffdc78",.7),house:house(),village:'<g transform="translate(-17 -5) scale(.65)">'+house()+'</g><g transform="translate(14 4) scale(.75)">'+house("#8bafd6")+'</g>',city,
farm:'<path d="M-30 0L10 -18 35 4 -5 24Z" fill="#b78b53"/><path d="M-23 4L17 -13M-13 12L27 -5M-4 19L33 3" stroke="#f2d278" stroke-width="5"/>',road:'<path d="M-30 20Q-12 -18 30 -20" fill="none" stroke="#526982" stroke-width="14"/><path d="M-30 20Q-12 -18 30 -20" fill="none" stroke="#fff0b3" stroke-dasharray="7 6" stroke-width="2"/>',car:'<path d="M-22 10V-2L-12 -13H13L23 -2V10Z" fill="#ef926d" stroke="#6a5c6a" stroke-width="2"/><path d="M-10 -10H10L15 -2H-15Z" fill="#a9e1f7"/><circle cx="-13" cy="11" r="5" fill="#263851"/><circle cx="13" cy="11" r="5" fill="#263851"/>',train:'<rect x="-34" y="-13" width="68" height="26" rx="7" fill="#81b8e6" stroke="#344e78" stroke-width="2"/><path d="M-25 -5H-12M-5 -5H8M15 -5H25" stroke="#eefaff" stroke-width="7"/><path d="M-37 18H37" stroke="#b1a1a0" stroke-width="4"/>',
electricity:'<g fill="none" stroke="#f9d67a" stroke-width="3"><path d="M-25 20V-20M25 20V-20M-33 -14H-17M17 -14H33M-25 -14Q0 8 25 -14"/><path d="M0 -28L-9 -10H0L-5 5 12 -15H3Z" fill="#ffdf78"/></g>',lamp:'<path d="M0 23V-13Q0 -24 16 -24" fill="none" stroke="#8ca0b9" stroke-width="3"/><path d="M8 -24H25L20 -15H12Z" fill="#ffe6a0"/><circle cx="16" cy="-11" r="12" fill="#ffe9a1" opacity=".25"/>',factory:'<path d="M-29 21V-6L-13 -15V-6L3 -15V-6H27V21Z" fill="#aa9cba" stroke="#6d6b92" stroke-width="2"/><path d="M13 -6V-29H23V-6" fill="#bf8d8e"/><path d="M-18 3H-10M-3 3H5M12 3H20" stroke="#ffe4a5" stroke-width="6"/>',windmill:'<path d="M0 23V-17" stroke="#d9e7ee" stroke-width="5"/><g fill="#dfeaf1" stroke="#93a8c1"><path d="M0 -17L-5 -43 3 -39Z M0 -17L26 -5 19 -2Z M0 -17L-20 2 -20 -8Z"/></g><circle cy="-17" r="4" fill="#8ab2ce"/>',
rocket,satellite,moon:'<circle r="29" fill="#c4cadd" stroke="#e4e9f5" stroke-width="2"/><g fill="#8d9ab4"><circle cx="-11" cy="-9" r="6"/><circle cx="13" cy="9" r="8"/><circle cx="-8" cy="17" r="4"/></g>',base,ring,ship:'<path d="M-38 8L0 -25 38 8 15 12 0 20 -15 12Z" fill="#c5ddf5" stroke="#829fc9" stroke-width="2"/><path d="M-14 0L0 -13 14 0Z" fill="#67d5e9"/><path d="M-12 17L0 30 12 17" fill="#a5e8ff"/>',alien:'<ellipse cy="-6" rx="14" ry="18" fill="#8bdca3" stroke="#468e83" stroke-width="2"/><ellipse cx="-5" cy="-8" rx="3" ry="6" fill="#284967"/><ellipse cx="5" cy="-8" rx="3" ry="6" fill="#284967"/><path d="M-10 12Q0 2 10 12V24H-10Z" fill="#9ca6e7"/>',galaxy,portal:'<ellipse rx="26" ry="39" fill="#433b9d" stroke="#a6a2ff" stroke-width="5"/><ellipse rx="17" ry="28" fill="#15285f" stroke="#70cfee" stroke-width="3"/><path d="M-12 -12Q20 -22 8 10T-8 17" stroke="#d7d5ff" fill="none" stroke-width="3"/>'
};
const layers=[
["mountain","mountain",140,130,1],["volcano","volcano",240,119,.7],["tree","tree",110,195,1],["forest","forest",150,175,.8],["flower","flower",98,242,.8],["plant","plant",170,207,.7],["animal","animal",116,230,.7],["bird","bird",205,107,.65],["fish","fish",140,305,.7],["human","human",220,228,.75],["family","family",260,260,.85],["house","house",220,193,.85],["village","village",285,203,.8],["city","city",310,151,.85],["farm","farm",163,260,.9],["road","road",237,296,.95],["car","car",236,284,.6],["train","train",309,229,.7],["electricity","electricity",279,192,.85],["lamp","lamp",194,243,.6],["factory","factory",345,196,.7],["windmill","windmill",323,117,.65],["cloud","cloud",92,126,.8],["rain","rain",82,160,.7],["snow","snow",162,105,.7],["rainbow","rainbow",205,81,.8],["rocket","rocket",355,72,.8],["satellite","satellite",95,58,.7],["moon","moon",400,108,.8],["moonbase","base",411,144,.65],["marsbase","base",414,270,.8],["orbitalCity","ring",75,302,.7],["deepSpaceShip","ship",52,212,.75],["alienAlliance","alien",315,290,.7],["galacticCivilization","galaxy",398,49,.8],["wormholeGate","portal",53,98,.65],["cosmicCivilization","galaxy",410,358,.9],["dysonSwarm","ring",240,42,.6],["spacePort","base",335,260,.8],["lunarCity","city",408,175,.45],["marsCity","city",418,302,.5],["orbitalPower","satellite",55,355,.55],["solarSail","ship",355,350,.6],["spaceElevator","electricity",350,301,.55]];
/* Full-resolution, original 3D era artwork. Each illustration is gated by its depicted elements. */
const eraArt=[
 {name:"태초의 행성",box:[8,0,352,216],needs:[],baked:["earth","fire","lava","stone"]},
 {name:"물의 탄생",box:[405,0,347,216],needs:["cloud"],ocean:true,baked:["water","sea","ocean","cloud"]},
 {name:"식물의 탄생",box:[790,0,347,216],needs:["forest","cloud","plant","tree"],ocean:true,baked:["water","sea","ocean","cloud","plant","tree","forest"]},
 {name:"생명의 탄생",box:[1180,0,349,216],needs:["forest","cloud","plant","tree","animal","bird","fish","insect"],ocean:true,baked:["water","sea","ocean","cloud","plant","tree","forest","animal","bird","fish","insect"]},
 {name:"인간과 가족",box:[8,329,352,206],needs:["forest","cloud","plant","tree","human","family","house"],ocean:true,baked:["water","sea","ocean","cloud","plant","tree","forest","human","family","house"]},
 {name:"문명의 발전",box:[405,329,347,206],needs:["forest","plant","tree","house","village","farm","tool","city","castle","windmill"],ocean:true,baked:["water","sea","ocean","plant","tree","forest","house","village","farm","city","castle","windmill"]},
 {name:"산업과 전기의 시대",box:[790,329,347,206],needs:["smoke","forest","plant","tree","house","city","factory","electricity","train"],ocean:true,baked:["water","sea","ocean","plant","tree","forest","house","city","factory","electricity","train","smoke"]},
 {name:"현대의 지구",box:[1180,329,349,206],needs:["forest","plant","tree","city","train","road","computer","internet"],ocean:true,baked:["water","sea","ocean","plant","tree","forest","city","train","road"]},
 {name:"우주 탐험의 시대",box:[8,655,352,226],needs:["plant","tree","cloud","city","rocket","satellite","spaceProbe"],ocean:true,baked:["water","sea","ocean","plant","tree","cloud","city","rocket","satellite","spaceProbe"]},
 {name:"달 기지 건설",box:[405,655,347,226],needs:["plant","moon","moonbase","astronaut","moonRover"],ocean:true,baked:["water","sea","ocean","plant","moon","moonbase","astronaut","moonRover"]},
 {name:"화성 개척 시대",box:[790,655,347,226],needs:["plant","mars","marsbase","marsGreenhouse","marsHabitat","marsRover"],ocean:true,baked:["mars","marsbase","marsGreenhouse","marsHabitat","marsRover"]},
 {name:"우주 문명의 시대",box:[1180,655,349,226],needs:["plant","moon","mars","station","galaxy","spaceship","saturn","ring"],ocean:true,baked:["earthPlanet","plant","water","sea","ocean","moon","mars","station","galaxy","spaceship","saturn","ring"]}
];
const spriteIds=["mountain","volcano","water","cloud","rain","rainbow","tree","forest","flower","plant","animal","bird","fish","human","family","house","village","city","farm","road","car","train","electricity","lamp","factory","windmill","rocket","satellite","moon","moonbase"];
let spriteUrl="",spriteLoad=null,lastRender=null;
function pickEra(known){for(let i=eraArt.length-1;i>=0;i--){const e=eraArt[i];if(e.needs.every(id=>known.has(id))&&(!e.ocean||known.has("sea")||known.has("ocean")))return i;}return 0;}
function loadSprites(){
 if(spriteLoad||!root.fetch||!root.URL?.createObjectURL||!root.Blob)return;
 spriteLoad=Promise.all(["planet-sprites-a.bin?v=155","planet-sprites-b.bin?v=155"].map(async url=>{
  const r=await root.fetch(url);if(!r.ok)throw Error("sprite asset");return r.arrayBuffer();
 })).then(parts=>{
  if(parts[0].byteLength!==1675434||parts[1].byteLength!==1675429)throw Error("incomplete sprites");
  spriteUrl=root.URL.createObjectURL(new root.Blob(parts,{type:"image/png"}));
  if(lastRender)render(lastRender.el,lastRender.known,lastRender.stage);
 }).catch(()=>{ /* Existing raster atlas remains available if the HD download fails. */ });
}
function painted(id){
 const index=spriteIds.indexOf(id);if(index<0)return "";
 if(spriteUrl){const x=(index%6)*229,y=Math.floor(index/6)*229;return '<svg data-painted="'+id+'" x="-36" y="-36" width="72" height="72" viewBox="'+x+' '+y+' 229 229" overflow="hidden"><image width="1374" height="1145" href="'+spriteUrl+'" xlink:href="'+spriteUrl+'"/></svg>';}
 const atlas=root.CrelPaintedSprites;if(!atlas?.uri)return "";
 const j=atlas.ids.indexOf(id);if(j<0)return "";
 return '<svg data-painted="'+id+'" x="-36" y="-36" width="72" height="72" viewBox="'+((j%6)*40)+' '+(Math.floor(j/6)*40)+' 40 40" overflow="hidden"><image width="240" height="200" href="'+atlas.uri+'" xlink:href="'+atlas.uri+'"/></svg>';
}
function sceneImage(e){return '<svg x="0" y="0" width="460" height="300" viewBox="'+e.box.join(" ")+'" preserveAspectRatio="xMidYMid slice" overflow="hidden"><image width="1536" height="1024" href="planet-eras.png?v=155" xlink:href="planet-eras.png?v=155"/></svg>';}
function marsArt(){const ref=root.CrelReferencePlanet?.base;if(!ref)return '<circle r="29" fill="#b97156"/><path d="M-22 -5Q0 -20 22 5" fill="none" stroke="#e9ae8f" stroke-width="4"/>';return '<svg x="-32" y="-32" width="64" height="64" viewBox="22 22 62 62"><defs><clipPath id="crelMarsMask"><circle cx="53" cy="53" r="30"/></clipPath></defs><image width="320" height="320" href="'+ref+'" xlink:href="'+ref+'" clip-path="url(#crelMarsMask)"/></svg>';}
function blackholeArt(){return '<g transform="rotate(-22)"><ellipse rx="38" ry="15" fill="#8d62e0" opacity=".42"/><ellipse rx="31" ry="10" fill="none" stroke="#f6aa7d" stroke-width="5"/><ellipse rx="23" ry="7" fill="none" stroke="#ffe3b4" stroke-width="2"/><circle r="13" fill="#080914" stroke="#e3a1e2" stroke-width="1.5"/></g>';}
function markup(known,stage){
 const idx=pickEra(known),e=eraArt[idx],baked=new Set(e.baked);
 const on=(id,content,x,y,s=1)=>'<g data-feature="'+id+'" transform="translate('+x+' '+y+') scale('+s+')">'+content+'</g>';
 const geo=known.has("sea")||known.has("ocean");
 let overlays="";
 // Plant changes the world immediately, but the tree-filled scene remains locked until trees are discovered.
 if(known.has("plant")&&idx<2){overlays+='<path data-feature="plant-green" d="M48 182Q105 147 157 177T238 164Q305 149 382 181L360 195Q295 183 238 198T142 202L65 203Z" fill="#5fbf76" opacity=".7"/>';}
 if(geo&&!baked.has("water")&&!baked.has("sea"))overlays+=on("water",painted("water"),156,223,.65);
 for(const [id,shape,x,y,s] of layers){
  if(!known.has(id)||baked.has(id)||id==="moon"||id==="satellite"||id==="moonbase"||id==="marsbase")continue;
  const content=painted(id)||art[shape];if(!content)continue;
  overlays+=on(id,content,Math.max(30,Math.min(430,x)),Math.max(30,Math.min(270,y*.70)),s*.7);
 }
 // These celestial objects are independent discoveries, never inferred from age or civilization.
 if(known.has("moon")&&!baked.has("moon"))overlays+=on("moon",painted("moon")||art.moon,410,43,.84);
 if(known.has("mars")&&!baked.has("mars"))overlays+=on("mars",marsArt(),48,43,.95);
 if(known.has("satellite")&&!baked.has("satellite"))overlays+=on("satellite",painted("satellite")||art.satellite,329,87,1.1);
 if(known.has("moon")&&known.has("moonbase")&&!baked.has("moonbase"))overlays+=on("moonbase",painted("moonbase")||art.base,414,73,.57);
 if(known.has("mars")&&known.has("marsbase")&&!baked.has("marsbase"))overlays+=on("marsbase",painted("moonbase")||art.base,49,72,.57);
 if(known.has("blackhole"))overlays+=on("blackhole",blackholeArt(),400,251,.82);
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 460 300" role="img" aria-label="'+e.name+'" data-era-art="'+idx+'"><rect width="460" height="300" fill="#080f25" rx="14"/>'+sceneImage(e)+overlays+'</svg>';
}
function render(el,known,stage){
 if(!el)return;
 const key="156|"+pickEra(known)+"|"+[...new Set([...spriteIds,...layers.map(x=>x[0]),"mars","blackhole","sea","ocean"])].filter(id=>known.has(id)).join(",")+"|"+(spriteUrl?"hd":"preview");
 lastRender={el,known:new Set(known),stage};
 if(el.dataset.art!==key){el.dataset.art=key;el.innerHTML=markup(known,stage);}
 const title=el.ownerDocument?.getElementById("worldArtStage");if(title){const idx=pickEra(known);title.textContent=(known.has("plant")&&idx<2?"식물의 탄생 · 지구 형성":eraArt[idx].name)+" · "+(idx+1)+"/12";}
 loadSprites();
}
const api={markup,render,layers,pickEra,eraArt};if(typeof module==="object"&&module.exports)module.exports=api;else root.CrelPlanetArt=api;
})(globalThis);
