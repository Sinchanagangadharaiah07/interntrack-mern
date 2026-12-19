process.env.JWT_SECRET = 'test-secret';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/interntrack-test';

const request = require('supertest');
const app = require('../server');

describe('InternTrack API', () => {
  test('returns API health response', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test('returns a JSON 404 for unknown routes', async () => {
    const response = await request(app).get('/api/unknown');
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test('protects the applications endpoint', async () => {
    const response = await request(app).get('/api/applications');
    expect(response.status).toBe(401);
  });

  test('protects application CSV export', async () => {
    const response = await request(app).get('/api/applications/export');
    expect(response.status).toBe(401);
  });

  test('rejects invalid registration email before database access', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'not-an-email', password: 'password123' });
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/valid email/i);
  });
});
