const test = require("node:test");
const assert = require("node:assert/strict");
const { createDb, seedIfEmpty } = require("../src/db");
const { createApp } = require("../src/app");

const ADMIN = { Authorization: "Bearer test-token", "Content-Type": "application/json" };
let server, base;

test.before(async () => {
  const db = createDb(":memory:");
  seedIfEmpty(db);
  const app = createApp(db, { adminToken: "test-token", frontendDir: __dirname });
  await new Promise(resolve => (server = app.listen(0, resolve)));
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

const call = async (path, options = {}) => {
  const res = await fetch(base + path, options);
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};
const json = (method, body, headers = { "Content-Type": "application/json" }) => ({
  method, headers, body: JSON.stringify(body),
});

test("منو ۹ آیتم اولیه دارد و فیلتر دسته و جست‌وجو کار می‌کند", async () => {
  assert.equal((await call("/api/menu")).body.length, 9);
  const desserts = (await call("/api/menu?category=" + encodeURIComponent("دسر"))).body;
  assert.deepEqual(desserts.map(i => i.name), ["چیزکیک", "براونی شکلاتی"]);
  const found = (await call("/api/menu?search=" + encodeURIComponent("آیس"))).body;
  assert.equal(found.length, 2);
  assert.equal((await call("/api/menu?search=%25")).body.length, 0);
});

test("دسته‌بندی‌ها و آیتم تکی", async () => {
  assert.equal((await call("/api/categories")).body.length, 4);
  assert.equal((await call("/api/menu/1")).body.name, "اسپرسو");
  assert.equal((await call("/api/menu/999")).status, 404);
  assert.equal((await call("/api/menu/abc")).status, 400);
});

test("عملیات ادمین بدون توکن رد می‌شود", async () => {
  assert.equal((await call("/api/menu", json("POST", { name: "x" }))).status, 401);
  assert.equal((await call("/api/menu/1", { method: "DELETE" })).status, 401);
  assert.equal((await call("/api/orders")).status, 401);
});

test("ادمین آیتم می‌سازد، ویرایش می‌کند، مخفی می‌کند و حذف می‌کند", async () => {
  const created = await call("/api/menu", json("POST", { name: "موکا", category: "قهوه گرم", price: 140000 }, ADMIN));
  assert.equal(created.status, 201);
  const id = created.body.id;

  const edited = await call(`/api/menu/${id}`, json("PUT", { price: 150000, available: false }, ADMIN));
  assert.equal(edited.body.price, 150000);
  assert.equal((await call(`/api/menu/${id}`)).status, 404); // برای عموم مخفی
  assert.equal((await call(`/api/menu/${id}`, { headers: ADMIN })).status, 200);
  assert.equal((await call("/api/menu?all=1", { headers: ADMIN })).body.length, 10);
  assert.equal((await call("/api/menu")).body.length, 9);

  assert.equal((await call(`/api/menu/${id}`, { method: "DELETE", headers: ADMIN })).status, 204);
});

test("اعتبارسنجی آیتم منو", async () => {
  const bad = body => call("/api/menu", json("POST", body, ADMIN));
  assert.equal((await bad({ category: "دسر", price: 1 })).status, 400);
  assert.equal((await bad({ name: "a", category: "ناموجود", price: 1 })).status, 400);
  assert.equal((await bad({ name: "a", category: "دسر", price: -5 })).status, 400);
  assert.equal((await bad({ name: "a", category: "دسر", price: 1, image: "javascript:alert(1)" })).status, 400);
});

test("ثبت سفارش: قیمت از سرور محاسبه می‌شود", async () => {
  const res = await call("/api/orders", json("POST", {
    customerName: "علی", tableNumber: 4,
    items: [{ id: 1, quantity: 2 }, { id: 8, quantity: 1 }, { id: 1, quantity: 1 }],
    total: 1, // نادیده گرفته می‌شود
  }));
  assert.equal(res.status, 201);
  assert.equal(res.body.total, 85000 * 3 + 160000);
  assert.equal(res.body.items.length, 2);
  assert.equal(res.body.status, "pending");
});

test("سفارش نامعتبر رد می‌شود", async () => {
  const bad = body => call("/api/orders", json("POST", body));
  assert.equal((await bad({ items: [] })).status, 400);
  assert.equal((await bad({ items: [{ id: 999, quantity: 1 }] })).status, 400);
  assert.equal((await bad({ items: [{ id: 1, quantity: 0 }] })).status, 400);
  assert.equal((await bad({ items: [{ id: 1, quantity: 1 }], tableNumber: "x" })).status, 400);
  assert.equal((await call("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{bad" })).status, 400);
});

test("ادمین سفارش‌ها را می‌بیند و وضعیت را عوض می‌کند", async () => {
  const list = await call("/api/orders", { headers: ADMIN });
  assert.equal(list.status, 200);
  const id = list.body[0].id;
  const updated = await call(`/api/orders/${id}/status`, json("PATCH", { status: "preparing" }, ADMIN));
  assert.equal(updated.body.status, "preparing");
  assert.equal((await call(`/api/orders/${id}/status`, json("PATCH", { status: "wat" }, ADMIN))).status, 400);
  assert.equal((await call("/api/orders?status=preparing", { headers: ADMIN })).body.length, 1);
});

test("مسیر ناموجود API", async () => {
  assert.equal((await call("/api/nope")).status, 404);
});
