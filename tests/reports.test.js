const jwt = require('jsonwebtoken');
const request = require('supertest');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const app = require('../index');

const communityToken = jwt.sign(
  { id: 10, email: 'user@test.com', role: 'community' },
  process.env.JWT_SECRET,
  { expiresIn: '5m' }
);

const adminToken = jwt.sign(
  { id: 1, email: 'admin@test.com', role: 'admin' },
  process.env.JWT_SECRET,
  { expiresIn: '5m' }
);

describe('Categories, Reports, Status Logs & Image Upload Guards', () => {
  describe('Categories', () => {
    test('unauthenticated POST/PUT/DELETE return 401', async () => {
      const postRes = await request(app)
        .post('/api/categories')
        .send({ name: 'Waste' });
      const putRes = await request(app)
        .put('/api/categories/1')
        .send({ name: 'Updated' });
      const delRes = await request(app).delete('/api/categories/1');

      expect(postRes.status).toBe(401);
      expect(putRes.status).toBe(401);
      expect(delRes.status).toBe(401);
    });

    test('community user receives 403 on admin category endpoints', async () => {
      const postRes = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${communityToken}`)
        .send({ name: 'Waste' });
      const putRes = await request(app)
        .put('/api/categories/1')
        .set('Authorization', `Bearer ${communityToken}`)
        .send({ name: 'Updated' });
      const delRes = await request(app)
        .delete('/api/categories/1')
        .set('Authorization', `Bearer ${communityToken}`);

      expect(postRes.status).toBe(403);
      expect(putRes.status).toBe(403);
      expect(delRes.status).toBe(403);
    });

    test('admin receives 400 for empty category name', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '' });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    test('GET /api/categories/:id returns 400 for invalid ID', async () => {
      const res = await request(app).get('/api/categories/abc');

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });

  describe('Reports', () => {
    test('unauthenticated POST/PUT/DELETE return 401', async () => {
      const postRes = await request(app).post('/api/reports').send({});
      const putRes = await request(app).put('/api/reports/1').send({});
      const delRes = await request(app).delete('/api/reports/1');

      expect(postRes.status).toBe(401);
      expect(putRes.status).toBe(401);
      expect(delRes.status).toBe(401);
    });

    test('GET /api/reports?mine=true returns 401 without token', async () => {
      const res = await request(app).get('/api/reports?mine=true');

      expect(res.status).toBe(401);
      expect(res.body.status).toBe('error');
    });

    test('POST /api/reports returns 400 for invalid payload', async () => {
      const res = await request(app)
        .post('/api/reports')
        .set('Authorization', `Bearer ${communityToken}`)
        .send({ title: '', category_id: 'invalid' });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    test('GET /api/reports rejects invalid status and category_id filters', async () => {
      const badStatus = await request(app).get('/api/reports?status=bogus');
      const badCat = await request(app).get('/api/reports?category_id=xyz');

      expect(badStatus.status).toBe(400);
      expect(badCat.status).toBe(400);
    });

    test('GET /api/reports/:id returns 400 for invalid ID', async () => {
      const res = await request(app).get('/api/reports/invalid');

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });

  describe('Status Logs', () => {
    test('unauthenticated PATCH /:id/status and GET /:id/logs return 401', async () => {
      const patchRes = await request(app)
        .patch('/api/reports/1/status')
        .send({ new_status: 'resolved' });
      const logsRes = await request(app).get('/api/reports/1/logs');

      expect(patchRes.status).toBe(401);
      expect(logsRes.status).toBe(401);
    });

    test('community user receives 403 on PATCH /api/reports/:id/status', async () => {
      const res = await request(app)
        .patch('/api/reports/1/status')
        .set('Authorization', `Bearer ${communityToken}`)
        .send({ new_status: 'resolved' });

      expect(res.status).toBe(403);
      expect(res.body.status).toBe('error');
    });

    test('admin receives 400 for invalid status value', async () => {
      const res = await request(app)
        .patch('/api/reports/1/status')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ new_status: 'not_a_status' });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    test('GET /api/reports/:id/logs returns 400 for invalid report ID', async () => {
      const res = await request(app)
        .get('/api/reports/abc/logs')
        .set('Authorization', `Bearer ${communityToken}`);

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });

  describe('Report Images & Upload Validation', () => {
    test('unauthenticated POST and DELETE return 401', async () => {
      const postRes = await request(app).post('/api/reports/1/images');
      const delRes = await request(app).delete('/api/reports/1/images/1');

      expect(postRes.status).toBe(401);
      expect(delRes.status).toBe(401);
    });

    test('rejects invalid MIME type with 400', async () => {
      const res = await request(app)
        .post('/api/reports/1/images')
        .set('Authorization', `Bearer ${communityToken}`)
        .attach('images', Buffer.from('plain text'), {
          filename: 'note.txt',
          contentType: 'text/plain',
        });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    test('rejects empty upload with 400', async () => {
      const res = await request(app)
        .post('/api/reports/1/images')
        .set('Authorization', `Bearer ${communityToken}`);

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    test('rejects more than 3 files with 400', async () => {
      const res = await request(app)
        .post('/api/reports/1/images')
        .set('Authorization', `Bearer ${communityToken}`)
        .attach('images', Buffer.from('1'), {
          filename: '1.jpg',
          contentType: 'image/jpeg',
        })
        .attach('images', Buffer.from('2'), {
          filename: '2.jpg',
          contentType: 'image/jpeg',
        })
        .attach('images', Buffer.from('3'), {
          filename: '3.jpg',
          contentType: 'image/jpeg',
        })
        .attach('images', Buffer.from('4'), {
          filename: '4.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    test('rejects file larger than 5 MB with 400', async () => {
      const res = await request(app)
        .post('/api/reports/1/images')
        .set('Authorization', `Bearer ${communityToken}`)
        .attach('images', Buffer.alloc(5 * 1024 * 1024 + 10), {
          filename: 'oversized.jpg',
          contentType: 'image/jpeg',
        });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    test('DELETE /api/reports/:id/images/:imageId returns 400 for invalid imageId', async () => {
      const res = await request(app)
        .delete('/api/reports/1/images/abc')
        .set('Authorization', `Bearer ${communityToken}`);

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });
});
