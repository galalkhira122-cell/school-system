import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {SCHOOL_CONFIG as school} from '../schoolConfig';

export async function exportPagedPdf(rows, period, className, monthly=false,custom=null){
 const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
 const margin=8, w=pdf.internal.pageSize.getWidth()-2*margin, h=pdf.internal.pageSize.getHeight()-2*margin;
 const width=1400, height=Math.floor(width*h/w);
 const root=document.createElement('div');
 Object.assign(root.style,{position:'fixed',left:'-20000px',top:'0',width:width+'px',height:height+'px',lineHeight:'1.45',boxSizing:'border-box',background:'#fff',color:'#111',fontFamily:'Cairo, Arial, sans-serif',fontSize:'18px',direction:'rtl',display:'flex',flexDirection:'column'});
 function el(tag,parent,text,style={}){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;Object.assign(node.style,style);parent.appendChild(node);return node;}
 try{
  document.body.appendChild(root);
  if(!document.getElementById('school-report-cairo-font')){const link=document.createElement('link');link.id='school-report-cairo-font';link.rel='stylesheet';link.href='https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap';document.head.appendChild(link);await new Promise(resolve=>{link.onload=resolve;link.onerror=resolve;setTimeout(resolve,4000);});}
  const header=el('div',root,undefined,{display:'grid',direction:'ltr',gridTemplateColumns:'1fr 110px 1fr',gap:'16px',alignItems:'center',borderBottom:'2px solid #333',paddingBottom:'10px',fontWeight:'700'});
  const en=el('div',header,undefined,{textAlign:'left'});[school.ministryEn,school.centralUnitEn,school.nameEn].forEach(t=>el('div',en,t));
  const logo=el('img',header,undefined,{width:'100px',height:'100px',objectFit:'contain'});logo.crossOrigin='anonymous';
  if(school.logoUrl){await new Promise(resolve=>{logo.onload=resolve;logo.onerror=resolve;logo.src=school.logoUrl;setTimeout(resolve,4000);});if(!logo.naturalWidth)logo.style.visibility='hidden';}else{logo.style.visibility='hidden';}
  const ar=el('div',header,undefined,{direction:'rtl',textAlign:'right'});[school.ministryAr,school.centralUnitAr,school.nameAr].forEach(t=>el('div',ar,t));
  const heading=el('h2',root,custom?custom.title:monthly?'تقرير الغياب الشهري':'التقرير التفصيلي للغياب حسب السشنات',{textAlign:'center',fontSize:'24px',margin:'8px 0'});
  const caption=el('div',root,`الفترة: ${period}     |     الفصل: ${className}`,{textAlign:'center',fontWeight:'700',marginBottom:'10px'});
  const teachers=custom?.groups?el('div',root,'',{textAlign:'center',fontSize:'20px',fontWeight:'bold',color:'#124c68',marginBottom:'8px',flexShrink:'0'}):null;
  const area=el('div',root,undefined,{flex:'1 1 0px',minHeight:'0',overflow:'hidden',paddingBottom:'6px',boxSizing:'border-box'});
  const table=el('table',area,undefined,{width:'100%',borderCollapse:'collapse',tableLayout:'fixed',textAlign:'center',fontSize:'18px'});
  const head=el('thead',table), tr=el('tr',head);
  const cellStyle={border:'1px solid #333',padding:'5px',verticalAlign:'middle',overflowWrap:'anywhere'};
  (custom?custom.header:monthly?['م','رقم الجلوس','اسم الطالبة','الفصل','عدد أيام الغياب (غ)','عدد أيام مرضي','تواريخ وحالات الغياب']:['م','رقم الجلوس','الطالب','الفصل','التاريخ','S1','S2','S3','S4','S5','سشنات','غياب يوم']).forEach((v,i)=>el('th',tr,v,{...cellStyle,background:'#e5e7eb',width:(custom?custom.widths:monthly?[4,8,25,7,10,10,36]:[4,8,22,7,13,5,5,5,5,5,10,11])[i]+'%'}));
  const body=el('tbody',table);
  const footer=el('div',root,undefined,{height:'100px',flexShrink:'0',borderTop:'1px solid #555',paddingTop:'8px',boxSizing:'border-box'});
  el('div',footer,'مدير المدرسة',{textAlign:'left',fontWeight:'700',paddingLeft:'45px'});
  const pageLabel=el('div',footer,'',{textAlign:'center',marginTop:'22px',fontSize:'14px'});
  if(document.fonts){await document.fonts.load('700 18px Cairo');await document.fonts.ready;}
  let page=0;
  for(const part of custom?.groups||[{rows}]){
   if(custom?.groups){
    heading.textContent=part.title;
    teachers.textContent=part.teacherLine||"";
    caption.textContent="الفترة: "+period+"     |     الفصل: "+part.cl;
   }
   let index=0;
   const entries=part.rows;
  while(index<entries.length){body.replaceChildren();let count=0;
   while(index<entries.length){const r=entries[index], row=el('tr',body);(custom?r:monthly?[index+1,r.seat,r.name,r.className,r.totalAbsence||0,r.totalSick||0,r.statusDetails||r.dates||'']:[index+1,r.seat,r.name,r.className,r.date,...r.sessions.map(s=>s||'—'),r.sessions.filter(s=>s==='غ').length,r.dailyAbsent?'نعم':'لا']).forEach((v,i)=>el('td',row,String(v??''),{...cellStyle,color:i>=5&&i<=9&&v==='غ'?'#a00':'#111'}));
    if(table.getBoundingClientRect().bottom>area.getBoundingClientRect().bottom-8){row.remove();if(!count)throw Error('يوجد صف أكبر من مساحة الصفحة');break;}index++;count++;
   }
   page++;pageLabel.textContent='صفحة '+page;
   const canvas=await html2canvas(root,{scale:custom?.groups?.length>4?1.5:2,useCORS:true,backgroundColor:'#ffffff'});
   if(page>1)pdf.addPage();
   const compact=custom?.groups?.length>4;
   pdf.addImage(canvas.toDataURL(compact?'image/jpeg':'image/png',0.94),compact?'JPEG':'PNG',margin,margin,w,canvas.height*w/canvas.width);
   canvas.width=canvas.height=0;
  }
  }
  pdf.save(custom?custom.filename+'.pdf':monthly?'monthly-report.pdf':'historical-attendance.pdf');
 }finally{root.remove();}
}

export const exportHistoricalPdf=(rows,period,className)=>exportPagedPdf(rows,period,className);
export const exportMonthlyPdf=(rows,period,className)=>exportPagedPdf(rows,period,className,true);
