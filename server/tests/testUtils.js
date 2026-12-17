'use strict';

const mongoose = require('mongoose');
const { hashPassword } = require('../helpers/bcrypt');
const { signToken } = require('../helpers/jwt');

// A valid ObjectId that never exists in the test database.
const MISSING_ID = '0123456789abcdef01234567';

const cleanDatabase = async () => {
  if (process.env.NODE_ENV !== 'test' || mongoose.connection.db?.databaseName !== 'tea_test') {
    throw new Error('Refusing to clean a non-test database');
  }
  await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
};

// password: null creates a Google account (no password), like the old Sequelize helper.
const createUser = async (db, { password = '123456', googleId, ...overrides } = {}) => {
  const name = overrides.name || 'Test User';
  return db.User.create({
    name,
    email: `user-${Math.random()}@test.local`,
    role: 'Teacher',
    authProvider: password === null ? 'google' : 'local',
    ...(password === null ? {} : { passwordHash: await hashPassword(password) }),
    ...(googleId ? { googleId } : {}),
    profile: { fullName: name },
    ...overrides
  });
};

const tokenFor = (user) => signToken({ id: user.id, role: user.role });
const auth = (token) => `Bearer ${token}`;

module.exports = { MISSING_ID, cleanDatabase, createUser, tokenFor, auth };
