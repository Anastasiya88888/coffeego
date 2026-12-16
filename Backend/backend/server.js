/**
 * @fileoverview Точка входу сервера CoffeeGo API.
 * Налаштовує middleware (CORS, JSON body parser, rate limiting),
 * підключає роути auth/menu/orders та обробники помилок.
 */

require("dotenv").config();
const logger = require("./config/logger");
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");
const menuRoutes = require("./routes/menu");
const orderRoutes = require("./routes/orders");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());
app.use((req, res, next) => {
  logger.info('request', { method: req.method, url: req.originalUrl, ip: req.ip });
  next();
});

// Обмеження запитів до публічних ендпоїнтів (не більше 60 запитів/хв з IP),
const publicLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "TOO_MANY_REQUESTS", message: "Забагато запитів. Спробуйте пізніше." },
});
app.use("/api/menu", publicLimiter);
app.use("/api/orders", publicLimiter);

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "coffeego-api" }));

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  logger.info("CoffeeGo API started", { port: PORT });
});

module.exports = app;
