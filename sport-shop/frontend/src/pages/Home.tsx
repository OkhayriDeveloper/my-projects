import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import {
  getProducts,
  type Product,
} from "../api/products";

const categories = [
  "همه محصولات",
  "فوتبال",
  "بدنسازی",
  "دویدن",
  "بسکتبال",
  "والیبال",
  "تنیس",
  "پوشاک ورزشی",
  "لوازم ورزشی",
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

function getProductImage(product: Product) {
  const mainImage = product.images?.find(
    (image) => image.isMain,
  );

  if (mainImage?.url) {
    return mainImage.url;
  }

  if (product.images?.[0]?.url) {
    return product.images[0].url;
  }

  return `https://picsum.photos/seed/${product.slug}/600/600`;
}

function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("همه محصولات");

  const [sort, setSort] = useState("default");

  const { addToCart, totalItems } = useCart();

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        setProducts(data);
      } catch (err) {
        console.error(err);
        setProducts([]);
        setError("اتصال به سرور برقرار نشد.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // جستجو
    if (search.trim()) {
      const searchText = search.trim().toLowerCase();

      result = result.filter((product) => {
        const productName =
          product.name.toLowerCase();

        const brandName =
          product.brand?.name?.toLowerCase() ?? "";

        const categoryName =
          product.category?.name?.toLowerCase() ?? "";

        return (
          productName.includes(searchText) ||
          brandName.includes(searchText) ||
          categoryName.includes(searchText)
        );
      });
    }

    // فیلتر دسته‌بندی
    if (selectedCategory !== "همه محصولات") {
      result = result.filter(
        (product) =>
          product.category?.name === selectedCategory,
      );
    }

    // مرتب‌سازی
    if (sort === "cheap") {
      result.sort(
        (a, b) =>
          (a.discountPrice ?? a.price) -
          (b.discountPrice ?? b.price),
      );
    }

    if (sort === "expensive") {
      result.sort(
        (a, b) =>
          (b.discountPrice ?? b.price) -
          (a.discountPrice ?? a.price),
      );
    }

    if (sort === "rating") {
      result.sort(
        (a, b) => b.ratingAvg - a.ratingAvg,
      );
    }

    if (sort === "newest") {
      result.sort((a, b) => b.id - a.id);
    }

    return result;
  }, [
    products,
    search,
    selectedCategory,
    sort,
  ]);

 function handleAddToCart(product: Product) {
  const availableVariants = product.variants.filter(
    (variant) => variant.stock > 0
  );

  if (availableVariants.length === 0) {
    alert("این محصول در حال حاضر موجود نیست.");
    return;
  }

  if (availableVariants.length > 1) {
    navigate(`/products/${product.id}`);
    return;
  }

  const variant = availableVariants[0];

  addToCart({
    id: product.id,
    variantId: variant.id,
    name: product.name,
    slug: product.slug,
    sku: variant.sku,
    color: variant.color,
    size: variant.size,
    price: product.price,
    discountPrice: product.discountPrice,
    image: getProductImage(product),
    stock: variant.stock,
  });
}

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#f5f5f5] text-gray-800"
    >
      {/* ================= HEADER ================= */}

      <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">

          {/* Logo */}

          <Link
            to="/"
            className="flex min-w-fit items-center gap-2"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-2xl">
              ⚽
            </div>

            <div>
              <h1 className="text-xl font-black">
                SPORT SHOP
              </h1>

              <p className="text-[11px] text-gray-500">
                فروشگاه تخصصی تجهیزات ورزشی
              </p>
            </div>
          </Link>

          {/* Search */}

          <div className="relative flex-1">
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
              🔍
            </span>

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="جستجوی محصول، برند یا دسته‌بندی..."
              className="w-full rounded-2xl border border-gray-200 bg-gray-100 py-3 pr-11 pl-4 text-sm outline-none transition focus:border-gray-400 focus:bg-white"
            />
          </div>

          {/* Cart */}

          <Link
            to="/cart"
            className="relative flex min-w-fit items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 font-bold transition hover:bg-gray-100"
          >
            <span className="text-xl">
              🛒
            </span>

            <span className="hidden sm:block">
              سبد خرید
            </span>

            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>
        </div>

        {/* Categories */}

        <div className="border-t">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() =>
                  setSelectedCategory(category)
                }
                className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ================= MAIN ================= */}

      <main className="mx-auto max-w-7xl px-4 py-6">

        {/* Hero */}

        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-l from-gray-950 via-gray-800 to-gray-600 px-6 py-12 text-white shadow-xl sm:px-10">
          <div className="relative z-10 max-w-2xl">

            <span className="mb-4 inline-block rounded-full bg-white/10 px-4 py-2 text-sm">
              🏆 انتخاب حرفه‌ای‌ها
            </span>

            <h2 className="text-3xl font-black leading-tight sm:text-5xl">
              تجهیزات ورزشی
              <br />
              برای قهرمان شدن
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
              بهترین تجهیزات ورزشی برای فوتبال،
              بدنسازی، دویدن، بسکتبال، والیبال و تنیس.
            </p>

            <button
              onClick={() =>
                document
                  .getElementById("products")
                  ?.scrollIntoView({
                    behavior: "smooth",
                  })
              }
              className="mt-7 rounded-2xl bg-white px-7 py-3 font-bold text-black transition hover:scale-105"
            >
              مشاهده محصولات
            </button>
          </div>
        </section>

        {/* Features */}

        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-2xl">🚚</div>

            <h3 className="mt-3 font-bold">
              ارسال سریع
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              ارسال سریع سفارش‌ها
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-2xl">🛡️</div>

            <h3 className="mt-3 font-bold">
              ضمانت کیفیت
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              تضمین اصالت محصولات
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-2xl">💳</div>

            <h3 className="mt-3 font-bold">
              پرداخت امن
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              پرداخت امن آنلاین
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="text-2xl">↩️</div>

            <h3 className="mt-3 font-bold">
              بازگشت کالا
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              ضمانت بازگشت کالا
            </p>
          </div>

        </section>

        {/* Products Header */}

        <section
          id="products"
          className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-sm font-bold text-gray-400">
              SPORT SHOP
            </p>

            <h2 className="mt-1 text-2xl font-black">
              محصولات فروشگاه
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredProducts.length} محصول
            </p>
          </div>

          {/* Sort */}

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              مرتب‌سازی:
            </span>

            <select
              value={sort}
              onChange={(e) =>
                setSort(e.target.value)
              }
              className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm outline-none"
            >
              <option value="default">
                پیش‌فرض
              </option>

              <option value="newest">
                جدیدترین
              </option>

              <option value="cheap">
                ارزان‌ترین
              </option>

              <option value="expensive">
                گران‌ترین
              </option>

              <option value="rating">
                بیشترین امتیاز
              </option>
            </select>
          </div>
        </section>

        {/* Loading */}

        {loading && (
          <div className="grid grid-cols-2 gap-4 py-8 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-3xl bg-white"
                >
                  <div className="aspect-square bg-gray-200" />

                  <div className="space-y-3 p-4">
                    <div className="h-4 rounded bg-gray-200" />

                    <div className="h-4 w-2/3 rounded bg-gray-200" />

                    <div className="h-8 rounded bg-gray-200" />
                  </div>
                </div>
              ),
            )}
          </div>
        )}

        {/* Error */}

        {!loading && error && (
          <div className="my-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
            <div className="text-3xl">
              ⚠️
            </div>

            <h3 className="mt-3 font-bold">
              خطا در دریافت محصولات
            </h3>

            <p className="mt-2 text-sm">
              {error}
            </p>

            <button
              onClick={() =>
                window.location.reload()
              }
              className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {/* Products */}

        {!loading &&
          !error &&
          filteredProducts.length > 0 && (
            <section className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">

              {filteredProducts.map(
                (product) => {
                  const finalPrice =
                    product.discountPrice ??
                    product.price;

                  return (
                    <article
                      key={product.id}
                      className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >

                      {/* Image */}

                      <Link
                        to={`/products/${product.id}`}
                        className="relative block aspect-square overflow-hidden bg-gray-100"
                      >
                        <img
                          src={getProductImage(product)}
                          alt={product.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        {product.discountPercent >
                          0 && (
                          <span className="absolute right-3 top-3 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
                            {product.discountPercent}
                            ٪ تخفیف
                          </span>
                        )}

                        {product.isNew && (
                          <span className="absolute left-3 top-3 rounded-full bg-black px-3 py-1 text-xs font-bold text-white">
                            جدید
                          </span>
                        )}

                        {product.isBestSeller && (
                          <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-gray-800">
                            🔥 پرفروش
                          </span>
                        )}
                      </Link>

                      {/* Content */}

                      <div className="p-4">

                        <Link
                          to={`/products/${product.id}`}
                          className="block"
                        >
                          <h3 className="line-clamp-2 min-h-[48px] text-sm font-bold leading-6 text-gray-900 hover:text-gray-600">
                            {product.name}
                          </h3>
                        </Link>

                        <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                          {product.shortDescription ||
                            "محصول ورزشی با کیفیت بالا"}
                        </p>

                        {/* Brand / Category */}

                        <div className="mt-2 flex gap-2 text-[11px] text-gray-400">
                          {product.brand?.name && (
                            <span>
                              {product.brand.name}
                            </span>
                          )}

                          {product.category?.name && (
                            <span>
                              • {product.category.name}
                            </span>
                          )}
                        </div>

                        {/* Rating */}

                        <div className="mt-3 flex items-center gap-1 text-sm">
                          <span className="text-yellow-500">
                            ★
                          </span>

                          <span className="font-bold">
                            {product.ratingAvg.toFixed(1)}
                          </span>

                          <span className="text-xs text-gray-400">
                            ({product.ratingCount})
                          </span>
                        </div>

                        {/* Price */}

                        <div className="mt-4">

                          {product.discountPercent >
                            0 && (
                            <div className="text-xs text-gray-400 line-through">
                              {formatPrice(
                                product.price,
                              )}{" "}
                              تومان
                            </div>
                          )}

                          <div className="mt-1 text-base font-black">
                            {formatPrice(
                              finalPrice,
                            )}{" "}
                            تومان
                          </div>
                        </div>

                        {/* Add To Cart */}

                        <button
                          onClick={() =>
                            handleAddToCart(product)
                          }
                          className="mt-4 w-full rounded-2xl bg-black py-3 text-sm font-bold text-white transition hover:bg-gray-800 active:scale-95"
                        >
                          🛒 افزودن به سبد خرید
                        </button>

                      </div>
                    </article>
                  );
                },
              )}

            </section>
          )}

        {/* Empty */}

        {!loading &&
          !error &&
          filteredProducts.length === 0 && (
            <div className="my-10 rounded-3xl bg-white p-12 text-center shadow-sm">

              <div className="text-5xl">
                🔍
              </div>

              <h3 className="mt-5 text-xl font-bold">
                محصولی پیدا نشد
              </h3>

              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory(
                    "همه محصولات",
                  );
                }}
                className="mt-5 rounded-xl bg-black px-6 py-3 text-sm font-bold text-white"
              >
                نمایش همه محصولات
              </button>

            </div>
          )}

      </main>

      {/* ================= FOOTER ================= */}

      <footer className="mt-16 bg-gray-950 text-white">

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">

          <div>
            <h3 className="text-xl font-black">
              SPORT SHOP
            </h3>

            <p className="mt-4 text-sm leading-7 text-gray-400">
              فروشگاه تخصصی تجهیزات ورزشی برای
              ورزشکاران حرفه‌ای و علاقه‌مندان به ورزش.
            </p>
          </div>

          <div>
            <h4 className="font-bold">
              دسته‌بندی‌ها
            </h4>

            <ul className="mt-4 space-y-3 text-sm text-gray-400">
              <li>فوتبال</li>
              <li>بدنسازی</li>
              <li>دویدن</li>
              <li>بسکتبال</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold">
              خدمات مشتریان
            </h4>

            <ul className="mt-4 space-y-3 text-sm text-gray-400">
              <li>پرسش‌های متداول</li>
              <li>شرایط ارسال</li>
              <li>بازگشت کالا</li>
              <li>تماس با ما</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold">
              تماس با ما
            </h4>

            <p className="mt-4 text-sm leading-7 text-gray-400">
              📞 ۰۲۱-۱۲۳۴۵۶۷۸
              <br />
              📧 support@sportshop.ir
              <br />
              🕘 هر روز ۹ تا ۲۱
            </p>
          </div>

        </div>

        <div className="border-t border-white/10 py-5 text-center text-xs text-gray-500">
          © 2026 SPORT SHOP - تمامی حقوق محفوظ است.
        </div>

      </footer>
    </div>
  );
}

export default Home;