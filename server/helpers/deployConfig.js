'use strict';

const mongoose = require('mongoose');

const MIN_JWT_SECRET_LENGTH = 32;
const PLACEHOLDER_SECRETS = new Set(['replace-with-a-long-random-secret', 'secret', 'changeme']);

// Origins allowed to call the API, from CORS_ORIGIN (comma separated). Empty means any origin.
const parseAllowedOrigins = (value = '') => value
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// cors() origin callback; reads env per request so a redeploy with new origins needs no code change.
const corsOrigin = (environment = process.env) => (origin, callback) => {
  const allowed = parseAllowedOrigins(environment.CORS_ORIGIN);
  // Requests without an Origin header (curl, health checks, server-to-server) are not CORS requests.
  if (!origin || allowed.length === 0) return callback(null, true);
  return callback(null, allowed.includes(origin.replace(/\/+$/, '')));
};

// Checks the environment before the server starts. Errors stop startup; warnings only log.
const checkEnvironment = (environment = process.env) => {
  const errors = [];
  const warnings = [];
  const production = environment.NODE_ENV === 'production';
  const secret = environment.JWT_SECRET || '';

  if (!secret) errors.push('JWT_SECRET is required');
  else if (production && (secret.length < MIN_JWT_SECRET_LENGTH || PLACEHOLDER_SECRETS.has(secret))) {
    errors.push(`JWT_SECRET must be a random value of at least ${MIN_JWT_SECRET_LENGTH} characters in production`);
  }

  if (production) {
    if (!parseAllowedOrigins(environment.CORS_ORIGIN).length) warnings.push('CORS_ORIGIN is empty: any website can call this API');
    if (!environment.GROQ_API_KEY) warnings.push('GROQ_API_KEY is empty: AI features will fail');
    if (!environment.CLOUDINARY_CLOUD_NAME || !environment.CLOUDINARY_API_KEY || !environment.CLOUDINARY_API_SECRET) {
      warnings.push('CLOUDINARY_* is incomplete: file uploads will fail');
    }
    if (!environment.GOOGLE_CLIENT_ID) warnings.push('GOOGLE_CLIENT_ID is empty: Google sign-in will fail');
    if (environment.ADMIN_EMAIL && (environment.ADMIN_PASSWORD || '').length < 12) {
      warnings.push('ADMIN_PASSWORD is shorter than 12 characters');
    }
  }
  return { errors, warnings };
};

// GET /health: 200 when MongoDB is connected, 503 otherwise (used by the host's health check).
const health = (req, res) => {
  const up = mongoose.connection.readyState === 1;
  res.status(up ? 200 : 503).json({ status: up ? 'ok' : 'degraded', database: up ? 'up' : 'down' });
};

module.exports = { checkEnvironment, corsOrigin, health, parseAllowedOrigins };
