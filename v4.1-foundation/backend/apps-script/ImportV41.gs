/**
 * CORE PLATFORM V4.1 — import parsing and validation primitives.
 * Not exposed as public doPost routes. Connect only after gateway-authenticated
 * admin authorization and RBAC enforcement have been implemented and tested.
 */
const TW_IMPORT = Object.freeze({
  MAX_ROWS: 10000,
  MAX_FILE_BYTES: 5 * 1024 * 1024,
  STUDENT_FIELDS: ['nisn','full_name','nis','gender','birth_date','email','phone','address','grade_level','class_name','status'],
  TEACHER_FIELDS: ['nip','full_name','email','phone','employment_status','status'],
  FORBIDDEN_FIELDS: ['password','password_hash','password_salt','role','role_id','permission','permissions','session','super_admin']
});

function twImportParseCsv_(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) throw new Error('File CSV kosong.');
  const rows = Utilities.parseCsv(csvText.replace(/^\uFEFF/, ''));
  if (!rows || rows.length < 2) throw new Error('CSV harus berisi header dan minimal satu baris data.');
  if (rows.length - 1 > TW_IMPORT.MAX_ROWS) throw new Error('Jumlah baris melebihi batas impor.');
  return rows;
}
function twImportNormalizeHeader_(value) {
  return String(value || '').trim().toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
}
function twImportNormalizeIdentifier_(value) {
  return String(value == null ? '' : value).trim().replace(/\s+/g,'');
}
function twImportBuildPreview_(kind, matrix, academicYear) {
  if (!['students','teachers'].includes(kind)) throw new Error('Jenis impor tidak valid.');
  if (!Array.isArray(matrix) || matrix.length < 2) throw new Error('Data impor tidak lengkap.');
  if (matrix.length - 1 > TW_IMPORT.MAX_ROWS) throw new Error('Jumlah baris melebihi batas impor.');
  if (kind === 'students' && !String(academicYear || '').trim()) throw new Error('Tahun ajaran wajib diisi.');
  const allowed = kind === 'students' ? TW_IMPORT.STUDENT_FIELDS : TW_IMPORT.TEACHER_FIELDS;
  const headers = matrix[0].map(twImportNormalizeHeader_);
  const idField = kind === 'students' ? 'nisn' : 'nip';
  if (!headers.includes(idField)) throw new Error('Kolom wajib '+idField.toUpperCase()+' tidak ditemukan.');
  const seen = Object.create(null), records = [], errors = [];
  for (let i=1; i<matrix.length; i++) {
    const source = matrix[i], record = {};
    headers.forEach((header,j) => {
      if (allowed.includes(header) && !TW_IMPORT.FORBIDDEN_FIELDS.includes(header))
        record[header] = String(source[j] == null ? '' : source[j]).trim();
    });
    const identifier = twImportNormalizeIdentifier_(record[idField]);
    if (!identifier) { errors.push({row:i+1,field:idField,code:'REQUIRED',message:idField.toUpperCase()+' wajib diisi.'}); continue; }
    if (seen[identifier]) { errors.push({row:i+1,field:idField,code:'DUPLICATE_IN_FILE',message:'Identitas duplikat pada baris '+seen[identifier]+'.'}); continue; }
    seen[identifier] = i+1;
    if (!record.full_name) errors.push({row:i+1,field:'full_name',code:'REQUIRED',message:'Nama wajib diisi.'});
    if (kind==='students' && (!record.grade_level || !record.class_name))
      errors.push({row:i+1,field:'class_name',code:'REQUIRED',message:'Kelas dan rombel wajib diisi.'});
    record[idField] = identifier;
    records.push({sourceRow:i+1,data:record});
  }
  return {kind,academicYear:String(academicYear||'').trim(),totalRows:matrix.length-1,
    acceptedRows:records.length,errorCount:errors.length,records,errors,
    previewOnly:true,message:'Preview saja. Belum ada perubahan pada database utama.'};
}

/**
 * XLSX adapter requires Advanced Google Drive service enabled in Apps Script.
 * Call only after server-side admin authorization and MIME/size validation.
 */
function twImportReadXlsx_(blob) {
  if (!blob || blob.getBytes().length > TW_IMPORT.MAX_FILE_BYTES)
    throw new Error('Ukuran file tidak valid atau melebihi 5 MB.');
  if (typeof Drive === 'undefined' || !Drive.Files)
    throw new Error('Aktifkan Advanced Google Drive service terlebih dahulu.');
  const metadata = {name:'TW_IMPORT_TEMP_'+Utilities.getUuid(),mimeType:MimeType.GOOGLE_SHEETS};
  let converted;
  try {
    converted = Drive.Files.create(metadata,blob,{fields:'id'});
    const ss = SpreadsheetApp.openById(converted.id), sheet = ss.getSheets()[0];
    if (!sheet) throw new Error('Sheet pertama tidak ditemukan.');
    const values = sheet.getDataRange().getDisplayValues();
    if (values.length-1 > TW_IMPORT.MAX_ROWS) throw new Error('Jumlah baris melebihi batas impor.');
    return values;
  } finally {
    if (converted && converted.id) Drive.Files.update({trashed:true},converted.id);
  }
}
