const C=require('./core.js');
function verify(C){let n=0;const a=(x)=>{if(!x)throw Error("check "+n);n++};a(C.colorTime(1)===6000);a(C.colorTime(10)===4200);a(C.colorTime(20)===2200);a(C.colorTime(100)===1500);for(let l=1;l<=100;l++){a(C.colorTime(l)>=1500&&C.colorTime(l)<=6000);a(C.colorTime(l+1)<=C.colorTime(l));let d=1000+C.colorTime(l);a(C.colorRemaining(d,d-1)===1);a(C.colorRemaining(d,d)===0);a(C.colorRemaining(d,d+3000)===0)}return n}
console.log('PASS',verify(C));
