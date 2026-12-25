const jwt = require('jsonwebtoken');
const request = require('supertest');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'test-jwt-refresh-secret';

const app = require('../index');

describe('Auth Route Validation & Token Guards', () => {
  test('POST /api/auth/register returns 400 for missing/invalid fields', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('POST /api/auth/login returns 400 for invalid email and empty password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'bad-email',
      password: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('POST /api/auth/login returns 400 on malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{invalid-json');

    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
  });

  test('POST /api/auth/refresh returns 401 when refreshToken is missing', async () => {
    const res = await request(app).post('/api/auth/refresh').send({});

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  test('POST /api/auth/refresh returns 403 for an invalid refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: 'not.a.valid.token' });

    expect(res.status).toBe(403);
    expect(res.body.status).toBe('error');
  });

  test('POST /api/auth/refresh returns 401 for an expired refresh token', async () => {
    const expiredRefresh = jwt.sign(
      { id: 1, email: 'user@test.com', role: 'community' },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: '-1s' }
    );

    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: expiredRefresh });

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  test('GET /api/auth/me returns 401 without Authorization header', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  test('GET /api/auth/me returns 401 with malformed token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid-token');

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  test('GET /api/auth/me returns 401 with expired access token', async () => {
    const expiredAccess = jwt.sign(
      { id: 1, email: 'user@test.com', role: 'community' },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' }
    );

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredAccess}`);

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  test('POST /api/auth/logout returns 401 without token', async () => {
    const res = await request(app).post('/api/auth/logout');

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });
});
