const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
async function modules(){const {Chess}=await import('./chess-lib.js');const {resolveNotationMove,submitNotation,installNotationEntry}=await import('./notation-entry.js');return {Chess,resolveNotationMove,submitNotation,installNotationEntry}}
function fixture(Chess,fen){
 const game=new Chess(fen),state={admin:false,busy:false,latest:true,coachAllowed:true,coach:false,plays:0,calls:0};
 const ctx={isAdmin:()=>state.admin,canUseCoach:()=>state.coachAllowed,enableCoach:()=>{state.calls++;if(!state.admin)return false;state.coach=true;return true;},
 isBusy:()=>state.busy,isLatest:()=>state.latest,getGame:()=>game,isGameOver:g=>g.isGameOver(),play:(from,to,promotion)=>{state.plays++;return !!game.move({from,to,promotion});}};
 return {game,state,ctx};
}
test('legal SAN and UCI use the existing legal move path; invalid and wrong-turn inputs never move',async()=>{
 const {Chess,submitNotation}=await modules(),{game,state,ctx}=fixture(Chess);
 const fen=game.fen();
 for(const value of ['45','ee','GG','e5','e9','Qh5','e4+','e4 e5','Nxf3','Coach-exe.','coach-exe.']){
  assert.equal(submitNotation(value,ctx).ok,false,value);assert.equal(game.fen(),fen,value);
 }
 assert.equal(state.plays,0);assert.equal(state.calls,0);
 assert.deepEqual(submitNotation('e4',ctx),{ok:true,code:'played',san:'e4'});assert.equal(game.get('e4').type,'p');assert.equal(game.turn(),'b');
 assert.equal(submitNotation('Nf3',ctx).ok,false);assert.equal(submitNotation('e7e5',ctx).ok,true);assert.equal(submitNotation('Nf3',ctx).ok,true);assert.equal(state.plays,3);
});
test('castling, en passant, promotion and checkmate use legal SAN rather than guessed moves',async()=>{
 const {Chess,resolveNotationMove,submitNotation}=await modules();
 let f=fixture(Chess,'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
 assert.equal(submitNotation('O-O',f.ctx).ok,true);assert.equal(f.game.get('g1').type,'k');assert.equal(f.game.get('f1').type,'r');
 f=fixture(Chess);for(const s of ['e4','a6','e5','d5'])assert.equal(submitNotation(s,f.ctx).ok,true);
 assert.equal(submitNotation('exd6',f.ctx).ok,true);assert.equal(f.game.get('d5'),undefined);assert.equal(f.game.get('d6').type,'p');
 f=fixture(Chess,'7k/P7/8/8/8/8/8/7K w - - 0 1');
 assert.equal(resolveNotationMove(f.game,'a8'),null);assert.equal(submitNotation('a8=N',f.ctx).ok,true);assert.equal(f.game.get('a8').type,'n');
 f=fixture(Chess);for(const s of ['f3','e5','g4','Qh4#'])assert.equal(submitNotation(s,f.ctx).ok,true);
 assert.equal(f.game.isCheckmate(),true);assert.equal(submitNotation('e4',f.ctx).code,'ended');
});
test('admin coach shortcut is exact, role-gated, match-gated and never moves or changes a role',async()=>{
 const {Chess,submitNotation}=await modules(),{game,state,ctx}=fixture(Chess),fen=game.fen();
 assert.equal(submitNotation('Coach-exe.',ctx).code,'invalid');assert.equal(state.calls,0);
 state.admin=true;state.coachAllowed=false;assert.equal(submitNotation('Coach-exe.',ctx).code,'coachLocked');assert.equal(state.calls,0);
 state.coachAllowed=true;for(const bad of ['Coach-exe','coach-exe.','Coach-exe.e4'])assert.equal(submitNotation(bad,ctx).ok,false);
 assert.equal(state.calls,0);assert.equal(submitNotation('Coach-exe.',ctx).code,'coach');assert.equal(state.coach,true);assert.equal(state.calls,1);assert.equal(state.plays,0);assert.equal(game.fen(),fen);
 state.admin=false;assert.equal(submitNotation('Coach-exe.',ctx).ok,false);assert.equal(state.calls,1);
});
test('engine turn, older history and pending UI never mutate the position',async()=>{
 const {Chess,submitNotation}=await modules(),{game,state,ctx}=fixture(Chess),fen=game.fen();
 state.busy=true;assert.equal(submitNotation('e4',ctx).code,'busy');
 state.busy=false;state.latest=false;assert.equal(submitNotation('e4',ctx).code,'history');
 assert.equal(state.plays,0);assert.equal(game.fen(),fen);
});
test('form submission clears successful input, reports invalid notation, and changes locale',async()=>{
 const {Chess,installNotationEntry}=await modules(),{game,ctx}=fixture(Chess);
 const node=()=>({value:'',textContent:'',dataset:{},attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.events[k]=f}});
 const form=node(),input=node(),button=node(),status=node();let lang='ko';
 const update=installNotationEntry({form,input,submitButton:button,status,language:()=>lang,...ctx});
 let prevented=false;input.value='45';form.events.submit({preventDefault(){prevented=true}});assert.equal(prevented,true);assert.equal(input.value,'45');assert.equal(input.attrs['aria-invalid'],'true');assert.equal(status.dataset.state,'error');
 input.value='e4';input.events.input();form.events.submit({preventDefault(){}});assert.equal(input.value,'');assert.equal(game.get('e4').type,'p');assert.equal(status.dataset.state,'ok');
 lang='en';update();assert.equal(button.textContent,'Play');assert.match(status.textContent,/e4 · Move recorded/);
});
test('main page routes typed moves through the same move function and preserves admin guard',()=>{
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),admin=fs.readFileSync(path.join(__dirname,'admin-tools.js'),'utf8');
 assert.match(html,/id="notationMoveForm"/);assert.match(html,/isAdmin:accountIsAdmin/);
 assert.match(html,/canUseCoach:\(\)=>!battle\?\.isActive\(\)&&!storyEngineActive/);
 assert.match(html,/play:\(from,to,promotion\)=>move\(from,to,promotion\)/);
 assert.match(admin,/export function enableAdminCoach\(\)\{\s*if\(!isAdmin\(\)\)return false;/);
});
