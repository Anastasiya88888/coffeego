/**
 * @fileoverview AdminPanel - вхід адміністратора та редагована таблиця керування меню.
 */

import { useState } from "react";
import { ApiService } from "../services/ApiService";
import { StorageService } from "../services/StorageService";

const CATEGORIES = ["Кава", "Чай", "Десерти", "Холодні напої"];

export default function AdminPanel({ items, onMenuChanged }) {
  const [token, setToken] = useState(() => StorageService.getToken());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [newItem, setNewItem] = useState({ name: "", category: "Кава", price: "" });

  async function handleLogin() {
    setLoginError("");
    try {
      const { token: newToken } = await ApiService.login(email, password);
      StorageService.setToken(newToken);
      setToken(newToken);
    } catch (err) {
      setLoginError(err.message || "Не вдалося увійти. Перевірте email і пароль.");
    }
  }

  function handleLogout() {
    StorageService.clearToken();
    setToken(null);
  }

  async function handleFieldChange(item, field, value) {
    const updated = await ApiService.updateMenuItem(item.id, { [field]: value });
    onMenuChanged(items.map((m) => (m.id === item.id ? updated : m)));
  }

  async function handleToggleAvailable(item) {
    const updated = await ApiService.updateMenuItem(item.id, { available: !item.available });
    onMenuChanged(items.map((m) => (m.id === item.id ? updated : m)));
  }

  async function handleDelete(item) {
    try {
      await ApiService.deleteMenuItem(item.id);
      onMenuChanged(items.filter((m) => m.id !== item.id));
    } catch (err) {
      alert(err.message || "Не вдалося видалити позицію.");
    }
  }

  async function handleAdd() {
    if (!newItem.name.trim() || !newItem.price) return;
    const created = await ApiService.createMenuItem({
    name: newItem.name.trim(),
    category: newItem.category,
    price: Number(newItem.price),
    photoUrl: newItem.photoUrl || null,
    });
    onMenuChanged([...items, created]);
    setNewItem({ name: "", category: "Кава", price: "" });
  }

  if (!token) {
    return (
      <div className="admin-lock">
        <h2 className="section-title">Вхід до адмінпанелі</h2>
        <p className="section-sub">Введіть облікові дані персоналу кав'ярні.</p>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="checkout-btn" onClick={handleLogin}>
          Увійти
        </button>
        {loginError && <p className="form-error">{loginError}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="admin-toolbar">
        <h2 className="section-title">Керування меню</h2>
        <button className="mini-btn" onClick={handleLogout}>
          Вийти
        </button>
      </div>
      <p className="section-sub">Змінюйте назви, ціни, категорію та наявність позицій меню кав'ярні.</p>
    <div className="table-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th></th>
            <th>Назва</th>
            <th>Категорія</th>
            <th>Ціна, ₴</th>
            <th>Наявність</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td className="icon-cell">
              {item.photo_url ? (
              <img src={item.photo_url} alt={item.name} width={32} height={32} style={{ borderRadius: 6, objectFit: "cover" }} />
              ) : (
              <span className="icon-fallback">—</span>
              )}
              </td>
              <td>
                <input
                  defaultValue={item.name}
                  onBlur={(e) => handleFieldChange(item, "name", e.target.value)}
                />
              </td>
              <td>
                <select
                  defaultValue={item.category}
                  onChange={(e) => handleFieldChange(item, "category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </td>
              <td>
                <input
                  type="number"
                  defaultValue={item.price}
                  onBlur={(e) => handleFieldChange(item, "price", Number(e.target.value))}
                />
              </td>
              <td>
                <span
                  className={`toggle ${item.available ? "on" : "off"}`}
                  onClick={() => handleToggleAvailable(item)}
                >
                  {item.available ? "У наявності" : "Немає"}
                </span>
              </td>
              <td>
                <button className="mini-btn danger" onClick={() => handleDelete(item)}>
                  Видалити
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <div className="add-item-form">
        <input
          placeholder="Назва нової позиції"
          value={newItem.name}
          onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
        />
        <select
          value={newItem.category}
          onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Ціна"
          value={newItem.price}
          onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
        />
        <input
          placeholder="URL картинки"
          value={newItem.photoUrl || ""}
          onChange={(e) => setNewItem({ ...newItem, photoUrl: e.target.value })}
        />
        <button className="mini-btn save" onClick={handleAdd}>
          + Додати
        </button>
      </div>
    </div>
  );
}
