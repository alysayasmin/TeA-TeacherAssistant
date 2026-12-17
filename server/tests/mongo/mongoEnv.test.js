'use strict';

const { MongoConfigurationError, parseMongoUri, redactMongoError, resolveMongoConfig } = require('../../config/mongoEnv');

const testEnv = {
  NODE_ENV: 'test',
  MONGODB_TEST_URI: 'mongodb+srv://tea_test_user:password@example.mongodb.net/tea_test',
  MONGODB_TEST_EXPECTED_USERNAME: 'tea_test_user'
};

describe('MongoDB environment validation', () => {
  test('accepts an explicit tea_test URI and never reads MONGODB_URI in test mode', () => {
    const config = resolveMongoConfig({ ...testEnv, MONGODB_URI: 'mongodb://dev:password@localhost/tea_dev' }, 'test');
    expect(config.databaseName).toBe('tea_test');
    expect(config.expectedUsername).toBe('tea_test_user');
  });

  test.each([
    [{ NODE_ENV: 'test', MONGODB_TEST_EXPECTED_USERNAME: 'tea_test_user' }],
    [{ ...testEnv, MONGODB_TEST_URI: 'not-a-uri' }],
    [{ ...testEnv, MONGODB_TEST_URI: 'mongodb://tea_test_user:password@localhost/tea_dev' }],
    [{ ...testEnv, MONGODB_TEST_URI: 'mongodb://other:password@localhost/tea_test' }],
    [{ ...testEnv, MONGODB_TEST_EXPECTED_USERNAME: '' }]
  ])('fails closed for unsafe test configuration', (environment) => {
    expect(() => resolveMongoConfig(environment, 'test')).toThrow(MongoConfigurationError);
  });

  test('requires tea_dev for development', () => {
    expect(() => resolveMongoConfig({ MONGODB_URI: 'mongodb://dev:password@localhost/tea_test' }, 'development')).toThrow('tea_dev');
  });

  test('uses the database name from the URI or a fallback when the path is empty', () => {
    expect(resolveMongoConfig({ MONGODB_URI: 'mongodb+srv://dev:pw@example.mongodb.net/?retryWrites=true' }, 'development').options.dbName).toBe('tea_dev');
    expect(resolveMongoConfig({ MONGODB_URI: 'mongodb+srv://u:pw@example.mongodb.net/tea_prod' }, 'production').databaseName).toBe('tea_prod');
    expect(resolveMongoConfig({ MONGODB_URI: 'mongodb+srv://u:pw@example.mongodb.net/', MONGODB_DATABASE: 'tea' }, 'production').options.dbName).toBe('tea');
  });

  test('production requires a database name and never targets tea_test', () => {
    expect(() => resolveMongoConfig({ MONGODB_URI: 'mongodb+srv://u:pw@example.mongodb.net/' }, 'production')).toThrow('MONGODB_DATABASE');
    expect(() => resolveMongoConfig({ MONGODB_URI: 'mongodb+srv://u:pw@example.mongodb.net/tea_test' }, 'production')).toThrow('tea_test');
    expect(() => resolveMongoConfig({ MONGODB_URI: 'mongodb+srv://u:pw@example.mongodb.net/a', MONGODB_DATABASE: 'b' }, 'production')).toThrow('must target b');
    expect(resolveMongoConfig({ NODE_ENV: 'production', MONGODB_URI: 'mongodb://u:pw@localhost/tea' }).mode).toBe('production');
  });

  test('parses database identity without exposing credentials and redacts errors', () => {
    expect(parseMongoUri(testEnv.MONGODB_TEST_URI, 'MONGODB_TEST_URI')).toEqual(expect.objectContaining({ databaseName: 'tea_test', username: 'tea_test_user' }));
    expect(redactMongoError(new Error('mongodb+srv://user:super-secret@example.mongodb.net/tea_test failed'))).not.toContain('super-secret');
  });
});
