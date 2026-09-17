/**
 * @fileoverview Пул з'єднань із базою даних PostgreSQL.
 */

require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on("error", (err) => {
  // Непередбачена помилка на простоюючому з'єднанні - логуємо, але не валимо процес
  console.error("Неочікувана помилка пулу з'єднань PostgreSQL:", err);
});

/**
 * Виконати SQL-запит через пул з'єднань.
 * @param {string} text - текст SQL-запиту з параметрами $1, $2, ...
 * @param {Array} params - значення параметрів запиту
 * @returns {Promise<import('pg').QueryResult>}
 */
function query(text, params) {
  return pool.query(text, params);
}

module.exports = { pool, query };
