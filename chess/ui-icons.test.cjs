const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,read=n=>fs.readFileSync(path.join(root,n),'utf8');
const pages=['index.html','online.html','scenario.html','alien-junior.html','dragon-rune/index.html'];
const css=read('ui-icons.css'),manifest=JSON.parse(read('may-art/icons.json'));
test('all chess entry pages load the same local original icon font after their base styling',()=>{
 for(const page of pages){
  const html=read(page),link=html.match(/<link rel="stylesheet" href="([^"]+ui-icons\.css\?v=[^"]+)">/);
  assert.ok(link,page);
  assert.equal(path.resolve(root,path.dirname(page),link[1].split('?')[0]),path.join(root,'ui-icons.css'));
  assert.ok(link.index<html.indexOf('</head>'),page);
  assert.equal((html.match(/ui-icons\.css\?/g)||[]).length,1,page);
 }
 assert.match(css,/font-family: "Jiho UI Icons"/);
 const fontFile=css.match(/url\("([^"]+may-icons\.woff)\?[^"]+"\)/)[1];
 assert.equal(fs.readFileSync(path.resolve(root,fontFile)).toString('ascii',0,4),'wOFF');
});
test('every built-in emoji on every chess entry page and frontend script has matching custom artwork',()=>{
 const files=fs.readdirSync(root).filter(n=>/\.(?:html|js|css)$/.test(n)&&!/^chess-lib|^stockfish|^march-mate-table/.test(n))
   .concat(fs.readdirSync(path.join(root,'dragon-rune')).filter(n=>/\.(?:html|js|css)$/.test(n)).map(n=>'dragon-rune/'+n));
 const covered=new Set(manifest.symbols),missing=[],seen=new Set();
 const segmenter=new Intl.Segmenter('en',{granularity:'grapheme'});
 for(const file of files){
  for(const {segment} of segmenter.segment(read(file))){
   if(!/\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Emoji_Presentation}/u.test(segment))continue;
   const canonical=segment.replace(/[\uFE0E\uFE0F]/g,'');seen.add(canonical);
   if(!covered.has(canonical))missing.push(file+': '+canonical);
  }
 }
 assert.deepEqual([...new Set(missing)],[]);
 assert.ok(seen.size>=115);
 console.log('Verified '+seen.size+' unique built-in pictographic symbols across '+files.length+' frontend files.');
});
test('icon styling includes dynamic UI and excludes board and promotion pieces',()=>{
 assert.match(css,/:root:not\(\[data-may-teachers-theme\]\) body/);
 assert.match(css,/:is\(button, select, option, optgroup, input, textarea\):not\(\.square,\.story-square,\.march-cell,\.camp-square,\.rvc-replay-cell\)/);
 assert.match(css,/:root :is\(#dragonArena,#beastArena,#landArena,#beastTutorial\) \.dr-piece/);
 assert.match(css,/:is\(\.rvc-marker,\.rvc-replay-eval,\.rvc-preview-coord\)/);
 assert.match(css,/:root :is\(\.piece,\.square,\.story-square,\.march-cell,\.camp-square,\.rvc-replay-cell\)/);
 assert.match(css,/#promotion button:not\(\.promote-cancel\)/);
 assert.match(css,/font-variant-emoji: normal/);
 assert.ok(!/@import|https?:\/\//.test(css),'no remote assets');
});
