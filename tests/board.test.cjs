const assert=require('node:assert/strict');
const schedule=require('../board-schedule.js');
const date='2027-01-06',room='西本教';
const row=(startTime,endTime,classroomName=room)=>({date,startTime,endTime,classroomName,courseName:'初級'});
const data={schemaVersion:1,timezone:'Asia/Tokyo',status:'ready',updatedAt:date+'T00:00:00+09:00',validUntil:date+'T23:00:00+09:00',
 lessons:[row('10:30','12:00'),row('09:00','10:30','西左G'),row('13:00','14:30')]};
const at=t=>schedule(data,room,Date.parse(date+'T'+t+'+09:00'));
assert.equal(at('10:14:59').note,'10:30 開始予定');
for(const t of ['10:15','10:30','11:59:59'])assert.equal(at(t).rows[0].startTime,'10:30');
assert.equal(at('12:00').rows[0].startTime,'13:00');
assert.match(at('14:30').message,/終了/);
assert.match(at('23:00').message,/確認/);
data.lessons.push(row('11:30','12:30'));
assert.equal(at('11:30').rows.length,2);
assert.equal(at('12:00').rows[0].startTime,'11:30');
data.lessons=[];
assert.match(at('10:30').message,/ありません/);
console.log('PASS board schedule');
