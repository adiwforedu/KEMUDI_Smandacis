/** Konfigurasi disimpan pada Script Properties, bukan source code. */
const TW = Object.freeze({APP_NAME:'TEACHER WORKSPACE',VERSION:'4.2.0',TIMEZONE:'Asia/Jakarta',SESSION_TTL_SECONDS:21600});
function twProps_(){return PropertiesService.getScriptProperties();}
function twDbId_(){const id=twProps_().getProperty('TW_DATABASE_ID');if(!id)throw new Error('TW_DATABASE_ID belum dikonfigurasi.');return id;}
function twJson_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function twNow_(){return new Date().toISOString();}
