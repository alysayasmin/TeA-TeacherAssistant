'use strict';

const bcrypt = require('bcryptjs');

const hashPassword = (password) => bcrypt.hash(password, 10);

const comparePassword = (password, hashedPassword) => bcrypt.compare(password, hashedPassword);

// Validates the plain password (the old Sequelize model enforced 6–255 characters) and hashes it.
const hashValidPassword = async (password) => {
  const value = String(password);
  if (value.length < 6 || value.length > 255) {
    const error = new Error('Password minimal 6 karakter');
    error.status = 400;
    throw error;
  }
  return hashPassword(value);
};

module.exports = {
  hashPassword,
  hashValidPassword,
  comparePassword
};
