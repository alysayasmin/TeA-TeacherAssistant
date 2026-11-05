'use strict';

const { QueryTypes } = require('sequelize');

const COURSE_NAMES = [
  'Biologi Kelas X',
  'IPA Terpadu Kelas VIII',
  'Matematika Kelas IX',
  'Matematika Kelas VII'
];

async function findTeachers(queryInterface) {
  const teachers = await queryInterface.sequelize.query(
    'SELECT id, email FROM "Users" WHERE email IN (:emails)',
    {
      replacements: { emails: ['budi.guru@tea.id', 'siti.guru@tea.id'] },
      type: QueryTypes.SELECT
    }
  );
  return Object.fromEntries(teachers.map((teacher) => [teacher.email, teacher.id]));
}

module.exports = {
  async up(queryInterface) {
    const teacherIds = await findTeachers(queryInterface);
    const now = new Date();

    await queryInterface.bulkInsert('Courses', [
      {
        name: COURSE_NAMES[0],
        description: 'Pembelajaran biologi kelas X yang membahas makhluk hidup, ekosistem, dan keanekaragaman hayati.',
        subject: 'Biologi', grade: '10', courseCode: 'BIO10-A7K2',
        thumbnailUrl: null,
        meetingLink: null,
        TeacherId: teacherIds['budi.guru@tea.id'],
        createdAt: now,
        updatedAt: now
      },
      {
        name: COURSE_NAMES[1],
        description: 'Materi IPA terpadu untuk membantu siswa memahami konsep dasar sains melalui pembelajaran kontekstual.',
        subject: 'IPA', grade: '8', courseCode: 'IPA8-B4M9',
        thumbnailUrl: null,
        meetingLink: null,
        TeacherId: teacherIds['budi.guru@tea.id'],
        createdAt: now,
        updatedAt: now
      },
      {
        name: COURSE_NAMES[2],
        description: 'Pembelajaran matematika kelas IX dengan fokus pada pemahaman konsep dan latihan pemecahan masalah.',
        subject: 'Matematika', grade: '9', courseCode: 'MAT9-C3P6',
        thumbnailUrl: null,
        meetingLink: null,
        TeacherId: teacherIds['siti.guru@tea.id'],
        createdAt: now,
        updatedAt: now
      },
      {
        name: COURSE_NAMES[3],
        description: 'Materi matematika dasar kelas VII yang disusun untuk membangun pemahaman konsep secara bertahap.',
        subject: 'Matematika', grade: '7', courseCode: 'MAT7-D8R1',
        thumbnailUrl: null,
        meetingLink: null,
        TeacherId: teacherIds['siti.guru@tea.id'],
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  async down(queryInterface) {
    const teacherIds = await findTeachers(queryInterface);
    await queryInterface.bulkDelete('Courses', {
      name: COURSE_NAMES,
      TeacherId: Object.values(teacherIds)
    });
  }
};
