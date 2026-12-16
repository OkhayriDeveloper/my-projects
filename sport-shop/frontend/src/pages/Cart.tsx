import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

function Cart() {
  const {
    items,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-50 text-gray-900"
    >
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link
            to="/"
            className="text-2xl font-black text-blue-600"
          >
            SPORT SHOP
          </Link>

          <Link
            to="/"
            className="rounded-xl border px-4 py-2 font-bold transition hover:bg-gray-100"
          >
            ← ادامه خرید
          </Link>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black">
            سبد خرید
          </h1>

          <p className="mt-2 text-gray-500">
            {totalItems > 0
              ? `${formatPrice(totalItems)} کالا در سبد خرید`
              : "سبد خرید شما خالی است"}
          </p>
        </div>

        {/* Empty Cart */}
        {items.length === 0 && (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-5 text-7xl">
              🛒
            </div>

            <h2 className="mb-3 text-2xl font-black">
              سبد خرید شما خالی است
            </h2>

            <p className="mb-8 text-gray-500">
              هنوز محصولی به سبد خرید اضافه نکرده‌اید.
            </p>

            <Link
              to="/"
              className="inline-block rounded-xl bg-blue-600 px-8 py-3 font-bold text-white transition hover:bg-blue-700"
            >
              مشاهده محصولات
            </Link>
          </div>
        )}

        {/* Cart */}
        {items.length > 0 && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Products */}
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => {
                const price =
                  item.discountPrice ?? item.price;

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white p-4 shadow-sm"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {/* Image */}
                      <Link
                        to={`/products/${item.id}`}
                        className="shrink-0"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-32 w-32 rounded-xl object-cover"
                        />
                      </Link>

                      {/* Info */}
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-4">
                          <Link
                            to={`/products/${item.id}`}
                            className="font-bold leading-7 hover:text-blue-600"
                          >
                            {item.name}
                          </Link>

                          <button
                            onClick={() =>
                              removeFromCart(item.id)
                            }
                            className="text-sm text-red-500 hover:text-red-700"
                          >
                            حذف
                          </button>
                        </div>

                        <div className="mt-4 text-lg font-black">
                          {formatPrice(price)}{" "}
                          <span className="text-sm font-normal">
                            تومان
                          </span>
                        </div>

                        {/* Quantity */}
                        <div className="mt-auto flex items-center justify-between pt-4">
                          <div className="flex items-center overflow-hidden rounded-xl border">
                            <button
                              onClick={() =>
                                increaseQuantity(
                                  item.id
                                )
                              }
                              className="px-4 py-2 text-lg font-bold hover:bg-gray-100"
                            >
                              +
                            </button>

                            <span className="min-w-12 border-x px-4 py-2 text-center font-bold">
                              {item.quantity}
                            </span>

                            <button
                              onClick={() =>
                                decreaseQuantity(
                                  item.id
                                )
                              }
                              className="px-4 py-2 text-lg font-bold hover:bg-gray-100"
                            >
                              −
                            </button>
                          </div>

                          <div className="font-bold">
                            {formatPrice(
                              price * item.quantity
                            )}{" "}
                            تومان
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Clear Cart */}
              <button
                onClick={clearCart}
                className="rounded-xl border border-red-200 bg-white px-5 py-3 font-bold text-red-500 transition hover:bg-red-50"
              >
                پاک کردن سبد خرید
              </button>
            </div>

            {/* Summary */}
            <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-xl font-black">
                خلاصه سفارش
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between text-gray-600">
                  <span>تعداد کالا</span>

                  <span>
                    {formatPrice(totalItems)}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>جمع کالاها</span>

                  <span>
                    {formatPrice(totalPrice)} تومان
                  </span>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span className="font-bold">
                      مبلغ قابل پرداخت
                    </span>

                    <span className="text-xl font-black text-blue-600">
                      {formatPrice(totalPrice)} تومان
                    </span>
                  </div>
                </div>
              </div>

              <button
                className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-4 font-bold text-white transition hover:bg-blue-700"
                onClick={() =>
                  alert(
                    "مرحله ثبت سفارش و پرداخت را در قدم بعدی می‌سازیم."
                  )
                }
              >
                ادامه و ثبت سفارش
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Cart;