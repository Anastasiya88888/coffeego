/**
 * @fileoverview CartPanel - кошик і форма оформлення попереднього замовлення.
 */

import { useMemo, useState } from "react";

function buildPickupSlots() {
  const now = new Date();
  const slots = [];
  for (let i = 1; i <= 8; i += 1) {
    const t = new Date(now.getTime() + i * 15 * 60000);
    slots.push(`${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`);
  }
  return slots;
}

export default function CartPanel({ items, cart, onRemove, onOrderPlaced }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const slots = useMemo(buildPickupSlots, []);
  const cartIds = Object.keys(cart);

  const lines = cartIds.map((id) => {
    const item = items.find((m) => String(m.id) === id);
    return item ? { item, qty: cart[id] } : null;
  }).filter(Boolean);

  const total = lines.reduce((sum, l) => sum + Number(l.item.price) * l.qty, 0);

  async function handleSubmit() {
    setError("");
    if (!name.trim() || !phone.trim()) {
      setError("Будь ласка, вкажіть ім'я та телефон.");
      return;
    }
    if (!pickupTime) {
      setError("Оберіть час отримання замовлення.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: name.trim(),
        customerPhone: phone.trim(),
        pickupTime,
        items: lines.map((l) => ({ menuItemId: l.item.id, quantity: l.qty })),
      };
      const result = await onOrderPlaced(payload);
      setConfirmation(result);
      setName("");
      setPhone("");
      setPickupTime("");
    } catch (err) {
      setError(err.message || "Не вдалося оформити замовлення. Спробуйте ще раз.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="cart-box">
      <h3>Ваше замовлення</h3>

      {lines.length === 0 && <p className="empty-note">Кошик порожній. Додайте щось смачне.</p>}

      {lines.map((l) => (
        <div className="cart-row" key={l.item.id}>
          <span>
            {l.item.name} × {l.qty}
          </span>
          <span>
            {(Number(l.item.price) * l.qty).toFixed(0)} ₴{" "}
            <span className="rm" onClick={() => onRemove(l.item)}>
              ✕
            </span>
          </span>
        </div>
      ))}

      {lines.length > 0 && (
        <>
          <div className="cart-total">
            <span>Разом</span>
            <span>{total.toFixed(0)} ₴</span>
          </div>

          <label className="field">Ім'я</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Наприклад, Анастасія" />

          <label className="field">Телефон</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+380 ХХ ХХХ ХХ ХХ" />

          <label className="field">Час отримання</label>
          <select value={pickupTime} onChange={(e) => setPickupTime(e.target.value)}>
            <option value="">Оберіть час</option>
            {slots.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {error && <p className="form-error">{error}</p>}

          <button className="checkout-btn" disabled={submitting} onClick={handleSubmit}>
            {submitting ? "Оформлюємо…" : "Оформити попереднє замовлення"}
          </button>
        </>
      )}

      {confirmation && (
        <div className="confirm-box">
          Дякуємо! Замовлення <b>{confirmation.orderId}</b> прийнято.
          <br />
          Заберіть його о <b>{confirmation.pickupTime}</b> на касі кав'ярні.
        </div>
      )}
    </div>
  );
}
