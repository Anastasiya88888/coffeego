/**
 * @fileoverview Допоміжний скрипт: генерує bcrypt-хеш пароля для вставки
 * в database/schema.sql (поле admins.password_hash) або для ручного
 * додавання нового адміністратора в базу даних.
 *
 * Використання: node scripts/hashPassword.js "мійПароль123"
 */

const bcrypt = require("bcrypt");

const password = process.argv[2];

if (!password) {
  console.error("Вкажіть пароль як аргумент: node scripts/hashPassword.js <password>");
  process.exit(1);
}

bcrypt.hash(password, 10).then((hash) => {
  console.log("Bcrypt-хеш пароля:");
  console.log(hash);
});
