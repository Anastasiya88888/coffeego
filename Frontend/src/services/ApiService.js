/**
 * @fileoverview ApiService - єдина точка взаємодії з REST API бекенду.
 */

import { StorageService } from "./StorageService";

const BASE_URL = "/api";

async function _req(path, opts = {}) {
  const token = StorageService.getToken();
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, { ...opts, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
    throw { status: res.status, message: err.message || "Помилка запиту" };
  }
  return res.status === 204 ? null : res.json();
}

export const ApiService = {
  // ---- Автентифікація ----
  login(email, password) {
    return _req("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  },

  // ---- Меню ----
  getMenu() {
    return _req("/menu");
  },
  createMenuItem(item) {
    return _req("/menu", { method: "POST", body: JSON.stringify(item) });
  },
  updateMenuItem(id, fields) {
    return _req(`/menu/${id}`, { method: "PUT", body: JSON.stringify(fields) });
  },
  deleteMenuItem(id) {
    return _req(`/menu/${id}`, { method: "DELETE" });
  },

  // ---- Замовлення ----
  createOrder(order) {
    return _req("/orders", { method: "POST", body: JSON.stringify(order) });
  },
  getOrder(id) {
    return _req(`/orders/${id}`);
  },
  getRecentOrders(limit = 50) {
    return _req(`/orders?limit=${limit}`);
  },
  updateOrderStatus(id, status) {
    return _req(`/orders/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) });
  },
};
