/************************************************
 * SHEETS
 ************************************************/

const DATA_SHEET = "بيانات";

const ABSENCE_SHEET = "Sheet1";

const USERS_SHEET = "Users";

const FIRST_ROW = 8;

const BACKEND_VERSION = "SCHOOL-V6.9";

/************************************************
 * MAIN API
 ************************************************/

function doPost(e){

  try{

    schoolBook69_();
    const body =
      JSON.parse(
        e.postData.contents
      );

    const action =
      body.action;

    const data =
      body.data || {};

    let result = null;

    switch(action){
case "checkSchoolV69": case "checkTestV6":result={success:true,version:6,advanced:typeof Sheets!=="undefined"};break;
case "recalcV6":result=recalcV6_(data);break;
case "getHistoricalSessions": result = historicalSessions_(data); break; 
case "teacherV6": result=teacherV6_(data);break;
case "termV6": result=termV6_(data);break;
case "saveHistoricalSessions": result = saveHistoricalSessions_(data); break;
case "getTodayStudentStatus":
  result = getTodayStudentStatus(data);
break;
case "getStudentMonthlyAbsence":
  result = getStudentMonthlyAbsenceV2(data);
break;
case "getTeachersStats":
  result = getTeachersStats();
break;

case "addTeacher":
  result = addTeacher(data);
break;

case "deleteTeacher":
  result = deleteTeacher(data);
break;
case "getDailyReport":
  result = getDailyReport(data);
break;

case "getMonthlyReport":
  result = getMonthlyReport(data);
break;
case "getUsers":
  result = getUsers();
break;

case "addUser":
  result = addUser(data);
break;

case "updateUser":
  result = updateUser(data);
break;

case "deleteUser":
  result = deleteUser(data);
break;
case "getBackupData":
  result = getBackupData();
break;
      case "login":
        result = login(
          data.username,
          data.password
        );
      break;

      case "getClasses":
        result = getClasses();
      break;

      case "getTeachers":
        result = getTeachers();
      break;

      case "getSchedule":
        result = getSchedule();
      break;

      case "getStudents":
        result = getStudents(
          data.className,
          data.lang,
          data.section
        );
      break;

      case "saveAbsence":
        result = saveAbsence(
          data.records
        );
      break;

      case "verifyAbsenceSave":
        result = verifyAbsenceSave(data.records);
      break;

      case "getDashboardStats":
        result = getDashboardStats();
      break;

      case "updateStudent":
        result = updateStudent(data);
      break;

      case "deleteStudent":
        result = deleteStudent(data);
      break;

      case "getTodayStudentStatus":
        result = getTodayStudentStatus(data);
      break;

      case "getStudentMonthlyAbsence":
        result = getStudentMonthlyAbsence(data);
      break;
      case "getAbsenceClasses":
      result = getAbsenceClasses();
      break;
      case "addStudent":
      result = addStudent(data);
      break;

      case "updateStudent":
      result = updateStudent(data);
      break;

     case "deleteStudent":
     result = deleteStudent(data);
     break;
     case "getSettings":
     result = getSettings();
     break;

      case "saveSettings":

        result = saveSettings(data);

      break;
      case "getActiveSession":
      result = getActiveSession();
      break;
     case "getTodayAbsenceSummary":
     result = getTodayAbsenceSummaryV2();
     break;
     case "getDashboardLiveData":
  result = getDashboardLiveData();
break;
case "getAscSettings": result = ascGetSettings_(); break;
case "saveAscSettings": result = ascSaveSettings_(data); if(result.success)clearList64_();break;
case "importAscTimetable": result = ascImport_(data); if(result.success)clearList64_();break;
case "getAscTimetableInfo": result = ascGetTimetableInfo_(); break;
case "getAscAlerts": result = ascGetAlerts_(); break;
case "getTeacherRegistrationReport": result = getTeacherRegistrationReport_(data); break;
case "getMonitorData":
  result = getMonitorData();
break;
case "getParentPhones":
  result = getParentPhones();
break;
case "getStudentMonthAttendanceEdit":
  result = getStudentMonthAttendanceEdit(data);
break;

case "updateStudentMonthAttendance":
  result = updateStudentMonthAttendance(data);
break;
case "getSiteStatus":
  result = getSiteStatus();
break;

case "saveSiteStatus":
  result = saveSiteStatus(data);
break;
case "getWeekendSettings":
  result = getWeekendSettings();
break;

case "saveWeekendSettings":
  result = saveWeekendSettings(data);
break;
case "getAuditLog":
  result = getAuditLog();
break;
case "clearAuditLog":
  result = clearAuditLog(data);
break;
case "getStudentAttendanceByDate":
  result = getStudentAttendanceByDate(data);
break;
case "saveStudentAttendanceByDate":
  result = saveStudentAttendanceByDate(data);
break;
case "getClassTodaySessionAttendanceEdit":
  result = getClassTodaySessionAttendanceEdit(data);
break;

case "updateClassSessionAttendanceEdit":
  result = updateClassSessionAttendanceEdit(data);
break;
case "getAllTodayAbsentStudents":
  result = getAllTodayAbsentStudents();
break;
case "getAttendanceStudentsFast":
  result = getAttendanceStudentsFast(data);
break;
case "getAttendanceInitData":
  result = getAttendanceInitData();
break;
      default:
        result = {
          success:false,
          message:"Invalid Action"
        };

    }

    return json(result);

  }catch(error){

    return json({
      success:false,
      error:error.toString()
    });

  }

}
function getTodayStudentStatus(data){

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("Sheet1");

    const START_ROW = 8;
    const HEADER_ROW = 7;
    const START_COL = 5;

    const today =
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "yyyy-MM-dd"
      );

    const lastRow = sheet.getLastRow();
    // Attendance is in A:K only. Limiting the read avoids loading hundreds of
    // unused/formatted columns on every Monitor refresh.
    const lastCol = Math.min(sheet.getLastColumn(), 11);

    const headers =
      sheet
      .getRange(
        HEADER_ROW,
        START_COL,
        1,
        lastCol - START_COL + 1
      )
      .getDisplayValues()[0];

    const rows =
      sheet
      .getRange(
        START_ROW,
        1,
        lastRow - START_ROW + 1,
        lastCol
      )
      .getDisplayValues();

    const result = [];

    for(let i=0;i<rows.length;i++){

      const row = rows[i];

      const seat = String(row[0]).trim();
      const name = String(row[1]).trim();
      const className = String(row[2]).trim();

      if(!seat || !name){
        continue;
      }

      if(
        data.className &&
        data.className !== "all" &&
        className !== data.className
      ){
        continue;
      }

      let todayStatus = "لم يسجل";
      const sessions = [];

      for(let c=0;c<headers.length;c++){

        const header = String(headers[c]).trim();

        if(!header.includes(today)){
          continue;
        }

        const value =
          String(row[START_COL - 1 + c]).trim();

        if(value === "غ"){

          todayStatus = "غائب";

          sessions.push({
            session:header,
            status:"غ"
          });

        }else if(value === "ح"){

          if(todayStatus !== "غائب"){
            todayStatus = "حاضر";
          }

          sessions.push({
            session:header,
            status:"ح"
          });

        }

      }
      if(sessions.length)todayStatus=dayStatus_(sessions.map(s=>s.status))==="غ"?"غائب":"حاضر";
      result.push({
        seat:seat,
        name:name,
        className:className,
        todayStatus:todayStatus,
        sessions:sessions
      });

    }

    return result;

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getStudentMonthlyAbsenceV2(data){

  const sheet =
    schoolBook69_()
    .getSheetByName("حصر الغياب");

  const START_ROW = 8;
  const HEADER_ROW = 7;
  const START_COL = 5;

  const keyword = String(data.keyword || "").trim();
  const searchType = String(data.searchType || "seat").trim();
  const month = String(data.month || "").trim().padStart(2,"0");

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  const headers = sheet
    .getRange(HEADER_ROW,START_COL,1,lastCol - START_COL + 1)
    .getDisplayValues()[0];

  const rows = sheet
    .getRange(START_ROW,1,lastRow - START_ROW + 1,lastCol)
    .getDisplayValues();

  function getHeaderDate(header){

    header = String(header || "").trim();

    if(!header){
      return "";
    }

    if(header.indexOf(" - ") !== -1){
      header = header.split(" - ")[0].trim();
    }

    let match1 = header.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    let match2 = header.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);

    if(match1){
      return (
        match1[1] + "-" +
        String(match1[2]).padStart(2,"0") + "-" +
        String(match1[3]).padStart(2,"0")
      );
    }

    if(match2){
      return (
        match2[3] + "-" +
        String(match2[2]).padStart(2,"0") + "-" +
        String(match2[1]).padStart(2,"0")
      );
    }

    return "";

  }

  overlayV6_(headers,rows,getHeaderDate,month);
  const result = [];

  for(let i=0;i<rows.length;i++){

    const row = rows[i];

    const seat = String(row[0] || "").trim();
    const name = String(row[1] || "").trim();
    const className = String(row[2] || "").trim();

    let matched = false;

    if(searchType === "seat"){
      matched = seat === keyword;
    }else{
      matched = name.toLowerCase().includes(keyword.toLowerCase());
    }

    if(!matched){
      continue;
    }

    const absenceDays = {};

    for(let c=0;c<headers.length;c++){

      const header = String(headers[c] || "").trim();
      const dateOnly = getHeaderDate(header);

      if(!dateOnly){
        continue;
      }

      const headerMonth =
        dateOnly.split("-")[1];

      if(headerMonth !== month){
        continue;
      }

      const value =
        String(row[START_COL - 1 + c] || "")
        .replace(/\s/g,"")
        .trim();

      if(value.indexOf("غ") !== -1){

        if(!absenceDays[dateOnly]){
          absenceDays[dateOnly] = {
            date:dateOnly,
            sessions:0,
            headers:[]
          };
        }

        absenceDays[dateOnly].sessions++;
        absenceDays[dateOnly].headers.push(header);

      }

    }

    const days =
      Object.keys(absenceDays)
      .sort()
      .map(d=>absenceDays[d]);

    result.push({
      seat:seat,
      name:name,
      className:className,
      totalAbsence:days.length,
      details:days.map(d=>d.date)
    });

  }

  return result;

}

/************************************************
 * JSON
 ************************************************/

function json(data){

  return ContentService
  .createTextOutput(
    JSON.stringify(data)
  )
  .setMimeType(
    ContentService
    .MimeType
    .JSON
  );

}

/************************************************
 * LOGIN
 ************************************************/

function login(
  username,
  password
){

  const sheet =
    schoolBook69_()
    .getSheetByName(
      USERS_SHEET
    );

  const values =
    sheet
    .getDataRange()
    .getValues();

  for(
    let i=1;
    i<values.length;
    i++
  ){

    const row =
      values[i];

    if(

      row[0] == username &&

      row[1] == password

    ){

      return {

        success:true,

        username:row[0],

        role:row[2]

      };

    }

  }

  return {

    success:false

  };

}

/************************************************
 * GET CLASSES
 ************************************************/

function getClasses(){

  const sheet =
    schoolBook69_()
    .getSheetByName(
      DATA_SHEET
    );

  const values =
    sheet
    .getRange(
      FIRST_ROW,
      3,
      sheet.getLastRow()-FIRST_ROW+1,
      1
    )
    .getValues()
    .flat();

  return [

    ...new Set(

      values.filter(String)

    )

  ];

}

/************************************************
 * GET TEACHERS
 ************************************************/

function getTeachers(){

  const sheet =
    schoolBook69_()
    .getSheetByName(
      DATA_SHEET
    );

  const values =
    sheet
    .getRange(
      FIRST_ROW,
      7,
      sheet.getLastRow()-FIRST_ROW+1,
      1
    )
    .getValues()
    .flat();

  return [

    ...new Set(

      values.filter(String)

    )

  ];

}

/************************************************
 * GET SESSIONS
 ************************************************/

function getSchedule(){

  const sheet = schoolBook69_().getSheetByName(DATA_SHEET);
  // Physical timetable row may contain Break columns. Return only real Sessions
  // and derive the logical id from the Session name, never from column position.
  const values = sheet.getRange("I7:Q7").getDisplayValues()[0];
  const arr = [];

  for(let i=0;i<values.length;i++){
    const name = String(values[i] || "").trim();
    const m = name.match(/Session\s*([1-5])/i);
    if(!m) continue; // ignores Break 1 / Break 2 and any non-session cell
    arr.push({id:Number(m[1]), name:name});
  }

  return arr;
}

/************************************************
 * GET STUDENTS
 ************************************************/

function getStudents(
  className,
  lang,
  section
){

  const sheet =
    schoolBook69_()
    .getSheetByName(
      DATA_SHEET
    );

  const rc=religionColumnV61_(sheet);
  const values =
    sheet
    .getRange(
      FIRST_ROW,
      1,
      sheet.getLastRow()-FIRST_ROW+1,
      rc||6
    )
    .getValues();

  const arr = [];

  for(
    let i=0;
    i<values.length;
    i++
  ){

    const row =
      values[i];

    const seat =
      row[0];

    const name =
      row[1];

    const cls =
      row[2];

    const code =
      row[3];

    const studentLang =
      row[4];

    const studentSection =
      row[5];

    /****************************************/

    if(
      className &&
      cls !== className
    ){

      continue;

    }

    if(
      lang &&
      lang !== "all" &&
      studentLang !== lang
    ){

      continue;

    }

    if(
      section &&
      section !== "all" &&
      studentSection !== section
    ){

      continue;

    }

    /****************************************/

    arr.push({

      seat:seat,

      name:name,

      class:cls,

      code:code,

      lang:studentLang,

      section:studentSection,religion:String(row[rc-1]||"")

    });

  }

  return arr;

}

/************************************************
 * SAVE ABSENCE
 ************************************************/

function saveAbsence(records){
  const t0 = Date.now();
  try{
    if(!records || records.length === 0) return {success:false,error:"لا توجد بيانات للحفظ"};

    const sheet = schoolBook69_().getSheetByName("Sheet1");
    if(!sheet) return {success:false,error:"لم يتم العثور على Sheet1"};

    const HEADER_ROW = 7;
    const today = Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
    const rawSessionId = Number(records[0].sessionId);
    const rawSessionName = String(records[0].sessionName || "").trim();
    let sessionId = 0;
    const nameMatch = rawSessionName.match(/Session\s*([1-5])/i);
    if(nameMatch) sessionId = Number(nameMatch[1]);
    else {
      const LEGACY_POSITION_TO_SESSION = {1:1,2:2,4:3,5:4,7:5};
      sessionId = LEGACY_POSITION_TO_SESSION[rawSessionId] || ((rawSessionId>=1&&rawSessionId<=5)?rawSessionId:0);
    }
    if(!sessionId) return {success:false,error:"تعذر تحديد Session الصحيحة للحفظ"};

    const sessionName = "Session " + sessionId;
    const className = String(records[0].className || "").trim();
    if(!className || records.some(r=>String(r.className||"").trim()!==className))
      return {success:false,error:"يجب أن تنتمي جميع السجلات إلى فصل واحد"};

    const SESSION_COLUMNS = {1:5,2:6,3:8,4:9,5:11};
    const targetCol = SESSION_COLUMNS[sessionId];

    // Resolve exact Sheet1 rows robustly. The client row is only a fast hint;
    // saving must never fail just because browser/server cache returned sheetRow=0.
    const rows = records.map(r=>Number(r.sheetRow||0));
    const needsResolve = rows.some(r=>!Number.isInteger(r)||r<8);
    if(needsResolve){
      const lastRow = sheet.getLastRow();
      if(lastRow < 8) return {success:false,error:"لا توجد بيانات طلاب في Sheet1"};
      const identities = sheet.getRange(8,1,lastRow-7,3).getDisplayValues();
      const exactRows = Object.create(null);
      for(let i=0;i<identities.length;i++){
        const seat = String(identities[i][0]||"").trim();
        const cls = String(identities[i][2]||"").trim();
        if(seat && cls===className) exactRows[seat] = 8+i;
      }
      for(let i=0;i<records.length;i++){
        if(Number.isInteger(rows[i]) && rows[i]>=8) continue;
        const seat = String(records[i].seat||"").trim();
        rows[i] = Number(exactRows[seat]||0);
      }
      if(rows.some(r=>!Number.isInteger(r)||r<8))
        return {success:false,error:"تعذر مطابقة بعض الطلاب داخل Sheet1 حسب الفصل ورقم الجلوس"};
    }

    let minRow = Math.min.apply(null,rows);
    let maxRow = Math.max.apply(null,rows);
    let rowCount = maxRow-minRow+1;

    const lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try{
      // Validate only the small class block, not the whole sheet.
      const identity = sheet.getRange(minRow,1,rowCount,3).getDisplayValues();
      const localBySeat = new Map();
      for(let i=0;i<identity.length;i++){
        const seat=String(identity[i][0]||"").trim();
        const cls=String(identity[i][2]||"").trim();
        if(seat && cls===className) localBySeat.set(seat,minRow+i);
      }
      let staleRowHint = false;
      for(let i=0;i<records.length;i++){
        const seat=String(records[i].seat||"").trim();
        if(localBySeat.get(seat)!==rows[i]){ staleRowHint = true; break; }
      }
      if(staleRowHint){
        // Row numbers may become stale after sorting/inserting rows. Re-resolve by exact class + seat.
        const allLastRow = sheet.getLastRow();
        const identities = sheet.getRange(8,1,allLastRow-7,3).getDisplayValues();
        const exactRows = Object.create(null);
        for(let i=0;i<identities.length;i++){
          const seat=String(identities[i][0]||"").trim(), cls=String(identities[i][2]||"").trim();
          if(seat && cls===className) exactRows[seat]=8+i;
        }
        for(let i=0;i<records.length;i++) rows[i]=Number(exactRows[String(records[i].seat||"").trim()]||0);
        if(rows.some(r=>!Number.isInteger(r)||r<8))
          return {success:false,error:"تعذر مطابقة بعض الطلاب داخل Sheet1 حسب الفصل ورقم الجلوس"};
        // Recompute the compact block used below.
        minRow = Math.min.apply(null,rows);
        maxRow = Math.max.apply(null,rows);
        rowCount = maxRow-minRow+1;
      }

      const previousHeader = String(sheet.getRange(HEADER_ROW,targetCol).getDisplayValue()||"").trim();
      const batch=[], live=sheet.getRange(8,targetCol,sheet.getLastRow()-7,1);
      if(live.getFormulas().some(r=>r[0]))throw Error("عمود التسجيل يحتوي معادلات");
      if(!previousHeader.includes(today)){
        batch.push({repeatCell:{range:{sheetId:sheet.getSheetId(),startRowIndex:7,endRowIndex:sheet.getLastRow(),startColumnIndex:targetCol-1,endColumnIndex:targetCol},cell:{},fields:"userEnteredValue,note"}});
      }
      putV6_(batch,sheet,7,targetCol,today+" - "+sessionName);
      const items=records.map((r,i)=>{
        const note=noteV6_(r,today,sessionId);
        putV6_(batch,sheet,rows[i],targetCol,r.status,note);
        return {...r,sessionId,note};
      });
      syncV6_(batch,today,items);
      commitV6_(batch);
    } finally { lock.releaseLock(); }

    // Do not block the user's save response on an auxiliary appendRow log.
    // The attendance cells/comments are the authoritative record.

    // Invalidate only short-lived attendance caches if present.
    try{ CacheService.getScriptCache().remove("attendance_status_"+className); }catch(_e){}

    return {success:true,message:"تم حفظ "+records.length+" طالب",saved:records.length,
      build:"ATTENDANCE_SAVE_FAST_V8_20261003",sessionId:sessionId,targetColumn:targetCol,serverMs:Date.now()-t0};
  }catch(error){ return {success:false,error:error.toString(),serverMs:Date.now()-t0}; }
}

/**
 * Read-only confirmation used only after the browser loses the save response.
 * Never writes and never retries saveAbsence.
 */
function verifyAbsenceSave(records){
  try{
    if(!Array.isArray(records) || !records.length) return {success:false,confirmed:false};
    const sheet=schoolBook69_().getSheetByName("Sheet1");
    if(!sheet) return {success:false,confirmed:false,error:"لم يتم العثور على Sheet1"};
    const className=String(records[0].className||"").trim();
    const rawName=String(records[0].sessionName||"").trim();
    const rawId=Number(records[0].sessionId||0);
    const m=rawName.match(/Session\s*([1-5])/i);
    const legacy={1:1,2:2,4:3,5:4,7:5};
    const sessionId=m?Number(m[1]):(legacy[rawId]||((rawId>=1&&rawId<=5)?rawId:0));
    const cols={1:5,2:6,3:8,4:9,5:11};
    const targetCol=cols[sessionId];
    if(!className || !targetCol) return {success:false,confirmed:false};
    const rows=records.map(r=>Number(r.sheetRow||0));
    if(rows.some(r=>!Number.isInteger(r)||r<8)) return {success:true,confirmed:false};
    const min=Math.min.apply(null,rows), max=Math.max.apply(null,rows);
    const ids=sheet.getRange(min,1,max-min+1,3).getDisplayValues();
    const vals=sheet.getRange(min,targetCol,max-min+1,1).getDisplayValues();
    const byRow={};
    for(let i=0;i<ids.length;i++) byRow[min+i]={seat:String(ids[i][0]||"").trim(),cls:String(ids[i][2]||"").trim(),status:String(vals[i][0]||"").trim()};
    const today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
    if(!sheet.getRange(7,targetCol).getDisplayValue().includes(today))return {success:true,confirmed:false};
    const state=periodV6_(today,today),columns=state.days.get(today);
    const confirmed=records.every(function(r,i){
      const key=keyV6_(r.seat,className),a=state.ar.get(key),b=state.br.get(key),c=columns.find(x=>x.session===sessionId);
      if(!a||!b||!c||state.source.get(a,c.col)!==r.status||state.summary.get(b,state.dest.get(today))!==dayStatus_(columns.map(x=>state.source.get(a,x.col))))return false;
      const row=byRow[rows[i]], expected=r.status==="غ"?"غ":"ح";
      return row && row.seat===String(r.seat||"").trim() && row.cls===className && row.status===expected;
    });
    return {success:true,confirmed:confirmed};
  }catch(error){return {success:false,confirmed:false,error:error.toString()};}
}

/************************************************
 * DASHBOARD
 ************************************************/

function getDashboardStats(){

  try{

    const sheet = schoolBook69_().getSheetByName("Sheet1");

    const START_ROW = 8;
    const START_COL = 5;
    const HEADER_ROW = 7;

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if(lastRow < START_ROW){
      return {
        totalStudents:0,
        totalAbsence:0,
        totalPresent:0,
        attendanceRate:0,
        classes:[],
        values:[],
        table:[],
        absentStudents:[]
      };
    }

    const headers =
      sheet
      .getRange(HEADER_ROW,1,1,lastCol)
      .getValues()[0];

    const data =
      sheet
      .getRange(
        START_ROW,
        1,
        lastRow - START_ROW + 1,
        lastCol
      )
      .getValues();

    let totalStudents = 0;
    let totalAbsence = 0;
    let totalPresent = 0;

    const classStats = {};
    const absentMap = {};

    for(let i=0;i<data.length;i++){

      const row = data[i];

      const seat = row[0];
      const name = row[1];
      const className = row[2];

      if(!seat || !className){
        continue;
      }

      totalStudents++;

      if(!classStats[className]){
        classStats[className] = {
          className:className,
          students:0,
          absent:0,
          present:0
        };
      }

      classStats[className].students++;

      const absentDays = {};
      const presentDays = {};

      for(let c=START_COL-1;c<row.length;c++){

        const status = row[c];

        if(status !== "غ" && status !== "ح"){
          continue;
        }

        const header = String(headers[c] || "").trim();

        let dayKey = header.split(" ")[0];
        dayKey = dayKey.split("-S")[0];
        dayKey = dayKey.split("-جلسة")[0];

        if(!dayKey){
          dayKey = "day-" + c;
        }

        if(status === "غ"){
          absentDays[dayKey]=(absentDays[dayKey]||0)+1;
        }

        if(status === "ح"){
          presentDays[dayKey] = true;
        }

      }
      Object.keys(absentDays).forEach(k=>{if(absentDays[k]<limit_()){delete absentDays[k];presentDays[k]=true;}});
      const absentCountForStudent =
        Object.keys(absentDays).length;

      const presentCountForStudent =
        Object.keys(presentDays)
        .filter(day => !absentDays[day])
        .length;

      if(absentCountForStudent > 0){

        totalAbsence += absentCountForStudent;
        classStats[className].absent += absentCountForStudent;

        const key = String(seat);

        absentMap[key] = {
          seat:seat,
          name:name,
          className:className,
          count:absentCountForStudent
        };

      }

      if(presentCountForStudent > 0){

        totalPresent += presentCountForStudent;
        classStats[className].present += presentCountForStudent;

      }

    }

    const table = [];

    for(const key in classStats){

      const item = classStats[key];
      const total = item.absent + item.present;

      item.attendanceRate =
        total > 0
          ? Math.round((item.present / total) * 100)
          : 0;

      table.push(item);

    }

    const absentStudents =
      Object
      .values(absentMap)
      .sort((a,b)=>b.count-a.count);

    const totalRecords =
      totalAbsence + totalPresent;

    return {
      totalStudents:totalStudents,
      totalAbsence:totalAbsence,
      totalPresent:totalPresent,
      attendanceRate:
        totalRecords > 0
          ? Math.round((totalPresent / totalRecords) * 100)
          : 0,
      classes:table.map(x=>x.className),
      values:table.map(x=>x.absent),
      table:table,
      absentStudents:absentStudents
    };

  }catch(error){

    return {
      totalStudents:0,
      totalAbsence:0,
      totalPresent:0,
      attendanceRate:0,
      classes:[],
      values:[],
      table:[],
      absentStudents:[],
      error:error.toString()
    };

  }

}
function updateStudent(student){

  try{

    const sheet = schoolBook69_().getSheetByName("بيانات");
    const FIRST_ROW = 8;

    const lastRow = sheet.getLastRow();

    const seats = sheet
      .getRange(FIRST_ROW,1,lastRow - FIRST_ROW + 1,1)
      .getValues()
      .flat();

    const oldSeat = String(student.oldSeat).trim();

    let rowIndex = -1;

    for(let i=0;i<seats.length;i++){
      if(String(seats[i]).trim() === oldSeat){
        rowIndex = FIRST_ROW + i;
        break;
      }
    }

    if(rowIndex === -1){
      return {
        success:false,
        error:"لم يتم العثور على الطالبة"
      };
    }

    if(student.religion!==undefined)religionCellV6_(sheet,rowIndex,student.religion);
    sheet.getRange(rowIndex,1,1,6).setValues([[
      student.seat,
      student.name,
      student.className,
      student.code,
      student.lang,
      student.section
    ]]);

    return {
      success:true,
      message:"تم تعديل بيانات الطالبة"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}

function deleteStudent(data){

  try{

    const sheet = schoolBook69_().getSheetByName("بيانات");
    const FIRST_ROW = 8;

    const lastRow = sheet.getLastRow();

    const seats = sheet
      .getRange(FIRST_ROW,1,lastRow - FIRST_ROW + 1,1)
      .getValues()
      .flat();

    const seat = String(data.seat).trim();

    let rowIndex = -1;

    for(let i=0;i<seats.length;i++){
      if(String(seats[i]).trim() === seat){
        rowIndex = FIRST_ROW + i;
        break;
      }
    }

    if(rowIndex === -1){
      return {
        success:false,
        error:"لم يتم العثور على الطالبة"
      };
    }

    // حذف بيانات الطالبة فقط من A:F بدون حذف الصف بالكامل حتى لا تتأثر بيانات المعلمين أو الجلسات
    religionCellV6_(sheet,rowIndex,"");
    sheet.getRange(rowIndex,1,1,6).clearContent();

    return {
      success:true,
      message:"تم حذف الطالبة"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getStudentMonthlyAbsence(data){

  const sheet = schoolBook69_().getSheetByName("Sheet1");

  const START_ROW = 8;
  const HEADER_ROW = 7;
  const START_COL = 5;

  const keyword = String(data.keyword || "").trim().toLowerCase();
  const month = String(data.month || "").trim();

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  const headers = sheet
    .getRange(HEADER_ROW,START_COL,1,lastCol-START_COL+1)
    .getDisplayValues()[0];

  const rows = sheet
    .getRange(START_ROW,1,lastRow-START_ROW+1,lastCol)
    .getDisplayValues();

  const result = [];

  for(let i=0;i<rows.length;i++){

    const row = rows[i];

    const seat = String(row[0]).trim();
    const name = String(row[1]).trim();
    const className = String(row[2]).trim();

    if(
      !seat.includes(keyword) &&
      !name.toLowerCase().includes(keyword)
    ){
      continue;
    }

    const days = {};
    let total = 0;

    for(let c=0;c<headers.length;c++){

      const header = String(headers[c]).trim();

      if(!header.includes(month)){
        continue;
      }

      const value = String(row[START_COL - 1 + c]).trim();

      if(value === "غ"){

        const dateOnly = header.split(" - ")[0];

        if(!days[dateOnly]){
          days[dateOnly] = 0;
          total++;
        }

        days[dateOnly]++;

      }

    }

    result.push({
      seat:seat,
      name:name,
      className:className,
      totalAbsence:total,
      details:Object.keys(days).map(d=>({
        date:d,
        sessions:days[d]
      }))
    });

  }

  return result;

}
function getTeachersStats(){

  const ss = schoolBook69_();

  const dataSheet =
    ss.getSheetByName("بيانات");

  const absenceSheet =
    ss.getSheetByName("Sheet1");

  const FIRST_ROW = 8;

  const today =
    Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "yyyy-MM-dd"
    );

  const teachersValues =
    dataSheet
      .getRange(
        FIRST_ROW,
        7,
        dataSheet.getLastRow() - FIRST_ROW + 1,
        1
      )
      .getDisplayValues()
      .flat();

  const teachers =
    [...new Set(
      teachersValues
        .map(t => String(t || "").trim())
        .filter(Boolean)
    )];

  const stats = {};

  teachers.forEach(t=>{
    stats[t] = {
      name:t,
      totalSessions:0,
      sessions:[]
    };
  });

  const comments =
    absenceSheet
      .getDataRange()
      .getNotes();

  for(let r=0;r<comments.length;r++){

    for(let c=0;c<comments[r].length;c++){

      const comment =
        String(comments[r][c] || "");

      if(!comment){
        continue;
      }

      /*
       * مهم:
       * يتم عرض جلسات تاريخ اليوم فقط.
       * تعليق الخلية عند الحفظ يكون بهذا الشكل:
       * المعلم: ...
       * التاريخ: yyyy-MM-dd
       * الجلسة: ...
       */
      if(comment.indexOf("التاريخ: " + today) === -1){
        continue;
      }

      for(const teacher of teachers){

        if(comment.includes(teacher)){

          let sessionName =
            "جلسة غير محددة";

          const sessionMatch =
            comment.match(/الجلسة:\s*(.*)/);

          if(sessionMatch && sessionMatch[1]){
            sessionName =
              sessionMatch[1].trim();
          }

          if(
            stats[teacher].sessions.indexOf(sessionName) === -1
          ){
            stats[teacher].sessions.push(sessionName);
          }

        }

      }

    }

  }

  for(const teacher in stats){

    stats[teacher].totalSessions =
      stats[teacher].sessions.length;

  }

  return Object.values(stats);

}

function addTeacher(data){

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("بيانات");

    const FIRST_ROW = 8;
    const TEACHER_COL = 7;

    const teacherName =
      String(data.name || "").trim();

    if(!teacherName){
      return {
        success:false,
        error:"اسم المعلم مطلوب"
      };
    }

    const lastRow = sheet.getLastRow();

    const values =
      sheet
      .getRange(
        FIRST_ROW,
        TEACHER_COL,
        lastRow - FIRST_ROW + 1,
        1
      )
      .getDisplayValues()
      .flat()
      .map(x=>String(x || "").trim());

    if(values.includes(teacherName)){
      return {
        success:false,
        error:"المعلم موجود بالفعل"
      };
    }

    let targetRow = lastRow + 1;

    for(let i=0;i<values.length;i++){
      if(values[i] === ""){
        targetRow = FIRST_ROW + i;
        break;
      }
    }

    sheet
      .getRange(targetRow,TEACHER_COL)
      .setValue(teacherName);

    return {
      success:true,
      message:"تم إضافة المعلم"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}

function deleteTeacher(data){

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("بيانات");

    const FIRST_ROW = 8;
    const TEACHER_COL = 7;

    const teacherName =
      String(data.name || "").trim();

    if(!teacherName){
      return {
        success:false,
        error:"اسم المعلم مطلوب"
      };
    }

    const lastRow = sheet.getLastRow();

    const values =
      sheet
      .getRange(
        FIRST_ROW,
        TEACHER_COL,
        lastRow - FIRST_ROW + 1,
        1
      )
      .getDisplayValues()
      .flat();

    for(let i=0;i<values.length;i++){

      if(String(values[i] || "").trim() === teacherName){

        sheet
          .getRange(FIRST_ROW + i,TEACHER_COL)
          .clearContent();

        return {
          success:true,
          message:"تم حذف المعلم"
        };

      }

    }

    return {
      success:false,
      error:"لم يتم العثور على المعلم"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getDailyReport(data){
  const sheet = schoolBook69_().getSheetByName("Sheet1");
  if(!sheet) throw new Error('لم يتم العثور على ورقة Sheet1');

  const START_ROW = 8;
  const HEADER_ROW = 7;
  const START_COL = 5; // E
  const selectedDate = String(data.date || "").trim();
  const selectedClass = String(data.className || "all").trim();
  const lastRow = sheet.getLastRow();
  const lastCol = Math.min(sheet.getLastColumn(), 11); // E:K فقط
  if(lastRow < START_ROW || lastCol < START_COL) return [];

  const headers = sheet.getRange(HEADER_ROW, START_COL, 1, lastCol - START_COL + 1).getDisplayValues()[0];
  const rows = sheet.getRange(START_ROW, 1, lastRow - START_ROW + 1, lastCol).getDisplayValues();

  function normalizeDate(value){
    value = String(value || "").trim();
    if(value.indexOf(" - ") !== -1) value = value.split(" - ")[0].trim();
    let m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if(m) return m[3] + "-" + m[2].padStart(2,"0") + "-" + m[1].padStart(2,"0");
    m = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if(m) return m[1] + "-" + m[2].padStart(2,"0") + "-" + m[3].padStart(2,"0");
    return value;
  }
  function normalizeStatus(value){
    value = String(value || "").trim();
    if(value === "غ" || value.includes("غائب")) return "غ";
    if(value === "ح" || value.includes("حاضر")) return "ح";
    if(value === "مرضي" || value === "مرضى" || value.includes("مرضي") || value.includes("مرضى")) return "مرضي";
    return "";
  }

  const targetDate = normalizeDate(selectedDate);
  const todayV6=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
  if(targetDate!==todayV6&&schoolBook69_().getSheetByName("حفظ الغياب اليومي")){
    const past=historicalSessions_({from:targetDate,to:targetDate,className:selectedClass});
    if(past.rows.length){
      const groups=new Map(),absences=[];
      past.rows.forEach(r=>{
        const cl=r.className;
        if(!groups.has(cl))groups.set(cl,{className:cl,date:targetDate,classRegistered:0,classPresent:0,classAbsent:0,names:[]});
        const g=groups.get(cl),status=dayStatus_(r.sessions);
        g.classRegistered++;
        if(status==="ح")g.classPresent++;
        if(status==="غ"){g.classAbsent++;g.names.push(r.name);absences.push({...r,status});}
      });
      const summaries=Array.from(groups.values()).map(g=>({...g,absentNames:g.names.join("، ")}));
      return data.summary?summaries:absences.map(r=>({...groups.get(r.className),...r,absentNames:groups.get(r.className).names.join("، ")}));
    }
  }
  // جلسات الحضور الفعلية فقط: E, F, H, I, K. يتم تجاهل عمودي الاستراحة G وJ.
  const sessionIndexes = [];
  for(let c=0;c<headers.length;c++){
    const absoluteCol = START_COL + c;
    if([5,6,8,9,11].includes(absoluteCol) && normalizeDate(headers[c]) === targetDate) sessionIndexes.push(c);
  }
  if(!sessionIndexes.length) return [];

  const students = [];
  const classTotals = {};
  rows.forEach(row => {
    const seat = String(row[0] || "").trim();
    const name = String(row[1] || "").trim();
    const className = String(row[2] || "").trim();
    if(!seat || !name || !className) return;
    if(selectedClass !== "all" && className !== selectedClass) return;

    let latestStatus = "";
    let latestHeader = "";
    sessionIndexes.forEach(c => {
      const status = normalizeStatus(row[START_COL - 1 + c]);
      if(status){ latestStatus = status; latestHeader = headers[c]; }
    });
    latestStatus=dayStatus_(sessionIndexes.map(c=>normalizeStatus(row[4+c])));
    if(!classTotals[className]) classTotals[className] = { registered:0, present:0, absent:0, sick:0, absentNames:[] };
    classTotals[className].registered++;
    if(latestStatus === "ح") classTotals[className].present++;
    else if(latestStatus === "غ") { classTotals[className].absent++; classTotals[className].absentNames.push(name); }
    else if(latestStatus === "مرضي") classTotals[className].sick++;
    students.push({seat,name,className,status:latestStatus,date:targetDate,latestSession:latestHeader});
  });

  if(data.summary === true){
    return Object.keys(classTotals).sort().map(className => {
      const t = classTotals[className];
      return {className, classRegistered:t.registered, classPresent:t.present,
        classAbsent:t.absent, absentNames:t.absentNames.join("، "), date:targetDate};
    });
  }
  return students.filter(s => s.status === "غ").map(s => {
    const t = classTotals[s.className];
    return {
      seat:s.seat, name:s.name, className:s.className, status:"غ", date:targetDate,
      latestSession:s.latestSession,
      classRegistered:t.registered, classPresent:t.present, classAbsent:t.absent,
      absentNames:t.absentNames.join("، ")
    };
  });
}

function getMonthlyReport(data){

  const sheet = schoolBook69_().getSheetByName("حصر الغياب");
  if(!sheet) throw new Error('لم يتم العثور على ورقة حصر الغياب');
  const START_ROW = 8;
  const HEADER_ROW = 7;
  const START_COL = 5;
  const month = String(data.month || "").trim().padStart(2,"0");
  const selectedClass = String(data.className || "all").trim();
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if(lastRow < START_ROW || lastCol < START_COL) return [];

  const headers = sheet.getRange(HEADER_ROW, START_COL, 1, lastCol - START_COL + 1).getDisplayValues()[0];
  const rows = sheet.getRange(START_ROW, 1, lastRow - START_ROW + 1, lastCol).getDisplayValues();

  function getHeaderDate(header){
    header = String(header || "").trim();
    if(!header) return "";
    if(header.indexOf(" - ") !== -1) header = header.split(" - ")[0].trim();
    const match1 = header.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    const match2 = header.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if(match1) return match1[1] + "-" + String(match1[2]).padStart(2,"0") + "-" + String(match1[3]).padStart(2,"0");
    if(match2) return match2[3] + "-" + String(match2[2]).padStart(2,"0") + "-" + String(match2[1]).padStart(2,"0");
    return "";
  }

  overlayV6_(headers,rows,getHeaderDate,month);
  const result = [];
  for(let i=0;i<rows.length;i++){
    const row = rows[i];
    const seat = String(row[0] || "").trim();
    const name = String(row[1] || "").trim();
    const className = String(row[2] || "").trim();
    if(!seat || !name) continue;
    if(selectedClass !== "all" && className !== selectedClass) continue;

    const dayStatuses = {};
    for(let c=0;c<headers.length;c++){
      const header = String(headers[c] || "").trim();
      const dateOnly = getHeaderDate(header);
      if(!dateOnly || dateOnly.split("-")[1] !== month) continue;
      const value = String(row[START_COL - 1 + c] || "").trim();
      let status = "";
      if(value === "غ" || value.includes("غائب")) status = "غ";
      else if(value === "مرضي" || value === "مرضى" || value.includes("مرضي") || value.includes("مرضى")) status = "مرضي";
      if(!status) continue;
      if(!dayStatuses[dateOnly]) dayStatuses[dateOnly] = {date:dateOnly, absent:false, sick:false, sessions:[]};
      if(status === "غ") dayStatuses[dateOnly].absent = true;
      if(status === "مرضي") dayStatuses[dateOnly].sick = true;
      dayStatuses[dateOnly].sessions.push({header:header,status:status});
    }

    const days = Object.keys(dayStatuses).sort().map(d=>dayStatuses[d]);
    if(days.length){
      const totalAbsence = days.filter(d=>d.absent).length;
      const totalSick = days.filter(d=>d.sick).length;
      const statusDetails = days.map(d=>{
        const dailyStatus = d.absent && d.sick ? "غ / مرضي" : d.sick ? "مرضي" : "غ";
        return d.date + " (" + dailyStatus + ")";
      }).join(" - ");
      result.push({
        seat, name, className,
        totalAbsence,
        totalSick,
        totalDays:days.length,
        dates:days.map(d=>d.date),
        statusDetails,
        details:days
      });
    }
  }
  return result;
}

function getAbsenceClasses(){

  const sheet =
    schoolBook69_()
    .getSheetByName("حصر الغياب");

  const START_ROW = 8;

  const lastRow =
    sheet.getLastRow();

  const values =
    sheet
    .getRange(
      START_ROW,
      3,
      lastRow - START_ROW + 1,
      1
    )
    .getDisplayValues()
    .flat();

  return [
    ...new Set(
      values
        .map(x => String(x || "").trim())
        .filter(Boolean)
    )
  ];

}
function getUsers(){

  const sheet = schoolBook69_().getSheetByName("Users");
  const values = sheet.getDataRange().getDisplayValues();
  const result = [];

  for(let i=1;i<values.length;i++){
    if(values[i][0]){
      result.push({
        username:values[i][0],
        password:values[i][1],
        role:values[i][2]
      });
    }
  }

  return result;
}

function addUser(data){

  const sheet = schoolBook69_().getSheetByName("Users");

  const username = String(data.username || "").trim();
  const password = String(data.password || "").trim();
  const role = String(data.role || "").trim();

  if(!username || !password || !role){
    return {success:false,error:"كل البيانات مطلوبة"};
  }

  const values = sheet.getDataRange().getDisplayValues();

  for(let i=1;i<values.length;i++){
    if(String(values[i][0]).trim() === username){
      return {success:false,error:"المستخدم موجود بالفعل"};
    }
  }

  sheet.appendRow([username,password,role]);

  return {success:true,message:"تم إضافة المستخدم"};
}

function updateUser(data){

  const sheet = schoolBook69_().getSheetByName("Users");

  const oldUsername = String(data.oldUsername || "").trim();
  const username = String(data.username || "").trim();
  const password = String(data.password || "").trim();
  const role = String(data.role || "").trim();

  const values = sheet.getDataRange().getDisplayValues();

  for(let i=1;i<values.length;i++){

    if(String(values[i][0]).trim() === oldUsername){

      sheet.getRange(i+1,1,1,3).setValues([[
        username,
        password,
        role
      ]]);

      return {success:true,message:"تم تعديل المستخدم"};
    }
  }

  return {success:false,error:"لم يتم العثور على المستخدم"};
}

function deleteUser(data){

  const sheet = schoolBook69_().getSheetByName("Users");

  const username = String(data.username || "").trim();
  const values = sheet.getDataRange().getDisplayValues();

  for(let i=1;i<values.length;i++){

    if(String(values[i][0]).trim() === username){
      sheet.deleteRow(i+1);
      return {success:true,message:"تم حذف المستخدم"};
    }
  }

  return {success:false,error:"لم يتم العثور على المستخدم"};
}
function addStudent(data){

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("بيانات");

    const FIRST_ROW = 8;

    const seat =
      String(data.seat || "").trim();

    const name =
      String(data.name || "").trim();

    const className =
      String(data.className || "").trim();

    const code =
      String(data.code || "").trim();

    const lang =
      String(data.lang || "").trim();

    const section =
      String(data.section || "").trim();

    if(!seat || !name || !className){
      return {
        success:false,
        error:"رقم الجلوس والاسم والفصل مطلوبة"
      };
    }

    const lastRow =
      sheet.getLastRow();

    const seats =
      sheet
      .getRange(
        FIRST_ROW,
        1,
        lastRow - FIRST_ROW + 1,
        1
      )
      .getDisplayValues()
      .flat()
      .map(x=>String(x || "").trim());

    if(seats.includes(seat)){
      return {
        success:false,
        error:"رقم الجلوس موجود بالفعل"
      };
    }

    let targetRow =
      lastRow + 1;

    for(let i=0;i<seats.length;i++){
      if(seats[i] === ""){
        targetRow = FIRST_ROW + i;
        break;
      }
    }

    if(data.religion!==undefined)religionCellV6_(sheet,targetRow,data.religion);
    sheet
      .getRange(targetRow,1,1,6)
      .setValues([[
        seat,
        name,
        className,
        code,
        lang,
        section
      ]]);

    return {
      success:true,
      message:"تم إضافة الطالبة"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getBackupData(){

  const ss = schoolBook69_();

  function readSheet(name){

    const sheet = ss.getSheetByName(name);

    if(!sheet){
      return [];
    }

    return sheet.getDataRange().getDisplayValues();

  }

  return {
    students:readSheet("بيانات"),
    absence:readSheet("حصر الغياب"),
    users:readSheet("Users"),
    sheet1:readSheet("Sheet1")
  };

}
function getSettings(){

  try{

    const ss = schoolBook69_();

    let sheet = ss.getSheetByName("Settings");

    if(!sheet){
      sheet = ss.insertSheet("Settings");
      sheet.getRange(1,1,1,2).setValues([["key","value"]]);
    }

    const lastRow = sheet.getLastRow();

    if(lastRow < 2){
      return {};
    }

    const values = sheet
      .getRange(2,1,lastRow - 1,2)
      .getDisplayValues();

    const settings = {};

    values.forEach(function(row){

      const key = String(row[0] || "").trim();
      const value = String(row[1] || "").trim();

      if(key){
        settings[key] = value;
      }

    });

    return settings;

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}

function saveSettings(data){

  try{

    const ss =
      schoolBook69_();

    // ورقة الإعدادات
    let settingsSheet =
      ss.getSheetByName("Settings");

    if(!settingsSheet){

      settingsSheet =
        ss.insertSheet("Settings");

    }

    const schoolName =
      String(data.schoolName || "").trim();

    const schoolYear =
      String(data.schoolYear || "").trim();

    const term =
      String(data.term || "").trim();

    const startDate =
      String(data.startDate || "").trim();

    // حفظ الإعدادات
    const rows = [
      ["key","value"],
      ["schoolName",schoolName],
      ["schoolYear",schoolYear],
      ["term",term],
      ["startDate",startDate]
    ];

    settingsSheet.clearContents();

    settingsSheet
      .getRange(
        1,
        1,
        rows.length,
        2
      )
      .setValues(rows);


    // =====================================
    // استخراج أول سنة من العام الدراسي
    // =====================================

    const yearMatch =
      schoolYear.match(/\d{4}/);

    if(!yearMatch){

      throw new Error(
        "لم يتم العثور على سنة صحيحة في العام الدراسي: " +
        schoolYear
      );

    }

    const firstYear =
      yearMatch[0];


    // =====================================
    // البحث عن ورقة حصر الغياب
    // =====================================

    const allSheets =
      ss.getSheets();

    let absenceSheet = null;

    for(
      let i = 0;
      i < allSheets.length;
      i++
    ){

      const currentName =
        String(
          allSheets[i].getName()
        )
        .replace(/\s+/g," ")
        .trim();

      if(
        currentName ===
        "حصر الغياب"
      ){

        absenceSheet =
          allSheets[i];

        break;

      }

    }


    if(!absenceSheet){

      const sheetNames =
        allSheets
          .map(
            sheet =>
              "[" +
              sheet.getName() +
              "]"
          )
          .join("، ");

      throw new Error(
        "لم يتم العثور على ورقة حصر الغياب. " +
        "الأوراق الموجودة هي: " +
        sheetNames
      );

    }


    // =====================================
    // تحديث الخلية A3
    // =====================================

    absenceSheet
      .getRange("A3")
      .setValue(firstYear);

    SpreadsheetApp.flush();


    // قراءة القيمة للتأكد
    const savedYear =
      String(
        absenceSheet
          .getRange("A3")
          .getDisplayValue()
      )
      .trim();


    return {

      success:true,

      message:
        "تم حفظ الإعدادات وتحديث A3 إلى " +
        savedYear,

      updatedYear:
        savedYear

    };

  }catch(error){

    console.error(
      "saveSettings error:",
      error
    );

    return {

      success:false,

      error:
        error.toString()

    };

  }

}
function getActiveSession(){

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("بيانات");

    const values =
      sheet
      .getRange("I7:O8")
      .getDisplayValues();

    const sessions = values[0];
    const times = values[1];

    const now = new Date();

    const clock=Utilities.formatDate(now,Session.getScriptTimeZone(),"HH:mm").split(":");
    const currentMinutes=Number(clock[0])*60+Number(clock[1]);

    function parseSingleTime(text){

      text =
        String(text || "")
        .trim()
        .replace("ص","AM")
        .replace("م","PM");

      const match =
        text.match(/(\d{1,2})\s*:\s*(\d{1,2})/);

      if(!match){
        return null;
      }

      let h = Number(match[1]);
      const m = Number(match[2]);

      /*
        لأن الجدول عندك صباحي/ظهري بدون AM/PM:
        7:45 = صباحًا
        1:35 = بعد الظهر
      */
      if(/PM/i.test(text)&&h<12)h+=12;
      else if(/AM/i.test(text)&&h===12)h=0;
      else if(!/AM/i.test(text)&&h >= 1 && h <= 6){
        h += 12;
      }

      return h * 60 + m;

    }

    function parseRange(text){

      const parts =
        String(text || "")
        .split(/[-–—]/);

      if(parts.length < 2){
        return null;
      }

      const start =
        parseSingleTime(parts[0]);

      const end =
        parseSingleTime(parts[1]);

      if(start === null || end === null){
        return null;
      }

      return {
        start:Math.min(start,end),
        end:Math.max(start,end)
      };

    }

    for(let i=0;i<sessions.length;i++){

      const sessionName =
        String(sessions[i] || "").trim();

      const timeText =
        String(times[i] || "").trim();

      const range =
        parseRange(timeText);

      if(!sessionName || !range){
        continue;
      }

      if(
        currentMinutes >= range.start &&
        currentMinutes < range.end
      ){
        const sessionMatch = sessionName.match(/Session\s*([1-5])/i);
        if(!sessionMatch){
          // Active timetable cell is a Break or another non-session period.
          continue;
        }
        return {
          success:true,
          session:{
            id:Number(sessionMatch[1]),
            name:sessionName,
            time:timeText
          }
        };

      }

    }

    return {
      success:false,
      error:
        "لا توجد Session نشطة الآن - الوقت الحالي: " +
        Utilities.formatDate(
          now,
          Session.getScriptTimeZone(),
          "hh:mm a"
        )
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getTodayAbsenceSummaryV2(){

  try{

    const sheet = schoolBook69_().getSheetByName("Sheet1");

    const START_ROW = 8;
    const HEADER_ROW = 7;
    const START_COL = 5; // E

    const today = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "yyyy-MM-dd"
    );

    const lastRow = sheet.getLastRow();
    // Attendance physically lives only in A:K. Never scan the hundreds of formatted columns to the right.
    const lastCol = 11;

    if(lastRow < START_ROW) return [];

    const headers = sheet
      .getRange(HEADER_ROW,START_COL,1,lastCol - START_COL + 1)
      .getDisplayValues()[0];

    const rows = sheet
      .getRange(START_ROW,1,lastRow - START_ROW + 1,lastCol)
      .getDisplayValues();

    const todayCols = [];

    for(let c=0;c<headers.length;c++){

      const header = String(headers[c] || "").trim();

      if(header.indexOf(today) !== -1){
        todayCols.push(c);
      }

    }

    const summary = {};
    const countedAbsentStudents = {};

    for(let r=0;r<rows.length;r++){

      const row = rows[r];

      const seat = String(row[0] || "").trim();
      const className = String(row[2] || "").trim();

      if(!seat || !className){
        continue;
      }

      let hasAbsence=0;

      for(let i=0;i<todayCols.length;i++){

        const c = todayCols[i];

        const value = String(row[START_COL - 1 + c] || "")
          .replace(/\s/g,"")
          .trim();

        if(value.indexOf("غ") !== -1){
          hasAbsence++;

        }

      }

      if(hasAbsence>=limit_()){

        const uniqueKey =
          className + "_" + seat + "_" + today;

        if(!countedAbsentStudents[uniqueKey]){

          countedAbsentStudents[uniqueKey] = true;

          summary[className] =
            (summary[className] || 0) + 1;

        }

      }

    }

    return Object.keys(summary).map(function(cls){
      return {
        className:cls,
        count:summary[cls]
      };
    });

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function debugTodayAbsenceSummary(){

  const result = getTodayAbsenceSummaryV2();

  Logger.log(JSON.stringify(result));

  const sheet = schoolBook69_().getSheetByName("Sheet1");

  const headers =
    sheet.getRange("E7:K7").getDisplayValues()[0];

  const rows =
    sheet.getRange("A8:K15").getDisplayValues();

  Logger.log("HEADERS: " + JSON.stringify(headers));
  Logger.log("ROWS: " + JSON.stringify(rows));

}
function getDashboardLiveData(){

  try{

    const ss = schoolBook69_();
    const sheet = ss.getSheetByName("Sheet1");

    const START_ROW = 8;
    const HEADER_ROW = 7;
    const START_COL = 5;

    const today =
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "yyyy-MM-dd"
      );

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    const headers =
      sheet.getRange(
        HEADER_ROW,
        START_COL,
        1,
        lastCol - START_COL + 1
      ).getDisplayValues()[0];

    const rows =
      sheet.getRange(
        START_ROW,
        1,
        lastRow - START_ROW + 1,
        lastCol
      ).getDisplayValues();

    const todayCols = [];

    headers.forEach((h,index)=>{
      const header = String(h || "").trim();
      if(header.includes(today)){
        todayCols.push(index);
      }
    });

    const allClassesSet = {};
    const registeredSet = {};
    const absenceMap = {};
    const countedAbsentStudents = {};

    rows.forEach(row=>{

      const seat = String(row[0] || "").trim();
      const className = String(row[2] || "").trim();

      if(!seat || !className){
        return;
      }

      allClassesSet[className] = true;

      let rowRegistered = false;
      let rowAbsent = 0;

      todayCols.forEach(c=>{

        const value =
          String(row[START_COL - 1 + c] || "")
          .replace(/\s/g,"")
          .trim();

        if(value.includes("ح") || value.includes("غ") || value.includes("مرضي")){
          rowRegistered = true;
        }

        if(value.includes("غ")){
          rowAbsent++;
        }

      });

      if(rowRegistered){
        registeredSet[className] = true;
      }

      if(rowAbsent>=limit_()){

        const uniqueKey =
          className + "_" + seat + "_" + today;

        if(!countedAbsentStudents[uniqueKey]){

          countedAbsentStudents[uniqueKey] = true;

          absenceMap[className] =
            (absenceMap[className] || 0) + 1;

        }

      }

    });

    const allClasses =
      Object.keys(allClassesSet).sort();

    const registeredClasses =
      Object.keys(registeredSet).sort();

    const notRegistered =
      allClasses
        .filter(cls=>!registeredSet[cls])
        .sort();

    const summary =
      Object.keys(absenceMap)
        .sort()
        .map(cls=>({
          className:cls,
          count:absenceMap[cls]
        }));

    let totalAbsence = 0;
    let topClass = "-";
    let topCount = 0;
    let minClass = "-";
    let minCount = null;

    summary.forEach(item=>{

      const count = Number(item.count || 0);

      totalAbsence += count;

      if(count > topCount){
        topClass = item.className;
        topCount = count;
      }

      if(minCount === null || count < minCount){
        minClass = item.className;
        minCount = count;
      }

    });

    const chartData =
      allClasses.map(cls=>({
        className:cls,
        absence:absenceMap[cls] || 0
      }));

    const active = getActiveSession();

    return {
      success:true,
      totalAbsence:totalAbsence,
      topClass:topClass,
      topCount:topCount,
      minClass:minClass,
      minCount:minCount === null ? 0 : minCount,
      allClasses:allClasses,
      registeredClasses:registeredClasses,
      notRegistered:notRegistered,
      summary:summary,
      chartData:chartData,
      activeSession:active && active.success ? active.session : null
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getMonitorData(){

  try{

    const ss = schoolBook69_();
    const sheet = ss.getSheetByName("Sheet1");

    const START_ROW = 8;
    const HEADER_ROW = 7;
    const START_COL = 5;

    const today =
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "yyyy-MM-dd"
      );

    const active =
      getActiveSession();

    const activeSession =
      active && active.success
        ? active.session
        : null;

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    const headers = lastCol >= START_COL
      ? sheet.getRange(HEADER_ROW, START_COL, 1, lastCol - START_COL + 1).getDisplayValues()[0]
      : [];

    const rows = lastRow >= START_ROW && lastCol >= 3
      ? sheet.getRange(START_ROW, 1, lastRow - START_ROW + 1, lastCol).getDisplayValues()
      : [];

    const todayCols = [];

    headers.forEach((h,index)=>{

      const header = String(h || "").trim();

      if(header.includes(today)){
        todayCols.push({
          index:index,
          header:header
        });
      }

    });

    const classMap = {};

    rows.forEach(row=>{

      const className = String(row[2] || "").trim();

      if(!className){
        return;
      }

      if(!classMap[className]){
        classMap[className] = {
          className:className,
          registered:false,
          absentCount:0,
          presentCount:0,
          lastSession:"",
          lastColumn:"",
          alertText:""
        };
      }

      let rowAbsent = 0;
      let rowPresent = false;

      todayCols.forEach(col=>{

        const value =
          String(row[START_COL - 1 + col.index] || "")
          .replace(/\s/g,"")
          .trim();

        if(value.includes("ح") || value.includes("غ") || value.includes("مرضي")){

          classMap[className].registered = true;
          classMap[className].lastColumn = col.header;

          const parts = col.header.split(" - ");

          classMap[className].lastSession =
            parts.length > 1 ? parts[1] : col.header;

        }

        if(value.includes("غ")){
          rowAbsent++;
        }

        if(value.includes("ح")){
          rowPresent = true;
        }

      });

      if(rowAbsent>=limit_()){
        classMap[className].absentCount++;
      }

      if((rowPresent||rowAbsent) && rowAbsent<limit_()){
        classMap[className].presentCount++;
      }

    });

    const result =
      Object.keys(classMap)
      .sort()
      .map(cls=>{

        const item = classMap[cls];

        item.alertText =
          "تنبيه: برجاء تسجيل غياب فصل " +
          item.className +
          (
            activeSession
              ? " في " + activeSession.name
              : ""
          );

        return item;

      });

    return {
      success:true,
      date:today,
      activeSession:activeSession,
      rows:result,
      registered:result.filter(x=>x.registered),
      notRegistered:result.filter(x=>!x.registered)
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getParentPhones(){

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("حصر الغياب");

    const START_ROW = 8;

    const SEAT_COL = 1;   // A
    const PHONE_COL = 296; // KJ

    const lastRow = sheet.getLastRow();

    const seats =
      sheet
      .getRange(
        START_ROW,
        SEAT_COL,
        lastRow - START_ROW + 1,
        1
      )
      .getDisplayValues();

    const phones =
      sheet
      .getRange(
        START_ROW,
        PHONE_COL,
        lastRow - START_ROW + 1,
        1
      )
      .getDisplayValues();

    const result = {};

    for(let i=0;i<seats.length;i++){

      const seat =
        String(seats[i][0] || "")
        .trim();

      const phone =
        String(phones[i][0] || "")
        .replace(/\s/g,"")
        .replace(/-/g,"")
        .trim();

      if(seat && phone){

        result[seat] = phone;

      }

    }

    return {
      success:true,
      phones:result
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getStudentMonthAttendanceEdit(data){
  try{
    const seat = String(data.seat || "").trim();
    const className = String(data.className || "").trim();
    const monthNumber = Number(String(data.month == null ? "" : data.month).trim());
    const yearNumber = Number(String(data.year == null ? "" : data.year).trim());
    const month = Number.isInteger(monthNumber) ? String(monthNumber).padStart(2,"0") : "";
    const year = Number.isInteger(yearNumber) && yearNumber >= 2000 && yearNumber <= 2100 ? String(yearNumber) : "";
    if(!seat) throw new Error("رقم الجلوس غير موجود");
    if(!className) throw new Error("الفصل غير موجود");
    if(!year || monthNumber<1||monthNumber>12||!month) throw new Error("الشهر أو السنة غير صحيحين: month="+String(data.month)+", year="+String(data.year));

    const sheet = schoolBook69_().getSheetByName("حصر الغياب");
    if(!sheet) throw new Error("لم يتم العثور على صفحة حصر الغياب");

    const archive=archiveEditorV6_(data,year+'-'+month+'-01',year+'-'+month+'-31');
    if(archive)return {...archive,year,month};
    // Use the same safe student lookup as the working single-date editor.
    const student = attendanceStudentRow_(sheet, seat, className);

    // Read only the header row and this student's row once.
    const lastCol = sheet.getLastColumn();
    if(lastCol < 5) return {success:true,records:[],student:student,month:month,year:year};
    const headers = sheet.getRange(7,1,1,lastCol).getDisplayValues()[0];
    const rowValues = sheet.getRange(student.rowIndex,1,1,lastCol).getDisplayValues()[0];
    const records=[];
    let previous="";

    headers.forEach(function(value,i){
      if(i < 4) return;
      const raw=String(value||"").trim();
      if(raw) previous=raw;
      const header=raw||previous;
      if(!header) return;
      const iso=header.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
      const dmy=header.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      let fy="",fm="",fd="";
      if(iso){fy=iso[1];fm=String(iso[2]).padStart(2,"0");fd=String(iso[3]).padStart(2,"0");}
      else if(dmy){fy=dmy[3];fm=String(dmy[2]).padStart(2,"0");fd=String(dmy[1]).padStart(2,"0");}
      else return;
      if(fy!==year || fm!==month) return;
      const sessionName = header.replace(/.*?(?:جلسة|Session)\s*/i,"Session ") || header;
      records.push({rowIndex:student.rowIndex,colIndex:i+1,date:fy+"-"+fm+"-"+fd,sessionName:sessionName,status:String(rowValues[i]||"").trim()});
    });

    return {success:true,records:records,student:student,month:month,year:year,build:"MONTH_EDIT_V6_2"};
  }catch(error){
    return {success:false,error:String(error && error.message ? error.message : error),build:"MONTH_EDIT_V6_2"};
  }
}

function updateStudentMonthAttendance(data){
  if((data.records||[]).some(x=>x.archive))return saveEditorV6_(data);

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("حصر الغياب");

    if(!sheet){
      return {
        success:false,
        error:"لم يتم العثور على صفحة حصر الغياب"
      };
    }

    const auditSheet =
      getAuditSheet();

    const records =
      Array.isArray(data.records)
        ? data.records
        : [];

    const userName =
      data.userName || "غير معروف";

    const studentName =
      data.studentName || "";

    records.forEach(item=>{

      const rowIndex =
        Number(item.rowIndex);

      const colIndex =
        Number(item.colIndex);

      const oldStatus =
        String(
          sheet
          .getRange(rowIndex,colIndex)
          .getDisplayValue() || ""
        ).trim();

      const newStatus =
        String(item.status || "").trim();

      if(oldStatus !== newStatus){

        sheet
          .getRange(rowIndex,colIndex)
          .setValue(newStatus);

        auditSheet.appendRow([
          new Date(),
          userName,
          item.seat || "",
          studentName,
          item.date || "",
          item.sessionName || "",
          oldStatus,
          newStatus,
          "تعديل غياب شهري من صفحة الطلاب"
        ]);

      }

    });

    return {
      success:true,
      message:"تم حفظ التعديلات وتسجيلها في سجل التعديلات"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getSiteStatus(){

  try{

    const ss = schoolBook69_();
    let sheet = ss.getSheetByName("Settings");

    if(!sheet){
      sheet = ss.insertSheet("Settings");
    }

    const manualClosed =
      String(sheet.getRange("B10").getValue() || "false") === "true";

    const manualMessage =
      String(sheet.getRange("B11").getValue() || "الموقع مغلق الآن للصيانة");

    const weekendData =
      getWeekendSettings();

    const weekends =
      weekendData && weekendData.success && Array.isArray(weekendData.weekends)
        ? weekendData.weekends
        : [];

    const todayName =
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "EEEE"
      );

    const isWeekend =
      weekends.includes(todayName);

    const message =
      isWeekend
        ? "الموقع متوقف اليوم بسبب العطلة الأسبوعية"
        : manualMessage;

    return {
      success:true,
      isClosed:manualClosed || isWeekend,
      manualClosed:manualClosed,
      isWeekend:isWeekend,
      todayName:todayName,
      weekends:weekends,
      message:message
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}


function saveSiteStatus(data){

  try{

    const ss = schoolBook69_();
    let sheet = ss.getSheetByName("Settings");

    if(!sheet){
      sheet = ss.insertSheet("Settings");
    }

    sheet.getRange("A10").setValue("siteClosed");
    sheet.getRange("B10").setValue(data.isClosed ? "true" : "false");

    sheet.getRange("A11").setValue("closedMessage");
    sheet.getRange("B11").setValue(data.message || "الموقع مغلق الآن للصيانة");

    return {
      success:true,
      message:"تم حفظ حالة الموقع"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}

function getWeekendSettings(){

  try{

    const ss = schoolBook69_();
    let sheet = ss.getSheetByName("Settings");

    if(!sheet){
      sheet = ss.insertSheet("Settings");
    }

    const raw =
      String(sheet.getRange("B12").getValue() || "[]");

    let weekends = [];

    try{
      weekends = JSON.parse(raw);
    }catch(e){
      weekends = [];
    }

    if(!Array.isArray(weekends)){
      weekends = [];
    }

    return {
      success:true,
      weekends:weekends
    };

  }catch(error){

    return {
      success:false,
      weekends:[],
      error:error.toString()
    };

  }

}


function saveWeekendSettings(data){

  try{

    const ss = schoolBook69_();
    let sheet = ss.getSheetByName("Settings");

    if(!sheet){
      sheet = ss.insertSheet("Settings");
    }

    const weekends =
      Array.isArray(data.weekends)
        ? data.weekends
        : [];

    sheet.getRange("A12").setValue("weekendDays");
    sheet.getRange("B12").setValue(JSON.stringify(weekends));

    return {
      success:true,
      message:"تم حفظ أيام العطلات"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}


function getAuditSheet(){

  const ss = schoolBook69_();

  let sheet =
    ss.getSheetByName("سجل التعديلات");

  if(!sheet){

    sheet = ss.insertSheet("سجل التعديلات");

    sheet.appendRow([
      "وقت التعديل",
      "المستخدم",
      "رقم الجلوس",
      "اسم الطالبة",
      "التاريخ",
      "Session",
      "الحالة القديمة",
      "الحالة الجديدة",
      "ملاحظات"
    ]);

  }

  return sheet;

}
function getAuditLog(){

  try{

    const sheet =
      schoolBook69_()
      .getSheetByName("سجل التعديلات");

    if(!sheet){
      return {
        success:true,
        records:[]
      };
    }

    const values = sheet.getDataRange().getDisplayValues();
    const rows = values.slice(1).reverse();

    const records = rows.map((r,index)=>({
      id:index,
      time:r[0],
      user:r[1],
      seat:r[2],
      studentName:r[3],
      date:r[4],
      session:r[5],
      oldStatus:r[6],
      newStatus:r[7],
      notes:r[8]
    }));

    return {
      success:true,
      records:records
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function clearAuditLog(data){

  try{

    const password =
      String(data.password || "").trim();

    if(password !== "111"){

      return {
        success:false,
        error:"الرقم السري غير صحيح"
      };

    }

    const sheet =
      schoolBook69_()
      .getSheetByName("سجل التعديلات");

    if(!sheet){

      return {
        success:false,
        error:"لم يتم العثور على صفحة سجل التعديلات"
      };

    }

    const lastRow =
      sheet.getLastRow();

    if(lastRow > 1){

      sheet.deleteRows(
        2,
        lastRow - 1
      );

    }

    return {
      success:true,
      message:"تم تفريغ سجل التعديلات"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
function getClassTodaySessionAttendanceEdit(data){

  try{

    const className =
      String(data.className || "").trim();

    if(!className){
      return {
        success:false,
        error:"لم يتم إرسال اسم الفصل"
      };
    }

    const sheet =
      schoolBook69_()
      .getSheetByName("Sheet1");

    if(!sheet){
      return {
        success:false,
        error:"لم يتم العثور على صفحة Sheet1"
      };
    }

    const HEADER_ROW = 7;
    const START_ROW = 8;

    const SEAT_COL = 1;
    const NAME_COL = 2;
    const CLASS_COL = 3;

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    const headers =
      sheet
      .getRange(HEADER_ROW,1,1,lastCol)
      .getDisplayValues()[0];

    const values =
      sheet
      .getRange(
        START_ROW,
        1,
        lastRow - START_ROW + 1,
        lastCol
      )
      .getDisplayValues();

    const today =
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone(),
        "yyyy-MM-dd"
      );

    const sessionColumns = [];

    let currentHeader = "";

    headers.forEach((h,index)=>{

      let header =
        String(h || "").trim();

      if(header){
        currentHeader = header;
      }else{
        header = currentHeader;
      }

      if(!header){
        return;
      }

      if(header.indexOf(today) === -1){
        return;
      }

      sessionColumns.push({
        colIndex:index + 1,
        header:header,
        sessionName:header.includes(" - ")
          ? header.split(" - ")[1]
          : header
      });

    });

    const students = [];

    values.forEach((row,rowIndex)=>{

      const rowClass =
        String(row[CLASS_COL - 1] || "").trim();

      if(rowClass !== className){
        return;
      }

      const seat =
        String(row[SEAT_COL - 1] || "").trim();

      const name =
        String(row[NAME_COL - 1] || "").trim();

      if(!seat || !name){
        return;
      }

      const sessions =
        sessionColumns.map((s)=>({
          rowIndex:START_ROW + rowIndex,
          colIndex:s.colIndex,
          sessionName:s.sessionName,
          status:String(row[s.colIndex - 1] || "").trim()
        }));

      students.push({
        id:students.length,
        seat:seat,
        name:name,
        className:rowClass,
        sessions:sessions
      });

    });

    return {
      success:true,
      today:today,
      sessionColumns:sessionColumns,
      students:students
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}


function updateClassSessionAttendanceEdit(data){
 const lock=LockService.getScriptLock();lock.waitLock(20000);
 try{
  const sh=schoolBook69_().getSheetByName("Sheet1"),today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
  const h=sh.getRange(7,1,1,11).getDisplayValues()[0],grid=sh.getRange(8,1,sh.getLastRow()-7,11);
  const v=grid.getDisplayValues(),f=grid.getFormulas(),batch=[],changes=[],audit=[];
  (data.records||[]).forEach(item=>{
    const i=+item.rowIndex-8,c=+item.colIndex,sid=[5,6,8,9,11].indexOf(c)+1;
    if(!sid||!v[i]||String(item.seat)!==v[i][0]||!h[c-1].includes(today))throw Error("تغيرت بيانات الفصل أو التاريخ، أعد التحميل");
    const old=v[i][c-1],status=String(item.status||'').trim();
    if(old===status)return;
    if(f[i][c-1])throw Error("خلية بها معادلة");
    changes.push({seat:item.seat,className:v[i][2],sessionId:sid,status});
    putV6_(batch,sh,i+8,c,status);
    audit.push([new Date(),data.userName,item.seat,v[i][1],today,'Session '+sid,old,status,'تعديل سشن ومزامنة الحصر']);
  });
  if(changes.length){syncV6_(batch,today,changes);commitV6_(batch);auditV6_(audit);}
  return {success:true,message:"تم حفظ تعديلات غياب السشنات"};
 }finally{lock.releaseLock();}
}
function auditV6_(rows){
 if(!rows.length)return;
 const sh=getAuditSheet();
 sh.getRange(sh.getLastRow()+1,1,rows.length,9).setValues(rows);
}
function mirrorV6_(batch,date,changes){
 if(date!==Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd"))return;
 const sh=schoolBook69_().getSheetByName("Sheet1"),map=lookupV6_(sh),headers=sh.getRange(7,1,1,11).getDisplayValues()[0];
 changes.forEach(x=>{
   const c=[0,5,6,8,9,11][x.sessionId],r=map.get(keyV6_(x.seat,x.className));
   if(!r||!headers[c-1].includes(date))return;
   if(sh.getRange(r,c).getFormula())throw Error('خلية بها دالة في Sheet1');
   putV6_(batch,sh,r,c,x.status);
 });
}
function archiveEditorV6_(data,from,to){
 const sh=schoolBook69_().getSheetByName('حفظ الغياب اليومي');
 if(!sh)return null;
 const cols=historyColumns_(sh,from,to,false);
 if(!cols.length)return null;
 const student=attendanceStudentRow_(sh,data.seat,data.className);
 const row=sh.getRange(student.rowIndex,1,1,sh.getLastColumn()).getDisplayValues()[0];
 const records=cols.map(c=>({archive:true,seat:student.seat,className:student.className,rowIndex:student.rowIndex,colIndex:c.col,date:c.date,sessionName:'Session '+c.session,sessionId:c.session,status:row[c.col-1],original:row[c.col-1]}));
 return {success:true,student,records,sessions:records,archive:true};
}
function saveEditorV6_(data){
 const lock=LockService.getScriptLock();lock.waitLock(20000);
 try{
  const records=data.records.filter(x=>x.status!==x.original);
  if(!records.length)return {success:true,updated:0,message:"لا توجد تغييرات"};
  const days=new Map(),batch=[],audit=[];
  records.forEach(x=>{
    const date=x.date||data.date;
    if(!/^20\d\d-\d\d-\d\d$/.test(date))throw Error('تاريخ غير صحيح');
    if(!days.has(date))days.set(date,[]);
    days.get(date).push({...x,seat:x.seat||data.seat,className:x.className||data.className});
  });
  days.forEach((items,date)=>{
    const p=periodV6_(date,date);
    items.forEach(x=>{
     const r=p.ar.get(keyV6_(x.seat,x.className)),col=p.days.get(date).find(c=>c.session===Number(x.sessionId));
     if(!r||!col||p.source.get(r,col.col)!==x.original)throw Error("تغيرت بيانات السشن، أعد التحميل");
     audit.push([new Date(),data.userName||'Admin',x.seat,data.studentName||'',date,'Session '+x.sessionId,x.original,x.status,'تعديل الشهر ومزامنة الحصر']);
    });
    syncV6_(batch,date,items);mirrorV6_(batch,date,items);
  });
  commitV6_(batch);auditV6_(audit);
  return {success:true,updated:records.length,message:"تم تحديث السشنات والحصر"};
 }finally{lock.releaseLock();}
}
function getAttendanceStudentsFast(data){
  const t0 = Date.now();
  try{
    data = data || {};
    const className = String(data.className || "").trim();
    const lang = String(data.lang || "all").trim();
    const section = String(data.section || "all").trim();
    if(!className) return {success:false,error:"اختر الفصل أولًا"};

    const ss = schoolBook69_();
    const dataSheet = ss.getSheetByName(DATA_SHEET);
    const attendanceSheet = ss.getSheetByName(ABSENCE_SHEET);
    if(!dataSheet) throw new Error("لم يتم العثور على ورقة " + DATA_SHEET);
    if(!attendanceSheet) throw new Error("لم يتم العثور على ورقة " + ABSENCE_SHEET);
    const cache = CacheService.getScriptCache();

    // Master roster: cache per class/filter. On a miss, locate the class in column C
    // server-side and read only the class block instead of the whole student sheet.
    const religion=data.religion||"all";
    const rosterKey = "attendance_roster_v61_"+(cache.get("v6profiles")||"0")+"_" + Utilities.base64EncodeWebSafe(className+"|"+lang+"|"+section+"|"+religion).slice(0,80);
    let roster = null;
    try{ const raw=cache.get(rosterKey); if(raw) roster=JSON.parse(raw); }catch(_e){}
    if(!Array.isArray(roster)){
      roster=[];
      const last=dataSheet.getLastRow();
      if(last>=FIRST_ROW){
        const classRange=dataSheet.getRange(FIRST_ROW,3,last-FIRST_ROW+1,1);
        const matches=classRange.createTextFinder(className).matchEntireCell(true).findAll();
        if(matches.length){
          const rows=matches.map(r=>r.getRow());
          const min=Math.min.apply(null,rows), max=Math.max.apply(null,rows);
          const rc=religionColumnV61_(dataSheet);
          const vals=dataSheet.getRange(min,1,max-min+1,rc||6).getDisplayValues();
          vals.forEach(function(row){
            const seat=String(row[0]||"").trim(), name=String(row[1]||"").trim(), cls=String(row[2]||"").trim();
            const code=String(row[3]||"").trim(), studentLang=String(row[4]||"").trim(), studentSection=String(row[5]||"").trim();
            if(!seat||!name||cls!==className) return;
            if(!eligibleV6_({lang,section,religion},{lang:studentLang,section:studentSection,religion:row[rc-1]})) return;
            roster.push({seat,name,class:cls,code,lang:studentLang,section:studentSection});
          });
        }
      }
      try{ cache.put(rosterKey,JSON.stringify(roster),1200); }catch(_e){}
    }
    if(!roster.length) return {success:true,students:[],build:"ATTENDANCE_PERF_V5_20260930",serverMs:Date.now()-t0};

    // Sheet1 row map is independent from today's headers. This fixes sheetRow=0 on a new day.
    const START_ROW=8, HEADER_ROW=7, START_COL=5;
    const rowKey="attendance_sheet_rows_v5_"+Utilities.base64EncodeWebSafe(className).slice(0,80);
    let rowInfo=null;
    try{ const raw=cache.get(rowKey); if(raw) rowInfo=JSON.parse(raw); }catch(_e){}
    if(!rowInfo || !rowInfo.bySeat){
      rowInfo={bySeat:{},rows:[]};
      const last=attendanceSheet.getLastRow();
      if(last>=START_ROW){
        const classRange=attendanceSheet.getRange(START_ROW,3,last-START_ROW+1,1);
        const matches=classRange.createTextFinder(className).matchEntireCell(true).findAll();
        if(matches.length){
          const rows=matches.map(r=>r.getRow());
          const min=Math.min.apply(null,rows), max=Math.max.apply(null,rows);
          const ids=attendanceSheet.getRange(min,1,max-min+1,3).getDisplayValues();
          ids.forEach(function(r,i){
            const seat=String(r[0]||"").trim(), cls=String(r[2]||"").trim(), sheetRow=min+i;
            if(seat&&cls===className){ rowInfo.bySeat[seat]=sheetRow; rowInfo.rows.push(sheetRow); }
          });
        }
      }
      try{ cache.put(rowKey,JSON.stringify(rowInfo),1200); }catch(_e){}
    }

    const statusBySeat={};
    const lastCol=Math.min(attendanceSheet.getLastColumn(),11);
    if(rowInfo.rows.length && lastCol>=START_COL){
      const today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
      const headers=attendanceSheet.getRange(HEADER_ROW,START_COL,1,lastCol-START_COL+1).getDisplayValues()[0];
      const todayIndexes=[];
      headers.forEach(function(h,i){ if(String(h||"").trim().indexOf(today)!==-1) todayIndexes.push(i); });
      if(todayIndexes.length){
        const min=Math.min.apply(null,rowInfo.rows), max=Math.max.apply(null,rowInfo.rows);
        // E:K only for the selected class block. Never read hundreds of formatted columns.
        const vals=attendanceSheet.getRange(min,START_COL,max-min+1,lastCol-START_COL+1).getDisplayValues();
        const seatByRow={}; Object.keys(rowInfo.bySeat).forEach(s=>seatByRow[rowInfo.bySeat[s]]=s);
        vals.forEach(function(r,i){
          const seat=seatByRow[min+i]; if(!seat) return;
          let status="لم يسجل";
          for(let j=0;j<todayIndexes.length;j++){
            const v=String(r[todayIndexes[j]]||"").trim();
            if(v==="غ"){status="غائب";break;} if(v==="ح")status="حاضر";
          }
          if(status==="غائب"&&dayStatus_(todayIndexes.map(j=>r[j]))!=="غ")status="حاضر";
          statusBySeat[seat]=status;
        });
      }
    }

    const students=roster.map(function(s){return {
      seat:s.seat,name:s.name,class:s.class,code:s.code,lang:s.lang,section:s.section,
      todayStatus:statusBySeat[s.seat]||"لم يسجل",sheetRow:Number(rowInfo.bySeat[s.seat]||0)
    };});
    return {success:true,students,build:"ATTENDANCE_PERF_V5_20260930",serverMs:Date.now()-t0};
  }catch(error){ return {success:false,error:error.toString(),serverMs:Date.now()-t0}; }
}

function getAttendanceInitData(){
  try{
    const ss = schoolBook69_();
    const dataSheet = ss.getSheetByName(DATA_SHEET);
    if(!dataSheet) throw new Error("لم يتم العثور على ورقة " + DATA_SHEET);

    // Cache only the relatively static lists. Active Session is always calculated live.
    const cache = CacheService.getScriptCache();
    let cached = null;
    try{
      const raw = cache.get("attendance_init_static_v61");
      if(raw) cached = JSON.parse(raw);
    }catch(_e){}

    if(!cached){
      const lastRow = dataSheet.getLastRow();
      const classesSet = {};
      const teachersSet = {};

      if(lastRow >= FIRST_ROW){
        // One read instead of separate getClasses() + getTeachers().
        const rows = dataSheet.getRange(FIRST_ROW, 1, lastRow - FIRST_ROW + 1, 7).getDisplayValues();
        rows.forEach(function(row){
          const cls = String(row[2] || "").trim();
          const teacher = String(row[6] || "").trim();
          if(cls) classesSet[cls] = true;
          if(teacher) teachersSet[teacher] = true;
        });
      }

      // Read only the timetable header; ignore Break cells and derive IDs from names.
      const scheduleValues = dataSheet.getRange("I7:Q7").getDisplayValues()[0];
      const schedule = [];
      scheduleValues.forEach(function(value){
        const name = String(value || "").trim();
        const m = name.match(/Session\s*([1-5])/i);
        if(m) schedule.push({id:Number(m[1]), name:name});
      });

      cached = {
        classes:Object.keys(classesSet),
        teachers:Object.keys(teachersSet),
        schedule:schedule
      };
      try{ cache.put("attendance_init_static_v61", JSON.stringify(cached), 900); }catch(_e){}
    }

    // Keep initial attendance loading fast: parent phones are not needed to render
    // class / teacher / Session selectors, so do not load them here.
    return {
      success:true,
      classes:cached.classes || [],
      teachers:cached.teachers || [],
      schedule:cached.schedule || [],
      activeSession:getActiveSession(),
      parentPhones:{success:true,phones:{}},
      build:"ATTENDANCE_PERF_V5_20260930"
    };
  }catch(error){
    return {success:false,error:error.toString()};
  }
}

function testUpdateSchoolYear(){

  const ss =
    schoolBook69_();

  const sheet =
    ss.getSheetByName("حصر الغياب");

  if(!sheet){

    throw new Error(
      "لم يتم العثور على ورقة حصر الغياب"
    );

  }

  sheet
    .getRange("A3")
    .setValue("2026");

  SpreadsheetApp.flush();

  Logger.log(
    "تم تحديث A3 بنجاح إلى: " +
    sheet.getRange("A3").getDisplayValue()
  );

}

/** Edit one student's attendance on a selected date in حصر الغياب. */
function attendanceDateColumns_(sheet, date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) throw new Error("تاريخ غير صحيح");
  const headers = sheet.getRange(7, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  let previous = "";
  const columns = [];
  headers.forEach(function(value, i) {
    const raw = String(value || "").trim();
    if (raw) previous = raw;
    const header = raw || previous;
    const iso = header.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    const dmy = header.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    const found = iso ? iso[1] + "-" + iso[2].padStart(2,"0") + "-" + iso[3].padStart(2,"0") :
      dmy ? dmy[3] + "-" + dmy[2].padStart(2,"0") + "-" + dmy[1].padStart(2,"0") : "";
    if (found === date && i >= 4) columns.push({colIndex:i+1, sessionName:header.replace(/.*?(?:جلسة|Session)\s*/i,"Session ") || header});
  });
  return columns;
}

function attendanceStudentRow_(sheet, seat, className) {
  const last = sheet.getLastRow();
  if (last < 8) throw new Error("لا توجد بيانات طالبات");
  const rows = sheet.getRange(8,1,last-7,3).getDisplayValues();
  const matches = [];
  rows.forEach(function(row,i) {
    if (String(row[0]).trim() === String(seat).trim() && String(row[2]).trim() === String(className).trim())
      matches.push({rowIndex:i+8,seat:String(row[0]).trim(),name:String(row[1]).trim(),className:String(row[2]).trim()});
  });
  if (matches.length !== 1) throw new Error(matches.length ? "رقم الجلوس مكرر؛ لا يمكن التعديل بأمان" : "لم يتم العثور على الطالبة في الفصل المحدد");
  return matches[0];
}

function getStudentAttendanceByDate(data) {
  const archive=archiveEditorV6_(data,data.date,data.date);if(archive)return {...archive,date:data.date};
  try {
    const sheet = schoolBook69_().getSheetByName("حصر الغياب");
    if (!sheet) throw new Error("ورقة حصر الغياب غير موجودة");
    const date = String(data.date || "");
    const student = attendanceStudentRow_(sheet,data.seat,data.className);
    const columns = attendanceDateColumns_(sheet,date);
    if (!columns.length) throw new Error("لا توجد أعمدة غياب مسجلة لهذا التاريخ في حصر الغياب");
    const sessions = columns.map(function(col) {
      return {colIndex:col.colIndex,sessionName:col.sessionName,status:String(sheet.getRange(student.rowIndex,col.colIndex).getDisplayValue() || "").trim()};
    });
    return {success:true,student:student,date:date,sessions:sessions};
  } catch(error) {return {success:false,error:String(error.message || error)};}
}

function saveStudentAttendanceByDate(data) {
  if((data.records||[]).some(x=>x.archive))return saveEditorV6_(data);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return {success:false,error:"هناك تعديل آخر جارٍ؛ حاول مرة أخرى"};
  try {
    const sheet = schoolBook69_().getSheetByName("حصر الغياب");
    if (!sheet) throw new Error("ورقة حصر الغياب غير موجودة");
    const date = String(data.date || "");
    const student = attendanceStudentRow_(sheet,data.seat,data.className);
    const columns = attendanceDateColumns_(sheet,date);
    const allowed = {};
    columns.forEach(function(col) {allowed[col.colIndex] = col;});
    const records = Array.isArray(data.records) ? data.records : [];
    if (!records.length) throw new Error("لا توجد تعديلات للحفظ");
    const seen = {};
    const changes = records.map(function(item) {
      const col = Number(item.colIndex);
      const status = String(item.status == null ? "" : item.status).trim();
      if (!allowed[col] || seen[col]) throw new Error("عمود غير صالح أو مكرر للتاريخ المحدد");
      if (!["", "غ", "ح", "مرضي"].includes(status)) throw new Error("حالة غياب غير مسموحة");
      seen[col] = true;
      const cell = sheet.getRange(student.rowIndex,col);
      return {cell:cell,old:String(cell.getDisplayValue() || "").trim(),status:status,session:allowed[col].sessionName};
    });
    const audit = getAuditSheet();
    let count = 0;
    changes.forEach(function(change) {
      if (change.old === change.status) return;
      change.cell.setValue(change.status);
      audit.appendRow([new Date(),String(data.userName || "Admin"),student.seat,student.name,date,change.session,change.old,change.status,"تعديل غياب بتاريخ محدد من صفحة تسجيل الغياب"]);
      count++;
    });
    SpreadsheetApp.flush();
    return {success:true,message:"تم حفظ " + count + " تعديل في حصر الغياب",updated:count};
  } catch(error) {return {success:false,error:String(error.message || error)};}
  finally {lock.releaseLock();}
}


/** Read today's registered absences across all classes, once per student. */
function getAllTodayAbsentStudents() {
  try {
    const ss = schoolBook69_();
    const sheet = ss.getSheetByName(ABSENCE_SHEET);
    if (!sheet) throw new Error("ورقة الغياب Sheet1 غير موجودة");
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow < 8 || lastCol < 5) return {success:true,students:[]};
    const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    const headers = sheet.getRange(7,5,1,lastCol-4).getDisplayValues()[0];
    const columns = [];
    headers.forEach(function(header,index) {
      const text = String(header || "").trim();
      if (text.indexOf(today) !== -1) {
        columns.push({index:index+4,session:text.replace(today,"").replace(/^[\s\-_–—]+/,"").trim() || "جلسة " + (columns.length+1)});
      }
    });
    if (!columns.length) return {success:true,students:[]};
    const rows = sheet.getRange(8,1,lastRow-7,lastCol).getDisplayValues();
    const unique = {};
    rows.forEach(function(row) {
      const seat = String(row[0] || "").trim();
      const name = String(row[1] || "").trim();
      const className = String(row[2] || "").trim();
      if (!seat || !className) return;
      const absentSessions = columns.filter(function(col) {return String(row[col.index] || "").replace(/\s/g,"").indexOf("غ") !== -1;}).map(function(col) {return col.session;});
      if (absentSessions.length<limit_()) return;
      const key = className + "|" + seat;
      if (!unique[key]) unique[key] = {seat:seat,name:name,className:className,sessions:[],phone:""};
      absentSessions.forEach(function(session) {if (unique[key].sessions.indexOf(session) === -1) unique[key].sessions.push(session);});
    });
    const phoneResult = getParentPhones();
    const phones = phoneResult && phoneResult.success ? phoneResult.phones : {};
    const students = Object.keys(unique).map(function(key) {
      const student = unique[key];
      student.phone = String(phones[student.seat] || "").trim();
      return student;
    });
    students.sort(function(a,b) {return a.className.localeCompare(b.className) || a.seat.localeCompare(b.seat,undefined,{numeric:true});});
    return {success:true,students:students};
  } catch(error) {
    return {success:false,error:String(error.message || error)};
  }
}


/* aSc Timetables integration: separate sheets; no change to existing student data. */
function ascSheet_(name,headers){
 const ss=schoolBook69_(); let sh=ss.getSheetByName(name);
 if(!sh){sh=ss.insertSheet(name);sh.appendRow(headers);}return sh;
}
function ascGetSettings_(){
 const sh=ascSheet_("ASC_Config",["Key","Value"]);
 const v=sh.getDataRange().getDisplayValues();const config={days:{},periods:{},delay:10};
 v.slice(1).forEach(r=>{if(r[0]==="config"){try{Object.assign(config,JSON.parse(r[1]));}catch(e){}}});
 return {success:true,config:config};
}
function ascSaveSettings_(data){
 const cfg=data.config||{};
 const method=cfg.method||"ratio",penalty=Number(cfg.penalty??0.25);
 if(!["ratio","deduct"].includes(method)||!(penalty>0&&penalty<=1.5))throw Error("راجع طريقة حساب الدرجة وقيمة الخصم");
 requireAdmin_(data);const minimum=Number(cfg.minimum);if(!Number.isInteger(minimum)||minimum<1||minimum>5)throw Error("الحد من 1 إلى 5");
 const validDays=[0,1,2,3,4,5,6];const used=[];
 for(let i=1;i<=5;i++){
  const d=cfg.days&&cfg.days[i];
  if(d!==""&&d!==null&&d!==undefined){if(!validDays.includes(Number(d))||used.includes(Number(d)))return {success:false,error:"تعيين الأيام غير صحيح أو مكرر"};used.push(Number(d));}
 }
 for(let i=1;i<=5;i++){
  const n=cfg.periods&&cfg.periods[i];
  if(n!==""&&n!==null&&n!==undefined&&(!Number.isInteger(Number(n))||Number(n)<1||Number(n)>5))return {success:false,error:"رقم Session غير صحيح"};
 }
 const lock=LockService.getScriptLock();lock.waitLock(25000);
 try{
   const today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
   const sh=ascSheet_("ASC_Config",["Key","Value"]);
   const config={days:cfg.days||{},periods:cfg.periods||{},minimum,method,penalty,delay:10};
   const {stats,requests}=compareArchive65_("2000-01-01",today,minimum);
   putV6_(requests,sh,2,1,"config");
   putV6_(requests,sh,2,2,JSON.stringify(config));
   SpreadsheetApp.flush();
   verifiedCommit66_(requests,stats);
   dailyLimitCache_=minimum;
   clearList64_();
   return {success:true,sync:stats};
 }finally{lock.releaseLock();}
}
function ascImport_(data){
 requireAdmin_(data);
 const rows=data.records;
 if(!Array.isArray(rows)||!rows.length||rows.length>3000)return {success:false,error:"بيانات الجدول غير صحيحة"};
 const output=[];const seen={};
 rows.forEach(r=>{
  const day=Number(r.daySlot),p=Number(r.period),cl=String(r.className||"").trim(),t=String(r.teacher||"").trim();
  if(!Number.isInteger(day)||!Number.isInteger(p)||day<1||day>5||p<1||p>5||!/^([123][A-D])$/.test(cl)||!t)return;
  const extra=[r.subject||"",r.lang||"all",r.section||"all",r.religion||"all"].map(x=>String(x).trim());
  if(!extra[0]||[t,r.raw||"",...extra].some(x=>/^\s*=/.test(x)))throw Error("راجع اسم المعلم والمادة والبيانات المستوردة");
  const key=[day,p,cl,t,...extra].join("|");if(!seen[key]){seen[key]=true;output.push([day,p,cl,t,String(r.raw||""),...extra]);}
 });
 if(!output.length||output.length!==rows.length)throw Error("توجد صفوف مكررة أو غير صالحة بالجدول، راجع المعاينة");
 const head=["DaySlot","Period","Class","Teacher","OriginalCell","Subject","Language","Section","Religion"];
 const sh=ascSheet_("ASC_Timetable",head);
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
   const old=sh.getLastRow();
   const matrix=[head,...output];
   while(matrix.length<old)matrix.push(Array(9).fill(""));
   if(sh.getMaxRows()<matrix.length)sh.insertRowsAfter(sh.getMaxRows(),matrix.length-sh.getMaxRows());
   sh.getRange(1,1,matrix.length,9).setValues(matrix);SpreadsheetApp.flush();
 }finally{lock.releaseLock();}
 return {success:true,count:output.length};
}
function ascGetTimetableInfo_(){
 const sh=schoolBook69_().getSheetByName("ASC_Timetable");
 if(!sh)return {success:true,count:0,lastRow:0,sample:[]};
 const lastRow=sh.getLastRow();
 const count=Math.max(0,lastRow-1);
 const sample=count?sh.getRange(2,1,Math.min(count,5),5).getDisplayValues():[];
 return {success:true,count:count,lastRow:lastRow,sample:sample};
}
function ascGetAlerts_(){
 const cfg=ascGetSettings_().config;
 const ss=schoolBook69_();
 const sh=ss.getSheetByName("ASC_Timetable");
 if(!sh||sh.getLastRow()<2)return {success:true,configured:false,rows:[],message:"استورد جدول aSc أولًا"};

 const now=new Date(),tz=Session.getScriptTimeZone(),today=Utilities.formatDate(now,tz,"yyyy-MM-dd");
 const weekday=Number(Utilities.formatDate(now,tz,"u"))%7;
 const slots=Object.keys(cfg.days||{}).filter(k=>String(cfg.days[k])===String(weekday));
 if(!slots.length)return {success:true,configured:true,rows:[],message:"لم يتم تعيين يوم اليوم في إعدادات الجدول"};

 const data=sh.getRange(2,1,sh.getLastRow()-1,5).getDisplayValues();
 const sheet=ss.getSheetByName("Sheet1");
 if(!sheet)return {success:false,error:"ورقة Sheet1 غير موجودة"};

 // Read Sheet1 once. Registration truth comes from the actual attendance cells,
 // not only ASC_SaveLog, so Monitor always reflects what is really saved.
 const START_ROW=8, HEADER_ROW=7, START_COL=5;
 const lastRow=sheet.getLastRow();
 // Sheet1 attendance for the five Sessions lives only in E:K.
 // Do not read to getLastColumn(): the real sheet contains hundreds of unrelated/formatted columns,
 // which made Monitor unnecessarily slow.
 const lastCol=Math.min(sheet.getLastColumn(),11);
 const roster=lastRow>=START_ROW?sheet.getRange(START_ROW,1,lastRow-START_ROW+1,3).getDisplayValues():[];
 const classes={};
 roster.forEach(r=>{const cl=String(r[2]||"").trim();if(cl)classes[cl]=true;});

 const headers=lastCol>=START_COL?sheet.getRange(HEADER_ROW,START_COL,1,lastCol-START_COL+1).getDisplayValues()[0]:[];
 const attendance=lastRow>=START_ROW&&lastCol>=START_COL?sheet.getRange(START_ROW,START_COL,lastRow-START_ROW+1,lastCol-START_COL+1).getDisplayValues():[];

 function headerSessionId_(text){
   text=String(text||"").trim();
   let m=text.match(/Session\s*(\d+)/i);
   if(!m)m=text.match(/جلسة\s*(\d+)/i);
   return m?Number(m[1]):null;
 }
 function normalize_(v){
   return String(v==null?"":v).replace(/[\u200B-\u200D\uFEFF\u00A0]/g,"").trim();
 }

 // Build the registration truth ONCE from Sheet1.
 // Key = exact class in column C + exact Session number found in row 7.
 // A class/session is registered only when at least one student row of that class
 // contains a real attendance value (ح / غ / مرضي) in that exact today's Session column.
 const todaySessionCols={};
 headers.forEach((h,i)=>{
   const text=normalize_(h);
   const sid=headerSessionId_(text);
   if(text.indexOf(today)!==-1 && sid) todaySessionCols[sid]=i;
 });
 const registrationMap={};
 roster.forEach((row,r)=>{
   const cl=normalize_(row[2]);
   if(!cl)return;
   Object.keys(todaySessionCols).forEach(sid=>{
     const c=todaySessionCols[sid];
     const value=normalize_((attendance[r]&&attendance[r][c])||"").replace(/\s/g,"");
     if(value==="ح"||value==="غ"||value.indexOf("مرضي")!==-1||value.indexOf("مرضى")!==-1){
       registrationMap[cl+"|"+Number(sid)]=true;
     }
   });
 });
 function actualSaved_(className,sessionId){
   return registrationMap[normalize_(className)+"|"+Number(sessionId)]===true;
 }

 // SaveLog remains a secondary compatibility source only.
 const logs=ss.getSheetByName("ASC_SaveLog"),savedLog={};
 if(logs&&logs.getLastRow()>1){
   logs.getRange(2,1,logs.getLastRow()-1,6).getValues().forEach(r=>{
     const date=r[0] instanceof Date?Utilities.formatDate(r[0],tz,"yyyy-MM-dd"):String(r[0]||"").trim();
     if(date===today&&Number(r[4])>0)savedLog[String(r[1]||"").trim()+"|"+Number(r[2])]=r[3];
   });
 }

 const timingSheet=ss.getSheetByName(DATA_SHEET);
 if(!timingSheet)return {success:false,error:"ورقة بيانات الخاصة بمواعيد الحصص غير موجودة"};
 const timing=timingSheet.getRange("I7:Q8").getDisplayValues(),sessions=[];
 function minutes(text){
   const value=String(text||"").trim();
   const m=value.match(/(\d{1,2})\s*:\s*(\d{1,2})/);
   if(!m)return null;
   let h=Number(m[1]),min=Number(m[2]);
   if(h>23||min>59)return null;
   if(/PM|م|مساء/i.test(value)){if(h<12)h+=12;}
   else if(/AM|ص|صباح/i.test(value)){if(h===12)h=0;}
   else if(h>=1&&h<=6)h+=12;
   return h*60+min;
 }
 timing[0].forEach((name,i)=>{
   const match=String(name||"").match(/Session\s*(\d+)/i);
   if(!match)return;
   const parts=String(timing[1][i]||"").split(/\s*[-–—]\s*/);
   const start=minutes(parts[0]),end=parts.length>1?minutes(parts[1]):null;
   if(start!==null)sessions.push({id:Number(match[1]),start:end===null?start:Math.min(start,end),end:end===null?null:Math.max(start,end)});
 });
 sessions.sort((a,b)=>a.start-b.start);
 sessions.forEach((s,i)=>{
   const next=sessions[i+1];
   if(next&&(s.end===null||s.end<=s.start||s.end>next.start))s.end=next.start;
   if(s.end!==null&&s.end<=s.start)s.end=null;
 });

 const current=Number(Utilities.formatDate(now,tz,"H"))*60+Number(Utilities.formatDate(now,tz,"m"));
 const active=sessions.find(s=>current>=s.start&&s.end!==null&&current<s.end);

 const groups={};
 data.forEach(r=>{
   if(!slots.includes(String(r[0])))return;
   const session=Number((cfg.periods||{})[r[1]]);if(!session)return;
   const cl=String(r[2]||"").trim();if(!cl||!classes[cl])return;
   const key=cl+"|"+session;
   if(!groups[key])groups[key]={className:cl,session:session,teachers:[],periods:[]};
   const teacher=String(r[3]||"").trim();
   if(teacher&&!groups[key].teachers.includes(teacher))groups[key].teachers.push(teacher);
   if(!groups[key].periods.includes(r[1]))groups[key].periods.push(r[1]);
 });

 // Build every class for every session that has already started. This prevents a class
 // from disappearing merely because its timetable row is missing/malformed. Future sessions
 // are intentionally excluded from Monitor.
 const startedSessions=sessions.filter(s=>current>=s.start);
 Object.keys(classes).forEach(cl=>{
   startedSessions.forEach(time=>{
     const key=cl+"|"+time.id;
     if(!groups[key])groups[key]={className:cl,session:time.id,teachers:[],periods:[]};
   });
 });

 const result=Object.keys(groups).map(key=>{
   const r=groups[key],time=sessions.find(s=>s.id===r.session);
   // Never report a future session as saved, even if stale/old data exists in Sheet1/SaveLog.
   if(!time||current<time.start)return null;

   // Registration status must match Sheet1 exactly. ASC_SaveLog is diagnostic
   // only and can never turn an empty Sheet1 class/session into "saved".
   const sheetSaved=actualSaved_(r.className,r.session);
   const logSaved=Boolean(savedLog[key]);
   const done=sheetSaved;
   r.saved=done;
   r.sheetHasValues=sheetSaved;
   r.logHasEntry=logSaved;
   r.savedSource=sheetSaved?"Sheet1":"";
   r.savedAt=sheetSaved?(savedLog[key]||""):"";

   if(done)r.status="saved";
   else if(time.end!==null&&current>=time.end)r.status="missed";
   else if(active&&active.id===r.session)r.status=current<time.start+10?"grace":"late";
   else r.status="unverified";

   const teacherText=r.teachers.length?r.teachers.join("، "):"غير محدد في جدول aSc";
   r.alertText="تنبيه تسجيل الغياب: الفصل "+r.className+"، Session "+r.session+"، المعلمون: "+teacherText;
   return r;
 }).filter(Boolean);

 // Stable ordering: session then class, so every started class/session is visible.
 result.sort((a,b)=>a.session-b.session||a.className.localeCompare(b.className,undefined,{numeric:true}));
 return {
   success:true,configured:true,rows:result,activeSession:active?active.id:null,
   saved:result.filter(r=>r.status==="saved").length,
   late:result.filter(r=>r.status==="late").length,
   missed:result.filter(r=>r.status==="missed").length,
   upcoming:result.filter(r=>r.status==="upcoming").length,
   unverified:result.filter(r=>r.status==="unverified").length,
   sheetTruth:{
     date:today,
     sessionColumns:Object.keys(todaySessionCols).reduce((o,k)=>{o[k]=START_COL+todaySessionCols[k];return o;},{}),
     registeredKeys:Object.keys(registrationMap).sort()
   }
 };
}


/* Teacher registration reports — read-only; never changes attendance/save paths. */
function getTeacherRegistrationReport_(input){
 try{
  input=input||{};
  const weekly=input.type==="weekly";
  const ss=schoolBook69_(), tz=Session.getScriptTimeZone();
  const fmt=d=>Utilities.formatDate(d,tz,"yyyy-MM-dd");
  const parse=d=>{const m=String(d||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;const x=new Date(Number(m[1]),Number(m[2])-1,Number(m[3]),12);return fmt(x)===d?x:null;};
  const base=parse(input.date||fmt(new Date()));
  if(!base)return {success:false,error:"التاريخ غير صحيح"};
  const dates=[];
  if(weekly){
   const sunday=new Date(base);sunday.setDate(base.getDate()-base.getDay());
   for(let i=0;i<5;i++){const d=new Date(sunday);d.setDate(sunday.getDate()+i);if(d<=base)dates.push(fmt(d));}
  }else dates.push(fmt(base));
  const cfg=ascGetSettings_().config||{},dayMap={};
  Object.keys(cfg.days||{}).forEach(slot=>{const weekday=Number(cfg.days[slot]);if(Number.isInteger(weekday))dayMap[weekday]=Number(slot);});
  const timetable=ss.getSheetByName("ASC_Timetable");
  if(!timetable||timetable.getLastRow()<2)return {success:false,error:"جدول aSc غير موجود"};
  const schedule=timetable.getRange(2,1,timetable.getLastRow()-1,5).getDisplayValues();
  const sheet=ss.getSheetByName(weekly?"حفظ الغياب اليومي":"Sheet1");
  if(!sheet)return {success:false,error:"الورقة المطلوبة غير موجودة: "+(weekly?"حفظ الغياب اليومي":"Sheet1")};
  const lastRow=sheet.getLastRow(),lastCol=weekly?sheet.getLastColumn():Math.min(sheet.getLastColumn(),11);
  if(lastRow<8||lastCol<5)return {success:true,rows:[],summary:{expected:0,registered:0,missing:0,mismatch:0},source:sheet.getName(),dates:dates};
  const n=lastRow-7;
  const roster=sheet.getRange(8,1,n,3).getDisplayValues();
  const classRows={};roster.forEach((r,i)=>{const c=String(r[2]||"").trim();if(c)(classRows[c]||(classRows[c]=[])).push(i);});
  const headers=sheet.getRange(7,5,1,lastCol-4).getDisplayValues()[0];
  const byDateSession={};let inheritedDate="";
  headers.forEach((h,i)=>{
   const text=String(h||"").trim();
   const dateMatch=text.match(/(20\d{2})[-\/]([01]?\d)[-\/]([0-3]?\d)/);
   if(dateMatch)inheritedDate=[dateMatch[1],dateMatch[2].padStart(2,"0"),dateMatch[3].padStart(2,"0")].join("-");
   const sessionMatch=text.match(/Session\s*([1-5])\b/i);
   if(!sessionMatch||!inheritedDate||!dates.includes(inheritedDate))return;
   (byDateSession[inheritedDate]||(byDateSession[inheritedDate]={}))[Number(sessionMatch[1])]=i+5;
  });
  // Read only the relevant session columns. Comments identify the actual saving teacher.
  const columnData={};
  Object.keys(byDateSession).forEach(d=>Object.keys(byDateSession[d]).forEach(k=>{
   const col=byDateSession[d][k];if(columnData[col])return;
   const range=sheet.getRange(8,col,n,1);
   columnData[col]={values:range.getDisplayValues(),comments:range.getNotes()};
  }));
  const out=[],seen={};
  dates.forEach(date=>{
   const d=parse(date),slot=dayMap[d.getDay()];if(!slot)return;
   schedule.forEach(r=>{
    if(Number(r[0])!==slot)return;
    const session=Number((cfg.periods||{})[r[1]]),className=String(r[2]||"").trim(),teacher=String(r[3]||"").trim();
    if(!(session>=1&&session<=5)||!className||!teacher)return;
    const key=[date,session,className,teacher].join("|");if(seen[key])return;seen[key]=true;
    const col=(byDateSession[date]||{})[session],data=columnData[col],idx=classRows[className]||[];
    let registered=false;const actual={};
    if(data)idx.forEach(i=>{
     const status=String(data.values[i]?.[0]||"").trim();
     if(!["ح","غ","مرضي"].includes(status))return;
     registered=true;
     const comment=String(data.comments[i]?.[0]||"");
     const match=comment.match(/(?:المعلم|Teacher)\s*[:：]\s*([^\r\n]+)/i);
     if(match&&match[1].trim())actual[match[1].trim()]=true;
    });
    const actualTeachers=Object.keys(actual);
    // Missing comment is an unknown actor, not proof that the scheduled teacher saved.
    const matches=actualTeachers.some(t=>t.replace(/\s+/g," ").trim()===teacher.replace(/\s+/g," ").trim());
    const status=!registered?"لم يسجل":!actualTeachers.length?"مسجل دون اسم المعلم":matches?"سجل المعلم المسؤول":"سجل معلم آخر";
    out.push({date,className,session,teacher,actualTeacher:actualTeachers.join("، ")||"غير موثق",status,registered});
   });
  });
  out.sort((a,b)=>a.date.localeCompare(b.date)||a.session-b.session||a.className.localeCompare(b.className)||a.teacher.localeCompare(b.teacher));
  return {success:true,source:sheet.getName(),dates,rows:out,summary:{expected:out.length,registered:out.filter(r=>r.registered).length,missing:out.filter(r=>!r.registered).length,mismatch:out.filter(r=>r.status==="سجل معلم آخر").length,unknown:out.filter(r=>r.status==="مسجل دون اسم المعلم").length}};
 }catch(e){return {success:false,error:String(e.message||e)};}
}

// Historical reports: explicit session headers only, never break columns.
function historyColumns_(sheet, from, to, daily, readOnly=false) {
  const range=sheet.getRange(7,1,1,sheet.getLastColumn());
  const headers=range.getDisplayValues()[0], raw=range.getValues()[0];
  let date="",zone; const out=[]; const seen={};
  headers.forEach((h,i)=>{
    if(i<4)return;
    h=String(h||'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
    h=h.replace(/[\u200e\u200f\u202a-\u202e]/g,"").replace(/\s*([/.–—-])\s*/g,(_,v)=>v==="–"||v==="—"?"-":v);
    if(raw[i] instanceof Date) h=Utilities.formatDate(raw[i],zone||(zone=schoolBook69_().getSpreadsheetTimeZone()), "yyyy-MM-dd");
    const iso=h.match(/(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})/), dmy=h.match(/(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})/);
    if(iso||dmy)date=iso?[iso[1],iso[2].padStart(2,'0'),iso[3].padStart(2,'0')].join('-'):[dmy[3],dmy[2].padStart(2,'0'),dmy[1].padStart(2,'0')].join('-');
    if(date<from||date>to)return;
    if(/break|استراحة|مجموع/i.test(h))return;
    const m=h.match(/(?:Session|جلسة)[:#-]?\s*([1-5])(?!\d)/i);
    if(!daily&&!m)return;
    if(daily&&!(iso||dmy))return;
    const session=m?Number(m[1]):0;
    const key=date+'|'+session;
    if(seen[key]&&!readOnly)throw new Error('أعمدة مكررة: '+key);
    seen[key]=true;out.push({date,session,col:i+1});
  });return out;
}
function historicalSessions_(data){
  const from=String(data.from||''),to=String(data.to||'');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to)throw new Error('حدد فترة صحيحة');
  const ss=schoolBook69_(), sh=ss.getSheetByName('حفظ الغياب اليومي');
  if(!sh)throw new Error('ورقة حفظ الغياب اليومي غير موجودة');
  const cols=historyColumns_(sh,from,to,false,true), n=sh.getLastRow()-7;
  if(n<=0||!cols.length)return {success:true,rows:[],message:n<=0?"لا توجد بيانات طلاب في حفظ الغياب اليومي":"لا توجد أعمدة سشنات مطابقة للتواريخ المحددة في الصف 7 من حفظ الغياب اليومي"};
  const roster=sh.getRange(8,1,n,3).getDisplayValues(), byDate={};
  const first=Math.min(...cols.map(c=>c.col)),last=Math.max(...cols.map(c=>c.col));
  const values=sh.getRange(8,first,n,last-first+1).getDisplayValues();
  cols.forEach(c=>{const d=byDate[c.date]||(byDate[c.date]={});(d[c.session]||(d[c.session]=[])).push(c.col-first);});
  const rows=[]; roster.forEach((r,i)=>{
    if(!r[0]||!r[2]||(data.className&&data.className!=='all'&&r[2]!==data.className))return;
    if(data.search&&!([r[0],r[1]].join(' ').includes(data.search)))return;
    Object.keys(byDate).sort().forEach(date=>{
      const sessions=Array.from({length:5},(_,j)=>(byDate[date][j+1]||[]).reduce((a,k)=>combineMark63_(a,values[i][k]),''));
      const available=Array.from({length:5},(_,j)=>(byDate[date][j+1]||[]).length===1);
      rows.push({seat:r[0],name:r[1],className:r[2],date,sessions,available,absent:sessions.filter(x=>x==='غ').length});
    });
  });return {success:true,rows,minimum:limit_()};
}
function saveHistoricalSessions_(data){
  // Existing login endpoint does not issue a server session: require admin credentials for every historical write.
  const auth=login(data.username,data.password);
  if(!auth.success||String(auth.role).toLowerCase()!=='admin')throw new Error('يلزم حساب مدير صحيح');
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try{
    const ss=schoolBook69_(),sh=ss.getSheetByName('حفظ الغياب اليومي'),summary=ss.getSheetByName('حصر الغياب');
    if(!sh||!summary)throw new Error('ورقة حفظ الغياب اليومي أو حصر الغياب غير موجودة');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(data.date||'')))throw new Error('تاريخ غير صحيح');
    const a=attendanceStudentRow_(sh,data.seat,data.className),b=attendanceStudentRow_(summary,data.seat,data.className);
    const cols=historyColumns_(sh,data.date,data.date,false), target=historyColumns_(summary,data.date,data.date,true);
    if(target.length!==1||target[0].session!==0)throw new Error('يلزم عمود يومي واحد واضح في حصر الغياب؛ لم يتم التعديل');
    if(!Array.isArray(data.sessions)||data.sessions.length!==5||!Array.isArray(data.original))throw new Error('بيانات غير صالحة');
    const changes=[];const current=Array(5).fill('');
    cols.forEach(c=>{const cell=sh.getRange(a.rowIndex,c.col),old=cell.getDisplayValue().trim(),status=data.sessions[c.session-1];
      if(old!==data.original[c.session-1])throw new Error('تغير السجل؛ أعد تحميل التقرير');
      if(!['','ح','غ','مرضي'].includes(status))throw new Error('حالة غير صالحة');
      current[c.session-1]=status;if(old!==status)changes.push({cell,old,status,session:c.session});});
    if(!cols.length)throw new Error('لا توجد أعمدة سشنات في مصدر البيانات لهذا التاريخ');
    for(let j=0;j<5;j++){if(!cols.some(c=>c.session===j+1)&&data.sessions[j]!==data.original[j])throw new Error('لا يوجد عمود للسشن المطلوب');}
    changes.forEach(c=>{if(c.cell.getFormula())throw new Error('خلية المصدر تحتوي على دالة؛ لم يتم التعديل');});
    const latest=dayStatus_(current);
    const dest=summary.getRange(b.rowIndex,target[0].col);if(dest.getFormula())throw new Error('خلية الحصر تحتوي على دالة؛ لم يتم التعديل');
    const batch=[],items=changes.map(c=>({seat:a.seat,className:a.className,status:c.status,sessionId:c.session}));
    syncV6_(batch,data.date,items);mirrorV6_(batch,data.date,items);commitV6_(batch);
    auditV6_(changes.map(c=>[new Date(),auth.username,a.seat,a.name,data.date,'Session '+c.session,c.old,c.status,'تعديل تاريخي ومزامنة الحصر']));
    return {success:true,verified:true,sourceSheet:sh.getName(),summarySheet:summary.getName(),sessions:current,dailyStatus:latest};
  }finally{lock.releaseLock();}
}

function requireAdmin_(data){
 if(!data.username||!data.password||String(login(data.username,data.password).role).toLowerCase()!=='admin')throw Error('يلزم تأكيد حساب المدير');
}
let dailyLimitCache_;
function limit_(){
 if(!dailyLimitCache_)dailyLimitCache_=Number(ascGetSettings_().config.minimum)||2;
 return dailyLimitCache_;
}
function dayStatus_(values,minimum=limit_()){
 const v=values.map(x=>String(x||'').trim());
 if(v.filter(x=>x==='غ'||x==='غائب').length>=minimum)return 'غ';
 if(v.some(x=>/^مرض[يى]/.test(x)))return 'مرضي';
 return v.some(x=>['ح','غ','غائب','حاضر'].includes(x))?'ح':'';
}
function scheduleV6_(){
 const cfg=ascGetSettings_().config, sh=schoolBook69_().getSheetByName('ASC_Timetable');
 if(!sh||sh.getLastRow()<2)return [];
 return sh.getRange(2,1,sh.getLastRow()-1,9).getDisplayValues().map(r=>({
 day:cfg.days[r[0]],session:Number(cfg.periods[r[1]]),cl:classV6_(r[2]),teacher:r[3].trim(),subject:r[5].trim(),lang:r[6],section:r[7],religion:r[8]
 })).filter(r=>r.day!=null&&r.day!==''&&r.session);
}
function classV6_(v){return String(v).replace(/\s/g,'').toUpperCase().replace(/^([123][A-D])-.*$/,'$1');}
function teacherV6_(data){
 const day=Number(Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'u'))%7;
 const key=x=>String(x).toLowerCase().replace(/\s/g,'');
 const session=data.manual?Number(data.manual):(getActiveSession().session||{}).id;
 return {success:true,session:session||0,items:scheduleV6_().filter(r=>+r.day===day&&r.session===session&&key(r.teacher)===key(data.teacher))};
}
function archiveTerm63_(data){
 if(!data.subject){
  const report=inspectSubjectsV6_();
  if(!report.matched)throw Error(report.message);
  return {success:true,subjects:report.subjects};
 }
 const cfg=ascGetSettings_().config,profiles=profilesV6_();
 const table=scheduleV6_().filter(x=>x.subject);
 if(!table.some(x=>x.subject===data.subject))throw Error("حدّث قائمة المواد بعد التأكد من المطابقة والاستيراد.");
 const {from,to,subject}=data;
 if(![from,to].every(x=>/^20\d\d-(0[1-9]|1[012])$/.test(x))||from>to)throw Error('راجع شهور الترم');
 const assignments=table.filter(x=>x.subject===subject);
 const ss=schoolBook69_(),sh=ss.getSheetByName('حفظ الغياب اليومي');
 if(!sh||sh.getLastRow()<8)throw Error('يلزم أرشيف حفظ الغياب اليومي');
 const today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd');
 const end=to+'-31'<today?to+'-31':today;
 const out=new Map();
 function read(sheet,live){
   if(!sheet||sheet.getLastRow()<8)return;
   const cols=historyColumns_(sheet,from+'-01',end,false,true).filter(c=>!live||c.date===today);
   cols.forEach(c=>c.day=new Date(c.date+'T12:00:00Z').getUTCDay());
   const first=cols.length?Math.min(...cols.map(c=>c.col)):5;
   const last=Math.max(4,...cols.map(c=>c.col)), n=sheet.getLastRow()-7;
   const values=last>=first?sheet.getRange(8,first,n,last-first+1).getDisplayValues():[];
   const notes=last>=first?sheet.getRange(8,first,n,last-first+1).getNotes():[];
   sheet.getRange(8,1,n,3).getDisplayValues().forEach(([seat,name,cl],i)=>{
     cl=classV6_(cl);
     if(!seat||!name)return;
     const key=keyV6_(seat,cl),profile=profiles.get(key)||{};
     const matches=assignments.filter(x=>x.cl===cl&&eligibleV6_(x,profile));
     if(!matches.length)return;
     if(!out.has(key))out.set(key,{seat,name,cl,teacher:Array.from(new Set(matches.map(x=>x.teacher))).join('، '),marks:{},subs:new Set()});
     const student=out.get(key);
     cols.forEach(c=>{
       if(!matches.some(x=>+x.day===c.day&&x.session===c.session))return;
       const v=values[i][c.col-first].trim(),note=(notes[i]||[])[c.col-first]||'';
       const recorded=(note.match(/المادة: *([^\n]*)/)||[])[1];
       if(recorded&&recorded.trim()!==subject)return;
       const actual=(note.match(/المعلم: *([^\n]*)/)||[])[1];
       const original=(note.match(/الأصلي: *([^\n]*)/)||[])[1];
       if(actual&&original&&actual!==original)student.subs.add(actual);
       const stamp=c.date+'|'+c.session;
       student.marks[stamp]=combineMark63_(student.marks[stamp],v);
     });
   });
 }
 read(sh,false);
 if(today.slice(0,7)>=from&&today.slice(0,7)<=to)read(ss.getSheetByName('Sheet1'),true);
 const rows=Array.from(out.values()).map(({marks,subs,...r})=>{
   const v=Object.values(marks),absent=v.filter(x=>['غ','غائب'].includes(x)).length;
   const total=absent+v.filter(x=>['ح','حاضر'].includes(x)).length;
   const conflicts=Object.keys(marks).filter(k=>marks[k]==="تعارض");
   return {...r,total,absent,conflicts,substitute:Array.from(subs).join("، "),...grades65_(total,absent,conflicts,cfg)};
 });
 return {success:true,rows,method:cfg.method,penalty:cfg.penalty};
}
// Overlay daily summaries in memory only where detailed attendance is available.
function overlayV6_(headers,rows,parse,month){
 const targets=new Map();
 headers.forEach((h,i)=>{const d=parse(h);if(d&&d.slice(5,7)===month)targets.set(d,i+4);});
 const dates=Array.from(targets.keys()).sort();
 if(!dates.length)return;
 const roster=new Map(rows.map(r=>[classV6_(r[2])+'|'+r[0],r]));
 const ss=schoolBook69_();
 const today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),'yyyy-MM-dd');
 ['حفظ الغياب اليومي','Sheet1'].forEach(name=>{
   const sh=ss.getSheetByName(name);
   if(!sh||sh.getLastRow()<8||(name==='Sheet1'&&!targets.has(today)))return;
   const groups={};
   historyColumns_(sh,dates[0],dates[dates.length-1],false,true).forEach(c=>{
     if(targets.has(c.date)&&(name!=='Sheet1'||c.date===today))(groups[c.date]||(groups[c.date]=[])).push(c);
   });
   const cols=Object.values(groups).flat().map(c=>c.col);if(!cols.length)return;
   const first=Math.min(...cols),n=sh.getLastRow()-7;
   const values=sh.getRange(8,first,n,Math.max(...cols)-first+1).getDisplayValues();
   sh.getRange(8,1,n,3).getDisplayValues().forEach((r,i)=>{
     const dest=roster.get(classV6_(r[2])+'|'+r[0]);if(!dest)return;
     Object.keys(groups).forEach(d=>{
       const unique={};
       groups[d].forEach(c=>{unique[c.session]=combineMark63_(unique[c.session],values[i][c.col-first]);});
       if(Object.values(unique).includes("تعارض"))return;
       const status=dayStatus_(Object.values(unique));
       if(status)dest[targets.get(d)]=status;
     });
   });
 });
}
// One atomic Google Sheets batch, prepared under the same script lock.
let verifiedSchoolV69_;
function schoolBook69_(){
 if(verifiedSchoolV69_)return verifiedSchoolV69_;
 const id=PropertiesService.getScriptProperties().getProperty('SCHOOL_SPREADSHEET_ID');
 if(!id)throw Error('اضبط SCHOOL_SPREADSHEET_ID على معرّف ملف المدرسة الأصلي في خصائص المشروع');
 const ss=SpreadsheetApp.getActive()||SpreadsheetApp.openById(id);
 if(!ss||ss.getId()!==id)throw Error('الملف المرتبط لا يطابق ملف المدرسة الأصلي');
 verifiedSchoolV69_=ss;
 return ss;
}
function validateSchoolV69(){
 const ss=schoolBook69_();
 if(typeof Sheets==="undefined")throw Error("أضف خدمة Google Sheets API ضمن Services");
 const required=["Sheet1","بيانات","Users","حفظ الغياب اليومي","حصر الغياب"];
 const missing=required.filter(name=>!ss.getSheetByName(name));
 if(missing.length)throw Error("أوراق ناقصة "+missing.join("، "));
 Sheets.Spreadsheets.get(ss.getId(),{fields:"spreadsheetId"});
 const today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
 const a=ss.getSheetByName("حفظ الغياب اليومي"),b=ss.getSheetByName("حصر الغياب");
 const ar=lookupV6_(a),br=lookupV6_(b),roster=lookupV6_(ss.getSheetByName("Sheet1"));
 const sessions=historyColumns_(a,today,today,false).map(c=>c.session);
 const targets=historyColumns_(b,today,today,true);
 if(targets.some(c=>c.session))throw Error("راجع تاريخ الحصر في الصف السابع");
 const missingSessions=[1,2,3,4,5].filter(id=>!sessions.includes(id));
 let missingRows=0;
 roster.forEach((_,k)=>{if(!ar.has(k)||!br.has(k))missingRows++;});
 const result={file:ss.getName(),date:today,sessions,missingSessions,hasDailyColumn:!!targets.length,missingRows,ready:roster.size>0&&!missingRows,
 note:"الفحص للقراءة فقط. ينشأ عمود السشن المطلوب وعمود الحصر الناقص عند الحفظ."};
 console.log(JSON.stringify(result));
 return result;
}
function commitV6_(requests){
 const ss=schoolBook69_();
 if(requests.length)Sheets.Spreadsheets.batchUpdate({requests},ss.getId());
}
function putV6_(requests,sh,row,col,value,note){
 const cell=value?{userEnteredValue:{stringValue:String(value)}}:{};
 if(note!==undefined)cell.note=note;
 requests.push({updateCells:{start:{sheetId:sh.getSheetId(),rowIndex:row-1,columnIndex:col-1},rows:[{values:[cell]}],fields:'userEnteredValue'+(note!==undefined?',note':'')}});
}
function keyV6_(seat,cl){return classV6_(cl)+'|'+String(seat).trim();}
function lookupV6_(sheet){
 if(!sheet||sheet.getLastRow()<8)throw Error('راجع أوراق الحضور وصفوف الطلاب بدءًا من 8');
 const map=new Map();
 sheet.getRange(8,1,sheet.getLastRow()-7,3).getDisplayValues().forEach((r,i)=>{
  if(!r[0]||!r[2])return;
  const k=keyV6_(r[0],r[2]);
  if(map.has(k))throw Error('تكرار رقم الجلوس داخل الفصل '+k+' في '+sheet.getName());
  map.set(k,i+8);
 });
 return map;
}
function appendHeaderV61_(requests,sh,col,label,source){
 if(col>sh.getMaxColumns())requests.push({appendDimension:{sheetId:sh.getSheetId(),dimension:"COLUMNS",length:1}});
 if(source){
   const range=c=>({sheetId:sh.getSheetId(),startRowIndex:6,endRowIndex:sh.getLastRow(),startColumnIndex:c-1,endColumnIndex:c});
   requests.push({copyPaste:{source:range(source),destination:range(col),pasteType:"PASTE_FORMAT"}});
 }
 putV6_(requests,sh,7,col,label);
}
function periodV6_(from,to,plan){
 const ss=schoolBook69_(),a=ss.getSheetByName('حفظ الغياب اليومي'),b=ss.getSheetByName('حصر الغياب');
 const ar=lookupV6_(a),br=lookupV6_(b),days=new Map(),dest=new Map();
 historyColumns_(b,from,to,true).forEach(c=>{if(c.session||dest.has(c.date))throw Error('يلزم عمود حصر واحد لكل يوم');dest.set(c.date,c.col);});
 const cols=historyColumns_(a,from,to,false);
 if(plan&&from===to&&from===Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd")){
   let last=a.getLastColumn();
   const add=Array.from(new Set(plan.ids.map(Number))).filter(id=>!cols.some(c=>c.session===id));
   if(add.length){
     const earlier=historyColumns_(a,"2000-01-01","2099-12-31",false,true);
     add.forEach(id=>{
       if(!Number.isInteger(id)||id<1||id>5)throw Error('رقم السشن غير صحيح');
       const model=earlier.filter(c=>c.session===id).pop()||earlier[earlier.length-1];
       appendHeaderV61_(plan.batch,a,++last,from+" - Session "+id,model&&model.col);
       cols.push({date:from,session:id,col:last});
     });
   }
   if(!dest.has(from)){
     const model=historyColumns_(b,"2000-01-01","2099-12-31",true).pop();
     const col=b.getLastColumn()+1;
     appendHeaderV61_(plan.batch,b,col,from.split("-").reverse().join("/"),model&&model.col);
     dest.set(from,col);
   }
 }
 if(!cols.length)throw Error("لا توجد سشنات محفوظة في الفترة المحددة. راجع تواريخ الأرشيف");
 cols.forEach(c=>{
   if(!dest.has(c.date))throw Error('عمود الحصر غير موجود '+c.date);
   if(!days.has(c.date))days.set(c.date,[]);
   days.get(c.date).push(c);
 });
 function block(sh,columns){
   columns=columns.filter(c=>c<=sh.getLastColumn());
   if(!columns.length)return {get:()=>"",protect:()=>{}};
   const first=Math.min(...columns),range=sh.getRange(8,first,sh.getLastRow()-7,Math.max(...columns)-first+1);
   const v=range.getDisplayValues(),f=range.getFormulas();
   return {get:(r,c)=>String(v[r-8][c-first]||'').trim(),protect:(r,c)=>{if(f[r-8][c-first])throw Error('خلية بها معادلة في '+sh.getName()+' '+r+'/'+c);}};
 }
 return {a,b,ar,br,days,dest,source:block(a,cols.map(c=>c.col)),summary:block(b,Array.from(dest.values()))};
}
function syncV6_(requests,date,items){
 const p=periodV6_(date,date,{batch:requests,ids:items.map(x=>x.sessionId)}),changed=new Map(),seen=new Set();
 items.forEach(x=>{
  const key=keyV6_(x.seat,x.className),row=p.ar.get(key),target=p.br.get(key);
  const cols=p.days.get(date),col=cols.find(c=>c.session===Number(x.sessionId));
  if(!row||!target||!col)throw Error('تعذر ربط الطالب أو السشن بالورقتين '+key+' / '+x.sessionId);
  if(seen.has(key+'|'+col.col))throw Error('سجل مكرر '+key);
  seen.add(key+'|'+col.col);
  if(!['','غ','ح','مرضي','مرضى'].includes(x.status))throw Error('حالة غير صالحة');
  p.source.protect(row,col.col);
  if(!changed.has(key))changed.set(key,cols.map(c=>p.source.get(row,c.col)));
  changed.get(key)[cols.indexOf(col)]=x.status;
  putV6_(requests,p.a,row,col.col,x.status,x.note);
 });
 changed.forEach((v,k)=>{
   const r=p.br.get(k),c=p.dest.get(date);
   p.summary.protect(r,c);putV6_(requests,p.b,r,c,dayStatus_(v));
 });
}
function recalcV6_(data){
 requireAdmin_(data);
 const {from,to}=data;
 if(![from,to].every(d=>/^20\d\d-\d\d-\d\d$/.test(d)&&new Date(d).toISOString().slice(0,10)===d)||from>to)throw Error('راجع الفترة');
 const lock=LockService.getScriptLock();lock.waitLock(25000);
 try{
  const {stats,requests}=compareArchive65_(from,to,limit_());
  if(!stats.days)throw Error("لا توجد تواريخ مشتركة صالحة في الأرشيف والحصر للفترة المطلوبة");
  const token=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify([from,to,limit_(),requests])));
  if(data.apply){
   if(token!==data.token)throw Error('تغيرت البيانات أو السياسة، أعد المعاينة');
   verifiedCommit66_(requests,stats);
  }
  return {success:true,...stats,token};
 }finally{lock.releaseLock();}
}
function noteV6_(r,date,session){
 return ['المعلم: '+r.teacher,'التاريخ: '+date,'الجلسة: Session '+session,'المادة: '+(r.subject||''),'الأصلي: '+(r.originalTeacher||r.teacher)].join('\n');
}
function scoreV6_(total,absent,cfg){
 if(!total)return null;
 const value=cfg.method==='deduct'?1.5-absent*Number(cfg.penalty||0.25):1.5*(total-absent)/total;
 return Number(Math.max(0,Math.min(1.5,value)).toFixed(2));
}
function groupV6_(x){
 const s=String(x||'').toLowerCase().replace(/[\s._-]/g,'');
 return ({علوم:'sciences',science:'sciences',رياضة:'math',رياضيات:'math',maths:'math',فرنسي:'french',فرنساوي:'french',ألماني:'german',الماني:'german',germany:'german',مسلم:'muslim',مسلمة:'muslim',اسلامي:'muslim',مسيحي:'christian',مسيحية:'christian'})[s]||s;
}
function eligibleV6_(r,p){
 return ['lang','section','religion'].every(k=>!r[k]||r[k]==='all'||groupV6_(r[k])===groupV6_(p[k]));
}
function profilesV6_(){
 const sh=schoolBook69_().getSheetByName(DATA_SHEET),map=new Map();
 const rc=sh?religionColumnV61_(sh):0;
 if(sh&&sh.getLastRow()>=8)sh.getRange(8,1,sh.getLastRow()-7,rc||6).getDisplayValues().forEach(r=>{
   if(r[0]&&r[2])map.set(keyV6_(r[0],r[2]),{lang:r[4],section:r[5],religion:r[rc-1]});
 });
 return map;
}

function religionColumnV61_(sh){
 const names=sh.getRange(7,1,1,sh.getLastColumn()).getDisplayValues()[0];
 const hits=[];
 names.forEach((v,i)=>{if(i>=17&&/^(الديانة|الدين|religion)$/i.test(String(v).trim()))hits.push(i+1);});
 if(hits.length>1)throw Error("توجد أعمدة ديانة مكررة في بيانات");
 return hits[0]||0;
}
function religionCellV6_(sheet,row,value){
 let col=religionColumnV61_(sheet);
 if(!col&&value){
   if(!['muslim','christian'].includes(groupV6_(value)))throw Error("راجع الديانة");
   col=Math.max(18,sheet.getLastColumn()+1);
   if(col>sheet.getMaxColumns())sheet.insertColumnsAfter(sheet.getMaxColumns(),col-sheet.getMaxColumns());
   sheet.getRange(7,col).setValue("الديانة");
 }
 if(!col){CacheService.getScriptCache().put('v6profiles',String(Date.now()),21600);return;}
 const cell=sheet.getRange(row,col),old=cell.getDisplayValue();
 if(value!==old){
  if(cell.getFormula()||[old,value].some(x=>x&&!['muslim','christian'].includes(groupV6_(x))))throw Error('راجع عمود الديانة في بيانات قبل تعديل الديانة');
  cell.setValue(value);
 }
 CacheService.getScriptCache().put('v6profiles',String(Date.now()),21600);
}

function inspectSubjectsV6_(){
 const ss=schoolBook69_(),sh=ss.getSheetByName("ASC_Timetable");
 const result={records:0,withSubject:0,matched:0,subjects:[],missingDays:[],missingPeriods:[],message:""};
 if(!sh||sh.getLastRow()<2){result.message="الجدول فارغ. استورد ملف Excel من إعداد جدول aSc.";return result;}
 const settings=ss.getSheetByName("ASC_Config");
 let cfg={};
 if(settings)settings.getDataRange().getDisplayValues().forEach(r=>{
   if(r[0]==="config")try{cfg=JSON.parse(r[1])||{};}catch(e){}
 });
 const subjects=new Set(),days=new Set(),periods=new Set();
 sh.getRange(2,1,sh.getLastRow()-1,6).getDisplayValues().forEach(row=>{
   const [d,p,cl,t,,s]=row.map(v=>String(v||"").trim());
   if(!d&&!p&&!cl&&!t&&!s)return;
   result.records++;
   const day=String((cfg.days||{})[d]),session=String((cfg.periods||{})[p]);
   const okDay=/^[0-6]$/.test(day),okPeriod=/^[1-5]$/.test(session);
   if(!okDay)days.add(d||"فارغ");
   if(!okPeriod)periods.add(p||"فارغ");
   if(!s)return;
   result.withSubject++;
   if(okDay&&okPeriod&&cl&&t){subjects.add(s);result.matched++;}
 });
 result.missingDays=Array.from(days);result.missingPeriods=Array.from(periods);
 result.subjects=Array.from(subjects).sort();
 const details=[];
 if(!result.withSubject)details.push("لا توجد أسماء مواد في العمود F من ASC_Timetable. أعد استيراد جدول Excel من واجهة V6 بعد مراجعة المواد.");
 if(days.size)details.push("أيام غير مطابقة: "+result.missingDays.join("، "));
 if(periods.size)details.push("حصص غير مطابقة: "+result.missingPeriods.join("، "));
 if(days.size||periods.size)details.push("راجع الأيام والحصص ثم اضغط حفظ المطابقة وحد الغياب.");
 if(result.withSubject&&result.withSubject<result.records)details.push("عدد الصفوف دون مادة: "+(result.records-result.withSubject));
 if(!details.length)details.push(result.matched?"جدول المواد جاهز":"راجع أسماء المعلمين والفصول.");
 result.message=details.join(" ");
 return result;
}
function diagnoseSubjectsV6(){
 const result=inspectSubjectsV6_();
 console.log(JSON.stringify(result));
 return result;
}

function combineMark63_(prev,next){
 const raw=clean66_(next).replace(/^غائبة$/,'غ').replace(/^حاضرة$/,'ح');
 const mark=raw==='غائب'?'غ':raw==='حاضر'?'ح':raw==='مرضى'?'مرضي':raw;
 if(!mark)return prev||'';
 if(!prev||prev===mark)return mark;
 return 'تعارض';
}
// Read-only audit. Log column letters and row numbers, never student identities.
function diagnoseDuplicatesV63(){
 const sheet=schoolBook69_().getSheetByName('حفظ الغياب اليومي');
 if(!sheet)throw Error('ورقة حفظ الغياب اليومي غير موجودة');
 const byKey={};
 historyColumns_(sheet,'2000-01-01','2099-12-31',false,true).forEach(c=>{
  const key=c.date+'|'+c.session;
  (byKey[key]||(byKey[key]=[])).push(c.col);
 });
 const letter=n=>{let s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}return s;};
 const n=sheet.getLastRow()-7;
 const entries=[];
 Object.keys(byKey).filter(k=>byKey[k].length>1).forEach(key=>{
   const columns=byKey[key];
   const data=columns.map(c=>n>0?sheet.getRange(8,c,n,1).getDisplayValues():[]);
   const conflicts=[];
   for(let i=0;i<n;i++){
    if(data.reduce((val,col)=>combineMark63_(val,col[i][0]),'')==='تعارض')conflicts.push(i+8);
   }
   entries.push({key,columns:columns.map(letter),conflictCount:conflicts.length,firstRows:conflicts.slice(0,20)});
 });
 console.log(JSON.stringify({duplicateGroups:entries.length,entries}));return entries;
}

// V6.4 — fetch the timetable separately from the attendance matrix.
// Never scan note fields, the archive, or live attendance for a daily-summary report.
function read64_(ranges,raw){
 return Sheets.Spreadsheets.Values.batchGet(schoolBook69_().getId(),{
  ranges,majorDimension:"ROWS",valueRenderOption:raw?"UNFORMATTED_VALUE":"FORMATTED_VALUE",dateTimeRenderOption:"SERIAL_NUMBER"
 }).valueRanges.map(x=>x.values||[]);
}
function schoolDay64_(v){
 if(typeof v==='number')return v>=36526&&v<73051?new Date((Math.floor(v)-25569)*86400000).toISOString().slice(0,10):"";
 const s=String(v||"").replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632))).replace(/[\u200e\u200f\u202a-\u202e\s]/g,"");
 const parts=s.match(/^(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})$/);
 if(!parts)return "";
 const [a,b,c]=parts.slice(1).map(Number),year=a>=2000?a:c,day=a>=2000?c:a;
 if(year<2000||year>2099)return "";
 const dt=new Date(Date.UTC(year,b-1,day));
 return dt.getUTCFullYear()===year&&dt.getUTCMonth()===b-1&&dt.getUTCDate()===day?dt.toISOString().slice(0,10):"";
}
function column64_(n){
 let s="";while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26);}return s;
}
function subjects64_(cfgRows,table){
 const setting=cfgRows.find(r=>r[0]==="config");
 const cfg=setting?JSON.parse(setting[1]):{};
 const map=new Map();
 table.forEach(row=>{
  const [d,p,c,t,,s,lang,section,religion]=row;
  const day=String((cfg.days||{})[d]),session=String((cfg.periods||{})[p]),subject=String(s||"").trim();
  const cl=classV6_(c||"");
  if(!subject||!cl||!t||!/^\d$/.test(day)||+day>6||! /^[1-5]$/.test(session))return;
  if(!map.has(subject))map.set(subject,new Map());
  const byClass=map.get(subject);
  if(!byClass.has(cl))byClass.set(cl,[]);
  byClass.get(cl).push({day:+day,session:+session,teacher:String(t).trim(),lang,section,religion});
 });
 if(!map.size)throw Error("راجع العمود F في ASC_Timetable ومطابقة الأيام والسشنات");
 return {cfg,map,subjects:Array.from(map.keys()).sort()};
}
function termV6_(data){
 if(data.source==="sessions"&&data.subject)return archiveTerm63_(data);
 const started=Date.now(),list=!data.subject&&!data.allSubjects;
 let cache,key;
 try{
  cache=CacheService.getScriptCache();key="subjects64:"+schoolBook69_().getId();
  if(list&&!data.refresh){
   const cached=cache.get(key);if(cached)return JSON.parse(cached);
  }
 }catch(e){cache=null;}
 const ranges=["'ASC_Config'!A1:B","'ASC_Timetable'!A2:I"];
 if(!list)ranges.push("'حصر الغياب'!7:7","'بيانات'!7:7");
 const [config,table,header,profileHeader]=read64_(ranges,true);
 const {cfg,map,subjects}=subjects64_(config,table);
 const result={success:true,source:"summary",subjects,method:cfg.method||"ratio",penalty:Number(cfg.penalty||0.25)};
 if(cache){try{cache.put(key,JSON.stringify(result),180);}catch(e){}}
 if(list)return result;
 const {from,to}=data;
 if(![from,to].every(x=>/^20\d\d-(0[1-9]|1[012])$/.test(x))||from>to)throw Error("راجع شهور الترم");
 if(!data.allSubjects&&!map.has(data.subject))throw Error("حدّث قائمة المواد");
 const today=Utilities.formatDate(new Date(),Session.getScriptTimeZone(),"yyyy-MM-dd");
 const dates=new Map();
 (header[0]||[]).forEach((h,i)=>{
  if(i<4)return;
  const date=schoolDay64_(h);
  if(!date||date>today||date.slice(0,7)<from||date.slice(0,7)>to)return;
  if(!dates.has(date))dates.set(date,[]);
  dates.get(date).push(i);
 });
 if(!dates.size)throw Error("لا توجد أعمدة تواريخ في حصر الغياب ضمن هذه الفترة حتى اليوم");
 const dayGroups=Array.from({length:7},()=>[]);
 const all=Array.from(dates.values()).flat(),first=Math.min(...all),last=Math.max(...all);
 Array.from(dates.keys()).sort().forEach(date=>dayGroups[new Date(date+"T12:00:00Z").getUTCDay()].push({date,indices:dates.get(date).map(i=>i-first)}));
 const selected=data.allSubjects?subjects:[data.subject];
 const sets=selected.flatMap(s=>Array.from(map.get(s).values()).flat());
 const filtered=sets.some(r=>["lang","section","religion"].some(k=>r[k]&&r[k]!=="all"));
 const needReligion=sets.some(r=>r.religion&&r.religion!=="all");
 const rc=(profileHeader[0]||[]).findIndex((v,i)=>i>=17&&/^(الديانة|الدين|religion)$/i.test(String(v).trim()))+1;
 const reads=["'حصر الغياب'!A8:D","'حصر الغياب'!"+column64_(first+1)+"8:"+column64_(last+1)];
 if(filtered)reads.push("'بيانات'!A8:F");
 if(needReligion&&rc)reads.push("'بيانات'!"+column64_(rc)+"8:"+column64_(rc));
 const [roster,marks,profiles=[],religions=[]]=read64_(reads,false);
 const profileMap=new Map(),codeMap=new Map();
 profiles.forEach((v,i)=>{
  const profile={lang:v[4],section:v[5],religion:(religions[i]||[])[0]};
  if(v[0]&&v[2])profileMap.set(keyV6_(v[0],v[2]),profile);
  if(v[3])codeMap.set(String(v[3]).trim(),profile);
 });
 const students=new Map(),seen=new Set();
 roster.forEach(([seat,name,cls,code],i)=>{
   if(!seat||!name||!cls)return;
   const cl=classV6_(cls),key=keyV6_(seat,cl);
   if(seen.has(key))throw Error("تكرار رقم الجلوس داخل الفصل في حصر الغياب "+key);
   seen.add(key);
   const profile=(code&&codeMap.get(String(code).trim()))||profileMap.get(key)||{};
   const values=marks[i]||[];
   const week=dayGroups.map(days=>{
    const abs=[],conflicts=[];let registered=0;
    days.forEach(({date,indices})=>{
      let status="";
      indices.forEach(k=>{
       const mark=String(values[k]||"").replace(/[\u200e\u200f]/g,"").trim();
       if(["غ","غائب","ح","حاضر","مرضي","مرضى"].includes(mark))status=combineMark63_(status,mark);
      });
      if(status==="تعارض")conflicts.push(date);
      if(status==="غ")abs.push(date);
      if(status==="غ"||status==="ح")registered++;
    });
    return {abs,conflicts,registered};
   });
   if(!students.has(cl))students.set(cl,[]);
   students.get(cl).push({seat,name,cl,profile,week});
 });
 const reports=Object.create(null);
 selected.forEach(subject=>{
  const rows=[];
  map.get(subject).forEach((lessons,cl)=>{
   const plans=new Map();
   (students.get(cl)||[]).forEach(({seat,name,profile,week})=>{
    const group=JSON.stringify([profile.lang,profile.section,profile.religion]);
    if(!plans.has(group)){
      const names=new Set(),slots=new Map();
      lessons.filter(r=>eligibleV6_(r,profile)).forEach(r=>{
       names.add(r.teacher);
       if(!slots.has(r.day))slots.set(r.day,new Set());
       slots.get(r.day).add(r.session);
      });
      plans.set(group,{teacher:Array.from(names).join("، "),slots});
    }
    const {teacher,slots}=plans.get(group);
    if(!slots.size)return;
    let total=0,absent=0;const absenceDates=[],conflicts=[];
    slots.forEach((sessions,day)=>{
      const w=week[day];total+=w.registered*sessions.size;absent+=w.abs.length*sessions.size;
      absenceDates.push(...w.abs);conflicts.push(...w.conflicts);
    });
    rows.push({seat,name,cl,teacher,total,absent,absentDays:absenceDates.length,absenceDates:absenceDates.sort(),conflicts,...grades65_(total,absent,conflicts,cfg)});
   });
  });
  reports[subject]=rows;
 });
 result.dateCount=dates.size;result.serverMs=Date.now()-started;
 if(data.allSubjects)result.reports=reports;else result.rows=reports[data.subject];
 return result;
}

function clearList64_(){
 try{CacheService.getScriptCache().remove("subjects64:"+schoolBook69_().getId());}catch(e){}
}

function grades65_(total,absent,conflicts,cfg){
 const attendance=conflicts.length?"مراجعة":scoreV6_(total,absent,cfg);
 return {attendance,participation:3.5,score:attendance};
}
// Shared plan for automatic policy saves and manual date-range recalculation.
// Read only. The caller commits the requested settings and the plan atomically.
function compareArchive65_(from,to,minimum){
 const book=schoolBook69_(),src=book.getSheetByName('حفظ الغياب اليومي'),dst=book.getSheetByName('حصر الغياب');
 const students=roster66_(src),targets=roster66_(dst);
 const stats={minimum,days:0,checked:0,skipped:0,protected:0,missingStudents:0,missingDates:0,count:0,toPresent:0,toAbsent:0,examples:[]};
 Object.assign(stats,{special:0,formulas:0,conflicts:0,byCode:0,noArchive:0,unrecordedAbsent:0,blocked:[]});
 const requests=[],days=new Map(),columns=new Map();
 historyColumns_(dst,from,to,true,true).forEach(x=>{
   columns.set(x.date,columns.has(x.date)||x.session?0:x.col);
 });
 historyColumns_(src,from,to,false,true).forEach(x=>{
   if(!days.has(x.date))days.set(x.date,[]);
   days.get(x.date).push(x);
 });
 const dates=Array.from(days.keys()).filter(d=>columns.get(d)>0).sort();
 stats.noArchive=Array.from(columns.keys()).filter(d=>!days.has(d)).length;stats.missingDates=days.size-dates.length;stats.days=dates.length;
 if(!dates.length)return {stats,requests};
 const first=Math.min(...dates.map(d=>columns.get(d))),last=Math.max(...dates.map(d=>columns.get(d)));
 const dest=dst.getRange(8,first,dst.getLastRow()-7,last-first+1);
 const existing=dest.getDisplayValues(),formulas=dest.getFormulas();
 const people=[],used=new Set();
 stats.identityMatches=[];stats.identityReview=[];
 students.rows.forEach(s=>{
   const r=s.row;
   const {match,exact,reason,candidate}=identity68_(s,students,targets);
   if(!match){
     stats.missingStudents++;
     if(stats.identityReview.length<20)stats.identityReview.push([r,candidate||null,reason]);
     return;
   }
   if(reason==='fallback')stats.identityMatches.push([r,match.row]);
   if(used.has(match.row))throw Error('تعارض مطابقة صف الحصر '+match.row);
   used.add(match.row);
   if(exact)stats.byCode++;
   people.push({r,target:match.row});
 });
 people.sort((a,b)=>a.target-b.target);
 const sourceCols=dates.flatMap(d=>days.get(d).map(c=>c.col));
 const start=Math.min(...sourceCols),end=Math.max(...sourceCols);
 const archive=src.getRange(8,start,src.getLastRow()-7,end-start+1).getDisplayValues();
 const id=dst.getSheetId();
 dates.forEach(date=>{
   const c=columns.get(date),offset=c-first,cols=days.get(date);
   let run=null,previous=-1;
   people.forEach(({r,target})=>{
     const statuses=['','','','',''];
     for(const col of cols){
       const mark=String(archive[r-8][col.col-start]||'').trim();
       if(mark)statuses[col.session-1]=combineMark63_(statuses[col.session-1],mark);
     }
     const old=combineMark63_('',existing[target-8][offset]);
     const cell=column64_(c)+target;
     function blocked(reason){
       stats[reason]++;
       if(stats.blocked.length<8)stats.blocked.push([date,cell,reason]);
     }
     if(!statuses.some(Boolean)){
       stats.skipped++;
       if(old==='غ')blocked('unrecordedAbsent');
       return;
     }
     if(formulas[target-8][offset]){stats.protected++;blocked('formulas');return;}
     if(!['','غ','ح'].includes(old)){stats.protected++;blocked('special');return;}
     if(statuses.some(x=>!['','غ','ح','مرضي'].includes(x))){
       stats.protected++;blocked('conflicts');return;
     }
     const status=dayStatus_(statuses,minimum);
     if(!status){stats.skipped++;return;}
     stats.checked++;
     if(combineMark63_('',old)===status)return;
     if(status==='ح'&&['غ','غائب'].includes(old))stats.toPresent++;
     if(status==='غ'&&['ح','حاضر'].includes(old))stats.toAbsent++;
     if(stats.examples.length<8)stats.examples.push([date,cell,statuses.filter(m=>m==='غ').length+' غياب',old||'—','إلى',status].join(' '));
     if(!run||target!==previous+1){
       run={start:{sheetId:id,rowIndex:target-1,columnIndex:c-1},rows:[],fields:'userEnteredValue'};
       requests.push({updateCells:run});
     }
     run.rows.push({values:[{userEnteredValue:{stringValue:status}}]});
     previous=target;stats.count++;
   });
 });
 return {stats,requests};
}

function clean66_(v){
 return String(v==null?'':v).normalize('NFKC').replace(/[\u061c\u0640\u064b-\u065f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')
 .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).trim();
}
function roster66_(sheet){
 if(!sheet||sheet.getLastRow()<8)throw Error('راجع ورقتي حفظ الغياب اليومي وحصر الغياب والصف 8');
 const rows=[],codes=new Map(),keys=new Map();
 function add(map,id,item){if(id)map.set(id,map.has(id)?null:item);}
 sheet.getRange(8,1,sheet.getLastRow()-7,4).getDisplayValues().forEach((v,i)=>{
   const seat=clean66_(v[0]),cl=clean66_(v[2]),code=clean66_(v[3]);
   const key=seat&&cl?keyV6_(seat,cl):'';
   if(!code&&!key)return;
   const item={row:i+8,code,key,name:clean66_(v[1]).replace(/\s+/g,' '),cl:cl.toUpperCase().replace(/\s/g,'')};
   rows.push(item);add(codes,code,item);add(keys,key,item);
 });
 return {rows,codes,keys};
}
function verifiedCommit66_(requests,stats){
 const book=schoolBook69_(),id=book.getSheetByName('حصر الغياب').getSheetId();
 const changes=requests.map(r=>r.updateCells).filter(u=>u&&u.start.sheetId===id);
 commitV6_(requests);
 stats.verified=0;
 if(!stats.count)return;
 const first=Math.min(...changes.map(u=>u.start.columnIndex));
 const last=Math.max(...changes.map(u=>u.start.columnIndex));
 const end=Math.max(...changes.map(u=>u.start.rowIndex+u.rows.length));
 const range="'حصر الغياب'!"+column64_(first+1)+"8:"+column64_(last+1)+end;
 const data=Sheets.Spreadsheets.Values.get(book.getId(),range).values||[];
 const missed=[];
 changes.forEach(u=>u.rows.forEach((row,i)=>{
   const r=u.start.rowIndex+i,c=u.start.columnIndex;
   if((data[r-7]||[])[c-first]===row.values[0].userEnteredValue.stringValue)stats.verified++;
   else if(missed.length<6)missed.push(column64_(c+1)+(r+1));
 }));
 if(stats.verified!==stats.count)throw Error('تم إرسال التعديلات وتأكد حفظ '+stats.verified+' من '+stats.count+' فقط. راجع حصر الغياب في '+missed.join('، '));
}
function diagnoseSyncV66(){return runSync66_(false);}
function applySyncV66(){return runSync66_(true);}
function runSync66_(apply){
 const lock=LockService.getScriptLock();lock.waitLock(25000);
 try{
   const book=schoolBook69_(),sh=book.getSheetByName('ASC_Config');
   const cfg=sh&&sh.getDataRange().getDisplayValues().slice(1).filter(r=>r[0]==='config');
   if(!cfg||cfg.length!==1)throw Error('راجع سجل config في ASC_Config');
   const minimum=Number(JSON.parse(cfg[0][1]).minimum);
   if(!Number.isInteger(minimum)||minimum<1||minimum>5)throw Error('احفظ حد الغياب من إعدادات المدير أولاً');
   const today=Utilities.formatDate(new Date(),book.getSpreadsheetTimeZone(),'yyyy-MM-dd');
   const {stats,requests}=compareArchive65_('2000-01-01',today,minimum);
   if(apply)verifiedCommit66_(requests,stats);
   const result={file:book.getName(),apply,through:today,...stats};
   console.log(JSON.stringify(result));return result;
 }finally{lock.releaseLock();}
}

function identity68_(s,a,b){
 const {code,key}=s;
 const exact=code&&a.codes.get(code)&&b.codes.get(code);
 if(exact)return {match:exact,exact:true};
 const t=key&&a.keys.get(key)===s&&b.keys.get(key);
 if(!t)return {reason:'لا توجد مطابقة فريدة لرقم الجلوس والفصل'};
 const reject=reason=>({candidate:t.row,reason});
 const duplicate=code&&a.codes.get(code)===null||t.code&&b.codes.get(t.code)===null;
 if(duplicate||code&&t.code&&code!==t.code||t.code&&a.codes.has(t.code)||code&&b.codes.has(code)){
   if(s.cl!==t.cl)return reject('اختلاف الفصل أو الشعبة');
   if(!s.name||s.name!==t.name||s.name.split(' ').length<2)return reject('راجع الاسم الكامل في العمود B');
   if(t.code&&b.codes.get(t.code)===t&&a.codes.get(t.code)&&a.codes.get(t.code)!==s)
     return reject('الكود الفريد يحجز صف الحصر لطالب آخر');
   return {match:t,reason:'fallback'};
 }
 return {match:t};
}
function applySyncV68(){return runSync66_(true);}
function diagnoseSyncV68(){return runSync66_(false);}
// إضافة مستقلة إلى V6.8 للقراءة فقط. لا تستبدل doGet.gs.
function auditRemainingV68(){
 const book=schoolBook69_(),src=book.getSheetByName('حفظ الغياب اليومي'),dst=book.getSheetByName('حصر الغياب');
 const cfg=book.getSheetByName('ASC_Config').getDataRange().getDisplayValues().filter(r=>r[0]==='config');
 if(cfg.length!==1)throw Error('راجع إعدادات المدير');
 const minimum=Number(JSON.parse(cfg[0][1]).minimum);
 if(!Number.isInteger(minimum)||minimum<1||minimum>5)throw Error('راجع الحد');
 const end=Utilities.formatDate(new Date(),book.getSpreadsheetTimeZone(),'yyyy-MM-dd');
 const a=roster66_(src),b=roster66_(dst),matched=new Map(),unmatched=[];
 for(const s of a.rows){
   const {match:t,candidate,reason}=identity68_(s,a,b);
   if(!t){
     unmatched.push({archive:s.row,summaryCandidate:candidate||null,reason});
   }else{
     if(matched.has(t.row))throw Error('تكرار مطابقة صف '+t.row);
     matched.set(t.row,s.row);
   }
 }
 const days=new Map(),dates=new Map();
 for(const x of historyColumns_(src,'2000-01-01',end,false,true)){
   if(!days.has(x.date))days.set(x.date,[]);
   days.get(x.date).push(x);
 }
 for(const x of historyColumns_(dst,'2000-01-01',end,true,true)){
   if(!dates.has(x.date))dates.set(x.date,[]);
   dates.get(x.date).push(x);
 }
 function grid(sheet){return sheet.getRange(8,1,sheet.getLastRow()-7,sheet.getLastColumn()).getDisplayValues();}
 const raw=grid(src),daily=grid(dst),counts={},examples={},special={};
 function add(reason,cell,date,row,n){
   counts[reason]=(counts[reason]||0)+1;
   const list=examples[reason]||(examples[reason]=[]);
   if(list.length<12)list.push([cell,date,row||null,n]);
 }
 let valid=0;
 for(const t of b.rows){
   const r=matched.get(t.row);
   for(const [date,cols] of dates){
     for(const x of cols){
       const mark=combineMark63_('',daily[t.row-8][x.col-1]);
       if(!mark||mark==='ح')continue;
       const cell=column64_(x.col)+t.row;
       if(mark!=='غ'){
         if(r&&days.has(date)&&days.get(date).some(c=>clean66_(raw[r-8][c.col-1]))){
           const label=['مرضي','إذن','اذن','عذر','معذور','مأمورية'].includes(mark)?mark:'أخرى';
           special[label]=(special[label]||0)+1;
         }
         continue;
       }
       if(!r){add('unmatched',cell,date);continue;}
       if(cols.length!==1||x.session){add('duplicateDate',cell,date,r);continue;}
       if(!days.has(date)){add('noArchive',cell,date,r);continue;}
       const marks=['','','','',''];
       for(const c of days.get(date))marks[c.session-1]=combineMark63_(marks[c.session-1],raw[r-8][c.col-1]);
       if(!marks.some(Boolean)){add('empty',cell,date,r);continue;}
       if(marks.some(m=>!['','ح','غ','مرضي'].includes(m))){add('conflict',cell,date,r);continue;}
       const n=marks.filter(m=>m==='غ').length;
       if(n>=minimum)valid++;
       else add('belowLimit',cell,date,r,n);
     }
   }
 }
 const out={minimum,valid,counts,examples,special,unmatched:unmatched.slice(0,20),summaryRowsWithoutMatch:b.rows.filter(t=>!matched.has(t.row)).map(t=>t.row).slice(0,20)};
 console.log(JSON.stringify(out));return out;
}

function diagnoseSyncV69(){return runSync66_(false);}
function applySyncV69(){
 const sync=runSync66_(true);
 const audit=auditRemainingV68();
 return {sync,audit};
}
