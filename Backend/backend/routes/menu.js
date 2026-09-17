/**
 * @fileoverview Роути меню.
 * GET    /api/menu       - публічний перелік позицій меню
 * POST   /api/menu       - додати позицію (потребує авторизації)
 * PUT    /api/menu/:id   - оновити позицію (потребує авторизації)
 * DELETE /api/menu/:id   - видалити позицію (потребує авторизації)
 */

const express = require("express");
const MenuItem = require("../models/MenuItem");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const items = await MenuItem.findAll();
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { name, category, price, photoUrl, description, available } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Поля name, category, price є обов'язковими." });
    }
    if (Number(price) < 0) {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Ціна не може бути від'ємною." });
    }

    const item = await MenuItem.create({ name, category, price, photoUrl, description, available });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await MenuItem.findById(id);
    if (!existing) {
      return res.status(404).json({ error: "NOT_FOUND", message: `Позицію меню з id=${id} не знайдено.` });
    }

    const updated = await MenuItem.update(id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const removed = await MenuItem.remove(id);
    if (!removed) {
      return res.status(404).json({ error: "NOT_FOUND", message: `Позицію меню з id=${id} не знайдено.` });
    }
    res.status(204).send();
  } catch (err) {
    // ON DELETE RESTRICT у order_items поверне помилку зовнішнього ключа,
    // якщо позиція вже фігурує в існуючих замовленнях
    if (err.code === "23503") {
      return res.status(409).json({
        error: "CONFLICT",
        message: "Позицію не можна видалити - вона вже присутня в оформлених замовленнях. Позначте її як недоступну замість видалення.",
      });
    }
    next(err);
  }
});

module.exports = router;
