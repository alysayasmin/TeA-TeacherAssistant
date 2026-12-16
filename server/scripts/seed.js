'use strict';

// Demo data for MongoDB (replaces the old Sequelize seeders). Safe to run repeatedly:
// records that already exist (matched by email, course code, or title) are left alone.
// Usage: npm run seed

require('dotenv').config({ quiet: true });

const { connectMongo, disconnectMongo } = require('../config/mongo');
const { hashPassword } = require('../helpers/bcrypt');
const { Chat, Course, Enrollment, Material, Quiz, Session, User } = require('../models');

const USERS = [
  ['Budi Santoso', 'budi.guru@tea.id', 'Teacher'],
  ['Siti Rahmawati', 'siti.guru@tea.id', 'Teacher'],
  ['Andi Pratama', 'andi@student.tea.id', 'Student'],
  ['Nadia Putri', 'nadia@student.tea.id', 'Student'],
  ['Rizky Maulana', 'rizky@student.tea.id', 'Student'],
  ['Citra Lestari', 'citra@student.tea.id', 'Student'],
  ['Admin TeA', 'admin@tea.id', 'Admin']
];

const COURSES = [
  ['Biologi Kelas X', 'Pembelajaran biologi kelas X yang membahas makhluk hidup, ekosistem, dan keanekaragaman hayati.', 'Biologi', '10', 'BIO10-A7K2', 'budi.guru@tea.id'],
  ['IPA Terpadu Kelas VIII', 'Materi IPA terpadu untuk membantu siswa memahami konsep dasar sains melalui pembelajaran kontekstual.', 'IPA', '8', 'IPA8-B4M9', 'budi.guru@tea.id'],
  ['Matematika Kelas IX', 'Pembelajaran matematika kelas IX dengan fokus pada pemahaman konsep dan latihan pemecahan masalah.', 'Matematika', '9', 'MAT9-C3P6', 'siti.guru@tea.id'],
  ['Matematika Kelas VII', 'Materi matematika dasar kelas VII yang disusun untuk membangun pemahaman konsep secara bertahap.', 'Matematika', '7', 'MAT7-D8R1', 'siti.guru@tea.id']
];

const ENROLLMENTS = [
  ['andi@student.tea.id', 'BIO10-A7K2'],
  ['nadia@student.tea.id', 'BIO10-A7K2'],
  ['rizky@student.tea.id', 'BIO10-A7K2'],
  ['nadia@student.tea.id', 'IPA8-B4M9'],
  ['citra@student.tea.id', 'IPA8-B4M9'],
  ['andi@student.tea.id', 'MAT9-C3P6'],
  ['citra@student.tea.id', 'MAT9-C3P6'],
  ['rizky@student.tea.id', 'MAT9-C3P6'],
  ['nadia@student.tea.id', 'MAT7-D8R1'],
  ['rizky@student.tea.id', 'MAT7-D8R1']
];

const MATERIALS = [
  ['Kingdom Animalia', 'Kingdom Animalia mencakup organisme multiseluler yang memperoleh makanan dari organisme lain. Kelompok utamanya meliputi vertebrata dan invertebrata.', true, 'BIO10-A7K2'],
  ['Ekosistem dan Rantai Makanan', 'Ekosistem tersusun atas komponen biotik dan abiotik. Rantai makanan menggambarkan perpindahan energi dari produsen ke konsumen dan pengurai.', false, 'BIO10-A7K2'],
  ['Sistem Pernapasan Manusia', 'Sistem pernapasan membawa oksigen ke tubuh dan mengeluarkan karbon dioksida. Organ utamanya meliputi hidung, trakea, bronkus, dan paru-paru.', true, 'IPA8-B4M9'],
  ['Persamaan Kuadrat', 'Persamaan kuadrat berbentuk ax² + bx + c = 0 dengan a tidak sama dengan nol. Akar-akarnya dapat dicari melalui faktorisasi atau rumus kuadrat.', true, 'MAT9-C3P6'],
  ['Bangun Ruang', 'Bangun ruang memiliki panjang, lebar, dan tinggi. Volume serta luas permukaan dapat dihitung menggunakan rumus yang sesuai untuk setiap bentuk.', false, 'MAT9-C3P6'],
  ['Bilangan Bulat', 'Bilangan bulat terdiri atas bilangan negatif, nol, dan bilangan positif. Operasinya meliputi penjumlahan, pengurangan, perkalian, dan pembagian.', false, 'MAT7-D8R1']
];

const CHATS = [
  ['andi@student.tea.id', 'BIO10-A7K2', 'Kingdom Animalia', 'Apa perbedaan vertebrata dan invertebrata?', 'Vertebrata adalah hewan yang memiliki tulang belakang, sedangkan invertebrata tidak memiliki tulang belakang. Contoh vertebrata adalah ikan dan burung, sedangkan contoh invertebrata adalah serangga dan ubur-ubur.'],
  ['nadia@student.tea.id', 'BIO10-A7K2', 'Ekosistem dan Rantai Makanan', 'Kenapa rantai makanan penting dalam ekosistem?', 'Rantai makanan menunjukkan hubungan makan dan dimakan antarorganisme serta membantu menjelaskan aliran energi dalam suatu ekosistem.'],
  ['andi@student.tea.id', 'MAT9-C3P6', 'Persamaan Kuadrat', 'Bagaimana cara mencari akar persamaan kuadrat?', 'Akar persamaan kuadrat dapat dicari dengan faktorisasi, melengkapkan kuadrat sempurna, atau menggunakan rumus kuadrat.'],
  ['citra@student.tea.id', 'IPA8-B4M9', 'Sistem Pernapasan Manusia', 'Apa fungsi alveolus pada paru-paru?', 'Alveolus merupakan tempat pertukaran oksigen dan karbon dioksida antara udara di paru-paru dan darah.'],
  ['rizky@student.tea.id', 'MAT7-D8R1', null, 'Mengapa hasil perkalian dua bilangan negatif menjadi positif?', 'Perkalian dua bilangan negatif menghasilkan positif karena perubahan arah terjadi dua kali, sehingga kembali ke arah positif.']
];

async function seed() {
  const passwordHash = await hashPassword('123456');
  const users = {};
  for (const [name, email, role] of USERS) {
    users[email] = await User.findOne({ email }) || await User.create({
      name, email, role, passwordHash, authProvider: 'local', profile: { fullName: name }
    });
  }

  const courses = {};
  for (const [name, description, subject, grade, courseCode, teacherEmail] of COURSES) {
    courses[courseCode] = await Course.findOne({ courseCode }) || await Course.create({
      name, description, subject, grade, courseCode, teacherId: users[teacherEmail]._id
    });
  }

  for (const [studentEmail, courseCode] of ENROLLMENTS) {
    const filter = { studentId: users[studentEmail]._id, courseId: courses[courseCode]._id };
    await Enrollment.updateOne(filter, { $setOnInsert: filter }, { upsert: true });
  }

  const materials = {};
  for (const [title, content, isAiGenerated, courseCode] of MATERIALS) {
    const courseId = courses[courseCode]._id;
    materials[title] = await Material.findOne({ title, courseId }) || await Material.create({
      title, content, isAiGenerated, source: isAiGenerated ? 'ai' : 'manual', courseId
    });
  }

  for (const [studentEmail, courseCode, materialTitle, question, answer] of CHATS) {
    const userId = users[studentEmail]._id;
    if (await Chat.exists({ userId, question })) continue;
    await Chat.create({
      question, answer, userId, courseId: courses[courseCode]._id,
      materialId: materialTitle ? materials[materialTitle]._id : null
    });
  }

  const firstCourseId = courses['BIO10-A7K2']._id;
  if (!await Session.exists({ title: 'Pertemuan Pengenalan', courseId: firstCourseId })) {
    await Session.create({
      title: 'Pertemuan Pengenalan',
      description: 'Pengenalan materi dan tujuan pembelajaran.',
      sessionDate: new Date(),
      courseId: firstCourseId
    });
  }
  if (!await Quiz.exists({ title: 'Kuis Pemahaman Awal', courseId: firstCourseId })) {
    await Quiz.create({
      title: 'Kuis Pemahaman Awal',
      description: 'Kuis singkat untuk mengukur pemahaman.',
      source: 'manual',
      courseId: firstCourseId,
      questions: [{
        questionText: 'Apa tujuan utama materi ini?',
        options: [
          { optionText: 'Memahami konsep utama', isCorrect: true },
          { optionText: 'Mengabaikan konsep utama', isCorrect: false }
        ]
      }]
    });
  }
}

if (require.main === module) {
  connectMongo()
    .then(seed)
    .then(() => console.log('Demo data seeded (password for all demo accounts: 123456)'))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(disconnectMongo);
}

module.exports = { seed };
