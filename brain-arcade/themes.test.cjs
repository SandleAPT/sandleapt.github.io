const fs=require('node:fs'),B=require('./badges.js'),C=require('./core.js'),V=require('./visuals.js'),S=require('./secret-campaign.js');
function verify(source,index,css,B,C,V,S,palettes){
 let checks=0;const a=(v,l)=>{if(!v)throw Error(l+' '+checks);checks++};
 const key='brain-arcade:settings:v1',saveKey='brain-arcade:save:v1';
 const store={[saveKey]:JSON.stringify({xp:123,wins:7,best:88,levels:{memory:31},badges:['memory','cubeSudoku','secret'],secretCampaign:{badge:true}})};
 function boot(theme){
 if(theme!==undefined)store[key]=JSON.stringify({bgm:true,sfx:false,theme});
 const els={},handlers={},el=id=>els[id]||(els[id]={innerHTML:'',hidden:false,style:{},dataset:{},classList:{add(){},toggle(){}},addEventListener(k,fn){handlers[id+':'+k]=fn},querySelectorAll(){return []}});
 const doc={getElementById:el,querySelector:()=>el('footer'),documentElement:{dataset:{}},addEventListener(){}};
 const w={BrainCore:C,BrainVisuals:V,BrainBadges:B,BrainSecretCampaign:{normalize:S.normalize},BrainEffects:{audio:()=>({set(){},play(){},unlock(){}})}};
 new Function('window','document','localStorage','setTimeout','clearTimeout',source)(w,doc,{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},()=>1,()=>{});
 return {theme:()=>doc.documentElement.dataset.theme,select:el('theme-select'),set(v){el('theme-select').value=v;handlers['settings-dialog:change']()},bgm:el('bgm-toggle'),sfx:el('sfx-toggle')};
 }
 a((index.match(/<option value="(?:dark|light|pastel|butter|mint)">/g)||[]).length===5,'exact five');
 for(const name of ['dark','light','pastel','butter','mint']){const x=boot(name);a(x.theme()===name&&x.select.value===name,'load '+name);a(x.bgm.checked&&!x.sfx.checked,'audio preserved')}
 let x=boot('dark');for(const name of ['butter','mint','pastel']){x.set(name);a(x.theme()===name&&JSON.parse(store[key]).theme===name,'save '+name);a(boot().theme()===name,'reload '+name)}
 a(boot('unknown').theme()==='dark','invalid stored');x=boot('dark');x.set('unknown');a(x.theme()==='dark','invalid selection');
 let s=JSON.parse(store[saveKey]);a(s.xp===123&&s.wins===7&&s.best===88&&s.badges.includes('cubeSudoku')&&s.secretCampaign.badge,'game data untouched');
 function lum(hex){const c=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
 function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 for(const [name,p] of Object.entries(palettes)){a(css.includes(':root[data-theme='+name+']'),'palette');for(const [fg,bg] of [['text','bg'],['text','surface'],['muted','bg'],['muted','surface'],['on','accent'],['accent','surface']])a(ratio(p[fg],p[bg])>=4.5,name+' contrast '+fg+'/'+bg)}
 return checks
}
const p={"butter":{"bg":"#fff8dc","panel":"#fffdf4","surface":"#f5eac0","line":"#c8b77b","text":"#39351f","muted":"#645b38","accent":"#78631e","focus":"#927529","given":"#e9dbab","empty":"#eee6ce","soft":"#f4edcf","on":"#ffffff"},"mint":{"bg":"#eaf5ed","panel":"#f8fdf9","surface":"#dbece0","line":"#a6c4ae","text":"#293c32","muted":"#496354","accent":"#39664f","focus":"#4d8064","given":"#cbe2d2","empty":"#e0ebe3","soft":"#e6f1e8","on":"#ffffff"}};
const read=n=>fs.readFileSync(require('node:path').join(__dirname,n),'utf8');console.log('PASS',verify(read('game.js'),read('index.html'),read('style.css'),B,C,V,S,p));
