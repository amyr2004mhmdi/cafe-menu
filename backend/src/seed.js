const config = require("./config");
const { createDb, seedIfEmpty } = require("./db");

const db = createDb(config.dbPath);
console.log(seedIfEmpty(db) ? "داده‌های اولیه منو وارد شد." : "منو از قبل داده دارد؛ تغییری انجام نشد.");
db.close();
