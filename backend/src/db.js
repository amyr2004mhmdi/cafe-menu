const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");
const { categories, items } = require("./menuData");

function createDb(dbPath) {
  if (dbPath !== ":memory:") fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      price       INTEGER NOT NULL CHECK (price >= 0),
      description TEXT NOT NULL DEFAULT '',
      image       TEXT NOT NULL DEFAULT '',
      available   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL DEFAULT '',
      table_number  INTEGER,
      note          TEXT NOT NULL DEFAULT '',
      status        TEXT NOT NULL DEFAULT 'pending',
      total         INTEGER NOT NULL,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE SET NULL,
      name         TEXT NOT NULL,
      unit_price   INTEGER NOT NULL,
      quantity     INTEGER NOT NULL CHECK (quantity > 0)
    );
  `);
  return db;
}

// اگر جدول منو خالی بود، داده‌های اولیه را وارد می‌کند
function seedIfEmpty(db) {
  const count = db.prepare("SELECT COUNT(*) AS c FROM menu_items").get().c;
  if (count > 0) return false;

  const insertCategory = db.prepare("INSERT OR IGNORE INTO categories (name) VALUES (?)");
  const getCategory = db.prepare("SELECT id FROM categories WHERE name = ?");
  const insertItem = db.prepare(
    "INSERT INTO menu_items (name, category_id, price, description, image) VALUES (?, ?, ?, ?, ?)"
  );

  db.transaction(() => {
    categories.forEach(name => insertCategory.run(name));
    items.forEach(item => {
      insertCategory.run(item.category);
      const categoryId = getCategory.get(item.category).id;
      insertItem.run(item.name, categoryId, item.price, item.description, item.image);
    });
  })();
  return true;
}

module.exports = { createDb, seedIfEmpty };
