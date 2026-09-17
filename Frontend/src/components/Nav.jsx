/**
 * @fileoverview Nav - верхня навігаційна панель перемикання вкладок.
 */

export default function Nav({ view, onChangeView }) {
  return (
    <header className="top">
      <div className="brand">
        <div className="mark">CG</div>
        <div>
          <h1>CoffeeGo</h1>
          <span>Кав'ярня «Затишна кава» - онлайн-замовлення</span>
        </div>
      </div>
      <nav className="tabs">
        <button className={view === "menu" ? "active" : ""} onClick={() => onChangeView("menu")}>
          Меню
        </button>
        <button className={view === "admin" ? "active" : ""} onClick={() => onChangeView("admin")}>
          Адмінпанель
        </button>
      </nav>
    </header>
  );
}
