import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext";

interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string | null;
  description?: string | null;
  price: number;
  discountPercent: number;
  discountPrice?: number | null;
  weight: number;
  specs: Record<string, string>;
  ratingAvg: number;
  ratingCount: number;
  soldCount: number;
  isNew: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  variants: {
  id: number;
  sku: string;
  color: string;
  colorHex?: string | null;
  size: string;
  stock: number;
}[];
}

const API_URL = "http://localhost:5000/api";

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

function getProductImage(slug: string) {
  return `https://picsum.photos/seed/${slug}/800/800`;
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart, totalItems } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] =
  useState<Product["variants"][number] | null>(null);
  const [selectedColor, setSelectedColor] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/products/${id}`
        );

        if (response.data?.success) {
          const productData: Product = response.data.data;

setProduct(productData);

const availableVariant = productData.variants?.find(
  (variant) => variant.stock > 0
);

setSelectedVariant(availableVariant ?? null);
setSelectedColor(availableVariant?.color ?? "");
setQuantity(1);
        } else {
          setError("محصول پیدا نشد.");
        }
      } catch (err) {
        console.error(err);
        setError("دریافت اطلاعات محصول با خطا مواجه شد.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchProduct();
    }
  }, [id]);

  function increaseQuantity() {
  if (!selectedVariant) return;

  setQuantity((current) =>
    current < selectedVariant.stock
      ? current + 1
      : current
  );
}
  function decreaseQuantity() {
    setQuantity((current) =>
      current > 1 ? current - 1 : 1
    );
  }

 function handleAddToCart() {
  if (!product) return;

  if (!selectedVariant) {
    alert("این محصول در حال حاضر موجود نیست.");
    return;
  }

  if (quantity > selectedVariant.stock) {
    alert(`حداکثر موجودی این محصول ${selectedVariant.stock} عدد است.`);
    return;
  }

  for (let i = 0; i < quantity; i++) {
    addToCart({
      id: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      slug: product.slug,
      sku: selectedVariant.sku,
      color: selectedVariant.color,
      size: selectedVariant.size,
      price: product.price,
      discountPrice: product.discountPrice,
      image: getProductImage(product.slug),
      stock: selectedVariant.stock,
    });
  }

  alert(`${quantity} عدد ${product.name} به سبد خرید اضافه شد.`);
}

  if (loading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-gray-100"
      >
        <div className="rounded-2xl bg-white px-8 py-6 text-center shadow">
          <div className="text-4xl">⏳</div>

          <p className="mt-3 font-bold">
            در حال دریافت اطلاعات محصول...
          </p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-gray-100 px-4"
      >
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow">
          <div className="text-5xl">😕</div>

          <h2 className="mt-5 text-xl font-black">
            محصول پیدا نشد
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            {error || "اطلاعات محصول در دسترس نیست."}
          </p>

          <button
            onClick={() => navigate("/")}
            className="mt-6 rounded-xl bg-black px-6 py-3 font-bold text-white"
          >
            بازگشت به فروشگاه
          </button>
        </div>
      </div>
    );
  }

  const finalPrice =
    product.discountPrice ?? product.price;

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#f5f5f5] text-gray-800"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link
            to="/"
            className="flex items-center gap-3"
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

          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              className="relative rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold hover:bg-gray-100"
            >
              🛒 سبد خرید

              {totalItems > 0 && (
                <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-500 px-1 text-xs text-white">
                  {totalItems}
                </span>
              )}
            </Link>

            <Link
              to="/"
              className="hidden rounded-xl border border-gray-200 px-4 py-2 text-sm font-bold hover:bg-gray-100 sm:block"
            >
              ← بازگشت به فروشگاه
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-5 flex items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="hover:text-black">
            فروشگاه
          </Link>

          <span>←</span>

          <span className="font-bold text-gray-800">
            {product.name}
          </span>
        </div>

        {/* Product */}
        <section className="overflow-hidden rounded-[28px] bg-white shadow-sm">
          <div className="grid lg:grid-cols-2">
            {/* Image */}
            <div className="p-4 sm:p-7">
              <div className="relative aspect-square overflow-hidden rounded-3xl bg-gray-100">
                <img
                  src={getProductImage(product.slug)}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />

                {product.discountPercent > 0 && (
                  <span className="absolute right-4 top-4 rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white">
                    {product.discountPercent}٪ تخفیف
                  </span>
                )}

                {product.isNew && (
                  <span className="absolute left-4 top-4 rounded-full bg-black px-4 py-2 text-sm font-bold text-white">
                    جدید
                  </span>
                )}
              </div>
            </div>

            {/* Information */}
            <div className="border-t p-6 lg:border-r lg:border-t-0 sm:p-8">
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {product.isNew && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold">
                    محصول جدید
                  </span>
                )}

                {product.isBestSeller && (
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                    🔥 پرفروش
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="mt-4 text-2xl font-black leading-9 sm:text-3xl">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="mt-4 flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <span className="text-xl text-yellow-500">
                    ★
                  </span>

                  <strong>
                    {product.ratingAvg.toFixed(1)}
                  </strong>
                </div>

                <span className="text-sm text-gray-400">
                  ({product.ratingCount} نظر)
                </span>

                <span className="text-gray-300">
                  •
                </span>

                <span className="text-sm text-gray-500">
                  {product.soldCount} فروش
                </span>
              </div>

              {/* Short Description */}
              {product.shortDescription && (
                <p className="mt-6 leading-8 text-gray-600">
                  {product.shortDescription}
                </p>
              )}
{/* Variant Selection */}

<div className="mt-6 space-y-5">

  {/* Color Selection */}

  <div>
    <h3 className="mb-3 font-bold">
      انتخاب رنگ
    </h3>

    <div className="flex flex-wrap gap-2">
      {[...new Set(
        product.variants
          .filter((variant) => variant.stock > 0)
          .map((variant) => variant.color)
      )].map((color) => (
        <button
          key={color}
          onClick={() => {
            const firstVariant = product.variants.find(
              (variant) =>
                variant.color === color &&
                variant.stock > 0
            );

            setSelectedColor(color);
            setSelectedVariant(firstVariant ?? null);
            setQuantity(1);
          }}
          className={`rounded-xl border px-4 py-2 text-sm font-bold transition ${
            selectedColor === color
              ? "border-black bg-black text-white"
              : "border-gray-200 hover:border-black"
          }`}
        >
          {color}
        </button>
      ))}
    </div>
  </div>

  {/* Size Selection */}

  <div>
    <h3 className="mb-3 font-bold">
      انتخاب سایز
    </h3>

    <div className="flex flex-wrap gap-2">
      {product.variants
        .filter(
          (variant) =>
            variant.color === selectedColor &&
            variant.stock > 0
        )
        .map((variant) => (
          <button
            key={variant.id}
            onClick={() => {
              setSelectedVariant(variant);
              setQuantity(1);
            }}
            className={`min-w-12 rounded-xl border px-4 py-2 text-sm font-bold transition ${
              selectedVariant?.id === variant.id
                ? "border-black bg-black text-white"
                : "border-gray-200 hover:border-black"
            }`}
          >
            {variant.size}
          </button>
        ))}
    </div>
  </div>

  {/* Stock */}

  {selectedVariant && (
    <p className="text-sm text-gray-500">
      موجودی این تنوع: {selectedVariant.stock} عدد
    </p>
  )}

</div>
              <div className="my-6 h-px bg-gray-100" />
              

              {/* Price */}
              <div>
                {product.discountPercent > 0 && (
                  <div className="text-sm text-gray-400 line-through">
                    {formatPrice(product.price)} تومان
                  </div>
                )}

                <div className="mt-2 flex items-center gap-3">
                  <span className="text-3xl font-black">
                    {formatPrice(finalPrice)}
                  </span>

                  <span className="text-sm text-gray-500">
                    تومان
                  </span>
                </div>

                {product.discountPercent > 0 && (
                  <div className="mt-2 inline-block rounded-lg bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                    {product.discountPercent}٪ تخفیف
                  </div>
                )}
              </div>

              {/* Quantity */}
              <div className="mt-7">
                <div className="mb-3 font-bold">
                  تعداد
                </div>

                <div className="flex w-fit items-center overflow-hidden rounded-xl border border-gray-200">
                  <button
                    onClick={decreaseQuantity}
                    className="px-5 py-3 text-lg font-bold hover:bg-gray-100"
                  >
                    −
                  </button>

                  <span className="min-w-12 text-center font-bold">
                    {quantity}
                  </span>

                  <button
                    onClick={increaseQuantity}
                    className="px-5 py-3 text-lg font-bold hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Cart */}
              <button
                onClick={handleAddToCart}
                className="mt-7 w-full rounded-2xl bg-black py-4 text-base font-black text-white transition hover:bg-gray-800 active:scale-[0.98]"
              >
                🛒 افزودن به سبد خرید
              </button>

              {/* Go to cart */}
              <Link
                to="/cart"
                className="mt-3 block w-full rounded-2xl border border-gray-200 py-4 text-center text-sm font-bold transition hover:bg-gray-100"
              >
                مشاهده سبد خرید
              </Link>

              {/* Services */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-gray-50 p-4">
                  <div className="text-lg">🚚</div>

                  <p className="mt-2 text-xs font-bold">
                    ارسال سریع
                  </p>
                </div>

                <div className="rounded-2xl bg-gray-50 p-4">
                  <div className="text-lg">🛡️</div>

                  <p className="mt-2 text-xs font-bold">
                    ضمانت کیفیت
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Description */}
        {product.description && (
          <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-black">
              معرفی محصول
            </h2>

            <p className="mt-5 whitespace-pre-line text-sm leading-8 text-gray-600">
              {product.description}
            </p>
          </section>
        )}

        {/* Specifications */}
        {product.specs &&
          Object.keys(product.specs).length > 0 && (
            <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-black">
                مشخصات محصول
              </h2>

              <div className="mt-5 overflow-hidden rounded-2xl border border-gray-100">
                {Object.entries(product.specs).map(
                  ([key, value], index) => (
                    <div
                      key={key}
                      className={`grid grid-cols-2 ${
                        index % 2 === 0
                          ? "bg-gray-50"
                          : "bg-white"
                      }`}
                    >
                      <div className="border-l border-gray-100 p-4 text-sm font-bold">
                        {key}
                      </div>

                      <div className="p-4 text-sm text-gray-600">
                        {String(value)}
                      </div>
                    </div>
                  )
                )}
              </div>
            </section>
          )}

        {/* Product Code */}
        <div className="pb-8 pt-4 text-xs text-gray-400">
          کد محصول: {product.sku}
        </div>
      </main>
    </div>
  );
}

export default ProductDetails;