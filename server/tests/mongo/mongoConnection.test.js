'use strict';

const { connectMongo, disconnectMongo } = require('../../config/mongo');
const { resolveMongoConfig } = require('../../config/mongoEnv');

describe('MongoDB connection configuration', () => {
  test('uses bounded configurable connection options', () => {
    const config = resolveMongoConfig({
      MONGODB_URI: 'mongodb://dev:password@localhost/tea_dev',
      MONGODB_SERVER_SELECTION_TIMEOUT_MS: '1234',
      MONGODB_CONNECT_TIMEOUT_MS: '2345',
      MONGODB_MAX_POOL_SIZE: '3'
    }, 'development');
    expect(config.options).toEqual(expect.objectContaining({
      serverSelectionTimeoutMS: 1234,
      connectTimeoutMS: 2345,
      maxPoolSize: 3
    }));
  });

  test('fails configuration before attempting a connection and disconnect is safe when idle', async () => {
    await expect(connectMongo({ mode: 'development', environment: {} })).rejects.toThrow('MONGODB_URI is required');
    await expect(disconnectMongo()).resolves.toBeUndefined();
  });
});
