'use strict';

const request = require('supertest');

// Keep the local .env admin out of the test database.
process.env.ADMIN_EMAIL = '';
const handler = require('../api');

describe('Vercel serverless handler', () => {
  test('answers 503 on bad configuration without exposing details', async () => {
    const secret = process.env.JWT_SECRET;
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    delete process.env.JWT_SECRET;
    try {
      const failed = await request(handler).get('/health');
      expect(failed.status).toBe(503);
      expect(failed.body).toEqual({ message: 'Server sedang tidak tersedia. Silakan coba lagi' });
      expect(error).toHaveBeenCalledWith(expect.stringMatching(/JWT_SECRET/));
    } finally {
      process.env.JWT_SECRET = secret;
      error.mockRestore();
    }
  });

  test('retries after a failure, then serves the Express app', async () => {
    const response = await request(handler).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', database: 'up' });
    expect((await request(handler).get('/')).body.message).toBe('TeA API is running');
  });
});
