process.env.JWT_SECRET = 'test-secret';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/interntrack-test';
process.env.CLIENT_URL = 'http://localhost:5173';

const request = require('supertest');
const app = require('../server');

describe('InternTrack API', () => {
  test('returns a health response at the deployment root', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.body.health).toBe('/api/health');
  });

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

  test('allows Vercel origin and authorization headers in CORS preflight', async () => {
    const response = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'https://interntrack-mern-git-main-sinch10.vercel.app')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'authorization,content-type');
    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe('https://interntrack-mern-git-main-sinch10.vercel.app');
    expect(response.headers['access-control-allow-headers']).toMatch(/authorization/i);
  });

  test('does not allow unlisted origins in CORS', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://example.invalid');
    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
