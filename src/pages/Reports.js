import TermReport from "./TermReport";
import React,{ useEffect, useState } from "react";

import {
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  Snackbar,
  Alert,
  FormControl,
  Select,
  MenuItem,
  TextField,
  Box,
  Card,
  CardContent
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";
import {reportWorkbook} from "./reportWorkbook";
import { callAPI } from "../api";


// School logo and official header are controlled centrally by schoolConfig.js / .env

import {exportMonthlyPdf,exportPagedPdf} from "./historicalPdf";
import HistoricalReports, {whatsappReport} from "./HistoricalReports";

function Reports({user}){
  const [phones,setPhones]=useState({});
  useEffect(()=>{callAPI("getParentPhones").then(x=>{if(x.success)setPhones(x.phones||{});}).catch(()=>{});},[]);

  const [reportType,setReportType] = useState("daily");
  const [date,setDate] = useState("");
  const [month,setMonth] = useState("");
  const [rows,setRows] = useState([]);
  const [loading,setLoading] = useState(false);

  const [classes,setClasses] = useState([]);
  const [selectedClass,setSelectedClass] = useState("all");

  const [msg,setMsg] = useState("");
  const [msgType,setMsgType] = useState("success");

  useEffect(()=>{
    loadClasses();
  },[]);

  function showMessage(text,type){
    setMsg(text);
    setMsgType(type || "success");
  }

  async function loadClasses(){

    try{

      const data =
        await callAPI("getAbsenceClasses");

      setClasses(
        Array.isArray(data)
          ? data
          : []
      );

    }catch(error){

      console.log(error);

    }

  }

  const months = [
    { value:"09", label:"سبتمبر" },
    { value:"10", label:"أكتوبر" },
    { value:"11", label:"نوفمبر" },
    { value:"12", label:"ديسمبر" },
    { value:"01", label:"يناير" },
    { value:"02", label:"فبراير" },
    { value:"03", label:"مارس" },
    { value:"04", label:"أبريل" },
    { value:"05", label:"مايو" }
  ];

  const LabelBox = ({title,children}) => (
    <Box>
      <Typography
        variant="subtitle1"
        style={{
          fontWeight:"bold",
          marginBottom:"6px",
          color:"#1e293b"
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  );

  function convertDateToSheetFormat(value){

    if(!value){
      return "";
    }

    const parts = value.split("-");

    if(parts.length !== 3){
      return value;
    }

    return parts[2] + "/" + parts[1] + "/" + parts[0];

  }

  async function loadReport(){

    try{

      setLoading(true);

      let data = [];

      if(reportType === "daily"){

        if(!date){
          showMessage("اختر التاريخ","warning");
          setLoading(false);
          return;
        }

        data =
          await callAPI("getDailyReport",{
            date:convertDateToSheetFormat(date),
            className:selectedClass
          });

        const arr = Array.isArray(data)
          ? data.map((r,index)=>({
              id:index,
              seat:r.seat,
              name:r.name,
              className:r.className,
              status:r.status,
              date:r.date
            }))
          : [];

        setRows(arr);

      }else{

        if(!month){
          showMessage("اختر الشهر","warning");
          setLoading(false);
          return;
        }

        data =
          await callAPI("getMonthlyReport",{
            month:month,
            className:selectedClass
          });

        const arr = Array.isArray(data)
          ? data.map((r,index)=>({
              id:index,
              seat:r.seat,
              name:r.name,
              className:r.className,
              totalAbsence:r.totalAbsence,
              totalSick:r.totalSick || 0,
              dates:Array.isArray(r.dates)
                ? r.dates.join(" - ")
                : "",
              statusDetails:r.statusDetails || ""
            }))
          : [];

        setRows(arr);

      }

      setLoading(false);
      showMessage("تم تحميل التقرير","success");

    }catch(error){

      console.log(error);
      setLoading(false);
      showMessage("فشل تحميل التقرير","error");

    }

  }

  function exportExcel(){

    if(rows.length === 0){
      showMessage("لا توجد بيانات للتصدير","warning");
      return;
    }

    let exportData = [];

    if(reportType === "daily"){

      exportData =
        rows.map((r)=>({
          "رقم الجلوس":r.seat,
          "اسم الطالبة":r.name,
          "الفصل":r.className,
          "الحالة":r.status,
          "التاريخ":r.date
        }));

    }else{

      exportData =
        rows.map((r)=>({
          "رقم الجلوس":r.seat,
          "اسم الطالبة":r.name,
          "الفصل":r.className,
          "عدد الغياب (غ)":r.totalAbsence,
          "عدد مرضي":r.totalSick,
          "تواريخ وحالات الغياب":r.statusDetails || r.dates
        }));

    }

    const daily=reportType==="daily";
    return reportWorkbook((daily?"تقرير الغياب اليومي "+date:"تقرير الغياب الشهري "+month)+" • "+(selectedClass==="all"?"كل الفصول":selectedClass),Object.keys(exportData[0]),exportData.map(r=>Object.values(r)),daily?[16,42,14,15,22]:[14,35,12,16,14,65],daily?"daily-report":"monthly-report");
  }

  async function exportPDF(){
    const cls=selectedClass==="all"?"كل الفصول":selectedClass;
    try{
      if(reportType==="monthly"){
        if(!rows.length)throw Error("لا توجد بيانات للتصدير");
        await exportMonthlyPdf(rows,(months.find(m=>m.value===month)||{}).label||month,cls);
      }else{
        const summary=await callAPI("getDailyReport",{date:convertDateToSheetFormat(date),className:selectedClass,summary:true});
        if(!Array.isArray(summary)||!summary.length)throw Error("لا توجد سشنات لهذا التاريخ");
        const matrix=summary.sort((a,b)=>a.className.localeCompare(b.className,"en",{numeric:true})).map((r,i)=>[i+1,r.className,r.classRegistered,r.classPresent,r.classAbsent,r.absentNames||"لا يوجد"]);
        await exportPagedPdf(matrix,date,cls,false,{title:"تقرير الغياب اليومي",header:["م","الفصل","مقيد","حاضر","غائب","أسماء الغائبين"],widths:[5,12,10,10,10,53],filename:"daily-report"});
      }
      showMessage("تم تصدير PDF بنجاح","success");
    }catch(e){showMessage(e.message,"error");}
  }

  const totalAbsence =
    reportType === "daily"
      ? rows.length
      : rows.reduce(
          (sum,r)=>sum + Number(r.totalAbsence || 0),
          0
        );

  const whatsappColumn = {field:"whatsapp",headerName:"واتساب",width:120,sortable:false,renderCell:({row})=><Button color="success" onClick={()=>whatsappReport(row,reportType==="daily"?`غياب بتاريخ ${row.date}`:`عدد أيام الغياب: ${row.totalAbsence}\n${row.statusDetails||row.dates}`,phones)}>واتساب</Button>};
  const dailyColumns = [
    { field:"seat", headerName:"رقم", width:90 },
    { field:"name", headerName:"اسم الطالبة", flex:1, minWidth:220 },
    { field:"className", headerName:"الفصل", width:100 },
    { field:"status", headerName:"الحالة", width:110 },
    { field:"date", headerName:"التاريخ", width:130 }
  ];

  const monthlyColumns = [
    { field:"seat", headerName:"رقم", width:90 },
    { field:"name", headerName:"اسم الطالبة", flex:1, minWidth:220 },
    { field:"className", headerName:"الفصل", width:100 },
    { field:"totalAbsence", headerName:"عدد الغياب (غ)", width:135 },
    { field:"totalSick", headerName:"عدد مرضي", width:115 },
    { field:"statusDetails", headerName:"تواريخ وحالات الغياب", flex:1, minWidth:350 }
  ];

  return(

    <Container
      maxWidth="xl"
      style={{
        marginTop:"20px"
      }}
    >
      <TermReport classes={classes} />

      <Typography
        variant="h4"
        gutterBottom
        style={{
          fontWeight:"bold",
          color:"#0f172a"
        }}
      >
        التقارير
      </Typography>

      <Grid
        container
        spacing={2}
        style={{
          marginBottom:"20px"
        }}
      >

        <Grid item xs={12} md={4}>
          <Card style={{borderRadius:"16px",background:"#e3f2fd"}}>
            <CardContent>
              <Typography fontWeight="bold">
                عدد النتائج
              </Typography>
              <Typography variant="h4">
                {rows.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card style={{borderRadius:"16px",background:"#ffebee"}}>
            <CardContent>
              <Typography fontWeight="bold">
                إجمالي الغياب
              </Typography>
              <Typography variant="h4">
                {totalAbsence}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card style={{borderRadius:"16px",background:"#e8f5e9"}}>
            <CardContent>
              <Typography fontWeight="bold">
                حالة التقرير
              </Typography>
              <Typography variant="h5">
                {loading ? "جاري التحميل..." : "جاهز"}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

      </Grid>

      <Paper
        elevation={4}
        style={{
          padding:"22px",
          borderRadius:"18px",
          marginBottom:"20px"
        }}
      >

        <Grid container spacing={2}>

          <Grid item xs={12} md={3}>
            <LabelBox title="نوع التقرير">
              <FormControl fullWidth>
                <Select
                  value={reportType}
                  onChange={(e)=>{
                    setReportType(e.target.value);
                    setRows([]);
                  }}
                >
                  <MenuItem value="daily">
                    تقرير يومي
                  </MenuItem>

                  <MenuItem value="monthly">
                    تقرير شهري
                  </MenuItem>
                </Select>
              </FormControl>
            </LabelBox>
          </Grid>

          <Grid item xs={12} md={3}>
            <LabelBox title="الفصل">
              <FormControl fullWidth>
                <Select
                  value={selectedClass}
                  onChange={(e)=>{
                    setSelectedClass(e.target.value);
                    setRows([]);
                  }}
                >
                  <MenuItem value="all">
                    كل الفصول
                  </MenuItem>

                  {classes.map((c,index)=>(
                    <MenuItem
                      key={index}
                      value={c}
                    >
                      {c}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </LabelBox>
          </Grid>

          {reportType === "daily" && (

            <Grid item xs={12} md={3}>
              <LabelBox title="التاريخ">
                <TextField
                  fullWidth
                  type="date"
                  value={date}
                  onChange={(e)=>setDate(e.target.value)}
                />
              </LabelBox>
            </Grid>

          )}

          {reportType === "monthly" && (

            <Grid item xs={12} md={3}>
              <LabelBox title="الشهر">
                <FormControl fullWidth>
                  <Select
                    value={month}
                    onChange={(e)=>setMonth(e.target.value)}
                    displayEmpty
                  >
                    <MenuItem value="">
                      اختر الشهر
                    </MenuItem>

                    {months.map((m)=>(
                      <MenuItem
                        key={m.value}
                        value={m.value}
                      >
                        {m.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </LabelBox>
            </Grid>

          )}

          <Grid item xs={12} md={1}>
            <Typography
              variant="subtitle1"
              style={{
                fontWeight:"bold",
                marginBottom:"6px",
                color:"#1e293b"
              }}
            >
              عرض
            </Typography>

            <Button
              fullWidth
              variant="contained"
              style={{
                height:"56px",
                borderRadius:"12px",
                fontWeight:"bold"
              }}
              onClick={loadReport}
              disabled={loading}
            >
              عرض
            </Button>
          </Grid>

          <Grid item xs={12} md={1}>
            <Typography
              variant="subtitle1"
              style={{
                fontWeight:"bold",
                marginBottom:"6px",
                color:"#1e293b"
              }}
            >
              Excel
            </Typography>

            <Button
              fullWidth
              variant="contained"
              color="success"
              style={{
                height:"56px",
                borderRadius:"12px",
                fontWeight:"bold"
              }}
              onClick={exportExcel}
            >
              Excel
            </Button>
          </Grid>

          <Grid item xs={12} md={1}>
            <Typography
              variant="subtitle1"
              style={{
                fontWeight:"bold",
                marginBottom:"6px",
                color:"#1e293b"
              }}
            >
              PDF
            </Typography>

            <Button
              fullWidth
              variant="contained"
              color="error"
              style={{
                height:"56px",
                borderRadius:"12px",
                fontWeight:"bold"
              }}
              onClick={exportPDF}
            >
              PDF
            </Button>
          </Grid>

        </Grid>

      </Paper>

      <Paper
        elevation={4}
        style={{
          width:"100%",
          borderRadius:"18px",
          overflowX:"hidden"
        }}
      >
        <div
          style={{
            height:"620px",
            width:"100%"
          }}
        >
          <DataGrid
            rows={rows}
            columns={
              reportType === "daily"
                ? [...dailyColumns,whatsappColumn]
                : [...monthlyColumns,whatsappColumn]
            }
            pageSize={10}
            rowsPerPageOptions={[10,20,50]}
            disableSelectionOnClick
          />
        </div>
      </Paper>

      <HistoricalReports classes={classes} user={user} phones={phones}/>
      <Snackbar
        open={Boolean(msg)}
        autoHideDuration={3000}
        onClose={()=>setMsg("")}
        anchorOrigin={{
          vertical:"top",
          horizontal:"center"
        }}
      >
        <Alert
          severity={msgType}
          variant="filled"
          onClose={()=>setMsg("")}
          style={{
            fontSize:"17px",
            minWidth:"330px",
            justifyContent:"center"
          }}
        >
          {msg}
        </Alert>
      </Snackbar>

    </Container>

  );

}

export default Reports;