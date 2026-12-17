'use strict';

const mongoose = require('mongoose');

beforeAll(async () => {
  // MongoDB driver 7 loads `os` with a dynamic import(), which Jest's CommonJS runtime rejects;
  // hand it the module directly so the handshake metadata is complete.
  await mongoose.connect(process.env.TEA_TEST_MONGO_URI, { dbName: 'tea_test', runtimeAdapters: { os: require('os') } });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
});

afterAll(() => mongoose.disconnect());
