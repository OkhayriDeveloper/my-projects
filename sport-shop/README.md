# SPORT SHOP — فروشگاه اینترنتی تجهیزات ورزشی

## مرحله ۱: Backend پایه (Auth + RBAC + Prisma Schema + Seed)

### اجرا
```bash
# 1) دیتابیس PostgreSQL
docker compose up -d db

# 2) نصب و تنظیم Backend
cd backend
cp .env.example .env          # سپس JWT_SECRET و JWT_REFRESH_SECRET را با openssl rand -hex 48 عوض کنید
npm install

# 3) ساخت جدول‌ها و داده‌های اولیه
npx prisma migrate dev --name init
npm run seed

# 4) اجرای سرور
npm run dev                   # http://localhost:4000/api/health
```

### حساب‌های آزمایشی
| نقش | ایمیل | رمز |
|---|---|---|
| SUPER_ADMIN | super@sportshop.ir | Super@12345 |
| ADMIN | admin@sportshop.ir | Admin@12345 |
| USER | user@sportshop.ir | User@12345 |

> قبل از انتشار روی سرور واقعی این رمزها را تغییر دهید یا کاربران seed را حذف کنید.

### تست API
```bash
# ورود (Refresh Token داخل cookie ذخیره می‌شود)
curl -i -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" -c cookies.txt \
  -d '{"email":"admin@sportshop.ir","password":"Admin@12345"}'

# پروفایل (accessToken را از پاسخ بالا جایگزین کنید)
curl http://localhost:4000/api/me -H "Authorization: Bearer ACCESS_TOKEN"

# تست دسترسی ادمین (کاربر عادی باید 403 بگیرد)
curl http://localhost:4000/api/admin/ping -H "Authorization: Bearer ACCESS_TOKEN"

# تمدید نشست
curl -X POST http://localhost:4000/api/auth/refresh -b cookies.txt -c cookies.txt

# خروج
curl -X POST http://localhost:4000/api/auth/logout -b cookies.txt
```

### نکات
- Access Token ۱۵ دقیقه اعتبار دارد و Refresh Token (۳۰ روز) در cookie با `httpOnly` ذخیره و در هر تمدید چرخانده می‌شود.
- فرانت‌اند و API باید روی یک دامنه یا زیردامنه‌های هم‌سایت باشند (SameSite=Lax).
- در حالت development، لینک بازیابی رمز در کنسول سرور چاپ و در پاسخ `forgot-password` برگردانده می‌شود.
- تصاویر seed آدرس‌های نمونه (picsum) هستند و بعداً از پنل ادمین جایگزین می‌شوند.
