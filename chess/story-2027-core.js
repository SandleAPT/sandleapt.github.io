// 2027 story-mode release gate. This is a local UI gate, not server authorization.
export const RELEASE_AT=Date.parse('2026-12-31T15:00:00Z'); // 2027-01-01 00:00 KST
export const LEVELS=Object.freeze([
 {id:'intro',label:'입문',route:'beginner'},
 {id:'basic',label:'초급',route:'standard'},
 {id:'intermediate',label:'중급',route:'standard'},
 {id:'advanced',label:'고급',route:'standard'},
 {id:'grandmaster',label:'그랜드 마스터',route:'grandmaster'}
]);
export const ROUTES=Object.freeze({
 beginner:'입문 스토리',standard:'초급~고급 스토리',grandmaster:'그랜드 마스터 스토리'
});
export function storyAccess(date=new Date(),admin=false){
 const now=+date;
 if(!Number.isFinite(now))return 'locked';
 return now>=RELEASE_AT?'public':admin===true?'preview':'locked';
}
export function chooseStory(level,crelPlayed){
 const choice=LEVELS.find(x=>x.id===level);
 if(!choice||typeof crelPlayed!=='boolean')return null;
 return {level:choice.id,route:choice.route,crelPlayed};
}
