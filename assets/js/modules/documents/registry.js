export const DOCUMENT_REGISTRY = [
  {id:'academic-calendar',role:'teacher',menu:'KALENDER-AKADEMIK',title:'Kalender Akademik',group:'Administrasi Akademik',orientation:'landscape',context:'TAHUN-AJARAN',description:'Kalender kegiatan, hari efektif, dan agenda akademik.'},
  {id:'teaching-schedule',role:'teacher',menu:'JADWAL-MENGAJAR',title:'Jadwal Mengajar',group:'Administrasi Akademik',orientation:'landscape',context:'TAHUN-AJARAN',description:'Jadwal mengajar berdasarkan hari, jam, kelas, dan mata pelajaran.'},
  {id:'annual-program',role:'teacher',menu:'PROTA',title:'Program Tahunan (Prota)',group:'Perencanaan Pembelajaran',orientation:'landscape',context:'MAPEL-KELAS',description:'Distribusi program pembelajaran selama satu tahun.'},
  {id:'semester-program',role:'teacher',menu:'PROMES',title:'Program Semester (Promes)',group:'Perencanaan Pembelajaran',orientation:'landscape',context:'SEMESTER-MAPEL-KELAS',description:'Distribusi tujuan dan kegiatan pembelajaran per semester.'},
  {id:'teaching-module',role:'teacher',menu:'MODUL-AJAR',title:'Modul Ajar',group:'Perencanaan Pembelajaran',orientation:'portrait',context:'MAPEL-TOPIK-KELAS',description:'Modul ajar dengan identitas, tujuan, kegiatan, dan asesmen.'},
  {id:'lesson-plan',role:'teacher',menu:'RPP',title:'RPP',group:'Perencanaan Pembelajaran',orientation:'portrait',context:'MAPEL-TOPIK-KELAS',description:'Rencana pelaksanaan pembelajaran.'},
  {id:'worksheet-teacher',role:'teacher',menu:'LKPD',title:'LKPD Guru',group:'Perangkat Pembelajaran',orientation:'portrait',context:'MAPEL-TOPIK',description:'Lembar kerja peserta didik yang disusun guru.'},
  {id:'teaching-material-teacher',role:'teacher',menu:'MATERI-AJAR',title:'Materi Ajar',group:'Perangkat Pembelajaran',orientation:'portrait',context:'MAPEL-TOPIK',description:'Materi pembelajaran siap dibagikan atau dicetak.'},
  {id:'assessment-instrument',role:'teacher',menu:'INSTRUMEN-ASESMEN',title:'Instrumen Asesmen',group:'Asesmen dan Evaluasi',orientation:'portrait',context:'MAPEL-JENIS-ASESMEN',description:'Instrumen, kisi-kisi, dan rubrik asesmen.'},
  {id:'grade-recap',role:'teacher',menu:'REKAP-NILAI',title:'Rekap Nilai',group:'Asesmen dan Evaluasi',orientation:'landscape',context:'MAPEL-KELAS-SEMESTER',description:'Rekap nilai sesuai kelas dan periode yang diizinkan.'},
  {id:'teaching-journal',role:'teacher',menu:'JURNAL-MENGAJAR',title:'Jurnal Mengajar',group:'Administrasi Guru',orientation:'portrait',context:'MAPEL-KELAS-PERIODE',description:'Catatan pelaksanaan pembelajaran.'},
  {id:'student-material',role:'student',menu:'MATERI-AJAR',title:'Materi Ajar',group:'Belajar',orientation:'portrait',context:'MAPEL-TOPIK',description:'Materi pembelajaran yang tersedia untuk murid.'},
  {id:'student-worksheet',role:'student',menu:'LKPD',title:'LKPD dan Lembar Tugas',group:'Belajar',orientation:'portrait',context:'MAPEL-TOPIK',description:'Lembar kerja dan tugas yang dibagikan kepada murid.'},
  {id:'student-schedule',role:'student',menu:'JADWAL-PELAJARAN',title:'Jadwal Pelajaran',group:'Informasi Akademik',orientation:'portrait',context:'KELAS-TAHUN-AJARAN',description:'Jadwal pelajaran sesuai rombongan belajar murid.'},
  {id:'student-calendar',role:'student',menu:'KALENDER-AKADEMIK',title:'Kalender Akademik',group:'Informasi Akademik',orientation:'landscape',context:'TAHUN-AJARAN',description:'Kalender akademik sekolah.'},
  {id:'student-assessment',role:'student',menu:'HASIL-ASESMEN',title:'Hasil Asesmen',group:'Hasil Belajar',orientation:'portrait',context:'MAPEL-SEMESTER',description:'Hasil asesmen milik murid yang sedang masuk.'},
  {id:'student-portfolio',role:'student',menu:'PORTOFOLIO',title:'Portofolio Belajar',group:'Hasil Belajar',orientation:'portrait',context:'TAHUN-AJARAN',description:'Kumpulan karya dan aktivitas belajar murid.'},
  {id:'student-reflection',role:'student',menu:'REFLEKSI',title:'Lembar Refleksi',group:'Belajar',orientation:'portrait',context:'MAPEL-TOPIK',description:'Lembar refleksi pembelajaran.'}
];

export const getDocuments = role => DOCUMENT_REGISTRY.filter(item => item.role === role);
export const getDocument = id => DOCUMENT_REGISTRY.find(item => item.id === id) || null;
