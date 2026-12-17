'use strict';

// Vercel serverless entry. Vercel calls this function per request instead of running server.js,
// so the MongoDB connection and the first Admin account are prepared on the first request and
// reused while the function instance stays warm.
const app = require('../app');
const { connectMongo } = require('../config/mongo');
const { ensureAdmin } = require('../helpers/ensureAdmin');
const { checkEnvironment } = require('../helpers/deployConfig');

let ready;

const prepare = () => {
  if (!ready) {
    ready = (async () => {
      const { errors, warnings } = checkEnvironment();
      warnings.forEach((warning) => console.warn(`Warning: ${warning}`));
      if (errors.length) throw new Error(`Invalid configuration: ${errors.join('; ')}`);
      await connectMongo();
      await ensureAdmin();
    })().catch((error) => {
      ready = undefined; // try again on the next request
      throw error;
    });
  }
  return ready;
};

module.exports = async (req, res) => {
  try {
    await prepare();
  } catch (error) {
    console.error(error.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'Server sedang tidak tersedia. Silakan coba lagi' }));
    return;
  }
  return app(req, res);
};

module.exports.prepare = prepare;
