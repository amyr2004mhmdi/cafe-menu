const config = require("./config");
const { createDb, seedIfEmpty } = require("./db");
const { createApp } = require("./app");

const db = createDb(config.dbPath);
seedIfEmpty(db);

if (config.adminToken === "change-me-please") {
  console.warn("⚠️  ADMIN_TOKEN پیش‌فرض است؛ در فایل .env آن را عوض کنید.");
}

createApp(db, config).listen(config.port, () => {
  console.log(`سرور روی http://localhost:${config.port} اجرا شد`);
});
