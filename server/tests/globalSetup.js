'use strict';
const { execFileSync } = require('child_process');
const { Sequelize, QueryTypes } = require('sequelize');

module.exports = async () => {
  if (process.env.NODE_ENV && process.env.NODE_ENV !== 'test') {
    throw new Error('Refusing to prepare tests outside NODE_ENV=test');
  }
  process.env.NODE_ENV = 'test';
  const admin = new Sequelize('postgres', 'postgres', 'postgres', {
    host: '127.0.0.1', dialect: 'postgres', logging: false
  });
  const existing = await admin.query("SELECT 1 FROM pg_database WHERE datname = 'TeA_test'", { type: QueryTypes.SELECT });
  if (!existing.length) await admin.query('CREATE DATABASE "TeA_test"');
  await admin.close();
  execFileSync(process.execPath, [require.resolve('sequelize-cli/lib/sequelize'), 'db:migrate', '--env', 'test'], {
    cwd: require('path').resolve(__dirname, '..'),
    env: { ...process.env, NODE_ENV: 'test' },
    stdio: 'inherit'
  });
};
