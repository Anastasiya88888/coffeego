/**
 * @fileoverview Модель Admin - робота з таблицею admins (персонал кав'ярні).
 */

const { query } = require("../config/db");

const Admin = {
  /** Знайти адміністратора за email (для перевірки логіну). */
  async findByEmail(email) {
    const { rows } = await query(`SELECT * FROM admins WHERE email = $1`, [email]);
    return rows[0] || null;
  },

  async findById(id) {
    const { rows } = await query(
      `SELECT id, email, name, created_at FROM admins WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  },

  async create({ email, passwordHash, name }) {
    const { rows } = await query(
      `INSERT INTO admins (email, password_hash, name) VALUES ($1, $2, $3)
       RETURNING id, email, name, created_at`,
      [email, passwordHash, name]
    );
    return rows[0];
  },
};

module.exports = Admin;
