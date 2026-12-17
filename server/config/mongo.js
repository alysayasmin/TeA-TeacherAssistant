'use strict';

const mongoose = require('mongoose');
const { MongoConfigurationError, redactMongoError, resolveMongoConfig } = require('./mongoEnv');

let connectionPromise;
let shutdownInstalled = false;

const connectMongo = async ({ mode, environment = process.env } = {}) => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise) return connectionPromise;

  let config;
  try {
    config = resolveMongoConfig(environment, mode);
  } catch (error) {
    return Promise.reject(error);
  }

  connectionPromise = mongoose.connect(config.uri, config.options)
    .then(() => {
      if (mongoose.connection.db.databaseName !== config.databaseName) {
        throw new MongoConfigurationError('Resolved MongoDB database identity does not match configuration');
      }
      return mongoose.connection;
    })
    .catch((error) => {
      const safeError = new Error(`MongoDB connection failed: ${redactMongoError(error)}`);
      safeError.name = error.name === 'MongoConfigurationError' ? error.name : 'MongoConnectionError';
      throw safeError;
    })
    .finally(() => {
      connectionPromise = undefined;
    });

  return connectionPromise;
};

const disconnectMongo = async () => {
  if (connectionPromise) await connectionPromise.catch(() => undefined);
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
};

const installMongoGracefulShutdown = ({ exit = true } = {}) => {
  if (shutdownInstalled) return;
  shutdownInstalled = true;
  const shutdown = async () => {
    await disconnectMongo();
    if (exit) process.exit(0);
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
};

module.exports = { connectMongo, disconnectMongo, installMongoGracefulShutdown };
