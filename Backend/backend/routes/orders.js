/**
 * @fileoverview Роути замовлень.
 * POST /api/orders      - оформлення нового замовлення клієнтом
 * GET  /api/orders/:id  - перевірка статусу замовлення
 * GET  /api/orders      - список останніх замовлень (потребує авторизації, для адмінпанелі)
 * PUT  /api/orders/:id/status - оновлення статусу замовлення (потребує авторизації)
 */

const express = require("express");
const Order = require("../models/Order");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

router.post("/", async (req, res, next) => {
  try {
    const { customerName, customerPhone, pickupTime, items } = req.body;

    if (!customerName || !customerPhone || !pickupTime || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "Поля customerName, customerPhone, pickupTime та непорожній масив items є обов'язковими.",
      });
    }
    if (!PHONE_RE.test(customerPhone)) {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Некоректний формат телефону." });
    }
    if (!TIME_RE.test(pickupTime)) {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Некоректний формат часу отримання (очікується ГГ:ХХ)." });
    }
    for (const it of items) {
      if (!it.menuItemId || !it.quantity || it.quantity < 1) {
        return res.status(400).json({ error: "VALIDATION_ERROR", message: "Кожна позиція items повинна містити menuItemId і quantity >= 1." });
      }
    }

    const order = await Order.createWithItems({ customerName, customerPhone, pickupTime, items });
    res.status(201).json({
      orderId: order.order_code,
      status: order.status,
      totalPrice: Number(order.total_price),
      pickupTime: order.pickup_time,
    });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: "VALIDATION_ERROR", message: err.message });
    }
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const order = await Order.findByIdWithItems(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "NOT_FOUND", message: "Замовлення не знайдено." });
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const orders = await Order.findRecent(limit);
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

router.put("/:id/status", requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ["accepted", "preparing", "ready", "completed", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: `Статус має бути одним із: ${allowed.join(", ")}.` });
    }
    const updated = await Order.updateStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: "NOT_FOUND", message: "Замовлення не знайдено." });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
