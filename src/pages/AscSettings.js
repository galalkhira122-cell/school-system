import ScheduleEditor from "./ScheduleEditor";
import React,{useEffect,useRef,useState} from "react";
import {Container,Paper,Typography,Button,TextField,MenuItem,Alert,Box} from "@mui/material";
import * as XLSX from "xlsx";
import {callAPI} from "../api";

const weekdays=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const EN_DAYS={sunday:1,monday:2,tuesday:3,wednesday:4,thursday:5};

function parseAscWorkbook(arrayBuffer){
  const workbook=XLSX.read(arrayBuffer,{type:"array",cellDates:false});
  const sheet=workbook.Sheets[workbook.SheetNames[0]];
  if(!sheet)throw new Error("لم يتم العثور على ورقة داخل ملف Excel");

  const rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:"",raw:false});
  if(rows.length<2)throw new Error("ملف الجدول لا يحتوي على بيانات كافية");

  // ملف aSc الحقيقي يضع رؤوس الحصص في الصف الأول، وبعض الحصص تمتد على
  // عمودين بسبب Merge. لذلك نُمرّر رقم الحصة على الأعمدة الفارغة حتى
  // نصل إلى الرأس التالي. كل ظهور جديد للحصة 1 يعني بداية يوم جديد.
  const periodByColumn={};
  const dayByColumn={};
  let daySlot=0;
  let currentPeriod=null;
  const offset=rows[0].some(x=>EN_DAYS[String(x).trim().toLowerCase()])?1:0;
  const header=rows[offset]||[];

  for(let c=0;c<header.length;c++){
    const text=String(header[c]||"").replace(/\r/g," ").trim();
    if(text){
      if(/^\s*1(?:\s|$)/.test(text))daySlot++;
      if(/^\s*break\b/i.test(text)){
        currentPeriod=null;
      }else{
        const m=text.match(/^\s*([1-5])(?:\s|$)/);
        currentPeriod=m?Number(m[1]):null;
      }
    }
    if(daySlot>=1 && daySlot<=5 && currentPeriod){
      dayByColumn[c]=daySlot;
      periodByColumn[c]=currentPeriod;
    }
  }

  if(daySlot<5)throw new Error("تعذر اكتشاف أيام الجدول الخمسة من صف الحصص");

  const records=[];
  const unmatched=[];
  const seen=new Set();

  // أول مدرس يبدأ من الصف الثاني في Excel = rows[1].
  for(let r=offset+1;r<rows.length;r++){
    const teacher=String(rows[r]?.[0]||"").replace(/\s+/g," ").trim();
    if(!teacher)continue;

    Object.keys(periodByColumn).forEach(key=>{
      const c=Number(key);
      const raw=String(rows[r]?.[c]||"").trim();
      if(!raw)return;

      // Repair interleaved subject/class fragments in PDF-derived aSc exports.
      const normalized=raw.replace(/\s/g,"").toUpperCase()
        .replace(/CITIZENSHI2P([ABC])2/,"CITIZENSHIP2$1")
        .replace(/GEOLOG3YB/,"GEOLOGY3B")
        .replace(/ADVIS2OAR\/Y2B2\/2C/,"ADVISORY2A/2B/2C")
        .replace(/ADVIS3AO\/R3YB/,"ADVISORY3A/3B");
      const classes=normalized.match(/[123][A-D]/g)||[];
      const token=normalized.split(/[123][A-D]/)[0].replace(/\d+$/,"");
      const subjects=["Arabic","English","Physics","Chemistry","Biology","Geology","Maths","Mechanics","Computer Science","Social Studies","Capstone","Advisory","Activity","Activity - PE","Citizenship - PE","Religion & Advisory","Arabic & Religion","Mechanics & Religion","Mechanics & Citizenship","Mechanics & Geology","Statistics & Biology","Math - Biology","French & Germany"];
      const subject=subjects.find(v=>v.replace(/\s/g,"").toUpperCase()===token)||(token==="PHYSIS"?"Physics":token);
      const uniqueClasses=[...new Set(classes.map(x=>x.toUpperCase()))];

      if(!uniqueClasses.length){
        if(!/^break\b/i.test(raw))unmatched.push({daySlot:dayByColumn[c],period:periodByColumn[c],teacher,raw});
        return;
      }

      uniqueClasses.forEach(className=>{
        const rec={daySlot:dayByColumn[c],period:periodByColumn[c],className,teacher,raw,subject};
        const id=[rec.daySlot,rec.period,rec.className,rec.teacher].join("|");
        if(!seen.has(id)){seen.add(id);records.push(rec);}
      });
    });
  }

  if(!records.length)throw new Error("لم يتم العثور على حصص صالحة في ملف aSc");
  return {sourceNames:[...new Set(records.map(r=>r.teacher))],links:{},records:records.map(r=>({...r,source:r.teacher})),unmatched,sheetName:workbook.SheetNames[0]};
}

export default function AscSettings({user}){
 const [staff,setStaff]=useState([]),[from,F]=useState(""),[to,T]=useState(""),[preview,P]=useState(null);
 useEffect(()=>{callAPI("getTeachers").then(x=>{if(Array.isArray(x))setStaff(x);}).catch(()=>setMessage("تعذر تحميل أسماء المعلمين"));},[]);
 function syncResult(x){
   if(x?.verified == null)return "لم يؤكد الخادم نتيجة المزامنة. حدّث نشر Apps Script إلى V6.6 ثم أعد المحاولة.";
   return `حد الغياب ${x.minimum} سشن. الأيام المشتركة ${x.days}. تمت مراجعة ${x.checked} خلية. ${x.verified?'تم التحقق من تعديل '+x.verified+' خلية في حصر الغياب':'لم تتغير أي خلية'}. من غ إلى ح ${x.toPresent}، ومن ح إلى غ ${x.toAbsent}. بلا تسجيل ${x.skipped}، صيغ ${x.formulas}، حالات خاصة ${x.special}، تعارضات ${x.conflicts}، طلاب بلا مطابقة ${x.missingStudents}، تواريخ أرشيف بلا حصر ${x.missingDates}، تواريخ حصر بلا سشنات ${x.noArchive}. ${(x.examples||[]).slice(0,3).join(' • ')}`;
 }
 async function recalc(apply){
   setBusy(true);setMessage("");
   try{
     const r=await callAPI("recalcV6",{username:user.username,password,from,to,apply,token:preview?.token});
     if(!r.success)throw Error(r.error||"تأكد من تحديث كود الخادم");
     P(apply?null:r);if(apply)setMessage(syncResult(r));
   }catch(e){P(null);setMessage(e.message);}finally{setBusy(false);}
 }
 const [password,setPassword]=useState("");
 const [config,setConfig]=useState({days:{},periods:{},delay:10});
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [selectedFile,setSelectedFile]=useState("");
 const [timetable,setTimetable]=useState(null);
 const fileInputRef=useRef(null);

 useEffect(()=>{callAPI("getAscSettings").then(r=>{if(r.success)setConfig({days:{1:"0",2:"1",3:"2",4:"3",5:"4",...r.config.days},periods:{1:"1",2:"2",3:"3",4:"4",5:"5",...r.config.periods},minimum:r.config.minimum||2,method:r.config.method||"ratio",penalty:Math.min(1.5,r.config.penalty??0.25)});else setMessage(r.error||"تعذر تحميل الإعدادات");}).catch(e=>setMessage(String(e)));},[]);
 const update=(field,i,v)=>setConfig(old=>({...old,[field]:{...old[field],[i]:v}}));

 function chooseNewFile(){
   if(fileInputRef.current)fileInputRef.current.value="";
   setSelectedFile("");
   setTimetable(null);
   fileInputRef.current?.click();
 }

 async function onFileSelected(e){
   const file=e.target.files?.[0];
   if(!file)return;
   setMessage("");
   setSelectedFile(file.name);
   setTimetable(null);
   try{
     const ext=file.name.split(".").pop()?.toLowerCase();
     if(!["xlsx","xls"].includes(ext))throw new Error("اختر ملف Excel بصيغة XLSX أو XLS");
     const buffer=await file.arrayBuffer();
     const parsed=parseAscWorkbook(buffer);
     setTimetable(parsed);
     setMessage(`تمت قراءة الجدول الجديد: ${file.name} — ${parsed.records.length} حصة صالحة. اضغط «استيراد الجدول الجديد» لإرساله إلى Google Sheets.`);
   }catch(err){
     setMessage(err?.message||"تعذر قراءة ملف جدول aSc");
   }
 }

 async function saveSettings(){
   setBusy(true);
   P(null);setMessage("جارٍ مقارنة السشنات مع الحصر وحفظ الإعدادات…");
   try{
     const r=await callAPI("saveAscSettings",{config,username:user.username,password});
     if(!r.success)throw Error(r.error||"فشل الحفظ");
     const x=r.sync;
     setMessage(syncResult(x));
   }
   catch(e){setMessage(String(e));}finally{setBusy(false);}
 }

 async function importTimetable(){
   if(!timetable?.records?.length){
     setMessage("اختر ملف Excel الجديد أولًا.");
     chooseNewFile();
     return;
   }
   const invalid=timetable.records.findIndex(r=>!r.subject?.trim()||!r.teacher.trim()||!/^([123][A-D])$/.test(r.className));
   if(invalid!==-1){setMessage("راجع بيانات الحصة رقم "+(invalid+1));return;}
   if(staff.length&&timetable.records.some(r=>!staff.includes(r.teacher))&&!window.confirm("بعض الأسماء لا تطابق قائمة المعلمين. هل تريد الاستيراد بهذه الأسماء؟"))return;
   setBusy(true);
   try{
     const r=await callAPI("importAscTimetable",{records:timetable.records,username:user.username,password});
     if(r?.success){
       const check=await callAPI("getAscTimetableInfo");
       if(check?.success && Number(check.count)>0){
         setMessage(`تم الاستيراد فعليًا إلى ASC_Timetable — ${check.count} سجلًا من ${selectedFile}. تم التحقق من وجود البيانات داخل Google Sheets.`);
       }else{
         setMessage("أعاد الخادم نجاح الاستيراد، لكن التحقق وجد ASC_Timetable فارغًا. أعد نشر ملف doGet.gs المرفق ثم حاول مرة أخرى.");
       }
     }else setMessage(r?.error||"فشل استيراد الجدول");
   }catch(e){setMessage(String(e));}finally{setBusy(false);}
 }

 return <Container maxWidth="md" sx={{mt:3,mb:5}} dir="rtl"><Paper sx={{p:3}}>
  <Typography variant="h5" gutterBottom>إعداد جدول aSc Timetables</Typography>
  <Typography sx={{mb:2}}>في كل تحديث اختر ملف Excel الجديد من الجهاز. يتم قراءة تنسيق aSc الأصلي مباشرة، وتجاهل أعمدة Break، ثم استبدال بيانات ASC_Timetable بالجدول الجديد.</Typography>
  {message&&<Alert severity="info" sx={{mb:2}}>{message}</Alert>}

  <TextField select fullWidth label="عدد السشنات اللازمة لاحتساب يوم غياب" value={config.minimum||2} onChange={e=>{P(null);setConfig({...config,minimum:e.target.value});}} margin="normal">
  {[1,2,3,4,5].map(n=><MenuItem key={n} value={n}>{n}</MenuItem>)}</TextField>
  <TextField select fullWidth margin="normal" label="طريقة حساب Attendance من 1.5" value={config.method||"ratio"} onChange={e=>setConfig({...config,method:e.target.value})}>
  <MenuItem value="ratio">1.5 × نسبة الحضور المسجل</MenuItem><MenuItem value="deduct">خصم ثابت لكل سشن غياب بحد أدنى صفر</MenuItem></TextField>
  {config.method==="deduct"&&<TextField type="number" label="الخصم عن كل سشن" value={config.penalty} slotProps={{htmlInput:{min:0.01,max:1.5,step:0.01}}} onChange={e=>setConfig({...config,penalty:e.target.value})}/>}
  <Alert severity="info">درجة Participation ثابتة 3.5 للجميع. عند حفظ الإعدادات تُراجع تلقائيًا كل التواريخ المسجلة حتى اليوم وتُحدّث حالات الحصر حسب الحد المختار. تبقى الأيام دون تفاصيل كما هي.</Alert>
  <TextField type="password" fullWidth margin="normal" label="كلمة مرور المدير لتأكيد الحفظ والاستيراد" value={password} onChange={e=>setPassword(e.target.value)}/>
  <Box sx={{my:2,p:2,bgcolor:"#f2f7fa"}}>
   <Typography variant="h6">إعادة حساب حصر الغياب من الأرشيف</Typography>
   <p>احفظ الإعدادات أولاً. تُطبّق المعاينة الحد المحفوظ وتتجاهل السجلات الخالية.</p>
   <Box sx={{display:"flex",gap:1,flexWrap:"wrap"}}>
   {[[from,F,"من"],[to,T,"إلى"]].map(([v,set,l])=><TextField key={l} disabled={busy} type="date" label={l} slotProps={{inputLabel:{shrink:true}}} value={v} onChange={e=>{P(null);set(e.target.value);}}/>)}
   <Button disabled={busy||!from||!to||from>to||!password} onClick={()=>recalc(false)}>معاينة</Button></Box>
   {preview&&<div><p>حد الغياب {preview.minimum} | الأيام {preview.days} | سجلات الطالب واليوم {preview.checked} | دون تسجيل {preview.skipped} | تغييرات {preview.count} | تعارضات أو خلايا محمية {preview.protected||0}</p>
   {preview.examples.map(x=><div key={x}>{x}</div>)}<Button color="warning" variant="contained" disabled={busy||!preview.count} onClick={()=>recalc(true)}>اعتماد تحديث الحصر</Button></div>}
  </Box>
  <Typography variant="h6">ترتيب أيام ملف aSc</Typography>
  {[1,2,3,4,5].map(i=><TextField key={i} select fullWidth margin="dense" label={"اليوم رقم "+i+" في ملف الجدول"} value={config.days?.[i]??""} onChange={e=>update("days",i,e.target.value)}><MenuItem value="">غير محدد</MenuItem>{weekdays.map((d,n)=><MenuItem key={n} value={String(n)}>{d}</MenuItem>)}</TextField>)}

  <Typography variant="h6" sx={{mt:3}}>مطابقة الحصص مع Sessions</Typography>
  {[1,2,3,4,5].map(i=><TextField key={i} select fullWidth margin="dense" label={"حصة aSc رقم "+i} value={config.periods?.[i]??""} onChange={e=>update("periods",i,e.target.value)}><MenuItem value="">غير مطابقة (لا تنبيه)</MenuItem>{[1,2,3,4,5].map(n=><MenuItem key={n} value={String(n)}>{"Session "+n}</MenuItem>)}</TextField>)}

  <Typography sx={{mt:2}}>المهلة: 10 دقائق. التنبيهات تظهر للإدارة فقط، مع جميع المعلمين المشتركين.</Typography>
  <input ref={fileInputRef} type="file" accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" onChange={onFileSelected} style={{display:"none"}} />
  <Box sx={{display:"flex",gap:2,mt:2,flexWrap:"wrap"}}>
   <Button variant="contained" disabled={busy} onClick={saveSettings}>حفظ المطابقة وحد الغياب ومزامنة الحصر</Button>
   <Button variant="outlined" disabled={busy} onClick={chooseNewFile}>اختيار جدول Excel جديد</Button>
   <Button variant="outlined" disabled={busy||!timetable} onClick={importTimetable}>استيراد الجدول الجديد إلى Google Sheets</Button>
  </Box>
  {selectedFile&&<Typography sx={{mt:2}}><b>الملف المختار حاليًا:</b> {selectedFile}</Typography>}
  {timetable&&<Typography sx={{mt:1}}><b>الحصص التي سيتم استيرادها:</b> {timetable.records.length}</Typography>}
  {timetable&&<details><summary>مراجعة أسماء المواد وتعديلها قبل الاستيراد</summary>
  {Array.from(new Set(timetable.records.map(r=>r.subject))).map((v,i)=><TextField key={v} defaultValue={v} margin="dense" fullWidth label={v||"اسم المادة غير واضح"} onBlur={e=>{
    const subject=e.target.value.trim();
    if(subject&&subject!==v)setTimetable(t=>({...t,records:t.records.map(r=>r.subject===v?{...r,subject}:r)}));
  }}/>)}</details>}
  {timetable&&<ScheduleEditor table={timetable} change={setTimetable} teachers={staff} days={[1,2,3,4,5].map(i=>weekdays[config.days[i]]||"يوم "+i)}/>}
  {timetable?.unmatched?.length>0&&<details style={{marginTop:24}}><summary>خلايا غير مرتبطة بفصل — لن تصدر تنبيهات ({timetable.unmatched.length})</summary><div style={{maxHeight:260,overflow:"auto"}}>{timetable.unmatched.map((r,i)=><p key={i}>اليوم {r.daySlot} / الحصة {r.period} / {r.teacher}: {r.raw}</p>)}</div></details>}
 </Paper></Container>;
}
