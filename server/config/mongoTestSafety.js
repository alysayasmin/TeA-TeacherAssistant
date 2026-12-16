'use strict';

const { MongoConfigurationError } = require('./mongoEnv');

const assertTestDatabaseIdentity = async (connection, config) => {
  if (!connection || !connection.db || connection.db.databaseName !== config.databaseName || config.databaseName !== 'tea_test') {
    throw new MongoConfigurationError('Refusing test operation: resolved database is not tea_test');
  }

  let status;
  try {
    status = await connection.db.admin().command({ connectionStatus: 1, showPrivileges: true });
  } catch (_) {
    throw new MongoConfigurationError('Refusing test operation: unable to verify authenticated MongoDB identity');
  }

  const users = status.authInfo?.authenticatedUsers || [];
  const expectedUser = users.find((user) => user.user === config.expectedUsername);
  if (!expectedUser) {
    throw new MongoConfigurationError('Refusing test operation: authenticated user does not match test configuration');
  }

  const roles = status.authInfo?.authenticatedUserRoles || [];
  const canWriteTeaTest = roles.some((role) => role.db === 'tea_test' && ['readWrite', 'dbOwner'].includes(role.role));
  if (!canWriteTeaTest) {
    throw new MongoConfigurationError('Refusing test operation: test user lacks expected tea_test write role');
  }
};

const integrationEnabled = (environment = process.env) => environment.MONGODB_RUN_INTEGRATION === 'true';

module.exports = { assertTestDatabaseIdentity, integrationEnabled };
