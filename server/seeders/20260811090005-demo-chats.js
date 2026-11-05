'use strict';

const { QueryTypes } = require('sequelize');

const CHATS = [
  ['andi@student.tea.id', 'Biologi Kelas X', 'budi.guru@tea.id', 'Kingdom Animalia', 'Apa perbedaan vertebrata dan invertebrata?', 'Vertebrata adalah hewan yang memiliki tulang belakang, sedangkan invertebrata tidak memiliki tulang belakang. Contoh vertebrata adalah ikan dan burung, sedangkan contoh invertebrata adalah serangga dan ubur-ubur.'],
  ['nadia@student.tea.id', 'Biologi Kelas X', 'budi.guru@tea.id', 'Ekosistem dan Rantai Makanan', 'Kenapa rantai makanan penting dalam ekosistem?', 'Rantai makanan menunjukkan hubungan makan dan dimakan antarorganisme serta membantu menjelaskan aliran energi dalam suatu ekosistem.'],
  ['andi@student.tea.id', 'Matematika Kelas IX', 'siti.guru@tea.id', 'Persamaan Kuadrat', 'Bagaimana cara mencari akar persamaan kuadrat?', 'Akar persamaan kuadrat dapat dicari dengan faktorisasi, melengkapkan kuadrat sempurna, atau menggunakan rumus kuadrat.'],
  ['citra@student.tea.id', 'IPA Terpadu Kelas VIII', 'budi.guru@tea.id', 'Sistem Pernapasan Manusia', 'Apa fungsi alveolus pada paru-paru?', 'Alveolus merupakan tempat pertukaran oksigen dan karbon dioksida antara udara di paru-paru dan darah.'],
  ['rizky@student.tea.id', 'Matematika Kelas VII', 'siti.guru@tea.id', null, 'Mengapa hasil perkalian dua bilangan negatif menjadi positif?', 'Perkalian dua bilangan negatif menghasilkan positif karena perubahan arah terjadi dua kali, sehingga kembali ke arah positif.']
];

async function resolveChats(queryInterface) {
  const rows = [];
  for (const [studentEmail, courseName, teacherEmail, materialTitle, question, answer] of CHATS) {
    const [base] = await queryInterface.sequelize.query(
      `SELECT student.id AS "UserId", course.id AS "CourseId"
       FROM "Users" student
       JOIN "Users" teacher ON teacher.email = :teacherEmail
       JOIN "Courses" course ON course."TeacherId" = teacher.id AND course.name = :courseName
       JOIN "Enrollments" enrollment ON enrollment."StudentId" = student.id AND enrollment."CourseId" = course.id
       WHERE student.email = :studentEmail`,
      { replacements: { studentEmail, courseName, teacherEmail }, type: QueryTypes.SELECT }
    );

    let MaterialId = null;
    if (materialTitle) {
      const [material] = await queryInterface.sequelize.query(
        'SELECT id FROM "Materials" WHERE title = :materialTitle AND "CourseId" = :courseId',
        { replacements: { materialTitle, courseId: base.CourseId }, type: QueryTypes.SELECT }
      );
      MaterialId = material.id;
    }
    rows.push({ ...base, MaterialId, question, answer });
  }
  return rows;
}

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const chats = await resolveChats(queryInterface);
    await queryInterface.bulkInsert('Chats', chats.map((chat) => ({
      ...chat,
      createdAt: now,
      updatedAt: now
    })));
  },

  async down(queryInterface) {
    const chats = await resolveChats(queryInterface);
    for (const { UserId, CourseId, MaterialId, question } of chats) {
      await queryInterface.bulkDelete('Chats', { UserId, CourseId, MaterialId, question });
    }
  }
};
