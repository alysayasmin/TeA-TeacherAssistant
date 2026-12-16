'use strict';

const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const MINUTE = 60 * 1000;

// Rate limiters are off under Jest (NODE_ENV=test) so feature tests can log in freely;
// tests/rateLimits.test.js builds them with { enabled: true } to check the limits themselves.
const createLimiters = ({ enabled = process.env.NODE_ENV !== 'test' } = {}) => {
  const base = {
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => !enabled
  };

  return {
    // Failed sign-ins per IP: 10 per 15 minutes. Successful logins do not count.
    login: rateLimit({
      ...base,
      windowMs: 15 * MINUTE,
      limit: 10,
      skipSuccessfulRequests: true,
      message: { message: 'Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.' }
    }),
    // New accounts per IP: 10 per hour, against sign-up spam.
    register: rateLimit({
      ...base,
      windowMs: 60 * MINUTE,
      limit: 10,
      message: { message: 'Terlalu banyak pendaftaran dari jaringan ini. Coba lagi nanti.' }
    }),
    // AI calls per signed-in user (IP as fallback): 30 per 10 minutes, to protect the Groq quota.
    ai: rateLimit({
      ...base,
      windowMs: 10 * MINUTE,
      limit: 30,
      keyGenerator: (req) => (req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
      message: { message: 'Batas pertanyaan ke TeA tercapai. Coba lagi dalam beberapa menit.' }
    })
  };
};

module.exports = { createLimiters, limiters: createLimiters() };
