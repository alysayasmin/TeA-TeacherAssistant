'use strict';

const crypto = require('crypto');
const { connectMongo, disconnectMongo } = require('../../config/mongo');
const { resolveMongoConfig } = require('../../config/mongoEnv');
const { assertTestDatabaseIdentity, integrationEnabled } = require('../../config/mongoTestSafety');

const runIntegration = integrationEnabled();
const maybeDescribe = runIntegration ? describe : describe.skip;

maybeDescribe('MongoDB Atlas tea_test integration isolation', () => {
  const runId = crypto.randomUUID();
  const collectionName = '__tea_test_owned_integration';
  let connection;

  beforeAll(async () => {
    const config = resolveMongoConfig(process.env, 'test');
    connection = await connectMongo({ mode: 'test' });
    await assertTestDatabaseIdentity(connection, config);
  });

  afterAll(async () => {
    if (connection) await connection.db.collection(collectionName).deleteMany({ runId });
    await disconnectMongo();
  });

  test('writes and cleans only this run-owned fixture', async () => {
    await connection.db.collection(collectionName).insertOne({ runId, kind: 'integration-fixture', createdAt: new Date() });
    expect(await connection.db.collection(collectionName).countDocuments({ runId })).toBe(1);
  });
});

if (!runIntegration) {
  test('MongoDB integration tests are skipped without explicit MONGODB_RUN_INTEGRATION=true', () => {
    expect(integrationEnabled()).toBe(false);
  });
}
