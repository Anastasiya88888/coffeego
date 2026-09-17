/**
 * @fileoverview Централізований обробник помилок.
 */

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const code = err.code || (status === 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR");

  if (status === 500) {
    // Логуємо повну помилку на сервері, але не показуємо деталі клієнту
    console.error("Внутрішня помилка сервера:", err);
  }

  res.status(status).json({
    error: code,
    message: status === 500 ? "Внутрішня помилка сервера." : err.message,
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: "NOT_FOUND", message: `Маршрут ${req.method} ${req.path} не знайдено.` });
}

module.exports = { errorHandler, notFoundHandler };
