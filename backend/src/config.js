const fs = require("fs");
const path = require("path");

// بارگذاری ساده فایل .env (بدون نیاز به پکیج اضافه)
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (match && !(match[1] in process.env)) process.env[match[1]] = match[2];
  }
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  adminToken: process.env.ADMIN_TOKEN || "change-me-please",
  dbPath: process.env.DB_PATH || path.join(__dirname, "..", "data", "cafe.db"),
  // پوشه فرانت‌اند (ریشه ریپازیتوری) تا با همین سرور سرو شود
  frontendDir: path.join(__dirname, "..", ".."),
};
