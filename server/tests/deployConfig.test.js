'use strict';

const request = require('supertest');
const app = require('../app');
const { checkEnvironment, corsOrigin, parseAllowedOrigins } = require('../helpers/deployConfig');

const strongSecret = 'x'.repeat(40);
const allowed = (environment, origin) => new Promise((resolve) => corsOrigin(environment)(origin, (_, ok) => resolve(ok)));

describe('checkEnvironment', () => {
  test('requires JWT_SECRET in every mode', () => {
    expect(checkEnvironment({}).errors).toEqual(['JWT_SECRET is required']);
    expect(checkEnvironment({ JWT_SECRET: 'dev' }).errors).toEqual([]);
  });

  test('rejects short or placeholder secrets in production', () => {
    expect(checkEnvironment({ NODE_ENV: 'production', JWT_SECRET: 'short' }).errors).toHaveLength(1);
    expect(checkEnvironment({ NODE_ENV: 'production', JWT_SECRET: 'replace-with-a-long-random-secret' }).errors).toHaveLength(1);
    expect(checkEnvironment({ NODE_ENV: 'production', JWT_SECRET: strongSecret }).errors).toEqual([]);
  });

  test('warns about missing production integrations without failing', () => {
    const { errors, warnings } = checkEnvironment({ NODE_ENV: 'production', JWT_SECRET: strongSecret, ADMIN_EMAIL: 'a@tea.id', ADMIN_PASSWORD: '123456' });
    expect(errors).toEqual([]);
    expect(warnings.join(' ')).toMatch(/CORS_ORIGIN.*GROQ_API_KEY.*CLOUDINARY.*GOOGLE_CLIENT_ID.*ADMIN_PASSWORD/);
    const complete = checkEnvironment({
      NODE_ENV: 'production', JWT_SECRET: strongSecret, CORS_ORIGIN: 'https://tea.vercel.app', GROQ_API_KEY: 'k',
      CLOUDINARY_CLOUD_NAME: 'c', CLOUDINARY_API_KEY: 'k', CLOUDINARY_API_SECRET: 's', GOOGLE_CLIENT_ID: 'g',
      ADMIN_EMAIL: 'a@tea.id', ADMIN_PASSWORD: 'a-long-admin-password'
    });
    expect(complete.warnings).toEqual([]);
  });
});

describe('CORS origin', () => {
  test('parses a comma separated list and ignores trailing slashes', () => {
    expect(parseAllowedOrigins(' https://a.app/, https://b.app ,')).toEqual(['https://a.app', 'https://b.app']);
  });

  test('allows any origin when CORS_ORIGIN is empty', async () => {
    await expect(allowed({}, 'https://anything.example')).resolves.toBe(true);
  });

  test('only allows listed origins, and requests without an Origin header', async () => {
    const environment = { CORS_ORIGIN: 'https://tea.vercel.app' };
    await expect(allowed(environment, 'https://tea.vercel.app')).resolves.toBe(true);
    await expect(allowed(environment, 'https://tea.vercel.app/')).resolves.toBe(true);
    await expect(allowed(environment, 'https://evil.example')).resolves.toBe(false);
    await expect(allowed(environment, undefined)).resolves.toBe(true);
  });

  test('the app sends the allow header only to the listed origin', async () => {
    const previous = process.env.CORS_ORIGIN;
    process.env.CORS_ORIGIN = 'https://tea.vercel.app';
    try {
      const ok = await request(app).get('/').set('Origin', 'https://tea.vercel.app');
      expect(ok.headers['access-control-allow-origin']).toBe('https://tea.vercel.app');
      const blocked = await request(app).get('/').set('Origin', 'https://evil.example');
      expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
    } finally {
      if (previous === undefined) delete process.env.CORS_ORIGIN; else process.env.CORS_ORIGIN = previous;
    }
  });
});

describe('GET /health', () => {
  test('reports the database as up while connected', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', database: 'up' });
  });
});
