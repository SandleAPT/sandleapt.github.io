const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const root=__dirname,read=n=>fs.readFileSync(path.join(root,n),'utf8');
const manifest=JSON.parse(read('may-art/icons.json'));
const glyphs=new Set(manifest.symbols);
const font=fs.readFileSync(path.join(root,'may-art/may-icons.woff'));
function tables(){
 assert.equal(font.toString('ascii',0,4),'wOFF');assert.equal(font.readUInt32BE(8),font.length);
 const out=new Map();
 for(let i=0;i<font.readUInt16BE(12);i++){
  const p=44+i*20,name=font.toString('ascii',p,p+4),offset=font.readUInt32BE(p+4),compressed=font.readUInt32BE(p+8),original=font.readUInt32BE(p+12);
  const raw=font.subarray(offset,offset+compressed);
  const data=compressed===original?raw:zlib.inflateSync(raw);
  assert.equal(data.length,original);out.set(name,data);
 }return out;
}
test('Every existing emoji in the chess frontend has its own hand-drawn art',()=>{
 const segmenter=new Intl.Segmenter('en',{granularity:'grapheme'});
 const missing=new Set(),seen=new Set();
 for(const name of fs.readdirSync(root).filter(f=>/\.(js|html|css)$/.test(f)&&!(/^(chess-lib|march-mate-table)/.test(f)))){
  for(const {segment} of segmenter.segment(read(name)))if(/\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Emoji_Presentation}/u.test(segment)){
   const normalized=segment.replace(/[\uFE0E\uFE0F]/g,'');seen.add(normalized);if(!glyphs.has(normalized))missing.add(normalized+' ('+name+')');
  }
 }
 assert.deepEqual([...missing],[]);assert.ok(seen.size>=115);
 assert.deepEqual(manifest.ligatures,['🧑‍🏫','🧑‍🚀','🏴‍☠']);
});
test('font includes actual outlines, all codepoints, text/emoji selectors, and joined ligatures',()=>{
 const t=tables();for(const tag of ['glyf','loca','cmap','GSUB','COLR','CPAL'])assert.ok(t.has(tag),tag);
 const cmap=t.get('cmap'),offsets=Array.from({length:cmap.readUInt16BE(2)},(_,i)=>cmap.readUInt32BE(8+8*i));
 const f12=offsets.find(p=>cmap.readUInt16BE(p)===12),f14=offsets.find(p=>cmap.readUInt16BE(p)===14);
 assert.notEqual(f12,undefined);assert.notEqual(f14,undefined);
 const groups=Array.from({length:cmap.readUInt32BE(f12+12)},(_,i)=>{const p=f12+16+i*12;return [cmap.readUInt32BE(p),cmap.readUInt32BE(p+4),cmap.readUInt32BE(p+8)]});
 const covered=cp=>groups.some(([a,b,g])=>cp>=a&&cp<=b&&g+cp-a>0);
 for(const s of glyphs)if([...s].length===1)assert.ok(covered(s.codePointAt(0)),s);
 for(const s of ['A','가','1','♔','♚','♕','♖','♙'])assert.equal(covered(s.codePointAt(0)),false,s);
 // Both Unicode variation selectors explicitly point at this font's glyphs.
 const count=cmap.readUInt32BE(f14+6),selectors=[];
 for(let i=0;i<count;i++){const p=f14+10+i*11;selectors.push(cmap.readUIntBE(p,3));assert.ok(cmap.readUInt32BE(p+7)>0);}
 assert.deepEqual(selectors,[0xfe0e,0xfe0f]);
});
test('custom art is scoped to May and admin preview only; existing controls and chess pieces retain their behavior',()=>{
 const css=read('may-teachers-theme.css'),html=read('index.html');
 assert.match(css,/@font-face\{\s*font-family:"Jiho May Art";src:url\("\.\/may-art\/may-icons\.woff/);
 assert.match(css,/html\[data-may-teachers-theme\]\{\s*--may-ui-font:/);
 assert.match(css,/:not\(\.square,\.story-square,\.march-cell,\.camp-square\)/);
 assert.match(css,/\.march-cell,html\[data-may-teachers-theme\] #promotion button:not\(\.promote-cancel\)/);
 assert.match(css,/background:url\("\.\/may-art\/carnation\.svg/);
 assert.match(html,/may-teachers-theme\.css\?v=20261223-art/);
 assert.match(read('may-art/carnation.svg'),/<path d=/);
});
