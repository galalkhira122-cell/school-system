/************************************************
 * SHEETS
 ************************************************/

const DATA_SHEET = "بيانات";

const ABSENCE_SHEET = "Sheet1";

const USERS_SHEET = "Users";

const FIRST_ROW = 2;

const BACKEND_VERSION = "2026-07-29-school-year-A3";

/************************************************
 * MAIN API
 ************************************************/

function doPost(e){

  try{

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
case "getHistoricalSessions": result = historicalSessions_(data); break;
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
case "saveAscSettings": result = ascSaveSettings_(data); break;
case "importAscTimetable": result = ascImport_(data); break;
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
      SpreadsheetApp
      .getActive()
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
    SpreadsheetApp
    .getActive()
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
    SpreadsheetApp
    .getActive()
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
    SpreadsheetApp
    .getActive()
    .getSheetByName(
      DATA_SHEET
    );

  const values =
    sheet
    .getRange(
      FIRST_ROW,
      3,
      sheet.getLastRow()-1,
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
    SpreadsheetApp
    .getActive()
    .getSheetByName(
      DATA_SHEET
    );

  const values =
    sheet
    .getRange(
      FIRST_ROW,
      7,
      sheet.getLastRow()-1,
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

  const sheet = SpreadsheetApp.getActive().getSheetByName(DATA_SHEET);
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
    SpreadsheetApp
    .getActive()
    .getSheetByName(
      DATA_SHEET
    );

  const values =
    sheet
    .getRange(
      FIRST_ROW,
      1,
      sheet.getLastRow()-1,
      8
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

      section:studentSection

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

    const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1");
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
      // A physical Session column is reused every day. Clear the WHOLE column once
      // before switching its header, otherwise yesterday's values in other classes
      // could be interpreted as today's attendance.
      if(previousHeader.indexOf(today)===-1){
        const allLastRow = sheet.getLastRow();
        if(allLastRow >= 8){
          // Clear only values. Old comments outside the current class are harmless metadata
          // and clearing thousands of comments makes Apps Script saves much slower.
          sheet.getRange(8,targetCol,allLastRow-7,1).clearContent();
        }
      }
      const targetRange = sheet.getRange(minRow,targetCol,rowCount,1);
      const posByRow = new Map();
      for(let i=0;i<rowCount;i++) posByRow.set(minRow+i,i);

      // Fast path: the attendance screen sends the whole contiguous class roster.
      // Build values/comments in memory and avoid two extra Sheet reads on every save.
      const coversWholeBlock = records.length === rowCount && rows.every((row,i)=>row===minRow+i);
      let values, comments;
      if(coversWholeBlock){
        values = Array.from({length:rowCount},()=>[""]);
        comments = Array.from({length:rowCount},()=>[""]);
      }else{
        // Safe fallback for partial/non-contiguous saves: preserve untouched rows.
        values = targetRange.getDisplayValues();
        comments = targetRange.getComments();
      }

      for(let i=0;i<records.length;i++){
        const idx=posByRow.get(rows[i]);
        const r=records[i];
        values[idx][0]=r.status==="غ"?"غ":"ح";
        comments[idx][0]="المعلم: "+String(r.teacher||"")+"\nالتاريخ: "+today+"\nالجلسة: "+sessionName;
      }

      targetRange.setValues(values);
      targetRange.setComments(comments);
      if(previousHeader !== today+" - "+sessionName)
        sheet.getRange(HEADER_ROW,targetCol).setValue(today+" - "+sessionName);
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
    const sheet=SpreadsheetApp.getActive().getSheetByName("Sheet1");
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
    const confirmed=records.every(function(r,i){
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

    const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1");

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
          absentDays[dayKey] = true;
        }

        if(status === "ح"){
          presentDays[dayKey] = true;
        }

      }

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

    const sheet = SpreadsheetApp.getActive().getSheetByName("بيانات");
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

    const sheet = SpreadsheetApp.getActive().getSheetByName("بيانات");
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

  const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1");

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

  const ss = SpreadsheetApp.getActive();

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
      .getComments();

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
      SpreadsheetApp
      .getActive()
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
      SpreadsheetApp
      .getActive()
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
  const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1");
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
    // لا نعتبر الخانة الفارغة حضوراً أو غياباً؛ نعتمد آخر حالة مسجلة فعلياً.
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

  const sheet = SpreadsheetApp.getActive().getSheetByName("حصر الغياب");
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
    SpreadsheetApp
    .getActive()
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

  const sheet = SpreadsheetApp.getActive().getSheetByName("Users");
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

  const sheet = SpreadsheetApp.getActive().getSheetByName("Users");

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

  const sheet = SpreadsheetApp.getActive().getSheetByName("Users");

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

  const sheet = SpreadsheetApp.getActive().getSheetByName("Users");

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
      SpreadsheetApp
      .getActive()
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

  const ss = SpreadsheetApp.getActive();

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

    const ss = SpreadsheetApp.getActive();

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
      SpreadsheetApp.getActiveSpreadsheet();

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
      SpreadsheetApp
      .getActive()
      .getSheetByName("بيانات");

    const values =
      sheet
      .getRange("I7:O8")
      .getDisplayValues();

    const sessions = values[0];
    const times = values[1];

    const now = new Date();

    const currentMinutes =
      now.getHours() * 60 + now.getMinutes();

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
      if(h >= 1 && h <= 6){
        h += 12;
      }

      return h * 60 + m;

    }

    function parseRange(text){

      const parts =
        String(text || "")
        .split("-");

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
        start:start,
        end:end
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

    const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1");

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

      let hasAbsence = false;

      for(let i=0;i<todayCols.length;i++){

        const c = todayCols[i];

        const value = String(row[START_COL - 1 + c] || "")
          .replace(/\s/g,"")
          .trim();

        if(value.indexOf("غ") !== -1){
          hasAbsence = true;
          break;
        }

      }

      if(hasAbsence){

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

  const sheet = SpreadsheetApp.getActive().getSheetByName("Sheet1");

  const headers =
    sheet.getRange("E7:K7").getDisplayValues()[0];

  const rows =
    sheet.getRange("A8:K15").getDisplayValues();

  Logger.log("HEADERS: " + JSON.stringify(headers));
  Logger.log("ROWS: " + JSON.stringify(rows));

}
function getDashboardLiveData(){

  try{

    const ss = SpreadsheetApp.getActive();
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
      let rowAbsent = false;

      todayCols.forEach(c=>{

        const value =
          String(row[START_COL - 1 + c] || "")
          .replace(/\s/g,"")
          .trim();

        if(value.includes("ح") || value.includes("غ") || value.includes("مرضي")){
          rowRegistered = true;
        }

        if(value.includes("غ")){
          rowAbsent = true;
        }

      });

      if(rowRegistered){
        registeredSet[className] = true;
      }

      if(rowAbsent){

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

    const ss = SpreadsheetApp.getActive();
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

      let rowAbsent = false;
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
          rowAbsent = true;
        }

        if(value.includes("ح")){
          rowPresent = true;
        }

      });

      if(rowAbsent){
        classMap[className].absentCount++;
      }

      if(rowPresent && !rowAbsent){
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
      SpreadsheetApp
      .getActive()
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
    if(!year || ![1,2,3,4,5,9,10,11,12].includes(monthNumber)) throw new Error("الشهر أو السنة غير صحيحين: month="+String(data.month)+", year="+String(data.year));

    const sheet = SpreadsheetApp.getActive().getSheetByName("حصر الغياب");
    if(!sheet) throw new Error("لم يتم العثور على صفحة حصر الغياب");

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

  try{

    const sheet =
      SpreadsheetApp
      .getActive()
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

    const ss = SpreadsheetApp.getActive();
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

    const ss = SpreadsheetApp.getActive();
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

    const ss = SpreadsheetApp.getActive();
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

    const ss = SpreadsheetApp.getActive();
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

  const ss = SpreadsheetApp.getActive();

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
      SpreadsheetApp
      .getActive()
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
      SpreadsheetApp
      .getActive()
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
      SpreadsheetApp
      .getActive()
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

  try{

    const sheet =
      SpreadsheetApp
      .getActive()
      .getSheetByName("Sheet1");

    if(!sheet){
      return {
        success:false,
        error:"لم يتم العثور على صفحة Sheet1"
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

    records.forEach((item)=>{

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
          item.studentName || "",
          item.date || "",
          item.sessionName || "",
          oldStatus,
          newStatus,
          "تعديل غياب Session من صفحة تسجيل الغياب"
        ]);

      }

    });

    return {
      success:true,
      message:"تم حفظ تعديلات غياب الـ Sessions"
    };

  }catch(error){

    return {
      success:false,
      error:error.toString()
    };

  }

}
/**
 * Fast attendance roster loader.
 * Returns the filtered student roster + today's status in ONE API request.
 * Read-only: does not write to any sheet.
 */
function getAttendanceStudentsFast(data){
  const t0 = Date.now();
  try{
    data = data || {};
    const className = String(data.className || "").trim();
    const lang = String(data.lang || "all").trim();
    const section = String(data.section || "all").trim();
    if(!className) return {success:false,error:"اختر الفصل أولًا"};

    const ss = SpreadsheetApp.getActive();
    const dataSheet = ss.getSheetByName(DATA_SHEET);
    const attendanceSheet = ss.getSheetByName(ABSENCE_SHEET);
    if(!dataSheet) throw new Error("لم يتم العثور على ورقة " + DATA_SHEET);
    if(!attendanceSheet) throw new Error("لم يتم العثور على ورقة " + ABSENCE_SHEET);
    const cache = CacheService.getScriptCache();

    // Master roster: cache per class/filter. On a miss, locate the class in column C
    // server-side and read only the class block instead of the whole student sheet.
    const rosterKey = "attendance_roster_v5_" + Utilities.base64EncodeWebSafe(className+"|"+lang+"|"+section).slice(0,80);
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
          const vals=dataSheet.getRange(min,1,max-min+1,6).getDisplayValues();
          vals.forEach(function(row){
            const seat=String(row[0]||"").trim(), name=String(row[1]||"").trim(), cls=String(row[2]||"").trim();
            const code=String(row[3]||"").trim(), studentLang=String(row[4]||"").trim(), studentSection=String(row[5]||"").trim();
            if(!seat||!name||cls!==className) return;
            if(lang!=="all"&&studentLang!==lang) return;
            if(section!=="all"&&studentSection!==section) return;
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
    const ss = SpreadsheetApp.getActive();
    const dataSheet = ss.getSheetByName(DATA_SHEET);
    if(!dataSheet) throw new Error("لم يتم العثور على ورقة " + DATA_SHEET);

    // Cache only the relatively static lists. Active Session is always calculated live.
    const cache = CacheService.getScriptCache();
    let cached = null;
    try{
      const raw = cache.get("attendance_init_static_v4");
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
      try{ cache.put("attendance_init_static_v4", JSON.stringify(cached), 900); }catch(_e){}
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
    SpreadsheetApp.getActiveSpreadsheet();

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
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName("حصر الغياب");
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
  const lock = LockService.getDocumentLock() || LockService.getScriptLock();
  if (!lock.tryLock(20000)) return {success:false,error:"هناك تعديل آخر جارٍ؛ حاول مرة أخرى"};
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName("حصر الغياب");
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
    const ss = SpreadsheetApp.getActive();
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
      if (!absentSessions.length) return;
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
 const ss=SpreadsheetApp.getActive(); let sh=ss.getSheetByName(name);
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
 const validDays=[0,1,2,3,4,5,6];const used=[];
 for(let i=1;i<=5;i++){
  const d=cfg.days&&cfg.days[i];
  if(d!==""&&d!==null&&d!==undefined){if(!validDays.includes(Number(d))||used.includes(Number(d)))return {success:false,error:"تعيين الأيام غير صحيح أو مكرر"};used.push(Number(d));}
 }
 for(let i=1;i<=5;i++){
  const n=cfg.periods&&cfg.periods[i];
  if(n!==""&&n!==null&&n!==undefined&&(!Number.isInteger(Number(n))||Number(n)<1||Number(n)>5))return {success:false,error:"رقم Session غير صحيح"};
 }
 const sh=ascSheet_("ASC_Config",["Key","Value"]);
 sh.getRange(2,1,1,2).setValues([["config",JSON.stringify({days:cfg.days||{},periods:cfg.periods||{},delay:10})]]);
 return {success:true};
}
function ascImport_(data){
 const rows=data.records;
 if(!Array.isArray(rows)||!rows.length||rows.length>3000)return {success:false,error:"بيانات الجدول غير صحيحة"};
 const output=[];const seen={};
 rows.forEach(r=>{
  const day=Number(r.daySlot),p=Number(r.period),cl=String(r.className||"").trim(),t=String(r.teacher||"").trim();
  if(day<1||day>5||p<1||p>5||!/^([123][A-D])$/.test(cl)||!t)return;
  const key=[day,p,cl,t].join("|");if(!seen[key]){seen[key]=true;output.push([day,p,cl,t,String(r.raw||"")]);}
 });
 if(!output.length)return {success:false,error:"لا توجد حصص صالحة"};
 const sh=ascSheet_("ASC_Timetable",["DaySlot","Period","Class","Teacher","OriginalCell"]);
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{if(sh.getLastRow()>1)sh.getRange(2,1,sh.getLastRow()-1,5).clearContent();sh.getRange(2,1,output.length,5).setValues(output);SpreadsheetApp.flush();}
 finally{lock.releaseLock();}
 return {success:true,count:output.length};
}
function ascGetTimetableInfo_(){
 const sh=SpreadsheetApp.getActive().getSheetByName("ASC_Timetable");
 if(!sh)return {success:true,count:0,lastRow:0,sample:[]};
 const lastRow=sh.getLastRow();
 const count=Math.max(0,lastRow-1);
 const sample=count?sh.getRange(2,1,Math.min(count,5),5).getDisplayValues():[];
 return {success:true,count:count,lastRow:lastRow,sample:sample};
}
function ascGetAlerts_(){
 const cfg=ascGetSettings_().config;
 const ss=SpreadsheetApp.getActive();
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
   if(start!==null)sessions.push({id:Number(match[1]),start:start,end:end});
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
  const ss=SpreadsheetApp.getActive(), tz=Session.getScriptTimeZone();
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
   columnData[col]={values:range.getDisplayValues(),comments:range.getComments()};
  }));
  const out=[],seen={};
  dates.forEach(date=>{
   const d=parse(date),slot=dayMap[d.getDay()];if(!slot)return;
   schedule.forEach(r=>{
    if(Number(r[0])!==slot)return;
    const session=Number(r[1]),className=String(r[2]||"").trim(),teacher=String(r[3]||"").trim();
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
function historyColumns_(sheet, from, to, daily) {
  const range=sheet.getRange(7,1,1,sheet.getLastColumn());
  const headers=range.getDisplayValues()[0], raw=range.getValues()[0];
  let date=""; const out=[]; const seen={};
  headers.forEach((h,i)=>{
    if(i<4)return;
    h=String(h||'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
    if(raw[i] instanceof Date) h=Utilities.formatDate(raw[i],Session.getScriptTimeZone(),"yyyy-MM-dd");
    const iso=h.match(/(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})/), dmy=h.match(/(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})/);
    if(iso||dmy)date=iso?[iso[1],iso[2].padStart(2,'0'),iso[3].padStart(2,'0')].join('-'):[dmy[3],dmy[2].padStart(2,'0'),dmy[1].padStart(2,'0')].join('-');
    if(date<from||date>to)return;
    const m=h.match(/(?:Session|جلسة)\s*([1-5])\b/i);
    if(!daily&&!m)return;
    if(daily&&!(iso||dmy))return;
    const session=m?Number(m[1]):0;
    const key=date+'|'+session;
    if(seen[key])throw new Error('أعمدة مكررة: '+key);
    seen[key]=true;out.push({date,session,col:i+1});
  });return out;
}
function historicalSessions_(data){
  const from=String(data.from||''),to=String(data.to||'');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to)throw new Error('حدد فترة صحيحة');
  const ss=SpreadsheetApp.getActive(), sh=ss.getSheetByName('حفظ الغياب اليومي');
  if(!sh)throw new Error('ورقة حفظ الغياب اليومي غير موجودة');
  const cols=historyColumns_(sh,from,to,false), n=sh.getLastRow()-7;
  if(n<=0||!cols.length)return {success:true,rows:[],message:n<=0?"لا توجد بيانات طلاب في حفظ الغياب اليومي":"لا توجد أعمدة سشنات مطابقة للتواريخ المحددة في الصف 7 من حفظ الغياب اليومي"};
  const roster=sh.getRange(8,1,n,3).getDisplayValues(), byDate={};
  const first=Math.min(...cols.map(c=>c.col)),last=Math.max(...cols.map(c=>c.col));
  const values=sh.getRange(8,first,n,last-first+1).getDisplayValues();
  cols.forEach(c=>{(byDate[c.date]||(byDate[c.date]={}))[c.session]=c.col-first;});
  const rows=[]; roster.forEach((r,i)=>{
    if(!r[0]||!r[2]||(data.className&&data.className!=='all'&&r[2]!==data.className))return;
    if(data.search&&!([r[0],r[1]].join(' ').includes(data.search)))return;
    Object.keys(byDate).sort().forEach(date=>{
      const sessions=Array.from({length:5},(_,j)=>String(values[i][byDate[date][j+1]]||'').trim());
      const available=Array.from({length:5},(_,j)=>Object.prototype.hasOwnProperty.call(byDate[date],j+1));
      rows.push({seat:r[0],name:r[1],className:r[2],date,sessions,available,absent:sessions.filter(x=>x==='غ').length});
    });
  });return {success:true,rows};
}
function saveHistoricalSessions_(data){
  // Existing login endpoint does not issue a server session: require admin credentials for every historical write.
  const auth=login(data.username,data.password);
  if(!auth.success||String(auth.role).toLowerCase()!=='admin')throw new Error('يلزم حساب مدير صحيح');
  const lock=LockService.getScriptLock();lock.waitLock(20000);
  try{
    const ss=SpreadsheetApp.getActive(),sh=ss.getSheetByName('حفظ الغياب اليومي'),summary=ss.getSheetByName('حصر الغياب');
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
    const latest=current.filter(Boolean).pop()||'';
    const dest=summary.getRange(b.rowIndex,target[0].col);if(dest.getFormula())throw new Error('خلية الحصر تحتوي على دالة؛ لم يتم التعديل');
    const oldDest=dest.getValue();const audit=getAuditSheet();
    try{changes.forEach(c=>c.cell.setValue(c.status));dest.setValue(latest);SpreadsheetApp.flush();
      if(changes.some(c=>c.cell.getDisplayValue().trim()!==c.status)||dest.getDisplayValue().trim()!==latest)throw new Error('فشل التحقق من حفظ الورقتين');
      if(changes.length)audit.getRange(audit.getLastRow()+1,1,changes.length,9).setValues(changes.map(c=>[new Date(),auth.username,a.seat,a.name,data.date,'Session '+c.session,c.old,c.status,'تعديل تاريخي ومزامنة الحصر']));
    }catch(e){changes.forEach(c=>c.cell.setValue(c.old));dest.setValue(oldDest);SpreadsheetApp.flush();throw e;}
    return {success:true,verified:true,sourceSheet:sh.getName(),summarySheet:summary.getName(),sessions:current,dailyStatus:latest};
  }finally{lock.releaseLock();}
}
