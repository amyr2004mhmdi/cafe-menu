# بک‌اند منوی کافه دارچین

API ساده با **Node.js + Express + SQLite** (فایل دیتابیس خودکار ساخته می‌شود و منوی نمونه داخلش ریخته می‌شود).

## اجرا

```bash
cd backend
npm install
cp .env.example .env     # در ویندوز: copy .env.example .env  (و ADMIN_TOKEN را عوض کنید)
npm start
```

بعد از اجرا، سایت روی <http://localhost:3000> باز می‌شود و منو از API خوانده می‌شود.
اگر بک‌اند خاموش باشد، فرانت از داده‌های نمونه‌ی داخل `script.js` استفاده می‌کند.

تست خودکار: `npm test`

## ساختار

```
backend/
├── src/
│   ├── server.js     # راه‌اندازی سرور
│   ├── app.js        # مسیرهای API و اعتبارسنجی
│   ├── db.js         # ساخت جدول‌ها و داده اولیه
│   ├── menuData.js   # منوی اولیه
│   ├── config.js     # تنظیمات (.env)
│   └── seed.js       # npm run seed
└── test/api.test.js
```

## API

عمومی:

| متد | مسیر | توضیح |
|---|---|---|
| GET | `/api/health` | سلامت سرور |
| GET | `/api/categories` | لیست دسته‌بندی‌ها |
| GET | `/api/menu?category=دسر&search=چیز` | لیست منو (فقط آیتم‌های موجود) |
| GET | `/api/menu/:id` | یک آیتم |
| POST | `/api/orders` | ثبت سفارش |

نمونه ثبت سفارش (قیمت‌ها را سرور از دیتابیس حساب می‌کند):

```json
POST /api/orders
{ "customerName": "علی", "tableNumber": 4, "note": "کم‌شیرین",
  "items": [ { "id": 2, "quantity": 2 }, { "id": 8, "quantity": 1 } ] }
```

ادمین (هدر `Authorization: Bearer <ADMIN_TOKEN>`):

| متد | مسیر | توضیح |
|---|---|---|
| GET | `/api/menu?all=1` | همه آیتم‌ها، حتی ناموجود |
| POST | `/api/menu` | افزودن آیتم `{name, category, price, description?, image?, available?}` |
| PUT | `/api/menu/:id` | ویرایش (هر فیلد دلخواه) |
| DELETE | `/api/menu/:id` | حذف |
| GET | `/api/orders?status=pending` | لیست سفارش‌ها |
| GET | `/api/orders/:id` | یک سفارش |
| PATCH | `/api/orders/:id/status` | `{status}`: `pending` / `preparing` / `ready` / `done` / `cancelled` |

خطاها به شکل `{ "error": "پیام" }` برمی‌گردند.
