'use strict';

const { QueryTypes } = require('sequelize');

const ENROLLMENTS = [
  ['andi@student.tea.id', 'Biologi Kelas X', 'budi.guru@tea.id'],
  ['nadia@student.tea.id', 'Biologi Kelas X', 'budi.guru@tea.id'],
  ['rizky@student.tea.id', 'Biologi Kelas X', 'budi.guru@tea.id'],
  ['nadia@student.tea.id', 'IPA Terpadu Kelas VIII', 'budi.guru@tea.id'],
  ['citra@student.tea.id', 'IPA Terpadu Kelas VIII', 'budi.guru@tea.id'],
  ['andi@student.tea.id', 'Matematika Kelas IX', 'siti.guru@tea.id'],
  ['citra@student.tea.id', 'Matematika Kelas IX', 'siti.guru@tea.id'],
  ['rizky@student.tea.id', 'Matematika Kelas IX', 'siti.guru@tea.id'],
  ['nadia@student.tea.id', 'Matematika Kelas VII', 'siti.guru@tea.id'],
  ['rizky@student.tea.id', 'Matematika Kelas VII', 'siti.guru@tea.id']
];

async function resolveEnrollments(queryInterface) {
  const rows = [];
  for (const [studentEmail, courseName, teacherEmail] of ENROLLMENTS) {
    const [row] = await queryInterface.sequelize.query(
      `SELECT student.id AS "StudentId", course.id AS "CourseId"
       FROM "Users" student
       JOIN "Users" teacher ON teacher.email = :teacherEmail
       JOIN "Courses" course ON course."TeacherId" = teacher.id AND course.name = :courseName
       WHERE student.email = :studentEmail`,
      { replacements: { studentEmail, courseName, teacherEmail }, type: QueryTypes.SELECT }
    );
    rows.push(row);
  }
  return rows;
}

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const enrollments = await resolveEnrollments(queryInterface);
    await queryInterface.bulkInsert('Enrollments', enrollments.map((row) => ({
      ...row,
      createdAt: now,
      updatedAt: now
    })));
  },

  async down(queryInterface) {
    const enrollments = await resolveEnrollments(queryInterface);
    for (const enrollment of enrollments) {
      await queryInterface.bulkDelete('Enrollments', enrollment);
    }
  }
};
