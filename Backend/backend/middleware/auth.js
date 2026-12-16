/**
 * @fileoverview Middleware перевірки JWT-токена для захищених ендпоїнтів
 * адміністративної панелі (POST/PUT/DELETE /menu).
 */

const jwt = require("jsonwebtoken");
const logger = require("../config/logger");

function requireAuth(req, res, next) {
  const header = req.headers["authorization"] || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "UNAUTHORIZED", message: "Токен відсутній. Увійдіть в адмінпанель." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = payload; // { id, email, name }
    return next();
  } catch (err) {
    logger.warn('JWT verification failed', { message: err.message });
    return res.status(401).json({ error: "UNAUTHORIZED", message: "Токен недійсний або прострочений." });
    }
  }
module.exports = { requireAuth };
