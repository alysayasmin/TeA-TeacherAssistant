'use strict';

require('dotenv').config();

const ssl = {
  require: true,
  rejectUnauthorized: false
};

const developmentDatabaseVariable = process.env.LOCAL_DATABASE_URL
  ? 'LOCAL_DATABASE_URL'
  : 'DATABASE_URL';
const developmentDatabaseUrl = process.env[developmentDatabaseVariable] || '';
const isLocalDatabase = /(?:localhost|127\.0\.0\.1)/i.test(developmentDatabaseUrl);

module.exports = {
  development: {
    use_env_variable: developmentDatabaseVariable,
    dialect: 'postgres',
    ...(isLocalDatabase ? {} : { dialectOptions: { ssl } })
  },
  test: {
    username: 'postgres',
    password: 'postgres',
    database: 'TeA_test',
    host: '127.0.0.1',
    port: 5432,
    dialect: 'postgres',
    logging: false
  },
  production: {
    use_env_variable: 'DATABASE_URL',
    dialect: 'postgres',
    dialectOptions: { ssl }
  }
};
