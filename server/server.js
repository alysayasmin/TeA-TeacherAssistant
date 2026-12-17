'use strict';

require('dotenv').config({ quiet: true });

const app = require('./app');
const { connectMongo, installMongoGracefulShutdown } = require('./config/mongo');
const { ensureAdmin } = require('./helpers/ensureAdmin');
const { checkEnvironment } = require('./helpers/deployConfig');

const PORT = process.env.PORT || 3000;

const start = async () => {
  const { errors, warnings } = checkEnvironment();
  warnings.forEach((warning) => console.warn(`Warning: ${warning}`));
  if (errors.length) throw new Error(`Invalid configuration: ${errors.join('; ')}`);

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
