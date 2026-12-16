import React,{useState} from "react";
import {Button,TextField,Box} from "@mui/material";

export default function ScheduleEditor({table,change,teachers,days}){
 const [filter,filterBy]=useState("");
 const records=table.records, original=table.sourceNames;
 const update=(i,delta)=>change(old=>({...old,records:old.records.map((x,j)=>j===i?{...x,...delta}:x)}));
 const choose=(r,i,k,list)=><select aria-label={k} value={r[k]||"all"} onChange={e=>update(i,{[k]:e.target.value})}>{list.map(v=><option value={v} key={v}>{v==="all"?"الكل":v}</option>)}</select>;
 const edit=(r,i,k,w)=><input aria-label={k} style={{width:w}} list={k==="teacher"?"schoolStaff":undefined} value={r[k]} onChange={e=>update(i,{[k]:e.target.value})}/>;
 return <Box sx={{mt:2}}>
 <datalist id="schoolStaff">{teachers.map(t=><option key={t} value={t}/>)}</datalist>
 <details open><summary>مطابقة أسماء معلمي Excel بقائمة المدرسة</summary>
 <p>اختر الاسم المسجل في المدرسة لتغييره في كل حصص المعلم. راجع الأسماء قبل الاستيراد.</p>
 {original.map(name=><div key={name} style={{display:"flex",gap:8,padding:4}}>
 <span style={{width:220}}>{name}</span><select aria-label={name} value={table.links[name]||""} onChange={e=>{
 const teacher=e.target.value||name;
 change(t=>({...t,links:{...t.links,[name]:teacher},records:t.records.map(r=>r.source===name?{...r,teacher}:r)}));
 }}><option value="">الاسم الأصلي</option>{teachers.map(t=><option key={t}>{t}</option>)}</select></div>)}
 </details>
 <p>لمادة مشتركة، انسخ السطر وحدّد المادة والمعلم والفئة لكل مجموعة. السطر غير المقيّد يشمل جميع طلاب الفصل.</p>
 <TextField size="small" label="بحث بالمعلم أو الفصل أو المادة" value={filter} onChange={e=>filterBy(e.target.value)}/>
 <Button onClick={()=>{filterBy("");change(t=>({...t,records:[{daySlot:1,period:1,teacher:"",className:"",subject:"",raw:"يدوي"},...t.records]}));}}>إضافة حصة</Button>
 <div style={{maxHeight:420,overflow:"auto"}}>
 <table style={{whiteSpace:"nowrap"}}><thead style={{position:"sticky",top:0,background:"#e2efff"}}><tr>{["اليوم","الحصة","الفصل","المعلم","المادة","اللغة","الشعبة","الديانة","إجراءات","خلية Excel"].map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{records.map((r,i)=>[r.teacher,r.className,r.subject].join(" ").toLowerCase().includes(filter.toLowerCase())&&<tr key={i}>
 <td><select value={r.daySlot} onChange={e=>update(i,{daySlot:+e.target.value})}>{days.map((v,j)=><option key={j} value={j+1}>{v}</option>)}</select></td>
 <td>{choose(r,i,"period",[1,2,3,4,5])}</td>
 <td>{edit(r,i,"className",50)}</td><td>{edit(r,i,"teacher",155)}</td><td>{edit(r,i,"subject",160)}</td>
 <td>{choose(r,i,"lang",["all","French","German"])}</td><td>{choose(r,i,"section",["all","Math","Sciences"])}</td><td>{choose(r,i,"religion",["all","مسلم","مسيحي"])}</td>
 <td><button onClick={()=>change(t=>({...t,records:[...records.slice(0,i+1),{...r,source:null},...records.slice(i+1)]}))}>نسخ</button>
 <button onClick={()=>change(t=>({...t,records:records.filter((_,j)=>j!==i)}))}>حذف</button></td><td>{r.raw}</td></tr>)}</tbody></table></div></Box>;
}
