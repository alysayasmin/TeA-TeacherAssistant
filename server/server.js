'use strict';

require('dotenv').config({ quiet: true });

const app = require('./app');
const { connectMongo, installMongoGracefulShutdown } = require('./config/mongo');
const { ensureAdmin } = require('./helpers/ensureAdmin');

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectMongo();
  installMongoGracefulShutdown();
  await ensureAdmin();
  app.listen(PORT, () => {
    console.log(`TeA server running on port ${PORT}`);
  });
};

start().catch((error) => {
  // The connection error is already redacted (no credentials in the URI).
  console.error(error.message);
  process.exit(1);
});
