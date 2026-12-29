'use strict';

// Reuse LessonInfo's validation, expiry and active/next selection.
function boardSchedule(data,room,now=Date.now()){
 const select=typeof module==='undefined'?selectLessons:require('./lessons.js').selectLessons;
 const japan=new Date(now+9*3600000).toISOString();
 const date=japan.slice(0,10),time=japan.slice(11,16);
 const lessons=data.lessons.filter(l=>l.date===date && (l.classroomName===room || (room==='西B教' && l.classroomName==='西B姜')));
 const view=select({...data,lessons},now);
 if(view.state!=='ready')return {message:'予定を確認できません'};
 if(!lessons.length)return {kind:'empty',message:'本日のレッスンは\nありません'};
 if(time>='12:15' && time<'12:45')return {kind:'break',message:'休憩中',note:'12:15〜12:45'};
 if(!view.rows.length)return {kind:'empty',message:'本日のレッスンは\n終了しました'};
 const active=view.rows.filter(l=>l.start<=now);
 if(active.length)return {rows:active};
 // Only the first lesson waits for its 15-minute lead-in.
 if(lessons.every(l=>l.startTime>=view.rows[0].startTime) && view.rows[0].start-now>15*60000)
   return {message:'本日のレッスン',note:view.rows[0].startTime+' 開始予定'};
 return {rows:view.rows};
}
if(typeof module!=='undefined')module.exports=boardSchedule;
