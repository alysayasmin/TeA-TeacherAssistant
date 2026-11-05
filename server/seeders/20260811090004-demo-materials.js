'use strict';

const { QueryTypes } = require('sequelize');

const MATERIALS = [
  ['Kingdom Animalia', 'Kingdom Animalia mencakup organisme multiseluler yang memperoleh makanan dari organisme lain. Kelompok utamanya meliputi vertebrata dan invertebrata.', true, 'Biologi Kelas X', 'budi.guru@tea.id'],
  ['Ekosistem dan Rantai Makanan', 'Ekosistem tersusun atas komponen biotik dan abiotik. Rantai makanan menggambarkan perpindahan energi dari produsen ke konsumen dan pengurai.', false, 'Biologi Kelas X', 'budi.guru@tea.id'],
  ['Sistem Pernapasan Manusia', 'Sistem pernapasan membawa oksigen ke tubuh dan mengeluarkan karbon dioksida. Organ utamanya meliputi hidung, trakea, bronkus, dan paru-paru.', true, 'IPA Terpadu Kelas VIII', 'budi.guru@tea.id'],
  ['Persamaan Kuadrat', 'Persamaan kuadrat berbentuk ax² + bx + c = 0 dengan a tidak sama dengan nol. Akar-akarnya dapat dicari melalui faktorisasi atau rumus kuadrat.', true, 'Matematika Kelas IX', 'siti.guru@tea.id'],
  ['Bangun Ruang', 'Bangun ruang memiliki panjang, lebar, dan tinggi. Volume serta luas permukaan dapat dihitung menggunakan rumus yang sesuai untuk setiap bentuk.', false, 'Matematika Kelas IX', 'siti.guru@tea.id'],
  ['Bilangan Bulat', 'Bilangan bulat terdiri atas bilangan negatif, nol, dan bilangan positif. Operasinya meliputi penjumlahan, pengurangan, perkalian, dan pembagian.', false, 'Matematika Kelas VII', 'siti.guru@tea.id']
];

async function resolveMaterials(queryInterface) {
  const rows = [];
  for (const [title, content, isAiGenerated, courseName, teacherEmail] of MATERIALS) {
    const [course] = await queryInterface.sequelize.query(
      `SELECT course.id AS "CourseId"
       FROM "Courses" course
       JOIN "Users" teacher ON teacher.id = course."TeacherId"
       WHERE course.name = :courseName AND teacher.email = :teacherEmail`,
      { replacements: { courseName, teacherEmail }, type: QueryTypes.SELECT }
    );
    rows.push({ title, content, fileUrl: null, isAiGenerated, CourseId: course.CourseId });
  }
  return rows;
}

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const materials = await resolveMaterials(queryInterface);
    await queryInterface.bulkInsert('Materials', materials.map((material) => ({
      ...material,
      createdAt: now,
      updatedAt: now
    })));
  },

  async down(queryInterface) {
    const materials = await resolveMaterials(queryInterface);
    for (const { title, CourseId } of materials) {
      await queryInterface.bulkDelete('Materials', { title, CourseId });
    }
  }
};
