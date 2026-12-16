'use strict';

const mongoose = require('mongoose');

beforeAll(async () => {
  await mongoose.connect(process.env.TEA_TEST_MONGO_URI, { dbName: 'tea_test' });
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
});

afterAll(() => mongoose.disconnect());
