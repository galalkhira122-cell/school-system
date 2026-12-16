const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const date="2026-12-13";
function sheet(rows){
 return {getLastColumn:()=>rows[0].length,getLastRow:()=>rows.length+6,
 getRange(r,c,h,w){
 const read=()=>rows.slice(r-7,r-7+h).map(row=>row.slice(c-1,c-1+w));
 return {getValues:read,getDisplayValues:read,getNotes:()=>[]};
 }};
}
const sample=sheet([['','','','',date+' - Session 1',date+' - Session 2','Break',date+' - Session 3'],
 ['1','A','3B','','غ','ح','','ح'],['2','B','3B','','غ','غ','','ح'],['3','C','3B','','مرضي','','','']]);
const sheets={Sheet1:sample,'حفظ الغياب اليومي':sample,'حصر الغياب':sheet([['','','','',date],['1','A','3B','','غ'],['2','B','3B','','ح']])};
const ctx={SpreadsheetApp:{getActive:()=>({getId:()=>"TEST",getSheetByName:n=>sheets[n]})},Session:{getScriptTimeZone:()=>''},Utilities:{formatDate:(d,t,f)=>f==='u'?'7':date}};
ctx.PropertiesService={getScriptProperties:()=>({getProperty:()=>"TEST"})};
vm.runInNewContext(fs.readFileSync('backend/doGet.gs','utf8'),ctx);
ctx.ascGetSettings_=()=>({config:{minimum:2}});
ctx.scheduleV6_=()=>[1,2,3].flatMap(session=>['Ann','Bob'].map(teacher=>({day:0,cl:'3B',session,teacher,subject:'Math'})));
ctx.getActiveSession=()=>({session:{id:2}});
assert.equal(ctx.teacherV6_({teacher:' ANN '}).items[0].cl,'3B');
assert.equal(ctx.classV6_('3B-S-M'),'3B');
assert.equal(ctx.dayStatus_(['غ']),'ح');
assert.equal(ctx.dayStatus_(['غ','ح','غ']),'غ');
assert.equal(ctx.dayStatus_([]),'');
assert.equal(ctx.getDailyReport({date}).length,1);
assert.equal(ctx.getMonthlyReport({month:12})[0].seat,'2');
assert.equal(ctx.getStudentMonthlyAbsenceV2({month:12,keyword:'1',searchType:'seat'})[0].totalAbsence,0);
const {rows}=ctx.termV6_({source:'sessions',from:'2026-09',to:'2027-01',subject:'Math'});
assert.equal(rows[0].total,3);assert.equal(rows[0].teacher,'Ann، Bob');
assert.equal(rows[0].score,1);assert.equal(rows[1].score,0.5);assert.equal(rows[2].score,null);
assert.equal(ctx.termV6_({source:'sessions',from:'2026-01',to:'2026-11',subject:'Math'}).rows[0].total,0);
assert.throws(()=>ctx.ascSaveSettings_({config:{minimum:1}}));
console.log('V6 OK');
assert.equal(ctx.getTodayAbsenceSummaryV2()[0].count,1);
assert.equal(ctx.getDashboardLiveData().totalAbsence,1);
assert.equal(ctx.getDashboardStats().totalAbsence,1);
assert.equal(ctx.getAllTodayAbsentStudents().students.length,1);
for(let n=1;n<=5;n++){
 vm.runInNewContext('dailyLimitCache_='+n,ctx);
 for(let i=0;i<=5;i++)assert.equal(ctx.dayStatus_(Array(i).fill('غ').concat('ح')),i>=n?'غ':'ح');
}
console.log('Threshold checks OK');
// Simulate Sheets.batchUpdate with independent order of students in the three sheets.
function mockSheet(id,head,rows){
 const values=[...Array.from({length:6},()=>[]),head,...rows];
 const notes=values.map(()=>[]);
 return {id,values,notes,getMaxColumns:()=>100,getName:()=>String(id),getSheetId:()=>id,getLastRow:()=>values.length,getLastColumn:()=>head.length,
 getRange(r,c,h=1,w=1){
 const read=(src)=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>src[r+i-1]?.[c+j-1]||''));
 return {getValues:()=>read(values),getDisplayValues:()=>read(values),getDisplayValue:()=>read(values)[0][0],getNotes:()=>read(notes),getFormulas:()=>read([]),getFormula:()=>''};
 }};
}
const students=[['1','A','3B',''],['2','B','3B','']];
const headers=['','','','',date+' - Session 1',date+' - Session 2'];
const live=mockSheet(1,headers.slice(),students.map(x=>x.slice())),archive=mockSheet(2,headers,students.map(x=>x.slice()).reverse()),daily=mockSheet(3,['','','','',date],students.map(x=>x.slice()));
Object.assign(sheets,{Sheet1:live,'حفظ الغياب اليومي':archive,'حصر الغياب':daily});
ctx.SpreadsheetApp.getActive=()=>({getId:()=>'TEST',getSheetByName:n=>sheets[n]});
ctx.PropertiesService={getScriptProperties:()=>({getProperty:()=>'TEST'})};
ctx.LockService={getScriptLock:()=>({waitLock(){},releaseLock(){}})};
ctx.Utilities.computeDigest=(_,s)=>require('crypto').createHash('sha256').update(s).digest();
ctx.Utilities.DigestAlgorithm={SHA_256:1};ctx.Utilities.base64EncodeWebSafe=b=>b.toString('base64');
let batches=0;
ctx.Sheets={Spreadsheets:{batchUpdate({requests},id){
 assert.equal(id,'TEST');batches++;
 for(const {updateCells:u,copyPaste,repeatCell} of requests){
  if(copyPaste||repeatCell)continue;
  const {sheetId,rowIndex:i,columnIndex:j}=u.start;
  const sh=[live,archive,daily].find(s=>s.id===sheetId),v=u.rows[0].values[0];
  sh.values[i][j]=v.userEnteredValue?.stringValue||'';
  if(v.note)sh.notes[i][j]=v.note;
 }
}}};
vm.runInNewContext('dailyLimitCache_=2',ctx);
const save=sid=>ctx.saveAbsence([{seat:'1',sheetRow:8,className:'3B',teacher:'Z',originalTeacher:'Ann',subject:'Math',sessionId:sid,sessionName:'Session '+sid,status:'غ'}]);
assert.equal(save(1).success,true);
assert.equal(daily.values[7][4],'ح');
assert.equal(save(2).success,true);assert.equal(batches,2);
assert.equal(archive.values[8][5],'غ');assert.equal(daily.values[7][4],'غ');
assert.equal(ctx.termV6_({source:'sessions',from:'2026-12',to:'2026-12',subject:'Math'}).rows.find(x=>x.seat==='1').substitute,'Z');
assert.equal(ctx.saveAbsence([{seat:"999",className:"3B",sessionId:3,status:"غ"}]).success,false);assert.equal(batches,2);
assert.equal(ctx.scoreV6_(10,2,{method:'deduct',penalty:0.25}),1);
assert.equal(ctx.scoreV6_(10,9,{method:'deduct',penalty:1}),0);
assert.equal(ctx.eligibleV6_({section:'Math',religion:'مسيحي',lang:'German'},{section:'رياضيات',religion:'Christian',lang:'ألماني'}),true);
assert.equal(ctx.eligibleV6_({religion:'مسلم'},{religion:'Christian'}),false);
ctx.login=()=>({role:'Admin',success:true});
vm.runInNewContext('dailyLimitCache_=3',ctx);
ctx.Sheets.Spreadsheets.Values={get:()=>({values:daily.values.slice(7).map(r=>r.slice(4))})};
const form={from:date,to:date,username:'tester',password:'test'};
const preview=ctx.recalcV6_(form);
assert.equal(preview.count,1);assert.equal(batches,2);
assert.throws(()=>ctx.recalcV6_({...form,apply:true,token:'invalid'}));
ctx.recalcV6_({...form,apply:true,token:preview.token});
assert.equal(batches,3);assert.equal(daily.values[7][4],'ح');
vm.runInNewContext('verifiedSchoolV69_=undefined',ctx);
ctx.PropertiesService={getScriptProperties:()=>({getProperty:()=>'OTHER'})};
assert.equal(save(1).success,false);assert.equal(batches,3);
console.log('Atomic save, substitutes, filters, recalculation, test isolation OK');
ctx.PropertiesService={getScriptProperties:()=>({getProperty:()=>'TEST'})};
ctx.auditV6_=()=>{};
vm.runInNewContext('dailyLimitCache_=2',ctx);
const change={seat:'1',className:'3B',date,username:'test',password:'test',original:['غ','غ','','',''],sessions:['ح','غ','','','']};
const saved=ctx.saveHistoricalSessions_(change);
assert.equal(saved.dailyStatus,'ح');
assert.equal(live.values[7][4],'ح');
assert.equal(archive.values[8][4],'ح');
assert.throws(()=>ctx.saveHistoricalSessions_(change));
const edit=ctx.getStudentMonthAttendanceEdit({seat:'1',className:'3B',month:'12',year:2026});
assert.equal(edit.records.length,2);
edit.records[0].status='غ';
ctx.updateStudentMonthAttendance(edit);
assert.equal(daily.values[7][4],'غ');
assert.equal(archive.values[8][4],'غ');
assert.equal(live.values[7][4],'غ');
ctx.updateClassSessionAttendanceEdit({records:[{seat:'1',rowIndex:8,colIndex:6,status:'ح'}]});
assert.equal(daily.values[7][4],'ح');
assert.equal(archive.values[8][5],'ح');
assert.equal(live.values[7][5],'ح');
console.log('Historical, month and class edits OK');
// Simulate a new day, an archive containing a break, and a separate monthly total.
headers.push(date+' - Break 1');
daily.values[6].push('مجموع الغياب');
daily.values[7][5]='7';
const orig=ctx.Utilities.formatDate;
ctx.Utilities.formatDate=(d,z,f)=>f==='yyyy-MM-dd'?'2026-12-15':orig(d,z,f);
ctx.Sheets.Spreadsheets.get=()=>({});
ctx.verifiedBook=ctx.schoolBook69_();
ctx.verifiedBook.getName=()=>'Trial';
sheets.Users={};
sheets['بيانات']=mockSheet(4,['','','','','','','معلمين','الوظيفة','Session 1'],[['1','A','3B','','','','Ann','لغة عربية']]);
assert.equal(ctx.religionColumnV61_(sheets['بيانات']),0);
assert.equal(ctx.profilesV6_().get('3B|1').religion,undefined);
const before=ctx.validateSchoolV69();
assert.equal(before.ready,true);assert.equal(before.sessions.length,0);
assert.equal(before.hasDailyColumn,false);
assert.equal(save(1).success,true);
assert.equal(archive.values[6][7],'2026-12-15 - Session 1');
assert.equal(daily.values[6][6],'15/12/2026');
assert.equal(daily.values[7][6],'ح');
assert.equal(save(1).success,true);
assert.equal(archive.values[6].length,8);
assert.equal(save(2).success,true);
assert.equal(daily.values[7][6],'غ');
assert.equal(daily.values[7][5],'7');
assert.equal(daily.values[6].length,7);
assert.equal(ctx.validateSchoolV69().sessions.length,2);
assert.equal(ctx.historyColumns_(archive,date,date,false).length,2);
assert.equal(archive.values[6][6],date+' - Break 1');
assert.equal(archive.values[8][4],'غ');
assert.equal(ctx.historyColumns_(sheet([['','','','','٢٠٢٦-١٢-١٥ - Session 3','2026-12-15 - Break 2']]),'2026-12-15','2026-12-15',false).length,1);
console.log('New day, duplicate save, break, partial sessions, totals, job column OK');
