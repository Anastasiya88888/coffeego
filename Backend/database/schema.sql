-- ============================================================
-- CoffeeGo - SQL-схема бази даних PostgreSQL
-- Відповідає ERD-діаграмі зі звіту з практики (Розділ 2.5)
-- ============================================================

DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS menu_items CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- ------------------------------------------------------------
-- Таблиця адміністраторів (персонал кав'ярні)
-- ------------------------------------------------------------
CREATE TABLE admins (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name          VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Таблиця позицій меню
-- ------------------------------------------------------------
CREATE TABLE menu_items (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  category    VARCHAR(50)  NOT NULL,
  price       DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  photo_url   VARCHAR(255),
  description VARCHAR(255),
  available   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Таблиця замовлень
-- ------------------------------------------------------------
CREATE TABLE orders (
  id              SERIAL PRIMARY KEY,
  order_code      VARCHAR(20) UNIQUE NOT NULL,      -- напр. "CG-4821"
  customer_name   VARCHAR(100) NOT NULL,
  customer_phone  VARCHAR(20)  NOT NULL,
  pickup_time     VARCHAR(5)   NOT NULL,             -- "ГГ:ХХ"
  status          VARCHAR(20)  NOT NULL DEFAULT 'accepted'
                   CHECK (status IN ('accepted','preparing','ready','completed','cancelled')),
  total_price     DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Таблиця позицій замовлення (зв'язка orders <-> menu_items)
-- ------------------------------------------------------------
CREATE TABLE order_items (
  id            SERIAL PRIMARY KEY,
  order_id      INTEGER NOT NULL REFERENCES orders(id)     ON DELETE CASCADE,
  menu_item_id  INTEGER NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
  quantity      INTEGER NOT NULL CHECK (quantity > 0),
  price_at_order DECIMAL(10,2) NOT NULL   -- фіксуємо ціну на момент замовлення
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_menu_item_id ON order_items(menu_item_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_menu_items_category ON menu_items(category);

-- ============================================================
-- Seed-дані (початкове наповнення меню кав'ярні «Затишна кава»)
-- ============================================================
INSERT INTO menu_items (name, category, price, photo_url, description, available) VALUES
  ('Капучино',              'Кава',            75.00, 'https://latte.ru/wa-data/public/shop/products/12/webp/data/public/site/img/capp.webp', 'Класична еспресо-основа з молочною пінкою', TRUE),
  ('Лате',                  'Кава',            80.00, 'https://ingresso.coffee/wp-content/uploads/2025/09/Latte-art-dlya-barista-600x600.jpg', 'Ніжний і м''який, з великою кількістю молока', TRUE),
  ('Американо',             'Кава',            60.00, 'https://kyivcityroast.com.ua/wp-content/uploads/2025/01/img_6890-750.webp', 'Еспресо, розведений гарячою водою', TRUE),
  ('Раф кава',              'Кава',            90.00, 'https://coffee.town/files/resized/blog/screenshot_19.600x600.center.center.png', 'Вершковий смак із ванільною ноткою', TRUE),
  ('Зелений чай',           'Чай',             55.00, 'https://admin.newtea.ua/files/styles/blog_mobile_webp/public/blog/zeleniy-chay-korist-dlya-shkiri.png.webp?itok=3wZ79aHX', 'Листовий чай, легкий і освіжаючий', TRUE),
  ('Чорний чай з бергамотом','Чай',            55.00, 'https://www.tea-terra.ru/wp-content/uploads/2013/09/2013_09_03_01_001.jpg', 'Ароматний чай на кожен день', TRUE),
  ('Чізкейк Нью-Йорк',      'Десерти',        110.00, 'https://la-torta.ua/content/uploads/images/12-cake.jpg', 'Класичний вершковий чізкейк', TRUE),
  ('Круасан',               'Десерти',         65.00, 'https://img.championat.com/hICpOcEEYv9597jN6wvTuAHAzz_sOm1znFOV9aY9gCQ/p(w:1350/h:900)/news/big/s/b/kak-prigotovit-nastoyaschij-francuzskij-kruassan_17213882891006854282.jpg', 'Свіжовипечений, з хрусткою скоринкою', TRUE),
  ('Айс-латте',             'Холодні напої',   85.00, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCyBkVcDfk9HLMD4V8jaGE-7LD3gUOxfomYwo2-Aq-cw&s=10', 'Освіжаючий холодний лате з льодом', FALSE),
  ('Лимонад',               'Холодні напої',   70.00, 'https://hoff.ru/upload/medialibrary/104/5k4vodsstw3nek0m4prqqwwhniq22vyc.jpg', 'Домашній цитрусовий лимонад', TRUE);
-- Тестовий адміністратор (пароль: admin123, хеш bcrypt наведено як приклад -
-- згенеруйте реальний хеш через backend/scripts/hashPassword.js перед продакшн-використанням)
INSERT INTO admins (email, password_hash, name) VALUES
  ('admin@coffeego.example.com', '$2b$10$replaceWithRealBcryptHashXXXXXXXXXXXXXXXXXXXXXXXXXXXX', 'Анастасія Васильєва');
