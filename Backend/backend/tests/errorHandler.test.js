const { errorHandler, notFoundHandler } = require('../middleware/errorHandler');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

test('500: не розкриває деталі помилки клієнту', () => {
  const res = mockRes();                                  // Arrange
  jest.spyOn(console, 'error').mockImplementation(() => {});
  errorHandler(new Error('db password failed'), {}, res, () => {}); // Act
  expect(res.status).toHaveBeenCalledWith(500);           // Assert
  expect(res.json).toHaveBeenCalledWith({
    error: 'INTERNAL_ERROR', message: 'Внутрішня помилка сервера.' });
});

test('4xx: повертає повідомлення помилки', () => {
  const res = mockRes();
  const err = Object.assign(new Error('Позицію не знайдено'), { status: 400 });
  errorHandler(err, {}, res, () => {});
  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith({
    error: 'REQUEST_ERROR', message: 'Позицію не знайдено' });
});