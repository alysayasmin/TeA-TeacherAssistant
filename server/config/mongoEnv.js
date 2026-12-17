'use strict';

const DEV_DATABASE = 'tea_dev';
const TEST_DATABASE = 'tea_test';

class MongoConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'MongoConfigurationError';
  }
}

const parsePositiveInteger = (value, fallback, name) => {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new MongoConfigurationError(`${name} must be a positive integer`);
  }
  return parsed;
};

const parseMongoUri = (uri, variableName) => {
  if (typeof uri !== 'string' || !uri.trim()) {
    throw new MongoConfigurationError(`${variableName} is required`);
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch (_) {
    throw new MongoConfigurationError(`${variableName} must be a valid MongoDB URI`);
  }

  if (!['mongodb:', 'mongodb+srv:'].includes(parsed.protocol) || !parsed.hostname) {
    throw new MongoConfigurationError(`${variableName} must be a valid MongoDB URI`);
  }

  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (databaseName.includes('/')) {
    throw new MongoConfigurationError(`${variableName} must include at most one database name`);
  }

  return {
    databaseName,
    username: parsed.username ? decodeURIComponent(parsed.username) : '',
    protocol: parsed.protocol
  };
};

const validateDatabaseName = (actual, expected, variableName) => {
  if (actual !== expected) {
    throw new MongoConfigurationError(`${variableName} must target ${expected}`);
  }
};

const defaultMode = (environment) => {
  if (environment.NODE_ENV === 'test') return 'test';
  if (environment.NODE_ENV === 'production') return 'production';
  return 'development';
};

const resolveMongoConfig = (environment = process.env, mode = defaultMode(environment)) => {
  if (!['development', 'test', 'production'].includes(mode)) {
    throw new MongoConfigurationError('MongoDB mode must be development, test, or production');
  }

  const isTest = mode === 'test';
  const variableName = isTest ? 'MONGODB_TEST_URI' : 'MONGODB_URI';
  const expectedDatabase = isTest
    ? (environment.MONGODB_TEST_DATABASE || TEST_DATABASE)
    : mode === 'production'
      ? environment.MONGODB_DATABASE
      : (environment.MONGODB_DEV_DATABASE || DEV_DATABASE);
  const parsed = parseMongoUri(environment[variableName], variableName);
  // A URI without a database path (common for Atlas copy-paste) uses the expected name.
  if (!parsed.databaseName) {
    if (!expectedDatabase) {
      throw new MongoConfigurationError(`${variableName} must include a database name, or set MONGODB_DATABASE`);
    }
    parsed.databaseName = expectedDatabase;
  }
  if (expectedDatabase) validateDatabaseName(parsed.databaseName, expectedDatabase, variableName);
  if (mode === 'production' && [TEST_DATABASE].includes(parsed.databaseName)) {
    throw new MongoConfigurationError('Production must never target tea_test');
  }

  if (isTest && parsed.databaseName === DEV_DATABASE) {
    throw new MongoConfigurationError('MONGODB_TEST_URI must never target tea_dev');
  }
  if (isTest && !environment.MONGODB_TEST_EXPECTED_USERNAME) {
    throw new MongoConfigurationError('MONGODB_TEST_EXPECTED_USERNAME is required for test database operations');
  }
  if (isTest && parsed.username !== environment.MONGODB_TEST_EXPECTED_USERNAME) {
    throw new MongoConfigurationError('MONGODB_TEST_URI username does not match MONGODB_TEST_EXPECTED_USERNAME');
  }

  return {
    uri: environment[variableName],
    databaseName: parsed.databaseName,
    expectedUsername: isTest ? environment.MONGODB_TEST_EXPECTED_USERNAME : undefined,
    mode,
    options: {
      dbName: parsed.databaseName,
      serverSelectionTimeoutMS: parsePositiveInteger(environment.MONGODB_SERVER_SELECTION_TIMEOUT_MS, mode === 'production' ? 10000 : 5000, 'MONGODB_SERVER_SELECTION_TIMEOUT_MS'),
      connectTimeoutMS: parsePositiveInteger(environment.MONGODB_CONNECT_TIMEOUT_MS, 5000, 'MONGODB_CONNECT_TIMEOUT_MS'),
      maxPoolSize: parsePositiveInteger(environment.MONGODB_MAX_POOL_SIZE, mode === 'production' ? 10 : 5, 'MONGODB_MAX_POOL_SIZE'),
      autoIndex: true
    }
  };
};

const redactMongoError = (error) => {
  const message = error && error.message ? error.message : 'Unknown MongoDB error';
  return message
    .replace(/mongodb(\+srv)?:\/\/[^\s@]+@/gi, 'mongodb://[redacted]@')
    .replace(/(password|pwd)=([^&\s]+)/gi, '$1=[redacted]');
};

module.exports = {
  DEV_DATABASE,
  TEST_DATABASE,
  MongoConfigurationError,
  parseMongoUri,
  redactMongoError,
  resolveMongoConfig
};
