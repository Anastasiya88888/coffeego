# CoffeeGo - документація Back-end

Базовий URL: `http://localhost:4000/api` 

Формат обміну даними - JSON. Захищені ендпоїнти потребують заголовка:

```
Authorization: Bearer <token>
```

## Автентифікація

### POST /auth/login

Автентифікація адміністратора, видача JWT-токена.

**Тіло запиту:**
```json
{ "email": "admin@coffeego.example.com", "password": "admin123" }
```

**Відповідь 200 OK:**
```json
{
  "token": "eyJhbGciOi...",
  "admin": { "id": 1, "name": "Анастасія Васильєва", "email": "admin@coffeego.example.com" }
}
```

**Відповідь 401 Unauthorized:** невірний email або пароль.

---

## Меню

### GET /menu

Отримати перелік усіх позицій меню. Публічний ендпоїнт, авторизація не потрібна.

**Відповідь 200 OK:**
```json
[
  { "id": 1, "name": "Капучино", "category": "Кава", "price": 75, "photo_url": "https://example.com/cappuccino.jpg", "description": "Класична еспресо-основа з молочною пінкою", "available": true }
]
```

### POST /menu 

Додати нову позицію меню.

**Тіло запиту:**
```json
{ "name": "Мокачино", "category": "Кава", "price": 95, "photoUrl": "https://example.com/mocaccino.jpg", "description": "Кава з шоколадом" }
```

**Відповідь:** `201 Created` з об'єктом створеної позиції.

### PUT /menu/:id

Часткове оновлення позиції меню (name, category, price, photoUrl, description, available).

**Відповідь:** `200 OK` з оновленим об'єктом, або `404 Not Found`.

### DELETE /menu/:id 

Видалити позицію меню.

**Відповідь:** `204 No Content`, або `409 Conflict`, якщо позиція вже фігурує в оформлених замовленнях
(рекомендація: позначити `available: false` замість видалення).

---

## Замовлення

### POST /orders

Оформити нове замовлення.

**Тіло запиту:**
```json
{
  "customerName": "Анастасія",
  "customerPhone": "+380671234567",
  "pickupTime": "15:45",
  "items": [
    { "menuItemId": 1, "quantity": 2 },
    { "menuItemId": 4, "quantity": 1 }
  ]
}
```

**Відповідь 201 Created:**
```json
{ "orderId": "CG-4821", "status": "accepted", "totalPrice": 240, "pickupTime": "15:45" }
```

### GET /orders/:id

Перевірити статус і деталі замовлення (публічний доступ). `:id` - це публічний код замовлення (`order_code`, напр. `CG-4241`), який повертається в полі `orderId` після оформлення, а не внутрішній числовий ідентифікатор запису в базі.

**Відповідь 200 OK:**
```json
{
  "id": 1,
  "order_code": "CG-4241",
  "customer_name": "Анастасія",
  "customer_phone": "+380671234567",
  "pickup_time": "15:45",
  "status": "accepted",
  "total_price": "290.00",
  "created_at": "2026-09-12T17:57:48.556Z",
  "items": [
    { "id": 1, "menu_item_id": 1, "quantity": 2, "price_at_order": "100.00", "name": "Капучино" }
  ]
}
```

**Відповідь 404 Not Found:** замовлення з таким кодом не існує.

### GET /orders 

Список останніх замовлень для адміністративної панелі. Потребує авторизації (заголовок `Authorization: Bearer <token>`). Параметр запиту `?limit=50` (максимум 200).

### PUT /orders/:id/status 

Оновити статус замовлення. Потребує авторизації. `:id` - це так само публічний код замовлення (`order_code`, напр. `CG-4241`).

**Тіло запиту:**
```json
{ "status": "preparing" }
```

Допустимі значення статусу: `accepted`, `preparing`, `ready`, `completed`, `cancelled`.

**Відповідь:** `200 OK` з оновленим об'єктом замовлення, або `404 Not Found`.

---

## Коди помилок

| Код | Значення | Коли повертається |
|---|---|---|
| 200 OK | Успіх | Запит успішно оброблено |
| 201 Created | Створено | Нове замовлення / позиція меню |
| 204 No Content | Успіх без вмісту | Успішне видалення |
| 400 Bad Request | Помилка запиту | Відсутні обов'язкові поля / невірний формат |
| 401 Unauthorized | Не авторизовано | Відсутній або недійсний токен |
| 404 Not Found | Не знайдено | Ресурс з таким id не існує |
| 409 Conflict | Конфлікт | Видалення позиції, задіяної в замовленнях |
| 429 Too Many Requests | Забагато запитів | Перевищено ліміт 60 запитів/хв |
| 500 Internal Server Error | Помилка сервера | Непередбачена помилка |

Формат тіла помилки:
```json
{ "error": "VALIDATION_ERROR", "message": "Поле customerPhone є обов'язковим" }
```
