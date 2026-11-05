'use strict';

const { hashPassword, comparePassword } = require('../helpers/bcrypt');
const { signToken, verifyToken } = require('../helpers/jwt');

describe('bcrypt helper', () => {
  test('hashes and compares passwords', async () => {
    const hash = await hashPassword('123456');
    expect(hash).not.toBe('123456');
    await expect(comparePassword('123456', hash)).resolves.toBe(true);
    await expect(comparePassword('wrong', hash)).resolves.toBe(false);
  });
});

describe('JWT helper', () => {
  test('signs and verifies payloads', () => {
    const token = signToken({ id: 7, role: 'Student' });
    expect(verifyToken(token)).toEqual(expect.objectContaining({
      id: 7,
      role: 'Student',
      exp: expect.any(Number)
    }));
  });

  test('throws for invalid and expired tokens', () => {
    expect(() => verifyToken('invalid')).toThrow();
    const token = signToken({ id: 1, exp: Math.floor(Date.now() / 1000) - 1 });
    expect(() => verifyToken(token)).toThrow();
  });
});
