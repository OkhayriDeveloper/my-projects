
import { Link } from "react-router-dom";

const stats = [
  {
    title: "کل محصولات",
    value: "۲۰",
    description: "محصولات فروشگاه",
    icon: "📦",
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "سفارش‌ها",
    value: "۰",
    description: "سفارش‌های ثبت‌شده",
    icon: "🛍️",
    color: "bg-purple-50 text-purple-700",
  },
  {
    title: "کاربران",
    value: "۳",
    description: "حساب‌های ایجادشده",
    icon: "👥",
    color: "bg-green-50 text-green-700",
  },
  {
    title: "فروش کل",
    value: "۰ تومان",
    description: "مبلغ سفارش‌های پرداخت‌شده",
    icon: "💰",
    color: "bg-orange-50 text-orange-700",
  },
];

const menuItems = [
  {
    title: "مدیریت محصولات",
    description: "افزودن، ویرایش و حذف محصولات",
    icon: "📦",
    href: "/admin/products",
  },
  {
    title: "مدیریت دسته‌بندی‌ها",
    description: "سازمان‌دهی دسته‌بندی‌های ورزشی",
    icon: "🗂️",
    href: "/admin/categories",
  },
  {
    title: "مدیریت سفارش‌ها",
    description: "بررسی سفارش‌ها و وضعیت آن‌ها",
    icon: "🛒",
    href: "/admin/orders",
  },
  {
    title: "مدیریت کاربران",
    description: "مشاهده و مدیریت حساب‌های کاربری",
    icon: "👥",
    href: "/admin/users",
  },
];

function Dashboard() {
  const savedUser = localStorage.getItem("sport-shop-user");

  let userName = "مدیر فروشگاه";

  try {
    if (savedUser) {
      const user = JSON.parse(savedUser);
      userName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || userName;
    }
  } catch {
    // اگر اطلاعات کاربر معتبر نباشد، نام پیش‌فرض نمایش داده می‌شود.
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-100 text-gray-800">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm text-gray-500">SPORT SHOP</p>
            <h1 className="mt-1 text-xl font-bold sm:text-2xl">
              پنل مدیریت
            </h1>
          </div>

          <Link
            to="/"
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
          >
            مشاهده فروشگاه
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-2xl bg-gradient-to-l from-blue-700 to-indigo-800 p-6 text-white shadow-sm sm:p-8">
          <p className="text-sm text-blue-100">خوش آمدید</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            سلام، {userName}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100">
            از این بخش می‌توانید محصولات، دسته‌بندی‌ها، سفارش‌ها و کاربران
            فروشگاه ورزشی را مدیریت کنید.
          </p>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold">نمای کلی فروشگاه</h2>
            <p className="mt-1 text-sm text-gray-500">
              خلاصه‌ای از اطلاعات فعلی فروشگاه
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <article
                key={stat.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500">{stat.title}</p>
                    <p className="mt-3 text-2xl font-bold">{stat.value}</p>
                  </div>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${stat.color}`}
                  >
                    {stat.icon}
                  </div>
                </div>

                <p className="mt-4 text-xs text-gray-500">
                  {stat.description}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-3 text-xs text-gray-500">
            اعداد این داشبورد فعلاً نمونه هستند و هنوز از API آمار دریافت نمی‌کنند.
          </p>
        </section>

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold">بخش‌های مدیریت</h2>
            <p className="mt-1 text-sm text-gray-500">
              برای ادامه کار یکی از بخش‌ها را انتخاب کنید.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-2xl transition group-hover:bg-blue-50">
                    {item.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {item.description}
                    </p>
                  </div>

                  <span className="text-xl text-gray-400 transition group-hover:text-blue-600">
                    ←
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
