/**
 * @fileoverview Модель MenuItem - робота з таблицею menu_items.
 * Кожен метод повертає звичайні JS-об'єкти (без прив'язки до формату pg),
 * щоб роути й майбутні клієнти не залежали від деталей бібліотеки бази даних.
 */

const { query } = require("../config/db");

const MenuItem = {
  /** Отримати всі позиції меню, відсортовані за категорією та назвою. */
  async findAll() {
    const { rows } = await query(
      `SELECT id, name, category, price, photo_url, description, available
       FROM menu_items
       ORDER BY category, name`
    );
    return rows;
  },

  /** Отримати одну позицію меню за id. */
  async findById(id) {
    const { rows } = await query(`SELECT * FROM menu_items WHERE id = $1`, [id]);
    return rows[0] || null;
  },

  /** Створити нову позицію меню. */
  async create({ name, category, price, photoUrl, description, available = true }) {
    const { rows } = await query(
      `INSERT INTO menu_items (name, category, price, photo_url, description, available)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, category, price, photo_url, description, available`,
      [name, category, price, photoUrl || null, description || null, available]
    );
    return rows[0];
  },

  /** Часткове оновлення позиції меню (лише передані поля). */
  async update(id, fields) {
    const allowed = ["name", "category", "price", "photo_url", "description", "available"];
    const setClauses = [];
    const values = [];
    let i = 1;

    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(fields, key)) {
        setClauses.push(`${key} = $${i}`);
        values.push(fields[key]);
        i += 1;
      }
    }
    if (setClauses.length === 0) return this.findById(id);

    setClauses.push(`updated_at = NOW()`);
    values.push(id);

    const { rows } = await query(
      `UPDATE menu_items SET ${setClauses.join(", ")} WHERE id = $${i} RETURNING *`,
      values
    );
    return rows[0] || null;
  },

  /** Видалити позицію меню. Кидає помилку, якщо позиція вже фігурує в замовленнях (ON DELETE RESTRICT). */
  async remove(id) {
    const { rowCount } = await query(`DELETE FROM menu_items WHERE id = $1`, [id]);
    return rowCount > 0;
  },
};

module.exports = MenuItem;
