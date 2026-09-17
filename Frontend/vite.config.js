import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Проксіювання /api-запитів на бекенд під час розробки,
      // щоб уникнути проблем із CORS у dev-режимі
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});
