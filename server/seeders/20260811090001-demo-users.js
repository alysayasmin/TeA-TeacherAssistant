'use strict';

const { hashPassword } = require('../helpers/bcrypt');

const DEMO_EMAILS = [
  'budi.guru@tea.id',
  'siti.guru@tea.id',
  'andi@student.tea.id',
  'nadia@student.tea.id',
  'rizky@student.tea.id',
  'citra@student.tea.id',
  'admin@tea.id'
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const password = await hashPassword('123456');
    const users = [
      ['Budi Santoso', DEMO_EMAILS[0], 'Teacher'],
      ['Siti Rahmawati', DEMO_EMAILS[1], 'Teacher'],
      ['Andi Pratama', DEMO_EMAILS[2], 'Student'],
      ['Nadia Putri', DEMO_EMAILS[3], 'Student'],
      ['Rizky Maulana', DEMO_EMAILS[4], 'Student'],
      ['Citra Lestari', DEMO_EMAILS[5], 'Student'],
      ['Admin TeA', DEMO_EMAILS[6], 'Admin']
    ].map(([name, email, role]) => ({
      name,
      email,
      password,
      role,
      googleId: null,
      imageUrl: null,
      createdAt: now,
      updatedAt: now
    }));

    await queryInterface.bulkInsert('Users', users);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', { email: DEMO_EMAILS });
  }
};
