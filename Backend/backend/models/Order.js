/**
 * @fileoverview Моделі Order та OrderItem - робота із замовленнями клієнтів.
 * Order.createWithItems() виконує створення замовлення та його позицій
 * в одній транзакції, щоб уникнути "напівстворених" замовлень при збої.
 */

const { pool, query } = require("../config/db");

/** Згенерувати короткий людський код замовлення, напр. "CG-4821". */
function generateOrderCode() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `CG-${n}`;
}

const Order = {
  /**
   * Створити замовлення разом із позиціями в одній транзакції.
   * @param {{customerName:string, customerPhone:string, pickupTime:string,
   *          items: Array<{menuItemId:number, quantity:number}>}} data
   */
  async createWithItems({ customerName, customerPhone, pickupTime, items }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Отримуємо актуальні ціни позицій меню й перевіряємо наявність
      const ids = items.map((it) => it.menuItemId);
      const { rows: menuRows } = await client.query(
        `SELECT id, price, available FROM menu_items WHERE id = ANY($1::int[])`,
        [ids]
      );
      const priceById = new Map(menuRows.map((r) => [r.id, r]));

      let total = 0;
      for (const it of items) {
        const menuRow = priceById.get(it.menuItemId);
        if (!menuRow) throw Object.assign(new Error("Позицію меню не знайдено"), { status: 400 });
        if (!menuRow.available) throw Object.assign(new Error(`Позиція недоступна: ${it.menuItemId}`), { status: 400 });
        total += Number(menuRow.price) * it.quantity;
      }

      // 2. Створюємо запис замовлення
      const orderCode = generateOrderCode();
      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (order_code, customer_name, customer_phone, pickup_time, total_price)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, order_code, customer_name, customer_phone, pickup_time, status, total_price, created_at`,
        [orderCode, customerName, customerPhone, pickupTime, total]
      );
      const order = orderRows[0];

      // 3. Створюємо позиції замовлення
      for (const it of items) {
        const menuRow = priceById.get(it.menuItemId);
        await client.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity, price_at_order)
           VALUES ($1, $2, $3, $4)`,
          [order.id, it.menuItemId, it.quantity, menuRow.price]
        );
      }

      await client.query("COMMIT");
      return order;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  /** Отримати замовлення за id разом з позиціями. */
  async findByIdWithItems(orderCode) {
    const { rows: orderRows } = await query(`SELECT * FROM orders WHERE order_code = $1`, [orderCode]);
    const order = orderRows[0];
    if (!order) return null;

    const { rows: items } = await query(
      `SELECT oi.id, oi.menu_item_id, oi.quantity, oi.price_at_order, mi.name
       FROM order_items oi
       JOIN menu_items mi ON mi.id = oi.menu_item_id
       WHERE oi.order_id = $1`,
      [order.id]
    );
    return { ...order, items };
  },

  /** Оновити статус замовлення (accepted -> preparing -> ready -> completed). */
  async updateStatus(orderCode, status) {
    const { rows } = await query(
      `UPDATE orders SET status = $1 WHERE order_code = $2 RETURNING *`,
      [status, orderCode]
    );
    return rows[0] || null;
  },

  /** Отримати список останніх замовлень (для адмінпанелі). */
  async findRecent(limit = 50) {
    const { rows } = await query(
      `SELECT * FROM orders ORDER BY created_at DESC LIMIT $1`,
      [limit]
    );
    return rows;
  },
};

module.exports = Order;
