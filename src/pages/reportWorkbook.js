import {SCHOOL_CONFIG as school} from '../schoolConfig';
import {saveAs} from 'file-saver';

export async function reportWorkbook(title,headers,rows,widths,filename){
 try{
  const ExcelJS=await import('exceljs');
  const wb=new ExcelJS.Workbook();
  const sheet=wb.addWorksheet("Attendance",{
   views:[{rightToLeft:true,state:"frozen",ySplit:4}],
   pageSetup:{paperSize:9,orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:"1:4",horizontalCentered:true,
    margins:{top:0.4,bottom:0.8,left:0.25,right:0.25,header:0.2,footer:0.3}},
   headerFooter:{oddFooter:"&Lمدير المدرسة&Cصفحة &P من &N&Rإدارة المدرسة"}
  });
  widths.forEach((w,i)=>sheet.getColumn(i+1).width=w);
  [school.ministryAr+"   •   "+school.centralUnitAr,school.nameAr,title].forEach((v,i)=>{
   sheet.mergeCells(i+1,1,i+1,headers.length);
   const c=sheet.getCell(i+1,1);c.value=v;c.alignment={horizontal:"center",vertical:"middle",wrapText:true};
   c.font={name:"Arial",bold:true,size:i===1?16:13,color:{argb:"FF15395B"}};sheet.getRow(i+1).height=i===2?35:25;
  });
  [headers,...rows].forEach((values,i)=>{
   const r=sheet.addRow(values);
   r.height=Math.max(30,...values.map((x,j)=>18*Math.ceil(String(x??'').length/(widths[j]*0.8))));
   r.eachCell({includeEmpty:true},cell=>{
    cell.font={name:"Arial",size:12,bold:!i,color:{argb:i?"FF102A43":"FFFFFFFF"}};
    cell.alignment={vertical:"middle",horizontal:"center",wrapText:true};
    cell.fill={type:"pattern",pattern:"solid",fgColor:{argb:i?(i%2?"FFFFFFFF":"FFF0F6FB"):"FF125779"}};
    cell.border=Object.fromEntries(["left","right","top","bottom"].map(k=>[k,{style:"thin",color:{argb:"FF92AFBF"}}]));
   });
  });
  saveAs(new Blob([await wb.xlsx.writeBuffer()],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),filename.replace(/[\\/:*?"<>|]/g,"-")+".xlsx");
 }catch(e){window.alert("تعذر تصدير Excel "+e.message);}
}
