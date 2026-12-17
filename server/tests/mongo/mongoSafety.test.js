'use strict';

const { assertTestDatabaseIdentity, integrationEnabled } = require('../../config/mongoTestSafety');

const config = { databaseName: 'tea_test', expectedUsername: 'tea_test_user' };
const approvedConnection = {
  db: {
    databaseName: 'tea_test',
    admin: () => ({ command: jest.fn().mockResolvedValue({
      authInfo: {
        authenticatedUsers: [{ user: 'tea_test_user', db: 'admin' }],
        authenticatedUserRoles: [{ role: 'readWrite', db: 'tea_test' }]
      }
    }) })
  }
};

describe('MongoDB test isolation guard', () => {
  test('accepts only the expected tea_test identity and role', async () => {
    await expect(assertTestDatabaseIdentity(approvedConnection, config)).resolves.toBeUndefined();
  });

  test('rejects tea_dev or missing test role', async () => {
    await expect(assertTestDatabaseIdentity({ ...approvedConnection, db: { ...approvedConnection.db, databaseName: 'tea_dev' } }, config)).rejects.toThrow('not tea_test');
    const unprivileged = { db: { databaseName: 'tea_test', admin: () => ({ command: jest.fn().mockResolvedValue({ authInfo: { authenticatedUsers: [{ user: 'tea_test_user' }], authenticatedUserRoles: [] } }) }) } };
    await expect(assertTestDatabaseIdentity(unprivileged, config)).rejects.toThrow('lacks expected tea_test write role');
  });

  test('requires explicit integration opt-in', () => {
    expect(integrationEnabled({})).toBe(false);
    expect(integrationEnabled({ MONGODB_RUN_INTEGRATION: 'true' })).toBe(true);
  });
});
