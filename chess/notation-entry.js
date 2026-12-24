// Accept only a unique legal SAN (or complete UCI coordinate move). The chess
// instance is a read-only snapshot; the caller uses the normal game move path.
export const COACH_COMMAND='Coach-exe.';
export function resolveNotationMove(game,raw){
 const input=String(raw??'').trim();
 if(!input||input.length>24)return null;
 const notation=input.replace(/^0-0(-0)?([+#])?$/,(_,long,check)=>'O-O'+(long?'-O':'')+(check||''));
 const matches=game.moves({verbose:true}).filter(m=>{
  const uci=m.from+m.to+(m.promotion||'');
  return notation===uci||notation===m.san||notation===m.san.replace(/[+#]$/,'');
 });
 return matches.length===1?matches[0]:null;
}
export function submitNotation(raw,ctx){
 const input=String(raw??'').trim();
 if(!input)return {ok:false,code:'empty'};
 // Do not treat a command as chess notation, and never confer admin status.
 if(input===COACH_COMMAND){
  if(!ctx.isAdmin())return {ok:false,code:'invalid'};
  if(!ctx.canUseCoach())return {ok:false,code:'coachLocked'};
  return ctx.enableCoach()?{ok:true,code:'coach'}:{ok:false,code:'invalid'};
 }
 if(ctx.isBusy())return {ok:false,code:'busy'};
 if(!ctx.isLatest())return {ok:false,code:'history'};
 const game=ctx.getGame();
 if(ctx.isGameOver(game))return {ok:false,code:'ended'};
 const legal=resolveNotationMove(game,input);
 if(!legal)return {ok:false,code:'invalid'};
 if(!ctx.play(legal.from,legal.to,legal.promotion||'q'))return {ok:false,code:'busy'};
 return {ok:true,code:'played',san:legal.san};
}
// All five account languages; text entry itself is never translated.
export const notationText={
 ko:{label:'수 입력',play:'두기',empty:'체스 수를 입력해 줘.',invalid:'올바른 합법수가 아니야.',busy:'지금은 수를 둘 수 없어.',history:'기보의 마지막 수로 이동한 뒤 입력해 줘.',ended:'대국이 끝났어. 새 대국을 시작해 줘.',coachLocked:'진행 중인 대국에서는 코치를 실행할 수 없어.',coach:'관리자 코치가 켜졌어.',played:'기보에 기록됐어.'},
 en:{label:'Enter move',play:'Play',empty:'Enter a chess move.',invalid:'That is not a legal move.',busy:'You cannot move right now.',history:'Go to the latest move before entering a move.',ended:'Game over. Start a new game.',coachLocked:'Coach cannot be enabled during an active match.',coach:'Admin coach enabled.',played:'Move recorded.'},
 es:{label:'Introducir jugada',play:'Jugar',empty:'Introduce una jugada.',invalid:'No es una jugada legal.',busy:'Ahora no puedes mover.',history:'Ve a la última jugada antes de introducir otra.',ended:'Partida terminada. Inicia otra partida.',coachLocked:'No puedes activar Coach durante una partida.',coach:'Coach de administrador activado.',played:'Jugada registrada.'},
 ja:{label:'指し手を入力',play:'指す',empty:'指し手を入力してね。',invalid:'合法手ではありません。',busy:'今は指せません。',history:'最新の指し手に戻ってから入力してね。',ended:'対局終了。新しい対局を始めてね。',coachLocked:'対局中はコーチを有効にできません。',coach:'管理者コーチを有効にしました。',played:'指し手を記録しました。'},
 de:{label:'Zug eingeben',play:'Ziehen',empty:'Gib einen Schachzug ein.',invalid:'Das ist kein legaler Zug.',busy:'Du kannst gerade nicht ziehen.',history:'Gehe zum letzten Zug, bevor du einen Zug eingibst.',ended:'Partie beendet. Starte eine neue Partie.',coachLocked:'Coach kann während einer laufenden Partie nicht aktiviert werden.',coach:'Admin-Coach aktiviert.',played:'Zug gespeichert.'}
};
export function installNotationEntry({form,input,submitButton,status,language,...ctx}){
 let last=null;
 const render=()=>{
  const t=notationText[language()]||notationText.ko;
  input.setAttribute('aria-label',t.label);submitButton.textContent=t.play;
  status.textContent=last?(last.san?last.san+' · ':'')+t[last.code]:'';
  status.dataset.state=last?(last.ok?'ok':'error'):'';
  input.setAttribute('aria-invalid',String(!!last&&!last.ok));
 };
 form.addEventListener('submit',event=>{
  event.preventDefault();
  last=submitNotation(input.value,ctx);
  if(last.ok)input.value='';
  render();
 });
 input.addEventListener('input',()=>{last=null;render();});
 render();
 return render;
}
