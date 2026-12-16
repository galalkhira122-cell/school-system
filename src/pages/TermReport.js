import React,{useState,useRef,useEffect} from "react";
import {Paper,Button,TextField,MenuItem,Stack,Typography,Alert} from "@mui/material";
import {reportWorkbook} from "./reportWorkbook";
import {exportPagedPdf} from "./historicalPdf";
import {callAPI} from "../api";
import {SCHOOL_CONFIG} from "../schoolConfig";

export default function TermReport(){
 const [subjects,setSubjects]=useState([]),[subject,S]=useState("");
 const [from,F]=useState(""),[to,T]=useState(""),[cl,C]=useState("");
 const [source,setSource]=useState("summary"),summary=source==="summary";
 const [policy,configure]=useState({});
 const [rows,R]=useState(null),[busy,B]=useState(false),[error,E]=useState("");
 const cache=useRef(null),started=useRef(false);
 const period=from+"/"+to;
 const collator=useRef(new Intl.Collator("en",{numeric:true}));
 function show(list){
   R(null);C("");E("");
   if(!list?.length){E("لا يوجد طلاب مطابقون لفصول ومجموعات هذه المادة");return;}
   R([...list].sort((a,b)=>collator.current.compare(a.cl,b.cl)||collator.current.compare(a.seat,b.seat)));
 }
 function selectSubject(value){
   S(value);C("");R(null);E("");
   if(summary&&cache.current?.period===period)show(cache.current.reports[value]);
 }
 async function fetchData(list,force=false){
   if(!list&&summary&&!force&&cache.current?.period===period){show(cache.current.reports[subject]);return;}
   B(true);E("");R(null);C("");
   try{
     const res=await callAPI("termV6",list?{refresh:force}:{subject,from,to,source,allSubjects:summary});
     if(!res.success)throw Error(res.error||"تعذر تحميل البيانات");
     if(list){
       cache.current=null;setSubjects(res.subjects);S(res.subjects.includes(subject)?subject:res.subjects[0]);
     }else{
       if(summary&&!res.reports)throw Error("حدّث نشر خادم الاختبار إلى V6.4 لاستخدام حصر الغياب");
       const sample=summary?Object.values(res.reports||{}).find(a=>a.length)?.[0]:res.rows?.[0];
       if(sample&&sample.participation!==3.5)throw Error("حدّث نشر خادم الاختبار إلى V6.5 لتفعيل الدرجات الجديدة");
       const loadedAt=new Date().toLocaleTimeString("ar-EG",{hour12:true,timeZone:"Africa/Cairo"});
       configure({method:res.method,penalty:res.penalty,loadedAt});
       if(summary){cache.current={period,reports:res.reports};setSubjects(res.subjects);show(res.reports[subject]);}
       else show(res.rows);
     }
   }catch(e){cache.current=null;E(e.message);}finally{B(false);}
 }
 useEffect(()=>{
   if(started.current)return;
   started.current=true;
   fetchData(true);
   // Only load the subject list when entering Reports.
 },[]);
 const title="حضور "+subject+" • "+(summary?"حصر الغياب":"السشنات الفعلية")+" | "+from+" إلى "+to;
 const header=summary?["رقم الجلوس","اسم الطالب","الفصل","معلم المادة","السشنات المحتسبة","أيام غياب المادة","سشنات الغياب","Attendance / 1.5","Participation / 3.5","تواريخ الغياب"]:
 ["رقم الجلوس","اسم الطالب","الفصل","معلم المادة","البديل","السشنات المسجلة","غياب المادة","Attendance / 1.5","Participation / 3.5"];
 const visible=(rows||[]).filter(r=>!cl||cl===r.cl);
 const data=visible.map(r=>summary?[r.seat,r.name,r.cl,r.teacher,r.total,r.absentDays,r.absent,r.attendance??"—",r.participation,r.absenceDates.join("، ")||"—"]:[r.seat,r.name,r.cl,r.teacher,r.substitute||"—",r.total,r.absent,r.attendance??"—",r.participation]);
 const note=(policy.method==="deduct"?"خصم "+policy.penalty+" لكل سشن غياب من 1.5 بحد أدنى صفر.":"Attendance = 1.5 × نسبة الحضور المسجل.")+" المشاركة Participation ثابتة 3.5 لجميع الطلاب. يُستبعد المرضي وغير المسجل. الشرطة تعني عدم توفر تسجيل. يُطبّق الجدول الحالي على كامل الفترة.";
 const filename=("حضور "+subject+" "+source+" "+from+" - "+to+" "+cl).replace(/[\\/:*?"<>|]/g,"-");
 function excel(){return reportWorkbook(title+" • "+(cl||"كل الفصول"),header,data,summary?[11,26,9,24,13,12,12,16,18,30]:[12,28,9,28,20,13,12,16,18],filename);}
 async function pdf(){
   B(true);try{await exportPagedPdf(data,from+" — "+to,cl||"كل الفصول",false,{title:"تقرير حضور "+subject+(summary?" • حصر الغياب":" • السشنات الفعلية"),header,widths:summary?[6,15,5,13,8,7,7,10,12,17]:[7,19,6,16,13,9,8,10,12],filename});}
   catch(e){E(e.message);}finally{B(false);}
 }
 return <Paper dir="rtl" sx={{p:3,mb:3}}>
 <Typography variant="h5" gutterBottom>حضور المادة ودرجة الترم</Typography>
 <Stack direction="row" useFlexGap flexWrap="wrap" gap={2} alignItems="center">
 <TextField select label="مصدر التقرير" value={source} sx={{minWidth:185}} disabled={busy} onChange={e=>{setSource(e.target.value);cache.current=null;R(null);C("");E("");}}>
 <MenuItem value="summary">حصر الغياب</MenuItem><MenuItem value="sessions">السشنات الفعلية</MenuItem></TextField>
 <Button variant="outlined" disabled={busy} onClick={()=>fetchData(true,true)}>{subjects.length?"تحديث المواد":"تحميل المواد من الجدول"}</Button>
 {subjects.length>0&&<TextField select label="المادة" value={subject} sx={{minWidth:190}} disabled={busy} onChange={e=>selectSubject(e.target.value)}>{subjects.map(x=><MenuItem key={x} value={x}>{x}</MenuItem>)}</TextField>}
 {[[from,F,"بداية الترم"],[to,T,"نهاية الترم"]].map(([v,set,label])=><TextField key={label} type="month" label={label} slotProps={{inputLabel:{shrink:true}}} value={v} disabled={busy} onChange={e=>{set(e.target.value);R(null);C("");E("");cache.current=null;}}/>)}
 <Button variant="contained" disabled={!subject||!from||!to||from>to||busy} onClick={()=>fetchData(false,true)}>{busy?"جارٍ التحميل…":rows?"تحديث التقرير":"عرض التقرير"}</Button>
 </Stack>
 {summary&&<Typography sx={{my:1}} color="text.secondary">يُحتسب غياب المادة عند وجود «غ» في الحصر وتطابق تاريخ اليوم مع جدول الفصل. تُحسب كل سشن للمادة مرة واحدة.</Typography>}
 {error&&<Alert severity="warning">{error}</Alert>}
 {from>to&&to&&<Alert severity="warning">راجع ترتيب شهور الترم</Alert>}
 {rows&&<>
 <Typography sx={{mt:2}}>آخر تحميل {policy.loadedAt} • عدد الطلاب {visible.length} • طلاب دون غياب ولهم تسجيل {visible.filter(r=>r.total>0&&!r.absent&&!r.conflicts?.length).length} • دون تسجيل {visible.filter(r=>!r.total&&!r.conflicts?.length).length}</Typography>
 {visible.some(r=>r.conflicts?.length>0)&&<Alert severity="warning">توجد تواريخ متعارضة. راجع الصفوف المميزة بكلمة مراجعة قبل اعتماد الدرجات.</Alert>}
 <Stack direction="row" gap={2} my={2}>
 <TextField select label="الفصل" value={cl} sx={{minWidth:145}} onChange={e=>C(e.target.value)} slotProps={{select:{displayEmpty:true},inputLabel:{shrink:true}}}><MenuItem value="">كل الفصول</MenuItem>{[...new Set(rows.map(r=>r.cl))].map(x=><MenuItem key={x} value={x}>{x}</MenuItem>)}</TextField>
 <Button onClick={excel}>Excel</Button><Button disabled={busy||!data.length} onClick={pdf}>حفظ PDF</Button><Button onClick={()=>{
   const w=window.open("","_blank");
   if(!w){E("اسمح بفتح نافذة الطباعة");return;}
   w.document.title=title;
   w.document.body.appendChild(document.getElementById("term-report").cloneNode(true));
   w.focus();w.print();
 }}>طباعة</Button></Stack>
 <div style={{overflowX:"auto"}}><div id="term-report" dir="rtl" style={{fontFamily:"Tahoma, sans-serif"}}>
 <style>{'#term-report td,#term-report th{border:1px solid #aac1cc;padding:7px;text-align:center}#term-report th{background:#e1f1fa;color:#123951}#term-report tr{break-inside:avoid}'}</style>
 <h3>{SCHOOL_CONFIG.nameAr}</h3><h3>{title}</h3><p>{note}</p>
 <table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{header.map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{data.map((r,i)=><tr key={i}>{r.map((x,j)=><td key={j}>{(j===7||j===8)&&typeof x==="number"?x.toFixed(2):x}</td>)}</tr>)}</tbody></table>
 </div></div></>}
 </Paper>;
}
