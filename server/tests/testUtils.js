'use strict';

const { signToken } = require('../helpers/jwt');

const cleanDatabase = async (db) => {
  if (process.env.NODE_ENV !== 'test' || db.sequelize.config.database !== 'TeA_test') {
    throw new Error('Refusing to clean a non-test database');
  }
  await db.sequelize.query(
    'TRUNCATE TABLE "QuizAnswers", "QuizAttempts", "Options", "Questions", "Quizzes", "Sessions", "Profiles", "Chats", "Materials", "Enrollments", "Courses", "Users" RESTART IDENTITY CASCADE'
  );
};

const createUser = (db, overrides = {}) => db.User.create({
  name: 'Test User',
  email: `user-${Math.random()}@test.local`,
  password: '123456',
  role: 'Teacher',
  ...overrides
});

const tokenFor = (user) => signToken({ id: user.id, role: user.role });
const auth = (token) => `Bearer ${token}`;

module.exports = { cleanDatabase, createUser, tokenFor, auth };
