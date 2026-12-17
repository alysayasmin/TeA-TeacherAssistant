'use strict';

const { User } = require('../models');
const { hashValidPassword } = require('./bcrypt');

// Creates the first Admin account from ADMIN_EMAIL / ADMIN_PASSWORD (and optional ADMIN_NAME)
// when it does not exist yet. Admins cannot self-register, so this is how a fresh database
// gets one. An existing account with that email is never modified.
async function ensureAdmin(environment = process.env, logger = console) {
  const email = String(environment.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = environment.ADMIN_PASSWORD;
  if (!email || !password) return { status: 'skipped' };

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'Admin') {
      logger.warn(`ADMIN_EMAIL belongs to an existing ${existing.role} account; it was not changed.`);
      return { status: 'conflict' };
    }
    return { status: 'exists' };
  }

  const name = String(environment.ADMIN_NAME || 'Admin TeA').trim() || 'Admin TeA';
  await User.create({
    name,
    email,
    passwordHash: await hashValidPassword(password),
    role: 'Admin',
    authProvider: 'local',
    profile: { fullName: name }
  });
  logger.log(`Admin account created for ${email}`);
  return { status: 'created' };
}

module.exports = { ensureAdmin };
