const jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'test-secret';
const { requireAuth } = require('../middleware/auth');

function mockRes() { const r = {}; r.status = jest.fn(() => r); r.json = jest.fn(() => r); return r; }

test('без токена повертає 401 і не викликає next', () => {
  const res = mockRes(); const next = jest.fn();
  requireAuth({ headers: {} }, res, next);
  expect(res.status).toHaveBeenCalledWith(401);
  expect(next).not.toHaveBeenCalled();
});

test('з дійсним токеном викликає next і заповнює req.admin', () => {
  const token = jwt.sign({ id: 1, email: 'a@b.c' }, 'test-secret');
  const req = { headers: { authorization: 'Bearer ' + token } };
  const next = jest.fn();
  requireAuth(req, mockRes(), next);
  expect(next).toHaveBeenCalled();
  expect(req.admin.email).toBe('a@b.c');
});