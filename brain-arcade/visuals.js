'use strict';
const createBrainVisuals=function createVisuals(){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg=(body,label,view='0 0 240 132')=>'<svg class="brain-art" viewBox="'+view+'" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
 const txt=(x,y,v,size=18,fill='#f9eddc')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" fill="'+fill+'" font-size="'+size+'" font-weight="700" font-family="system-ui,sans-serif">'+esc(v)+'</text>';
 const rect=(x,y,w,h,fill,stroke='#b9a37d',r=7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
 const circle=(x,y,r,fill,stroke='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
 const card=(x,y,v,fill='#514775',w=44,h=48)=>rect(x,y,w,h,fill)+txt(x+w/2,y+h/2,v);
 function piece(kind){let b='<ellipse cx="50" cy="88" rx="35" ry="6" fill="#171520" opacity=".28"/>';if(kind==='rabbit'){b+='<g class="rabbit-pop" stroke="#b4a6bd" stroke-width="2"><ellipse cx="36" cy="25" rx="9" ry="23" transform="rotate(-12 36 25)" fill="#fff1dc"/><ellipse cx="63" cy="25" rx="9" ry="23" transform="rotate(12 63 25)" fill="#fff1dc"/><ellipse cx="36" cy="23" rx="4" ry="14" fill="#e7a6b6" stroke="none"/><ellipse cx="63" cy="23" rx="4" ry="14" fill="#e7a6b6" stroke="none"/><ellipse cx="50" cy="70" rx="25" ry="20" fill="#fff1dc"/><circle cx="50" cy="46" r="25" fill="#fff1dc"/><ellipse cx="36" cy="84" rx="10" ry="6" fill="#fff1dc"/><ellipse cx="64" cy="84" rx="10" ry="6" fill="#fff1dc"/><circle cx="41" cy="44" r="2.7" fill="#342d40" stroke="none"/><circle cx="59" cy="44" r="2.7" fill="#342d40" stroke="none"/><path d="M46 51Q50 46 54 51Q50 57 46 51" fill="#d38e9f" stroke="none"/></g>'}else{b+='<g stroke="#b99964" stroke-width="2"><path d="M50 9C29 9 21 26 25 44C4 63 15 91 50 91C85 91 96 63 75 44C79 26 71 9 50 9Z" fill="#9c484c"/><ellipse cx="50" cy="34" rx="19" ry="19" fill="#f1d5a2"/><path d="M23 65Q50 84 77 65L72 81Q50 92 28 81Z" fill="#c99458" stroke="none"/><circle cx="43" cy="32" r="2.7" fill="#392d33" stroke="none"/><circle cx="57" cy="32" r="2.7" fill="#392d33" stroke="none"/><path d="M44 42Q50 46 56 42" fill="none" stroke="#7c4149"/></g>'}return svg(b,kind==='rabbit'?'토끼':'오뚝이','0 0 100 100')}
 function icon(id){let b='';switch(id){
 case 'goliet':b='<rect x="22" y="22" width="76" height="76" rx="14" fill="#554b86" stroke="#c4b1ed" stroke-width="3"/><path d="M50 71V38L80 31V61" stroke="#f8e6a7" stroke-width="7" fill="none" stroke-linejoin="round"/><ellipse cx="40" cy="73" rx="12" ry="8" fill="#f8e6a7"/><ellipse cx="70" cy="63" rx="12" ry="8" fill="#f8e6a7"/>';break;
 case 'creation':b='<circle cx="60" cy="60" r="32" fill="#7758c4" stroke="#d9c1ff" stroke-width="4"/><circle cx="60" cy="60" r="21" fill="#a281e8"/><path d="M60 30L68 52L90 60L68 68L60 90L52 68L30 60L52 52Z" fill="#f5e9ff"/>';break;
 case'memory':case'pattern':b=(id==='memory'?[3,8,1,7]:[2,4,8,'?']).map((v,i)=>card(13+i*54,40,v,id==='memory'?'#4d6588':'#665287',46,54)).join('');break;
 case'math':b=card(15,30,'+','#456d8d',64,64)+card(88,30,'×','#827047',64,64)+card(161,30,'÷','#665287',64,64);break;
 case'color':b=[['#ec6d76',48,37],['#63c7a6',120,37],['#76a9ee',192,37],['#e7bc65',84,93],['#ae8de2',156,93]].map(([c,x,y])=>circle(x,y,26,c,'#e6ddf0')).join('');break;
 case'slide':case'sudoku':case'merge':b=Array.from({length:16},(_,i)=>{let x=60+i%4*30,y=6+Math.floor(i/4)*30;return id==='slide'&&i===15?'':rect(x,y,27,27,id==='merge'?['#55577e','#82659c','#9f7354','#3f7775'][i%4]:'#4d5d7d')+txt(x+13.5,y+13.5,id==='merge'?[2,4,8,16,32,64,128,256][i%8]:id==='sudoku'&&i%3===0?'':i%9+1,11)}).join('');break;
 case'secret':b=rect(57,43,126,69,'#93633c','#ddb56c',8)+rect(50,22,140,38,'#a7794b','#e2bc7d',11)+rect(107,48,26,26,'#d8af60')+txt(120,61,'?',21,'#3e2e25');break;
 }return svg(b,id+' 게임 그림')}
 function digits(value){return '<div class="art-digits" aria-label="'+esc(value)+'">'+String(value).split('').map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'}
 function sequence(value){let parts=String(value).split(/\s*[,，]\s*|\s+→\s+/);if(parts.length<2||parts.length>12)return '';return '<div class="art-sequence">'+parts.map(x=>'<span>'+esc(x)+'</span>').join('<i>→</i>')+'</div>'}
 function eventQuiz(t,v){if(!v)return '';let b='';switch(t){
 case 1:b=v.weights.map((n,i)=>{let x=12+i*76;return rect(x,75,64,9,'#b69b72')+rect(x+8,85,8,27,'#7d6957')+rect(x+48,85,8,27,'#7d6957')+card(x+12,28,n,'#5c5078',40,45)+txt(x+32,120,'ABC'[i],12)}).join('')+txt(120,13,'추가 무게 +'+v.add,13);break;
 case 2:b='<path d="M35 52Q35 32 80 32H158Q205 32 205 68V106H35Z" fill="#c18b98" stroke="#e7b5bf" stroke-width="2"/><path d="M103 32H137" stroke="#433242" stroke-width="5" stroke-linecap="round"/>'+Array.from({length:v.black+v.white},(_,i)=>circle(50+i%9*17,57+Math.floor(i/9)*23,7,i<v.black?'#22232d':'#fff6e8','#746779')).join('')+txt(120,120,'검정 −'+v.out+' / 흰색 +'+v.add,12);break;
 case 3:b=v.cells.map((n,i)=>{let x=66+i%3*36,y=10+Math.floor(i/3)*36;return rect(x,y,34,34,'#45415c')+circle(x+17,y+17,10,n?'#dcbf80':'none','#dcbf80')}).join('');break;
 case 4:b=v.words.map((x,i)=>rect(8+i*78,38,68,54,'#59476e')+txt(42+i*78,65,x,12)).join('');break;
 case 5:b=v.blocks.map((x,i)=>card(83,4+i*41,x,'#554976',74,38)).join('');break;
 case 6:b=v.cards.map((x,i)=>card(11+i*56,49,x,'#4d6384',50,58)).join('')+txt(120,22,'LIMIT '+v.limit,18);break;
 case 7:b=v.values.map((x,i)=>card(11+i*56,43,x,['#604d83','#537b83','#916c57','#7969a0'][i],50,59)).join('');break;
 case 8:b=v.points.map((x,i)=>{let a=42+i%2*108,y=15+Math.floor(i/2)*58;return rect(a,y,48,48,'#55516b')+txt(a+24,y+16,'ABCD'[i],12)+txt(a+24,y+34,x,18)}).join('');break;
 case 9:b=card(10,37,'?','#77618c',50,58)+txt(77,66,'+')+card(94,37,v.known,'#53798a',50,58)+txt(161,66,'=')+card(178,37,v.total,'#936b49',50,58);break;
 }return b?'<div class="quiz-art">'+svg(b,'문제에 나온 숫자와 물건을 나타낸 그림')+'</div>':''}
 function parcel(kind){let b=rect(59,29,122,86,'#9b6a43','#d9b17a',6)+'<path d="M59 51L120 70L181 51M120 70V115" stroke="#e4b98c" stroke-width="2" fill="none"/><path d="M99 29H137L149 62L115 72Z" fill="#e4c18c" opacity=".8"/>';if(kind==='note')b+=rect(89,8,90,75,'#f5ead4','#c5ae83',4)+txt(134,45,'?',30,'#59496a');return svg(b,'택배 상자')}
 return {piece,icon,digits,sequence,eventQuiz,parcel};
};
if(typeof module!=='undefined')module.exports=createBrainVisuals();else window.BrainVisuals=createBrainVisuals();
