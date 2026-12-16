const fs=require("fs"),vm=require("vm"),assert=require("node:assert/strict");
const config={days:{1:"0",2:"1",3:"2"},periods:{1:1,2:2,3:3},minimum:3,method:"ratio"};
const table=[
 [1,1,'1A','T1','','English'],[1,1,'1A','T2','','English'],[1,2,'1A','T2','','English'],
 [2,1,'1A','T3','','Maths'],[2,3,'1B','T4','','English'],
 [1,3,'1A','T5','','French','French'],[1,3,'1A','T6','','German','German']
];
const days=['','','','',Date.UTC(2026,11,13)/86400000+25569,'مجموع الغياب','14/12/2026','2026-12-15','2026-12-20'];
const people=[['01','a','1A','123'],['02','b','1A','124'],['03','c','1B','125'],['04','d','1A','126']];
const marks=[['غ','غ','ح','غ','غ'],['ح','','غ','ح','غ'],['غ','','ح','ح','غ'],['مرضي','','','','غ']];
const calls=[];
const ctx={PropertiesService:{getScriptProperties:()=>({getProperty:()=>'TEST'})},SpreadsheetApp:{getActive:()=>({getId:()=>'TEST'})},
 Session:{getScriptTimeZone:()=>'Africa/Cairo'},Utilities:{formatDate:()=>'2026-12-16'},
 Sheets:{Spreadsheets:{Values:{batchGet(id,{ranges}){
  calls.push(ranges);assert.equal(id,'TEST');
  const sources={"'ASC_Config'!A1:B":[['config',JSON.stringify(config)]],"'ASC_Timetable'!A2:I":table,
    "'حصر الغياب'!7:7":[days],"'بيانات'!7:7":[[]],"'حصر الغياب'!A8:D":people,
    "'حصر الغياب'!E8:H":marks,"'بيانات'!A8:F":[['02','b','1A','124','German'],['01','a','1A','123','French']]};
  return {valueRanges:ranges.map(k=>{assert.ok(sources[k],k);return {values:sources[k]}})};
 }}}}};
vm.runInNewContext(fs.readFileSync("backend/doGet.gs","utf8"),ctx);
assert.equal(ctx.termV6_({}).subjects.length,4);assert.equal(calls.length,1);
const q={from:'2026-12',to:'2027-01',allSubjects:true};
let r=ctx.termV6_(q);
assert.equal(calls.length,3);
assert.equal(r.dateCount,3);
const [a,b,d,c]=r.reports.English;
assert.equal(a.absentDays,1);assert.equal(a.absent,2);assert.equal(a.total,2);assert.equal(a.score,0);assert.equal(a.teacher,"T1، T2");
assert.equal(b.absent,0);assert.equal(b.score,1.5);assert.equal(c.absent,0);assert.equal(c.score,1.5);
assert.equal(d.total,0);assert.equal(d.score,null);
assert.equal(r.reports.Maths[0].absent,0);assert.equal(r.reports.Maths[1].absent,1);
assert.equal(r.reports.French.length,1);assert.equal(r.reports.German[0].seat,'02');
config.method='deduct';config.penalty=.25;assert.equal(ctx.termV6_(q).reports.English[0].score,1);
days[5]='13/12/2026';marks[0][1]='ح';assert.equal(ctx.termV6_(q).reports.English[0].score,'مراجعة');
marks[0][1]='غ';assert.equal(ctx.termV6_(q).reports.English[0].absent,2);
assert.throws(()=>ctx.termV6_({from:'2026-01',to:'2026-04',subject:'English'}));
console.log("Summary and schedule tests OK. One batch for subjects, two per period, no archive reads.");
let store;
ctx.CacheService={getScriptCache:()=>({get:()=>store,put:(k,v)=>{store=v},remove:()=>{store=null}})};
const readCount=calls.length;
ctx.termV6_({});ctx.termV6_({});
assert.equal(calls.length,readCount+1);
ctx.termV6_({refresh:true});assert.equal(calls.length,readCount+2);
ctx.clearList64_();ctx.termV6_({});assert.equal(calls.length,readCount+3);
console.log("Subject cache, forced refresh and invalidation OK");

assert.equal(a.attendance,0);assert.equal(b.attendance,1.5);for(const row of r.reports.English)assert.equal(row.participation,3.5);
