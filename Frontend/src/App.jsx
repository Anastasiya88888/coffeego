/**
 * @fileoverview App - кореневий компонент застосунку CoffeeGo.
 */

import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import MenuGrid from "./components/MenuGrid";
import CartPanel from "./components/CartPanel";
import AdminPanel from "./components/AdminPanel";
import { ApiService } from "./services/ApiService";
import "./styles/app.css";

export default function App() {
  const [view, setView] = useState("menu");
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    ApiService.getMenu()
      .then(setItems)
      .catch((err) => setLoadError(err.message || "Не вдалося завантажити меню."))
      .finally(() => setLoading(false));
  }, []);

  function changeQty(item, delta) {
    if (!item.available && delta > 0) return;
    setCart((prev) => {
      const cur = prev[item.id] || 0;
      const next = Math.max(0, cur + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[item.id];
      else copy[item.id] = next;
      return copy;
    });
  }

  async function handleOrderPlaced(payload) {
    const result = await ApiService.createOrder(payload);
    setCart({});
    return result;
  }

  return (
    <div className="app">
      <Nav view={view} onChangeView={setView} />

      {view === "menu" && (
        <section className="view active">
          <h2 className="section-title">Оберіть напої та десерти</h2>
          <p className="section-sub">Зробіть замовлення заздалегідь - заберіть без черги у зручний час.</p>

          {loading && <p>Завантаження меню…</p>}
          {loadError && <p className="form-error">{loadError}</p>}

          {!loading && !loadError && (
            <div className="layout-two">
              <div>
                <MenuGrid items={items} cart={cart} onChangeQty={changeQty} />
              </div>
              <CartPanel
                items={items}
                cart={cart}
                onRemove={(item) => changeQty(item, -(cart[item.id] || 0))}
                onOrderPlaced={handleOrderPlaced}
              />
            </div>
          )}
        </section>
      )}

      {view === "admin" && (
        <section className="view active">
          <AdminPanel items={items} onMenuChanged={setItems} />
        </section>
      )}

      <footer className="note">CoffeeGo - вебсистема онлайн-замовлень у кав'ярні «Затишна кава»</footer>
    </div>
  );
}
