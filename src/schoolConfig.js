// School identity and deployment configuration. Override through CRA .env variables per school.
export const SCHOOL_CONFIG = Object.freeze({
  nameAr: process.env.REACT_APP_SCHOOL_NAME_AR || "مدرسة المتفوقين في العلوم والتكنولوجيا بالمنوفية",
  nameEn: process.env.REACT_APP_SCHOOL_NAME_EN || "Menofia STEM School",
  ministryAr: process.env.REACT_APP_MINISTRY_AR || "وزارة التربية والتعليم",
  ministryEn: process.env.REACT_APP_MINISTRY_EN || "Ministry of Education",
  centralUnitAr: process.env.REACT_APP_CENTRAL_UNIT_AR || "الوحدة المركزية لمدارس المتفوقين والموهوبين",
  centralUnitEn: process.env.REACT_APP_CENTRAL_UNIT_EN || "Central Unit of STEM Schools",
  logoUrl: process.env.REACT_APP_SCHOOL_LOGO_URL || "https://i.postimg.cc/VsMM74cg/Picture1.png",
  appsScriptUrl: process.env.REACT_APP_APPS_SCRIPT_URL || "https://script.google.com/macros/s/AKfycbxSZ3Qf_ujTdj93jTyseJiLevwzxsCuVALAft1WuzgEihTQ6OQLf-uHrFZ0iPJzwh5V/exec",
});
