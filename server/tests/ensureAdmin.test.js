'use strict';

const bcrypt = require('bcryptjs');
const db = require('../models');
const { ensureAdmin } = require('../helpers/ensureAdmin');
const { cleanDatabase, createUser } = require('./testUtils');

const logger = { log: jest.fn(), warn: jest.fn() };
const env = { ADMIN_EMAIL: ' Admin@TeA.id ', ADMIN_PASSWORD: 'rahasia123' };

beforeEach(async () => {
  await cleanDatabase(db);
  logger.log.mockReset();
  logger.warn.mockReset();
});

describe('ensureAdmin bootstrap', () => {
  test('skips when ADMIN_EMAIL or ADMIN_PASSWORD is missing', async () => {
    await expect(ensureAdmin({}, logger)).resolves.toEqual({ status: 'skipped' });
    await expect(ensureAdmin({ ADMIN_EMAIL: 'a@tea.id' }, logger)).resolves.toEqual({ status: 'skipped' });
    expect(await db.User.countDocuments()).toBe(0);
  });

  test('creates the Admin once with a hashed password and is idempotent', async () => {
    await expect(ensureAdmin(env, logger)).resolves.toEqual({ status: 'created' });
    const admin = await db.User.findOne({ email: 'admin@tea.id' }).select('+passwordHash');
    expect(admin).toEqual(expect.objectContaining({ role: 'Admin', name: 'Admin TeA', authProvider: 'local' }));
    expect(await bcrypt.compare('rahasia123', admin.passwordHash)).toBe(true);
    expect(logger.log).toHaveBeenCalledWith(expect.not.stringContaining('rahasia123'));
    await expect(ensureAdmin({ ...env, ADMIN_PASSWORD: 'changed123' }, logger)).resolves.toEqual({ status: 'exists' });
    expect(await db.User.countDocuments()).toBe(1);
  });

  test('never promotes or changes an existing non-Admin account', async () => {
    await createUser(db, { email: 'admin@tea.id', role: 'Student' });
    await expect(ensureAdmin({ ...env, ADMIN_NAME: 'Boss' }, logger)).resolves.toEqual({ status: 'conflict' });
    expect((await db.User.findOne({ email: 'admin@tea.id' })).role).toBe('Student');
    expect(logger.warn).toHaveBeenCalled();
  });

  test('rejects a too-short password', async () => {
    await expect(ensureAdmin({ ADMIN_EMAIL: 'a@tea.id', ADMIN_PASSWORD: '123' }, logger)).rejects.toEqual(expect.objectContaining({ status: 400 }));
  });
});
