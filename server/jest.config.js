'use strict';

module.exports = {
  cache: false,
  testEnvironment: 'node',
  setupFiles: [require.resolve('./tests/setupEnv.js')],
  globalSetup: require.resolve('./tests/globalSetup.js'),
  collectCoverageFrom: [
    'controllers/**/*.js',
    'middlewares/**/*.js',
    'helpers/**/*.js',
    'services/**/*.js',
    '!**/*.test.js'
  ],
  coveragePathIgnorePatterns: ['/node_modules/', '/migrations/', '/coverage/'],
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90
    }
  },
  clearMocks: true
};
