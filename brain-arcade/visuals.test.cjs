const E=require('./dead-again/event-core.js'),V=require('./visuals.js');const assert=require('node:assert/strict');
for(let t=1;t<10;t++)for(let i=0;i<100;i++){const q=E.quiz(t);assert(q.visual);assert(V.eventQuiz(t,q.visual).includes('<svg'));assert(q.opts.includes(q.a))}
for(const id of ['memory','pattern','math','color','slide','merge','sudoku','secret'])assert(V.icon(id).includes('<svg'));
assert(V.piece('rabbit').includes('토끼'));assert(V.piece('roly').includes('오뚝이'));console.log('PASS');
