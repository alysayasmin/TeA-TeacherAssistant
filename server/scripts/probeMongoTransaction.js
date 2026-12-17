'use strict';

const crypto = require('crypto');
const { connectMongo, disconnectMongo } = require('../config/mongo');
const { redactMongoError, resolveMongoConfig } = require('../config/mongoEnv');
const { assertTestDatabaseIdentity } = require('../config/mongoTestSafety');

const collectionName = '__tea_test_transaction_probe';

const main = async () => {
  let connection;
  let runId;
  try {
    const config = resolveMongoConfig(process.env, 'test');
    connection = await connectMongo({ mode: 'test' });
    await assertTestDatabaseIdentity(connection, config);
    runId = crypto.randomUUID();
    const collection = connection.db.collection(collectionName);
    const session = await connection.startSession();

    try {
      session.startTransaction();
      await collection.insertOne({ runId, kind: 'transaction-probe', createdAt: new Date() }, { session });
      await session.abortTransaction();
    } finally {
      await session.endSession();
    }

    const count = await collection.countDocuments({ runId });
    if (count !== 0) throw new Error('Transaction rollback verification failed');
    process.stdout.write('Transaction capability: VERIFIED\n');
  } catch (error) {
    process.stderr.write(`Transaction capability: NOT VERIFIED (${redactMongoError(error)})\n`);
    process.exitCode = 1;
  } finally {
    if (connection && runId) await connection.db.collection(collectionName).deleteMany({ runId }).catch(() => undefined);
    await disconnectMongo().catch(() => undefined);
  }
};

main();
