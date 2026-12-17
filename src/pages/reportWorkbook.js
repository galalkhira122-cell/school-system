import {SCHOOL_CONFIG as school} from '../schoolConfig';
import {saveAs} from 'file-saver';

export async function reportWorkbook(title,headers,rows,widths,filename,groups){
 try{
  const ExcelJS=await import('exceljs');
  const wb=new ExcelJS.Workbook();
  const used=new Set();
  for(const group of groups||[{title,rows,name:"Attendance"}]){
  const base=group.name.replace(/[\\/:*?\[\]]/g,"-").replace(/^'+|'+$/g,"").trim()||"Attendance";
  let name=base.slice(0,31).replace(/'+$/g,""),seq=1;
  while(used.has(name.toLowerCase())){
    const suffix=" ("+(++seq)+")";name=base.slice(0,31-suffix.length)+suffix;
  }
  used.add(name.toLowerCase());
  const headerRow=group.teacherLine?5:4;
  const sheet=wb.addWorksheet(name,{
   views:[{rightToLeft:true,state:"frozen",ySplit:headerRow}],
   pageSetup:{paperSize:9,orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:"1:"+headerRow,horizontalCentered:true,
    margins:{top:0.4,bottom:0.8,left:0.25,right:0.25,header:0.2,footer:0.3}},
   headerFooter:{oddFooter:"&Lمدير المدرسة&Cصفحة &P من &N&Rإدارة المدرسة"}
  });
  widths.forEach((w,i)=>sheet.getColumn(i+1).width=w);
  [school.ministryAr+"   •   "+school.centralUnitAr,school.nameAr,group.title,...(group.teacherLine?[group.teacherLine]:[])].forEach((v,i)=>{
   sheet.mergeCells(i+1,1,i+1,headers.length);
   const c=sheet.getCell(i+1,1);c.value=v;c.alignment={horizontal:"center",vertical:"middle",wrapText:true};
   c.font={name:"Arial",bold:true,size:i===1?16:13,color:{argb:"FF15395B"}};sheet.getRow(i+1).height=i===3?Math.max(32,24*Math.ceil(v.length/72)):i===2?40:25;
  });
  [headers,...group.rows].forEach((values,i)=>{
   const r=sheet.addRow(values);
   r.height=Math.max(30,...values.map((x,j)=>18*Math.ceil(String(x??'').length/(widths[j]*0.8))));
   r.eachCell({includeEmpty:true},cell=>{
    cell.font={name:"Arial",size:12,bold:!i,color:{argb:i?"FF102A43":"FFFFFFFF"}};
    cell.alignment={vertical:"middle",horizontal:"center",wrapText:true};
    cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:i?(i%2?"FFFFFFFF":"FFF0F6FB"):"FF125779"}};
    cell.border=Object.fromEntries(["left","right","top","bottom"].map(k=>[k,{style:"thin",color:{argb:"FF92AFBF"}}]));
   });
  });
  }
  saveAs(new Blob([await wb.xlsx.writeBuffer()],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),filename.replace(/[\\/:*?"<>|]/g,"-")+".xlsx");
 }catch(e){window.alert("تعذر تصدير Excel "+e.message);}
}
