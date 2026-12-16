'use strict';

const { MongoMemoryServer } = require('mongodb-memory-server');

// Tests run against a throwaway in-memory MongoDB, never a real cluster.
module.exports = async () => {
  if (process.env.NODE_ENV && process.env.NODE_ENV !== 'test') {
    throw new Error('Refusing to prepare tests outside NODE_ENV=test');
  }
  const server = await MongoMemoryServer.create();
  globalThis.__TEA_MONGO__ = server;
  process.env.TEA_TEST_MONGO_URI = server.getUri();
};
