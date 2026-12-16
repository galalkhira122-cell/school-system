const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const D='2026-09-24';
function sheet(id,rows){
 return {rows,getSheetId:()=>id,getLastRow:()=>rows.length+6,getLastColumn:()=>rows[0].length,
 getRange(r,c,h,w){
  const slice=()=>rows.slice(r-7,r-7+h).map(row=>row.slice(c-1,c-1+w));
  return {getValues:slice,getDisplayValues:slice,getFormulas:()=>slice().map((v,i)=>v.map(()=>i===7?'=X':''))};
 }};
}
const students=[['غ','غ','غ','ح'],['غ','غ','غ','غ'],['غ','ح','غ','ح'],['','','',''],['ح','ح','ح','ح'],['ح','ح','ح','ح'],['غ','غ','ح','غ'],['ح','ح','ح','ح']];
const archive=sheet(1,[['','','','',...[1,2,1,3].map(n=>D+' - Session '+n),D+' - Break 1','2027-01-01 - Session 1'],
 ...students.map((x,i)=>[String(i+1),'student','1A','',...x,'غ','ح']).reverse()]);
const daily=sheet(2,[['','','','','24/09/2026','مجموع الغياب','01/01/2027'],...['غ','ح','غ','غ','مرضي','غ','غ','غ'].map((x,i)=>[String(i+1),'student','1A','',x,5,'غ'])]);
const book={getSheetByName:n=>({'حفظ الغياب اليومي':archive,'حصر الغياب':daily}[n])};
const ctx={Utilities:{formatDate:()=> '2026-12-16'},Session:{getScriptTimeZone:()=>''},SpreadsheetApp:{flush(){}},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}};
vm.runInNewContext(fs.readFileSync('backend/doGet.gs','utf8'),ctx);
ctx.schoolBook69_=()=>book;ctx.ascSheet_=()=>({getSheetId:()=>3});
ctx.login=()=>({role:'Admin'});
let saved,commits=0;
ctx.commitV6_=reqs=>{
 commits++;
 for(const {updateCells:u} of reqs){
  const {sheetId:id,rowIndex:r,columnIndex:c}=u.start;
  if(id===3){if(c===1)saved=JSON.parse(u.rows[0].values[0].userEnteredValue.stringValue);continue;}
  assert.equal(id,2);assert.equal(c,4);
  u.rows.forEach((row,i)=>daily.rows[r-6+i][c]=row.values[0].userEnteredValue.stringValue);
 }
};
book.getId=()=>"TEST";ctx.Sheets={Spreadsheets:{Values:{get:()=>({values:daily.rows.slice(1).map(r=>r.slice(4))})}}};
const form=n=>({username:'test',password:'test',config:{minimum:n}});
const result=ctx.ascSaveSettings_(form(3)).sync;
assert.equal(commits,1);assert.equal(saved.minimum,3);
assert.deepEqual(daily.rows.slice(1).map(r=>r[4]),['ح','غ','ح','غ','مرضي','ح','غ','غ']);
assert.equal(result.toPresent,3);assert.equal(result.toAbsent,1);assert.equal(result.protected,3);
assert.equal(ctx.ascSaveSettings_(form(3)).sync.count,0);
assert.equal(ctx.ascSaveSettings_(form(1)).sync.toAbsent,2);
assert.ok(daily.rows.slice(1).every(r=>r[5]===5&&r[6]==='غ'));
ctx.login=()=>({role:'Teacher'});assert.throws(()=>ctx.ascSaveSettings_(form(2)));assert.equal(commits,3);
assert.equal(ctx.grades65_(0,0,[],{}).participation,3.5);
assert.equal(ctx.grades65_(8,8,[],{}).participation,3.5);
assert.equal(ctx.grades65_(10,2,[],{}).attendance,1.2);
console.log('Policy auto-sync and participation tests OK');
assert.equal(result.verified,4);
daily.rows[1][3]='١٢٣';
archive.rows[8]=['90','student','1A','123','ح','ح','',''];
ctx.login=()=>({role:'Admin'});
assert.equal(ctx.ascSaveSettings_(form(3)).sync.byCode,1);
assert.equal(daily.rows[1][4],'ح');
daily.rows[1][4]='غ';
const realCommit=ctx.commitV6_;ctx.commitV6_=()=>{};
assert.throws(()=>ctx.ascSaveSettings_(form(3)),/E8/);
console.log('Code match and failed write detection OK');
book.getName=()=>'TEST';book.getSpreadsheetTimeZone=()=>'Africa/Cairo';
const original=book.getSheetByName;
book.getSheetByName=n=>n==='ASC_Config'?{getDataRange:()=>({getDisplayValues:()=>[[],['config','{"minimum":3}']]})}:original(n);
assert.equal(ctx.diagnoseSyncV66().toPresent,1);
assert.throws(()=>ctx.applySyncV66(),/E8/);
ctx.commitV6_=realCommit;
archive.rows[8]=['1','طالب تجريبي','1A','999','غ','غ','',''];
daily.rows[1][1]='طالب آخر';
assert.equal(ctx.diagnoseSyncV68().missingStudents,1);
daily.rows[1][1]='طالب  تجريبي';
archive.rows[8][2]='1A-S';
assert.equal(ctx.diagnoseSyncV68().missingStudents,1);
archive.rows[8][2]='1A';
archive.rows[7][3]='999';
assert.equal(ctx.diagnoseSyncV68().missingStudents,1);
archive.rows[7][3]='';
assert.equal(ctx.diagnoseSyncV68().identityMatches.length,1);
assert.equal(ctx.applySyncV68().verified,1);
assert.equal(daily.rows[1][4],'ح');
assert.equal(daily.rows[1][3],'١٢٣');
assert.equal(daily.rows[4][4],'غ');
assert.equal(daily.rows[5][4],'مرضي');
assert.equal(ctx.applySyncV68().count,0);
console.log('V68 OK');
assert.equal(ctx.auditRemainingV68().counts.empty,1);
archive.rows[7][3]='999';
daily.rows[2][3]='123';
daily.rows[1][4]='غ';
daily.rows[2][1]=archive.rows[7][1]='طالب ثان';
assert.equal(ctx.diagnoseSyncV69().identityMatches.length,2);
assert.equal(ctx.applySyncV69().sync.verified,1);
assert.equal(daily.rows[1][4],'ح');
assert.equal(ctx.applySyncV69().sync.verified,0);
daily.rows[2][0]='1';
assert.equal(ctx.diagnoseSyncV69().missingStudents,2);
daily.rows[2][0]='2';
daily.rows[1][1]='اسم مختلف';
assert.equal(ctx.diagnoseSyncV69().missingStudents,1);
daily.rows[1][1]='طالب تجريبي';
daily.rows[1][2]='1A-S';
assert.equal(ctx.diagnoseSyncV69().missingStudents,1);
console.log('V69 duplicate codes, distinct identities and ambiguity OK');
const day='2026-12-10';
const srcRows=[['','','','',day+' - Session 1',day+' - Session 2']];
const dstRows=[Array(110).fill('')];
dstRows[0][109]=day;
for(let i=8;i<=59;i++){
 const id=[24,33,58,59].includes(i)?'DUP':String(i);
 const row=[String(i),'طالب تجريبي '+i,'1A',id];
 srcRows.push([...row,i===33?'غ':'ح',i===33?'غ':'ح']);
 const out=Array(110).fill('');
 out.splice(0,4,...row);out[109]=i===33?'غ':'ح';dstRows.push(out);
}
archive.rows.splice(0,archive.rows.length,...srcRows);
daily.rows.splice(0,daily.rows.length,...dstRows);
ctx.commitV6_=reqs=>{
 assert.equal(reqs.length,1);
 const u=reqs[0].updateCells;
 assert.equal(u.start.rowIndex,32);assert.equal(u.start.columnIndex,109);
 daily.rows[26][109]=u.rows[0].values[0].userEnteredValue.stringValue;
};
ctx.Sheets.Spreadsheets.Values.get=(_,range)=>{
 assert.ok(range.endsWith('DF8:DF33'));
 return {values:daily.rows.slice(1).map(r=>[r[109]])};
};
const report69=ctx.applySyncV69();
assert.equal(report69.sync.verified,1);
assert.equal(report69.sync.identityMatches.length,4);
assert.equal(daily.rows[26][109],'ح');
console.log('DF33 verified');
