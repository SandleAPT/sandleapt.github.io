'use strict';
const createCore = function createCore(){
 const ri=n=>Math.floor(Math.random()*n), rand=(a,b)=>a+ri(b-a+1), shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 function sudokuCount(b,n,limit=2){b=b.slice();let k=Math.sqrt(n),count=0;function dfs(){if(count>=limit)return;let best=-1,opts=null;for(let i=0;i<b.length;i++)if(!b[i]){let r=i/n|0,c=i%n,used=new Set;for(let j=0;j<n;j++){used.add(b[r*n+j]);used.add(b[j*n+c]);used.add(b[(Math.floor(r/k)*k+Math.floor(j/k))*n+Math.floor(c/k)*k+j%k])}let o=Array.from({length:n},(_,j)=>j+1).filter(x=>!used.has(x));if(!o.length)return;if(!opts||o.length<opts.length){best=i;opts=o;if(o.length===1)break}}if(best<0){count++;return}for(let v of opts){b[best]=v;dfs();b[best]=0;if(count>=limit)break}}dfs();return count}
 function sudoku(n,clues){let k=Math.sqrt(n),perm=shuffle(Array.from({length:n},(_,i)=>i+1)),groups=()=>shuffle(Array.from({length:k},(_,i)=>i)).flatMap(g=>shuffle(Array.from({length:k},(_,j)=>g*k+j))),rs=groups(),cs=groups(),sol=rs.flatMap(r=>cs.map(c=>perm[(r*k+Math.floor(r/k)+c)%n])),b=sol.slice();for(let i of shuffle(b.map((_,i)=>i))){if(b.filter(Boolean).length<=clues)break;let v=b[i];b[i]=0;if(sudokuCount(b,n)!==1)b[i]=v}return {b,sol,n}}
 // A jump crosses exactly two intermediate squares (Manhattan distance 3).
 // Opposite checkerboard colors preserve the sliding puzzle's solvability parity.
 function slideJumpAllowed(i,z,n){return Number.isInteger(n)&&n>=3&&Number.isInteger(i)&&Number.isInteger(z)&&i>=0&&z>=0&&i<n*n&&z<n*n&&Math.abs(Math.floor(i/n)-Math.floor(z/n))+Math.abs(i%n-z%n)===3}
 function slide(n,level){let offset=Math.max(0,level-1)*n*n,b=Array.from({length:n*n},(_,i)=>i===n*n-1?0:offset+i+1),goal=b.join(),z=b.length-1,prev=-1;const near=(a,c)=>Math.abs(Math.floor(a/n)-Math.floor(c/n))+Math.abs(a%n-c%n)===1;for(let i=0;i<difficulty(level).slideSteps;i++){let opts=b.map((_,j)=>j).filter(j=>near(j,z)&&j!==prev);let j=opts[ri(opts.length)];[b[z],b[j]]=[b[j],b[z]];prev=z;z=j}if(b.join()===goal){let j=z-1;[b[z],b[j]]=[b[j],b[z]]}return {b,goal,n,near}}
 function merge(b,dir){let a=b.slice(),score=0;for(let i=0;i<4;i++){let ids=Array.from({length:4},(_,j)=>dir==='left'?4*i+j:dir==='right'?4*i+3-j:dir==='up'?4*j+i:4*(3-j)+i),v=ids.map(i=>a[i]).filter(Boolean),o=[];for(let j=0;j<v.length;j++){if(v[j]===v[j+1]){o.push(v[j]*2);score+=v[j]*2;j++}else o.push(v[j])}ids.forEach((x,j)=>a[x]=o[j]||0)}return {b:a,score,changed:a.join()!==b.join()}}
 function pattern(l,tier=0){const level=Math.max(1,Math.min(100,Math.floor(Number(l)||1))),mode=Math.max(0,Math.min(3,Math.floor(Number(tier)||0))),rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),a=rand(1,9),d=rand(2,7+Math.min(4,Math.floor(level/10))),r=rand(2,3),s=[];const pools=[['add','subtract','multiply'],['square','geometric','fibonacci','triangular'],['alternating','cubic','secondDiff','prime'],['pell','tribonacci','factorial','recurrence','interleaved']];const pool=pools[mode],advanced=Math.random()<Math.min(.80,.30+level*.005),type=pool[advanced?rand(Math.floor(pool.length/2),pool.length-1):rand(0,pool.length-1)];let primes=[];for(let n=2;primes.length<22;n++)if(primes.every(p=>n%p!==0))primes.push(n);let k=rand(0,7);let fact=1;for(let i=0;i<7;i++){let v;switch(type){case'add':v=a+i*d;break;case'subtract':v=a+7*d-i*d;break;case'multiply':v=a*r**i;break;case'square':v=a+(i+1)**2;break;case'geometric':v=a*r**i;break;case'fibonacci':v=i===0?a:i===1?a+d:s[i-1]+s[i-2];break;case'triangular':v=a+d*i*(i+1)/2;break;case'alternating':v=i===0?a:i%2?s[i-1]+d:s[i-1]*r;break;case'cubic':v=a+(i+1)**3;break;case'secondDiff':v=a+i*d+i*(i-1);break;case'prime':v=primes[k+i];break;case'pell':v=i===0?a:i===1?a+d:2*s[i-1]+s[i-2];break;case'tribonacci':v=i===0?a:i===1?a+d:i===2?a+2*d:s[i-1]+s[i-2]+s[i-3];break;case'factorial':fact*=i+1;v=fact*d+a;break;case'recurrence':v=i===0?a:i%2?s[i-1]*r:s[i-1]+i*d;break;case'interleaved':v=i%2===0?a+d*(i/2)**2:a+d+r*((i-1)/2)**3;break;}s.push(v)}const hints={add:'일정한 수를 더하는 등차수열',subtract:'일정한 수를 빼는 등차수열',multiply:'매번 '+r+'배',square:'제곱수에 일정한 수를 더한 수열',geometric:'등비수열',fibonacci:'앞 두 수의 합',triangular:'차이가 일정하게 증가하는 수열',alternating:'더하기와 곱하기를 번갈아 적용',cubic:'세제곱수에 일정한 수를 더한 수열',secondDiff:'두 번째 차이가 일정한 수열',prime:'연속된 소수',pell:'앞의 수를 두 배로 하고 그 앞의 수를 더하기',tribonacci:'앞 세 수의 합',factorial:'팩토리얼에 일정한 배수와 상수를 적용',recurrence:'홀수 번째 이동은 곱하기, 짝수 번째 이동은 차례에 비례해 더하기',interleaved:'홀수 번째와 짝수 번째가 각각 제곱·세제곱 규칙'};return {q:s.slice(0,6).join(' · ')+' · ?',a:String(s[6]),hint:hints[type],type,tier:mode}}
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),frac=(a,b)=>{let g=gcd(a,b);return b/g===1?String(a/g):a/g+'/'+b/g};
 function math(cat,l){let a=rand(2,10*l),b=rand(2,5*l),c=rand(2,5),op=ri(4),q,ans,hint='';if(cat===0){if(op===0){q=a+' + '+b;ans=a+b}else if(op===1){q=a+' − '+b;ans=a-b}else if(op===2){q=a+' × '+b;ans=a*b}else{q=a*b+' ÷ '+b;ans=a}if(ri(4)<l){if(l===1){q=a+' + '+b+' − '+c;ans=a+b-c}else if(l===2){q=a+' + '+b+' × '+c;ans=a+b*c}else{q='('+a+' + '+b+') × '+c+' − '+b;ans=(a+b)*c-b}}}else if(cat===1){if(ri(2)){let den=l===1?10:l===2?100:1000;let mode=ri(l===1?2:4);q=a/den+' '+['+','−','×','÷'][mode]+' '+(mode===3?b:b/den);ans=mode===0?(a+b)/den:mode===1?(a-b)/den:mode===2?a*b/(den*den):frac(a,den*b);if(mode===3)hint='기약분수 또는 소수'}else{let den=l===1?(ri(2)?b:Math.min(12,b*2)):rand(2,9),mode=ri(l===1?2:4);q=a+'/'+b+' '+['+','−','×','÷'][mode]+' '+c+'/'+den;ans=mode===0?frac(a*den+c*b,b*den):mode===1?frac(a*den-c*b,b*den):mode===2?frac(a*c,b*den):frac(a*den,b*c);hint='기약분수'}}else if(cat===2){if(ri(2)){let p=l===1?2:rand(2,l+1);q=a+'^'+p;ans=a**p;if(ri(4)<l){q+=' + '+c+'²';ans+=c*c}}else{let p=l===3&&ri(2)?3:2;q=(p===3?'∛':'√')+'('+b**p+')';ans=b}}else if(cat===3){let x=rand(1,8*l)*(l===2&&ri(2)?-1:1),y=rand(1,8*l),s=x+y,p=x*y;q='x² '+(s<0?'− ':'+ ')+Math.abs(s)+'x '+(p<0?'− ':'+ ')+Math.abs(p);ans='(x'+(x<0?'−':'+')+Math.abs(x)+')(x+'+y+')';hint='올바른 인수분해를 골라';const format=(m,n)=>[m,n].map(v=>'(x'+(v<0?'−':'+')+Math.abs(v)+')').join(''),seen=new Set([[x,y].sort((a,b)=>a-b).join(',')]),opts=[ans];for(const [m,n] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1],[-x,y],[x,-y],[x+2,y+1],[x+3,y+2]]){if(!m||!n)continue;const id=[m,n].sort((a,b)=>a-b).join(',');if(seen.has(id))continue;seen.add(id);opts.push(format(m,n));if(opts.length===5)break}return {q,a:ans,hint,opts:shuffle(opts)}}else{let p=rand(2,l+2),x=rand(1,4),mode=ri(l===1?2:3);if(mode===0){q='f(x) = '+a+'x^'+p;ans=a*p*x**(p-1);if(l>=2){q+=' + '+b+'x';ans+=b}q+=' · f′('+x+') = ?'}else if(mode===1){q='∫₀^'+x+' '+a+'x^'+p+' dx';ans=frac(a*x**(p+1),p+1)}else{q='f(x) = '+a+'x^'+p+' + '+b+'x² · f″('+x+') = ?';ans=a*p*(p-1)*x**(p-2)+2*b}}return {q,a:String(ans),hint}}
 function options(a,count=4){let val=String(a),parts=val.split('/'),x=Number(parts[0]),d=parts.length===2?Number(parts[1]):1,set=new Set([val]);for(let j=1;set.size<count;j++){let n=x+(j%2?1:-1)*Math.ceil(j/2)*Math.max(1,Math.floor(Math.abs(x)*(count>4?.035:.07)));set.add(d!==1?frac(n,d):String(Number(n.toPrecision(12))))}return shuffle([...set])}
 function memoryDifficulty(level){const l=Math.max(1,Math.min(100,Math.floor(Number(level)||1))),stage=Math.floor((l-1)/4),step=(l-1)%4;return {digits:Math.min(24,3+stage),ms:4200+400*stage-125*step}}
 function difficulty(level){let l=Math.max(1,Math.min(100,Math.floor(Number(level)||1)));return {colors:Math.min(10,5+Math.floor((l-1)/2)),longChance:Math.min(.95,.30+(l-1)*.085),slideSize:Math.min(8,3+Math.floor((l-1)/3)),slideSteps:Math.min(180,20+l*7)}}
 function cubeSudokuGroups(){
 const id=(x,y,z)=>x+4*y+16*z,groups=[];
 for(let axis=0;axis<3;axis++){const [a,b]=[0,1,2].filter(k=>k!==axis);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){let line=[];for(let k=0;k<4;k++){let p=[0,0,0];p[axis]=k;p[a]=i;p[b]=j;line.push(id(...p))}groups.push(line)}
 for(let plane=0;plane<4;plane++)for(let i=0;i<4;i+=2)for(let j=0;j<4;j+=2){let block=[];for(let u=0;u<2;u++)for(let v=0;v<2;v++){let p=[0,0,0];p[axis]=plane;p[a]=i+u;p[b]=j+v;block.push(id(...p))}groups.push(block)}
 }return groups
}
 function cubeSudokuCount(values,limit=2){
 if(!Array.isArray(values)||values.length!==64||values.some(v=>!Number.isInteger(v)||v<0||v>4))return 0;
 let b=values.slice(),groups=cubeSudokuGroups(),memberships=Array.from({length:64},()=>[]),used=groups.map(()=>0),count=0;
 groups.forEach((g,i)=>g.forEach(p=>memberships[p].push(i)));
 for(let p=0;p<64;p++)if(b[p]){let bit=1<<(b[p]-1);if(memberships[p].some(g=>used[g]&bit))return 0;for(let g of memberships[p])used[g]|=bit}
 function dfs(){if(count>=limit)return;let best=-1,mask=0,min=5;for(let p=0;p<64;p++)if(!b[p]){let m=15;for(let g of memberships[p])m&=~used[g];if(!m)return;let n=0;for(let k=0;k<4;k++)if(m&(1<<k))n++;if(n<min){min=n;best=p;mask=m;if(n===1)break}}
 if(best<0){count++;return}for(let k=0;k<4;k++){let bit=1<<k;if(!(mask&bit))continue;b[best]=k+1;for(let g of memberships[best])used[g]|=bit;dfs();for(let g of memberships[best])used[g]&=~bit;b[best]=0;if(count>=limit)return}}
 dfs();return count
}
 function cubeSudoku(clues=28){
 const vals=shuffle([1,2,3,4]),axes=shuffle([[0,1,2,3],[0,2,1,3],[0,3,1,2]]).map(a=>{let out=a.slice();if(ri(2))[out[0],out[1]]=[out[1],out[0]];if(ri(2))[out[2],out[3]]=[out[3],out[2]];if(ri(2))out=out.slice(2).concat(out.slice(0,2));return out});
 const sol=Array.from({length:64},(_,i)=>vals[axes[0][i%4]^axes[1][Math.floor(i/4)%4]^axes[2][Math.floor(i/16)]]),b=sol.slice();let count=64;
 for(let i of shuffle(Array.from({length:64},(_,i)=>i))){if(count<=clues)break;let v=b[i];b[i]=0;if(cubeSudokuCount(b)===1)count--;else b[i]=v}
 return {b,sol,n:4}
}
 function cubeSudokuConflicts(b){const wrong=new Set;for(const g of cubeSudokuGroups()){let seen=new Map;for(let i of g){let v=b[i];if(!v)continue;if(seen.has(v)){wrong.add(i);wrong.add(seen.get(v))}else seen.set(v,i)}}return [...wrong]}
 function sudokuDifficulty(mode){return [{n:4,clues:7},{n:9,clues:35},{n:9,clues:25},{n:4,clues:8}][mode]||{n:4,clues:7}}
 function mergeSpawnCount(moves,challenge){return challenge&&moves>0&&moves%12===0?2:1}
 function secretBox(level){
 const l=Math.max(1,Math.min(100,Math.floor(Number(level)||1))),rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const k=rand(2,5),c=rand(1,3),inputs=[2,3,5],target=rand(6,9),count=l<5?3:l<12?4:l<20?5:6;
 const rules=[];
 function add(label,fn,complex=false){rules.push({label,fn,complex})}
 for(let a=k;a<=k+1;a++){
  add('입력 숫자 + '+a,n=>n+a);
  add('입력 숫자 × '+a,n=>n*a);
  for(let b=c;b<=c+1;b++){
   add('입력 숫자 × '+a+' + '+b,n=>n*a+b,true);
   add('입력 숫자 × '+a+' − '+b,n=>n*a-b,true);
   add('(입력 숫자 + '+b+') × '+a,n=>(n+b)*a,true);
  }
 }
 if(l>=5){add('입력 숫자의 제곱',n=>n*n,true);add('입력 숫자의 제곱 + '+c,n=>n*n+c,true);add('입력 숫자 × (입력 숫자 + 1)',n=>n*(n+1),true);add('입력 숫자의 제곱 − '+c,n=>n*n-c,true)}
 if(l>=12){add('짝수는 '+k+'배, 홀수는 '+c+' 더하기',n=>n%2?n+c:n*k,true);add('홀수는 '+k+'배, 짝수는 '+c+' 더하기',n=>n%2?n*k:n+c,true);add('입력 숫자의 세제곱',n=>n*n*n,true);add('2의 입력 숫자 제곱 (2ⁿ)',n=>2**n,true)}
 const pool=rules.filter(r=>[...inputs,target].every(n=>r.fn(n)>=0)),distinct=pool.filter((r,i)=>pool.findIndex(x=>inputs.every(n=>x.fn(n)===r.fn(n)))===i);
 const mandatory=shuffle(distinct.filter(r=>r.complex)).slice(0,l<5?1:Math.min(2,count));
 const chosen=shuffle([...mandatory,...shuffle(distinct.filter(r=>!mandatory.includes(r))).slice(0,count-mandatory.length)]);
 const boxes=chosen.map((r,i)=>{
  const distance=x=>inputs.reduce((total,n)=>total+Math.abs(x.fn(n)-r.fn(n)),0);
  const close=shuffle(distinct.filter(x=>x!==r)).sort((a,b)=>distance(a)-distance(b)).slice(0,4);
  return {id:i,examples:inputs.map(n=>({n,diamonds:r.fn(n)})),target,diamonds:r.fn(target),a:r.label,opts:shuffle([r,...close]).map(x=>x.label),solved:false,complex:r.complex};
 });
 return {boxes,active:0,complete:false};
}
 function secretAnswer(round,index,choice){
 if(round.complete||!Number.isInteger(index)||index<0||index>=round.boxes.length)return {status:'ignored'};
 const b=round.boxes[index];if(b.solved||!b.opts.includes(choice))return {status:'ignored'};
 if(choice!==b.a)return {status:'wrong'};
 b.solved=true;
 if(round.boxes.every(x=>x.solved)){round.complete=true;return {status:'complete'}}
 return {status:'correct'};
}
 function secretShuffle(round,level,generate=secretBox){
 const old=round.boxes,n=old.length;
 const shift=1+Math.floor(Math.random()*(n-1)), identities=old.map((_,i)=>old[(i+shift)%n]);
 const sig=b=>b.examples.map(x=>x.diamonds).join(',');
 const different=(a,b)=>a.a!==b.a&&sig(a)!==sig(b);
 let boxes=null;
 for(let attempt=0;attempt<80;attempt++){
  const fresh=generate(level).boxes;
  if(fresh.length===n&&fresh.every((b,i)=>different(b,old[i])&&different(b,identities[i]))){boxes=fresh;break}
 }
 if(!boxes){let offset=shift===1?2:1;boxes=old.map((_,i)=>old[(i+offset)%n])}
 return {boxes:boxes.map((b,i)=>({...b,id:identities[i].id,examples:b.examples.map(x=>({...x})),opts:[...b.opts],solved:false})),active:0,complete:false,shuffles:(round.shuffles||0)+1};
}
 function colorTime(level){const l=Math.max(1,Math.min(100,Math.floor(Number(level)||1)));return Math.max(1500,6000-(l-1)*200)}
 function colorRemaining(deadline,now){return Math.max(0,deadline-now)}
 return {ri,rand,shuffle,sudoku,sudokuCount,cubeSudoku,cubeSudokuCount,cubeSudokuGroups,cubeSudokuConflicts,slide,slideJumpAllowed,merge,pattern,math,options,frac,memoryDifficulty,difficulty,sudokuDifficulty,mergeSpawnCount,secretBox,secretAnswer,secretShuffle,colorTime,colorRemaining};
};
if(typeof module!=='undefined')module.exports=createCore();else window.BrainCore=createCore();
