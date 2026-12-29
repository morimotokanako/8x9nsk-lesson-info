'use strict';

// Reuse LessonInfo's validation, expiry and active/next selection.
function boardSchedule(data,room,now=Date.now()){
 const select=typeof module==='undefined'?selectLessons:require('./lessons.js').selectLessons;
 const date=new Date(now+9*3600000).toISOString().slice(0,10);
 const lessons=data.lessons.filter(l=>l.date===date && l.classroomName===room);
 const view=select({...data,lessons},now);
 if(view.state!=='ready')return {message:'予定を確認できません'};
 if(!lessons.length)return {message:'本日のレッスンはありません'};
 if(!view.rows.length)return {message:'本日のレッスンは終了しました'};
 const active=view.rows.filter(l=>l.start<=now);
 if(active.length)return {rows:active};
 // Only the first lesson waits for its 15-minute lead-in.
 if(lessons.every(l=>l.startTime>=view.rows[0].startTime) && view.rows[0].start-now>15*60000)
   return {message:'本日のレッスン',note:view.rows[0].startTime+' 開始予定'};
 return {rows:view.rows};
}
if(typeof module!=='undefined')module.exports=boardSchedule;
