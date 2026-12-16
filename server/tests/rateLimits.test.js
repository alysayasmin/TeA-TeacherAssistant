'use strict';

const express = require('express');
const request = require('supertest');
const app = require('../app');
const { createLimiters } = require('../middlewares/rateLimits');

// A tiny app that mirrors how routes/index.js mounts the limiters, with limits switched on.
const buildApp = () => {
  const limiters = createLimiters({ enabled: true });
  const test = express();
  test.use(express.json());
  test.post('/login', limiters.login, (req, res) => (req.body.ok ? res.json({ ok: true }) : res.status(401).json({ message: 'salah' })));
  test.post('/register', limiters.register, (req, res) => res.status(201).json({ ok: true }));
  test.post('/ask-tea', (req, res, next) => { req.user = { id: req.get('x-user') }; next(); }, limiters.ai, (req, res) => res.json({ ok: true }));
  return test;
};

describe('rate limits', () => {
  test('blocks the 11th failed login from one IP within 15 minutes', async () => {
    const server = buildApp();
    for (let i = 0; i < 10; i += 1) {
      expect((await request(server).post('/login').send({ ok: false })).status).toBe(401);
    }
    const blocked = await request(server).post('/login').send({ ok: false });
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/Terlalu banyak percobaan masuk/);
    expect(blocked.headers).toHaveProperty('ratelimit-policy');
  });

  test('successful logins do not use up the quota', async () => {
    const server = buildApp();
    for (let i = 0; i < 15; i += 1) {
      expect((await request(server).post('/login').send({ ok: true })).status).toBe(200);
    }
    expect((await request(server).post('/login').send({ ok: false })).status).toBe(401);
  });

  test('limits sign-ups to 10 per hour per IP', async () => {
    const server = buildApp();
    for (let i = 0; i < 10; i += 1) expect((await request(server).post('/register')).status).toBe(201);
    expect((await request(server).post('/register')).status).toBe(429);
  });

  test('counts AI calls per signed-in user, not per IP', async () => {
    const server = buildApp();
    for (let i = 0; i < 30; i += 1) expect((await request(server).post('/ask-tea').set('x-user', 'a')).status).toBe(200);
    const blocked = await request(server).post('/ask-tea').set('x-user', 'a');
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/Batas pertanyaan ke TeA/);
    expect((await request(server).post('/ask-tea').set('x-user', 'b')).status).toBe(200);
  });

  test('limiters are disabled by default under the test environment', async () => {
    const limiters = createLimiters();
    const server = express();
    server.post('/login', limiters.login, (req, res) => res.status(401).end());
    for (let i = 0; i < 12; i += 1) expect((await request(server).post('/login')).status).toBe(401);
  });
});

describe('security headers', () => {
  test('sends helmet headers and hides the Express signature', async () => {
    const response = await request(app).get('/');
    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['strict-transport-security']).toMatch(/max-age/);
    expect(response.headers['content-security-policy']).toMatch(/default-src 'self'/);
  });
});
