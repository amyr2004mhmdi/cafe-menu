const crypto = require("crypto");
const path = require("path");
const express = require("express");
const cors = require("cors");

const ORDER_STATUSES = ["pending", "preparing", "ready", "done", "cancelled"];

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function createApp(db, config) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "100kb" }));

  // ---------- ابزارهای کمکی ----------
  const isAdmin = req => {
    const header = req.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const a = Buffer.from(token);
    const b = Buffer.from(config.adminToken);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  };

  const requireAdmin = (req, res, next) => {
    if (!isAdmin(req)) return next(new HttpError(401, "دسترسی ادمین لازم است."));
    next();
  };

  const parseId = value => {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1) throw new HttpError(400, "شناسه نامعتبر است.");
    return id;
  };

  const ITEM_SELECT = `
    SELECT m.id, m.name, c.name AS category, m.price, m.description, m.image, m.available
    FROM menu_items m JOIN categories c ON c.id = m.category_id`;

  const formatItem = row => ({ ...row, available: Boolean(row.available) });

  const findCategoryId = name => {
    const row = db.prepare("SELECT id FROM categories WHERE name = ?").get(name);
    return row ? row.id : null;
  };

  // اعتبارسنجی بدنه‌ی آیتم منو؛ در حالت partial فقط فیلدهای ارسال‌شده بررسی می‌شوند
  function validateItem(body, partial = false) {
    const data = {};
    const has = key => body[key] !== undefined;

    if (!partial || has("name")) {
      if (typeof body.name !== "string" || !body.name.trim()) throw new HttpError(400, "نام آیتم الزامی است.");
      data.name = body.name.trim().slice(0, 100);
    }
    if (!partial || has("category")) {
      if (typeof body.category !== "string" || !body.category.trim()) throw new HttpError(400, "دسته‌بندی الزامی است.");
      data.category = body.category.trim();
    }
    if (!partial || has("price")) {
      if (!Number.isInteger(body.price) || body.price < 0) throw new HttpError(400, "قیمت باید یک عدد صحیح و نامنفی باشد.");
      data.price = body.price;
    }
    if (has("description")) {
      if (typeof body.description !== "string") throw new HttpError(400, "توضیحات باید متن باشد.");
      data.description = body.description.trim().slice(0, 500);
    }
    if (has("image")) {
      if (typeof body.image !== "string") throw new HttpError(400, "آدرس تصویر باید متن باشد.");
      const image = body.image.trim();
      if (image && !/^https?:\/\//i.test(image)) throw new HttpError(400, "آدرس تصویر باید با http یا https شروع شود.");
      data.image = image;
    }
    if (has("available")) {
      if (typeof body.available !== "boolean") throw new HttpError(400, "available باید true یا false باشد.");
      data.available = body.available ? 1 : 0;
    }
    return data;
  }

  // ---------- سلامت ----------
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));

  // ---------- دسته‌بندی‌ها ----------
  app.get("/api/categories", (req, res) => {
    const rows = db.prepare("SELECT id, name FROM categories ORDER BY id").all();
    res.json(rows);
  });

  // ---------- منو ----------
  // GET /api/menu?category=دسر&search=چیز   (ادمین با ?all=1 آیتم‌های ناموجود را هم می‌بیند)
  app.get("/api/menu", (req, res) => {
    const where = [];
    const params = [];

    if (!(req.query.all === "1" && isAdmin(req))) where.push("m.available = 1");
    if (req.query.category && req.query.category !== "همه") {
      where.push("c.name = ?");
      params.push(String(req.query.category));
    }
    if (req.query.search) {
      const term = `%${String(req.query.search).trim().replace(/[\\%_]/g, "\\$&")}%`;
      where.push("(m.name LIKE ? ESCAPE '\\' OR m.description LIKE ? ESCAPE '\\')");
      params.push(term, term);
    }

    const sql = `${ITEM_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY m.id`;
    res.json(db.prepare(sql).all(...params).map(formatItem));
  });

  app.get("/api/menu/:id", (req, res) => {
    const row = db.prepare(`${ITEM_SELECT} WHERE m.id = ?`).get(parseId(req.params.id));
    if (!row || (!row.available && !isAdmin(req))) throw new HttpError(404, "آیتم پیدا نشد.");
    res.json(formatItem(row));
  });

  app.post("/api/menu", requireAdmin, (req, res) => {
    const data = validateItem(req.body);
    const categoryId = findCategoryId(data.category);
    if (!categoryId) throw new HttpError(400, "این دسته‌بندی وجود ندارد.");

    const info = db
      .prepare("INSERT INTO menu_items (name, category_id, price, description, image, available) VALUES (?, ?, ?, ?, ?, ?)")
      .run(data.name, categoryId, data.price, data.description || "", data.image || "", data.available ?? 1);
    res.status(201).json(formatItem(db.prepare(`${ITEM_SELECT} WHERE m.id = ?`).get(info.lastInsertRowid)));
  });

  app.put("/api/menu/:id", requireAdmin, (req, res) => {
    const id = parseId(req.params.id);
    const current = db.prepare("SELECT id FROM menu_items WHERE id = ?").get(id);
    if (!current) throw new HttpError(404, "آیتم پیدا نشد.");

    const data = validateItem(req.body, true);
    if (data.category !== undefined) {
      const categoryId = findCategoryId(data.category);
      if (!categoryId) throw new HttpError(400, "این دسته‌بندی وجود ندارد.");
      data.category_id = categoryId;
      delete data.category;
    }

    const columns = Object.keys(data);
    if (columns.length) {
      const setClause = columns.map(col => `${col} = ?`).join(", ");
      db.prepare(`UPDATE menu_items SET ${setClause} WHERE id = ?`).run(...columns.map(c => data[c]), id);
    }
    res.json(formatItem(db.prepare(`${ITEM_SELECT} WHERE m.id = ?`).get(id)));
  });

  app.delete("/api/menu/:id", requireAdmin, (req, res) => {
    const info = db.prepare("DELETE FROM menu_items WHERE id = ?").run(parseId(req.params.id));
    if (!info.changes) throw new HttpError(404, "آیتم پیدا نشد.");
    res.status(204).end();
  });

  // ---------- سفارش‌ها ----------
  function loadOrder(id) {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
    if (!order) return null;
    const items = db
      .prepare("SELECT menu_item_id AS menuItemId, name, unit_price AS unitPrice, quantity FROM order_items WHERE order_id = ? ORDER BY id")
      .all(id);
    return {
      id: order.id,
      customerName: order.customer_name,
      tableNumber: order.table_number,
      note: order.note,
      status: order.status,
      total: order.total,
      createdAt: order.created_at,
      items,
    };
  }

  // ثبت سفارش؛ قیمت‌ها از دیتابیس خوانده می‌شود، نه از کلاینت
  app.post("/api/orders", (req, res) => {
    const { customerName = "", tableNumber = null, note = "", items } = req.body || {};

    if (typeof customerName !== "string" || typeof note !== "string") throw new HttpError(400, "اطلاعات سفارش نامعتبر است.");
    if (tableNumber !== null && (!Number.isInteger(tableNumber) || tableNumber < 1 || tableNumber > 999))
      throw new HttpError(400, "شماره میز نامعتبر است.");
    if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, "سفارش باید حداقل یک آیتم داشته باشد.");
    if (items.length > 50) throw new HttpError(400, "تعداد آیتم‌های سفارش بیش از حد مجاز است.");

    // آیتم‌های تکراری را یکی می‌کنیم
    const quantities = new Map();
    for (const entry of items) {
      if (!entry || !Number.isInteger(entry.id) || entry.id < 1) throw new HttpError(400, "شناسه آیتم نامعتبر است.");
      if (!Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 50)
        throw new HttpError(400, "تعداد هر آیتم باید بین ۱ تا ۵۰ باشد.");
      quantities.set(entry.id, (quantities.get(entry.id) || 0) + entry.quantity);
    }

    const getItem = db.prepare("SELECT id, name, price FROM menu_items WHERE id = ? AND available = 1");
    const lines = [];
    for (const [id, quantity] of quantities) {
      const menuItem = getItem.get(id);
      if (!menuItem) throw new HttpError(400, `آیتم با شناسه ${id} موجود نیست.`);
      lines.push({ ...menuItem, quantity });
    }
    const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

    const orderId = db.transaction(() => {
      const info = db
        .prepare("INSERT INTO orders (customer_name, table_number, note, total) VALUES (?, ?, ?, ?)")
        .run(customerName.trim().slice(0, 100), tableNumber, note.trim().slice(0, 500), total);
      const insertLine = db.prepare(
        "INSERT INTO order_items (order_id, menu_item_id, name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)"
      );
      lines.forEach(l => insertLine.run(info.lastInsertRowid, l.id, l.name, l.price, l.quantity));
      return info.lastInsertRowid;
    })();

    res.status(201).json(loadOrder(orderId));
  });

  app.get("/api/orders", requireAdmin, (req, res) => {
    const { status } = req.query;
    if (status && !ORDER_STATUSES.includes(status)) throw new HttpError(400, "وضعیت نامعتبر است.");
    const rows = status
      ? db.prepare("SELECT id FROM orders WHERE status = ? ORDER BY id DESC").all(status)
      : db.prepare("SELECT id FROM orders ORDER BY id DESC").all();
    res.json(rows.map(r => loadOrder(r.id)));
  });

  app.get("/api/orders/:id", requireAdmin, (req, res) => {
    const order = loadOrder(parseId(req.params.id));
    if (!order) throw new HttpError(404, "سفارش پیدا نشد.");
    res.json(order);
  });

  app.patch("/api/orders/:id/status", requireAdmin, (req, res) => {
    const id = parseId(req.params.id);
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status))
      throw new HttpError(400, `وضعیت باید یکی از این‌ها باشد: ${ORDER_STATUSES.join(", ")}`);
    const info = db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
    if (!info.changes) throw new HttpError(404, "سفارش پیدا نشد.");
    res.json(loadOrder(id));
  });

  // ---------- فرانت‌اند (فایل‌های استاتیک ریشه ریپازیتوری) ----------
  const pages = ["index.html", "script.js", "style.css"];
  pages.forEach(file => {
    const route = file === "index.html" ? "/" : `/${file}`;
    app.get(route, (req, res) => res.sendFile(path.join(config.frontendDir, file)));
  });

  // ---------- خطاها ----------
  app.use("/api", (req, res) => res.status(404).json({ error: "مسیر پیدا نشد." }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "JSON ارسال‌شده نامعتبر است." });
    console.error(err);
    res.status(500).json({ error: "خطای داخلی سرور." });
  });

  return app;
}

module.exports = { createApp };
