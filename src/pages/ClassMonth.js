import React,{useState} from "react";
import {Alert,Box,Button,Dialog,DialogTitle,DialogContent,DialogActions,TextField,MenuItem} from "@mui/material";
import {callAPI} from "../api";

function groupMonth(rows,cls,from,to){
  const dates=new Set(),people=new Map();
  for(const r of rows){
    if(r.className!==cls || r.date<from || r.date>to)continue;
    const key=String(r.seat).trim();
    if(!people.has(key))people.set(key,{seat:key,name:r.name,days:new Map()});
    const p=people.get(key);
    if(p.days.has(r.date))throw Error("تكرار رقم الجلوس داخل الفصل. راجع سجل الفصل قبل التعديل.");
    dates.add(r.date);
    p.days.set(r.date,r);
  }
  return {dates:[...dates].sort(),students:[...people.values()].sort((a,b)=>a.seat.localeCompare(b.seat,"ar",{numeric:true}))};
}

export default function ClassMonth({classes,initialClass,initialMonth,user,close,onClassChange}){
  const [cls,C]=useState(initialClass||""),[month,M]=useState(initialMonth);
  const [data,D]=useState(null),[busy,B]=useState(false),[query,Q]=useState("");
  const [edit,E]=useState(null),[password,P]=useState(""),[error,F]=useState(""),[message,S]=useState("");
  function reset(){D(null);Q("");F("");S("");}
  async function load(){
    B(true);reset();
    try{
      const [year,m]=month.split("-").map(Number);
      const from=month+"-01",to=month+"-"+new Date(year,m,0).getDate();
      const res=await callAPI("getHistoricalSessions",{className:cls,from,to,includeMedical:true});
      if(!res?.success||!Array.isArray(res.rows))throw Error(res?.error||"تعذر تحميل الشهر");
      const grouped=groupMonth(res.rows,cls,from,to);
      if(!grouped.students.length)throw Error("لا توجد سشنات مسجلة لهذا الفصل في الشهر المحدد");
      D(grouped);
    }catch(e){F(e.message);}finally{B(false);}
  }
  function dismiss(){if(!busy){E(null);P("");F("");}}
  async function save(){
    B(true);F("");
    try{
      const {seat,date,sessions,original}=edit;
      const res=await callAPI("saveHistoricalSessions",{seat,date,sessions,original,className:cls,username:user.username,password});
      if(!res?.success||!res.verified)throw Error(res?.error||"تعذر تأكيد الحفظ. أعد تحميل الشهر.");
      const next=groupMonth(data.students.flatMap(p=>[...p.days.values()].map(r=>
        r.date===date&&String(r.seat).trim()===String(seat).trim()?{...r,medical:/مرض[يى]/.test(res.dailyStatus||""),sessions:[...sessions]}:r)),cls,month+"-01",month+"-31");
      D(next);S("تم حفظ التعديل — "+edit.name+" • "+date+" • حالة الحصر "+(res.dailyStatus||"فارغة"));E(null);
    }catch(e){F(e.message);}finally{P("");B(false);}
  }
  const students=data?.students.filter(p=>[p.name,p.seat].some(x=>String(x).includes(query.trim())))||[];
  const fixed={position:"sticky",right:0,background:"white",zIndex:1,padding:"9px",textAlign:"right",maxWidth:"36vw",minWidth:"min(190px,36vw)"};
  return <>
    <DialogContent dividers dir="rtl">
      <Box sx={{display:"flex",flexWrap:"wrap",gap:2,alignItems:"center",mb:2}}>
        <TextField select label="الفصل" value={cls} disabled={busy} sx={{minWidth:140}} onChange={e=>{reset();C(e.target.value);onClassChange?.(e.target.value);}}>
          {[...new Set(classes)].map(c=><MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField type="month" label="الشهر والسنة" slotProps={{inputLabel:{shrink:true}}} value={month} disabled={busy} onChange={e=>{reset();M(e.target.value);}}/>
        <Button variant="contained" disabled={busy||!cls||!/^20\d\d-(0[1-9]|1[0-2])$/.test(month)} onClick={load}>{busy&&!edit?"جارٍ التحميل…":"عرض غياب الفصل"}</Button>
        {data&&<TextField size="small" label="الاسم أو رقم الجلوس" value={query} onChange={e=>Q(e.target.value)}/>}
      </Box>
      {error&&!edit&&<Alert severity="error">{error}</Alert>}
      {message&&<Alert severity="success">{message}</Alert>}
      {data&&<>
        <p>الفصل {cls} • {students.length} من {data.students.length} طالب • {data.dates.length} يومًا مسجلًا</p>
        <p>اضغط على يوم لتعديل سشنات الطالب. الأرقام تبيّن عدد سشنات الغياب، و«ح» تعني حضور السشنات المسجلة. الشرطة تعني عدم وجود تسجيل. حرف «م» بالأزرق يعني مرضي. إجمالي السشنات يعرض التسجيل الأصلي قبل تطبيق سياسة الحصر.</p>
        <Box sx={{maxHeight:"45vh",overflow:"auto",border:"1px solid #dbe4ea",borderRadius:2}}>
          <table style={{borderSpacing:0,width:"100%",fontSize:14,textAlign:"center"}} aria-label="غياب الفصل الشهري">
            <thead style={{position:"sticky",top:0,zIndex:2,background:"#15576b",color:"white"}}><tr>
              <th style={{...fixed,background:"#15576b"}}>الجلوس — اسم الطالب</th><th>سشنات الغياب</th>
              {data.dates.map(d=><th key={d} style={{padding:10}}>{d.slice(-2)}</th>)}
            </tr></thead>
            <tbody>{students.map(p=><tr key={p.seat}>
              <th style={fixed}>{p.seat} — {p.name}</th>
              <td style={{fontWeight:700}}>{[...p.days.values()].reduce((n,r)=>n+r.sessions.filter(v=>v==="غ").length,0)}</td>
              {data.dates.map(d=>{
                const r=p.days.get(d);
                if(!r)return <td key={d}>—</td>;
                const n=r.sessions.filter(v=>v==="غ").length;
                const medical=r.medical||r.sessions.some(v=>/مرض[يى]/.test(v));
                const tag=medical?"م":r.sessions.includes("تعارض")?"!":n|| (r.sessions.includes("مرضي")?"م":r.sessions.includes("ح")?"ح":"—");
                return <td key={d}><button type="button" title={p.name+" • "+d+(medical?" • مرضي":"")} style={{cursor:"pointer",width:40,height:38,border:0,borderRadius:6,fontSize:medical?24:15,fontWeight:medical?900:700,background:medical?"#1255ba":n?"#fee2e2":tag==="ح"?"#dcfce7":"#eef3f8",color:medical?"#fff":n?"#991b1b":"#165467"}}
                  onClick={()=>{F("");S("");E({...r,original:[...r.sessions],sessions:[...r.sessions]});}}>{tag}</button></td>;
              })}
            </tr>)}</tbody>
          </table>
        </Box>
        {!students.length&&<Alert severity="info">لا توجد نتائج مطابقة</Alert>}
      </>}
    </DialogContent>
    <DialogActions><Button onClick={close} disabled={busy}>إغلاق</Button></DialogActions>
    <Dialog open={!!edit} onClose={dismiss} fullWidth dir="rtl">
      {edit&&<>
        <DialogTitle>{edit.name} — {cls} — {edit.date}</DialogTitle>
        <DialogContent dividers>
          {error&&<Alert severity="error">{error}</Alert>}
          {edit.medical&&<Alert severity="info">حالة الحصر مرضي وتظل محفوظة عند تعديل السشنات.</Alert>}
          <p>السشنات غير المتاحة أو المكررة مقفلة. راجع الأعمدة المكررة في الأرشيف قبل حفظ اليوم.</p>
          <Box sx={{display:"flex",flexWrap:"wrap",gap:2,py:1}}>
            {edit.sessions.map((v,i)=><TextField select key={i} label={"سشن "+(i+1)} value={v} disabled={!edit.available[i]||busy} sx={{minWidth:115}} slotProps={{inputLabel:{shrink:true},select:{displayEmpty:true}}}
              onChange={e=>E({...edit,sessions:edit.sessions.map((s,j)=>j===i?e.target.value:s)})}>
              {[...new Set(["","ح","غ","مرضي",v])].map(x=><MenuItem key={x} value={x}>{x||"فارغ"}</MenuItem>)}
            </TextField>)}
          </Box>
          <TextField type="password" label="كلمة مرور المدير لتأكيد الحفظ" fullWidth margin="normal" value={password} disabled={busy} onChange={e=>P(e.target.value)}/>
        </DialogContent>
        <DialogActions><Button onClick={dismiss} disabled={busy}>إلغاء</Button><Button variant="contained" color="success" disabled={busy||!password||!edit.sessions.some((v,i)=>v!==edit.original[i])||edit.sessions.some((v,i)=>v&&!edit.available[i])} onClick={save}>{busy?"جارٍ الحفظ…":"حفظ تعديل اليوم"}</Button></DialogActions>
      </>}
    </Dialog>
  </>;
}
