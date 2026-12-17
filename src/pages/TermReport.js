import React,{useState,useRef,useEffect} from "react";
import {Paper,Button,TextField,MenuItem,Stack,Typography,Alert,Checkbox} from "@mui/material";
import {reportWorkbook} from "./reportWorkbook";
import {exportPagedPdf} from "./historicalPdf";
import {callAPI} from "../api";
import {SCHOOL_CONFIG} from "../schoolConfig";

const compare=new Intl.Collator("en",{numeric:true}).compare;
const classKey=v=>String(v).replace(/\s/g,"").toUpperCase().replace(/^([123][A-D])-.*$/,"$1");
function Choices({label,options,value,change,busy}){
 const all=value.length===options.length&&options.length>0;
 return <TextField select label={label} disabled={busy||!options.length} value={value}
  sx={{minWidth:195,maxWidth:330}} slotProps={{inputLabel:{shrink:true},select:{
   multiple:true,displayEmpty:true,MenuProps:{slotProps:{paper:{sx:{maxHeight:370,direction:"rtl"}}}},
   renderValue:v=>!v.length?"اختر "+label:all?"كل "+label:v.join("، ")
  }}} onChange={e=>{
    const next=e.target.value;
    change(next.includes("__all__")?(all?[]:options):options.filter(x=>next.includes(x)));
  }}>
  <MenuItem value="__all__" divider><Checkbox checked={all} indeterminate={!all&&value.length>0}/>{all?"إلغاء تحديد الكل":"تحديد الكل"}</MenuItem>
  {options.map(o=><MenuItem key={o} value={o}><Checkbox checked={value.includes(o)}/>{o}</MenuItem>)}
 </TextField>;
}

export default function TermReport({classes=[]}){
 const [subjects,setSubjects]=useState([]),[chosen,S]=useState([]),[selected,C]=useState(null);
 const [from,F]=useState(""),[to,T]=useState(""),[source,setSource]=useState("summary");
 const [filter,setFilter]=useState("all");
 const [reports,R]=useState(null),[busy,B]=useState(false),[error,E]=useState("");
 const [policy,configure]=useState({}),started=useRef(false);
 const summary=source==="summary",kind=summary?"حصر الغياب":"السشنات الفعلية";
 const options=[...new Set([...classes.map(classKey),...Object.values(reports||{}).flat().map(r=>r.cl)])].filter(Boolean).sort(compare);
 const picked=selected===null?options:selected.filter(x=>options.includes(x));
 function clear(){R(null);E("");}
 async function request(args){
   const res=await callAPI("termV6",args);
   if(!res?.success)throw Error(res?.error||"تعذر تحميل التقرير");
   return res;
 }
 async function loadList(refresh=false){
   clear();B(true);
   try{
     const {subjects:list}=await request({refresh});
     if(!list?.length)throw Error("لم يتم العثور على مواد في الجدول");
     setSubjects(list);
     const keep=chosen.filter(x=>list.includes(x));S(keep.length?keep:[list[0]]);
   }catch(e){E(e.message);}finally{B(false);}
 }
 useEffect(()=>{if(!started.current){started.current=true;loadList();}},[]);
 async function load(){
   clear();B(true);
   try{
     let res,items;
     if(summary){
       res=await request({from,to,source,subject:chosen[0],allSubjects:true,compareArchive:true});
       items=res.reports;
       if(!items||chosen.some(s=>!Array.isArray(items[s])))throw Error("حدّث المواد ثم أعد عرض التقرير");
     }else{
       items=Object.create(null);
       for(const subject of chosen){
         res=await request({from,to,source,subject});
         if(!Array.isArray(res.rows))throw Error("تعذر تحميل "+subject);
         items[subject]=res.rows;
       }
     }
     const sample=Object.values(items).find(v=>v.length)?.[0];
     if(sample&&sample.participation!==3.5)throw Error("راجع إصدار خادم المدرسة لتفعيل درجات المشاركة");
     configure({minimum:res.minimum,compared:!!res.compared,method:res.method,penalty:res.penalty,loadedAt:new Date().toLocaleTimeString("ar-EG",{hour12:true,timeZone:"Africa/Cairo"})});
     R(items);
   }catch(e){E(e.message);}finally{B(false);}
 }
 const header=summary?["رقم الجلوس","اسم الطالب","الفصل","معلم المادة","السشنات المحتسبة","أيام غياب الحصر","سشنات حسب الحصر","Attendance / 1.5","Participation / 3.5","تواريخ غياب الحصر",...(policy.compared?["غياب السشنات الفعلي"]:[])]:
 ["رقم الجلوس","اسم الطالب","الفصل","معلم المادة","البديل","السشنات المسجلة","غياب المادة","Attendance / 1.5","Participation / 3.5"];
 const note=(policy.method==="deduct"?"خصم "+policy.penalty+" لكل سشن غياب من 1.5 بحد أدنى صفر.":"Attendance = 1.5 × نسبة الحضور المسجل.")+" المشاركة Participation ثابتة 3.5 لجميع الطلاب. يُستبعد المرضي وغير المسجل. الشرطة تعني عدم توفر تسجيل. يُطبّق الجدول الحالي على كامل الفترة.";
 function cells(r){return summary?[r.seat,r.name,r.cl,r.teacher||"غير محدد",r.total,r.absentDays,r.absent,r.attendance??"—",r.participation,r.absenceDates.join("، ")||"—",...(policy.compared?[r.actualAbsent??"—"]:[])]:[r.seat,r.name,r.cl,r.teacher||"غير محدد",r.substitute||"—",r.total,r.absent,r.attendance??"—",r.participation];}
 const groups=[],missing=[],matched=[];
 const hasAbsence=r=>r.absent>0||(summary&&policy.compared&&r.actualAbsent>0);
 const uniqueCount=list=>new Set(list.map(r=>r.cl+"|"+r.seat)).size;
 if(reports)for(const subject of chosen){
   const list=reports[subject]||[];
   for(const cl of picked){
     const roster=list.filter(r=>r.cl===cl).sort((a,b)=>compare(a.seat,b.seat));
     if(!roster.length){missing.push(subject+" / "+cl);continue;}
     matched.push(...roster);
     const students=filter==="all"?roster:roster.filter(hasAbsence);
     if(!students.length)continue;
     const teachers=[...new Set(students.flatMap(r=>String(r.teacher||"").split("،")).map(n=>n.trim().replace(/\s+/g," ")).filter(n=>n&&n!=="—"&&n!=="-"))];
     const teacherLine=(teachers.length>1?"معلمو المادة":"معلم المادة")+" — "+(teachers.join("، ")||"غير محدد في الجدول");
     const title="المادة — "+subject+" • "+kind+(filter==="all"?"":" • الغائبون فقط");
     groups.push({subject,cl,title,teacherLine,students,name:cl+" - "+subject,rows:students.map(cells)});
   }
 }
 const visible=groups.flatMap(g=>g.students);
 const period=from+" — "+to;
 const filename=("حضور "+(chosen.length===1?chosen[0]:"مواد متعددة")+" "+(picked.length===1?picked[0]:picked.length+" فصول")+" "+period+" "+kind).replace(/[\\/:*?"<>|]/g,"-");
 async function download(pdf){
   B(true);E("");
   try{
     if(pdf)await exportPagedPdf([],period,"",false,{title:"حضور المواد",header,widths:summary?policy.compared?[6,14,5,12,7,7,7,9,11,14,8]:[6,15,5,13,8,7,7,10,12,17]:[7,19,6,16,13,9,8,10,12],filename,groups});
     else await reportWorkbook(filename,header,[],summary?[11,26,9,24,13,12,12,16,18,30,...(policy.compared?[15]:[])]:[12,28,9,28,20,13,12,16,18],filename,
       groups.map(g=>({...g,title:g.title+" • الفصل "+g.cl+" • "+period})));
   }catch(e){E(e.message);}finally{B(false);}
 }
 function printReport(){
   const w=window.open("","_blank");
   if(!w){E("اسمح بفتح نافذة الطباعة");return;}
   w.document.title=filename;
   w.document.body.appendChild(document.getElementById("term-report").cloneNode(true));w.focus();w.print();
 }
 return <Paper dir="rtl" sx={{p:3,mb:3}}>
 <Typography variant="h5" gutterBottom>حضور المادة ودرجة الترم</Typography>
 <Stack direction="row" useFlexGap sx={{flexWrap:"wrap",gap:2,alignItems:"center",my:2}}>
 <TextField select label="مصدر التقرير" value={source} sx={{minWidth:185}} disabled={busy} onChange={e=>{setSource(e.target.value);clear();}}>
 <MenuItem value="summary">حصر الغياب</MenuItem><MenuItem value="sessions">السشنات الفعلية</MenuItem></TextField>
 <Choices label="المواد" options={subjects} value={chosen} busy={busy} change={v=>{S(v);E("");if(!summary)R(null);}}/>
 <Choices label="الفصول" options={options} value={picked} busy={busy} change={v=>C(v.length===options.length?null:v)}/>
 {[[from,F,"بداية الترم"],[to,T,"نهاية الترم"]].map(([v,set,label])=><TextField key={label} type="month" label={label} slotProps={{inputLabel:{shrink:true}}} value={v} disabled={busy} onChange={e=>{set(e.target.value);clear();}}/>)}
 <Button variant="contained" disabled={!chosen.length||(!picked.length&&selected!==null)||!from||!to||from>to||busy} onClick={load}>{busy?"جارٍ التجهيز…":reports?"تحديث التقرير":"عرض التقرير"}</Button>
 <Button disabled={busy} onClick={()=>loadList(true)}>تحديث المواد</Button>
 </Stack>
 <Typography color="text.secondary">اختر مادة أو أكثر وفصلًا أو أكثر. {summary?"يُحتسب الغياب عند وجود «غ» في الحصر وتطابق التاريخ مع جدول الفصل.":"يُحتسب الغياب من تسجيلات السشنات الفعلية."}</Typography>
 {error&&<Alert severity="warning">{error}</Alert>}
 {from>to&&to&&<Alert severity="warning">راجع ترتيب شهور الترم</Alert>}
 {reports&&<>
 <Alert sx={{my:1}} severity="info">
 عدد الطلاب دون تكرار {uniqueCount(matched)} • {summary?"غائبون حسب الحصر":"غائبون بالسشنات"} {uniqueCount(matched.filter(r=>r.absent>0))}
 {summary&&policy.compared&&<> • غائبون بالسشنات الفعلية {uniqueCount(matched.filter(r=>r.actualAbsent>0))} • الحد اليومي {policy.minimum} سشنات
 <div>عمود الغياب الفعلي يعرض سشنات المادة المسجلة حتى لو لم يبلغ الغياب الحد اليومي. الدرجة هنا من الحصر. الشرطة تعني عدم توفر تسجيل صالح.</div></>}
 </Alert>
 {summary&&!policy.compared&&<Alert severity="warning">حدّث نشر Apps Script إلى V6.15 لعرض المقارنة. المتاح الآن بيانات الحصر فقط.</Alert>}
 <Stack direction="row" spacing={1} sx={{my:1}}>
 <Button disabled={busy} variant={filter==="all"?"contained":"outlined"} onClick={()=>setFilter("all")}>جميع الطلاب</Button>
 <Button disabled={busy} variant={filter==="absent"?"contained":"outlined"} onClick={()=>setFilter("absent")}>الغائبون فقط ({uniqueCount(matched.filter(hasAbsence))})</Button>
 </Stack>
 {missing.length>0&&<details><summary>لا توجد سجلات مطابقة لعدد {missing.length} من اختيارات المادة والفصل. اضغط للتفاصيل.</summary>{missing.join("، ")}</details>}
 {!groups.length?<Alert severity="info">{filter==="absent"?"لا يوجد غياب مسجل للاختيارات الحالية.":"لا توجد نتائج للاختيارات الحالية. راجع الفصول والمواد المحددة."}</Alert>:<>
 <Typography sx={{mt:2}}>آخر تحميل {policy.loadedAt} • عدد الكشوف {groups.length} • عدد سجلات الطلاب {visible.length} • دون غياب ولهم تسجيل {visible.filter(r=>r.total>0&&!hasAbsence(r)&&!r.conflicts?.length).length} • دون تسجيل {visible.filter(r=>!r.total&&!r.conflicts?.length).length}</Typography>
 {visible.some(r=>r.conflicts?.length>0)&&<Alert severity="warning">راجع الصفوف التي بها تواريخ متعارضة قبل اعتماد الدرجات.</Alert>}
 <Stack direction="row" useFlexGap sx={{gap:2,my:2,flexWrap:"wrap"}}>
 <Button variant="contained" color="success" disabled={busy} onClick={()=>download(false)}>Excel</Button>
 <Button variant="outlined" disabled={busy} onClick={()=>download(true)}>حفظ PDF</Button>
 <Button disabled={busy} onClick={printReport}>طباعة</Button></Stack>
 <div style={{overflowX:"auto"}}><div id="term-report" dir="rtl" style={{fontFamily:"Tahoma, sans-serif"}}>
 <style>{'#term-report td,#term-report th{border:1px solid #aac1cc;padding:7px;text-align:center}#term-report th{background:#e1f1fa;color:#123951}#term-report tr{break-inside:avoid} @media print{#term-report section+section{break-before:page} #term-report thead{display:table-header-group}}'}</style>
 {groups.map(g=><section key={JSON.stringify([g.cl,g.subject])}>
 <h3>{SCHOOL_CONFIG.nameAr}</h3><p>{note}</p>
 <table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr><th colSpan={header.length} style={{background:"#124c68",color:"white",fontSize:17,padding:12}}>
 <div>{g.title} • الفصل <bdi>{g.cl}</bdi> • {period} • عدد الطلاب {g.rows.length}</div>
 <div style={{marginTop:6,fontSize:18}}>{g.teacherLine}</div></th></tr><tr>{header.map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{g.rows.map((r,i)=><tr key={i}>{r.map((x,j)=><td key={j}>{(j===7||j===8)&&typeof x==="number"?x.toFixed(2):x}</td>)}</tr>)}</tbody></table>
 </section>)}
 </div></div></>}</>}
 </Paper>;
}
