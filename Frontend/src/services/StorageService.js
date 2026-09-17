/**
 * @fileoverview StorageService - Facade над Web Storage API (localStorage).
 */

const PREFIX = "coffeego_";

export const StorageService = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  },

  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },

  // ---- Зручні обгортки для токена адміністратора ----
  getToken() {
    return this.get("admin_token", null);
  },
  setToken(token) {
    this.set("admin_token", token);
  },
  clearToken() {
    this.remove("admin_token");
  },
};
