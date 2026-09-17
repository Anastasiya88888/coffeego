/**
 * @fileoverview MenuGrid - сітка карток меню з фото-іконкою, ціною та лічильником кількості.
 */

const CATEGORY_BG = {
  "Кава": "#EFE1D0",
  "Чай": "#E4EEDD",
  "Десерти": "#F6E3E6",
  "Холодні напої": "#DDEFF2",
};

export default function MenuGrid({ items, cart, onChangeQty }) {
  if (!items.length) {
    return <p className="empty-note">Меню тимчасово порожнє. Спробуйте оновити сторінку пізніше.</p>;
  }

  return (
    <div className="menu-grid">
      {items.map((item) => {
        const qty = cart[item.id] || 0;
        return (
          <div key={item.id} className={`item-card${item.available ? "" : " unavailable"}`}>
            <div className="item-photo" style={{ background: CATEGORY_BG[item.category] || "#EFE1D0" }}>
            {item.photo_url ? (
            <img src={item.photo_url} alt={item.name} className="item-photo-img" />
            ) : (
            <span className="item-photo-fallback">{item.category}</span>
            )}
            </div>
            <div className="item-cat">{item.category}</div>
            <div className="item-name">{item.name}</div>
            <div className="item-desc">{item.description}</div>
            <div className="item-price">{Number(item.price).toFixed(0)} ₴</div>
            <div className="qty-row">
              <button className="qty-btn" onClick={() => onChangeQty(item, -1)}>
                −
              </button>
              <span className="qty-val">{qty}</span>
              <button className="qty-btn" onClick={() => onChangeQty(item, 1)}>
                +
              </button>
            </div>
            <button className="add-btn" disabled={!item.available} onClick={() => onChangeQty(item, 1)}>
              {item.available ? "Додати в кошик" : "Немає в наявності"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
