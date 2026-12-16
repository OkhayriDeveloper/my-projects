
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  updateAdminProduct,
} from "../../api/adminProducts";
import type { Product, } from "../../api/products";
import type { ProductInput } from "../../api/adminProducts";

const emptyForm: ProductInput = {
  name: "",
  slug: "",
  sku: "",
  shortDescription: "",
  description: "",
  price: 0,
  discountPercent: 0,
  discountPrice: null,
  weight: 0,
  specs: {},
  categoryId: "",
  brandId: "",
  isNew: false,
  isBestSeller: false,
  isActive: true,
};

function money(value: number) {
  return new Intl.NumberFormat("fa-IR").format(value) + " تومان";
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductInput>(emptyForm);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminProducts();
      setProducts(data);
    } catch {
      setError("دریافت محصولات ناموفق بود. وارد حساب مدیر شو و اتصال بک‌اند را بررسی کن.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    if (!query) return products;

    return products.filter((product) =>
      [
        product.name,
        product.slug,
        product.sku,
        product.brand?.name,
        product.category?.name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase().includes(query)),
    );
  }, [products, search]);

  function openCreateForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setNotice("");
    setError("");
    setFormOpen(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);

    setForm({
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      shortDescription: product.shortDescription ?? "",
      description: product.description ?? "",
      price: product.price,
      discountPercent: product.discountPercent,
      discountPrice: product.discountPrice ?? null,
      weight: product.weight,
      specs: product.specs ?? {},
      categoryId: product.category?.id ?? "",
      brandId: product.brand?.id ?? "",
      isNew: product.isNew,
      isBestSeller: product.isBestSeller,
      isActive: product.isActive,
    });

    setNotice("");
    setError("");
    setFormOpen(true);
  }

  function updateField<K extends keyof ProductInput>(
    key: K,
    value: ProductInput[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    if (!form.name.trim() || !form.slug.trim() || !form.sku.trim()) {
      setError("نام محصول، نشانی انگلیسی (slug) و کد کالا الزامی است.");
      setSaving(false);
      return;
    }

    if (
      !Number.isFinite(form.price) ||
      form.price < 0 ||
      !Number.isInteger(form.price)
    ) {
      setError("قیمت باید یک عدد صحیح و غیرمنفی باشد.");
      setSaving(false);
      return;
    }

    if (!form.categoryId || !form.brandId) {
      setError("شناسه دسته‌بندی و برند را وارد کن.");
      setSaving(false);
      return;
    }

    try {
      const payload: ProductInput = {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim(),
        sku: form.sku.trim(),
        shortDescription: form.shortDescription?.trim() || undefined,
        description: form.description?.trim() || undefined,
        discountPrice:
          form.discountPrice === null || form.discountPrice === undefined
            ? null
            : Number(form.discountPrice),
        specs: form.specs ?? {},
      };

      if (editingId === null) {
        await createAdminProduct(payload);
        setNotice("محصول جدید با موفقیت ثبت شد.");
      } else {
        await updateAdminProduct(editingId, payload);
        setNotice("محصول با موفقیت ویرایش شد.");
      }

      setFormOpen(false);
      await loadProducts();
    } catch {
      setError("ذخیره محصول انجام نشد. تکراری نبودن SKU و slug و معتبر بودن شناسه برند و دسته‌بندی را بررسی کن.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `آیا از حذف محصول «${product.name}» مطمئن هستی؟`,
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await deleteAdminProduct(product.id);
      setNotice("محصول حذف شد.");
      await loadProducts();
    } catch {
      setError("حذف محصول انجام نشد.");
    }
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 p-4 text-slate-800 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/admin" className="text-sm text-blue-700 hover:underline">
              ← بازگشت به داشبورد
            </Link>
            <h1 className="mt-3 text-3xl font-black">مدیریت محصولات</h1>
            <p className="mt-2 text-sm text-slate-500">
              افزودن، ویرایش، جست‌وجو و مدیریت محصولات فروشگاه
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-xl bg-blue-700 px-5 py-3 font-bold text-white transition hover:bg-blue-800"
          >
            + افزودن محصول
          </button>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">کل محصولات دریافت‌شده</p>
            <p className="mt-2 text-3xl font-black">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">محصولات فعال</p>
            <p className="mt-2 text-3xl font-black text-emerald-600">
              {products.filter((product) => product.isActive).length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">محصولات غیرفعال</p>
            <p className="mt-2 text-3xl font-black text-rose-600">
              {products.filter((product) => !product.isActive).length}
            </p>
          </div>
        </section>

        {notice && (
          <div role="status" className="rounded-xl bg-emerald-50 p-4 text-emerald-800">
            {notice}
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-800">
            {error}
          </div>
        )}

        {formOpen && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black">
                {editingId === null ? "ثبت محصول جدید" : "ویرایش محصول"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50"
              >
                بستن
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-bold">نام محصول *</span>
                <input
                  required
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                  placeholder="مثلاً توپ فوتبال حرفه‌ای"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">Slug انگلیسی *</span>
                <input
                  required
                  dir="ltr"
                  value={form.slug}
                  onChange={(event) => updateField("slug", event.target.value)}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                  placeholder="professional-football"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">کد کالا (SKU) *</span>
                <input
                  required
                  dir="ltr"
                  value={form.sku}
                  onChange={(event) => updateField("sku", event.target.value)}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                  placeholder="BALL-001"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">قیمت به تومان *</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(event) => updateField("price", Number(event.target.value))}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">درصد تخفیف</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.discountPercent}
                  onChange={(event) =>
                    updateField("discountPercent", Number(event.target.value))
                  }
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">قیمت پس از تخفیف (اختیاری)</span>
                <input
                  type="number"
                  min="0"
                  value={form.discountPrice ?? ""}
                  onChange={(event) =>
                    updateField(
                      "discountPrice",
                      event.target.value === "" ? null : Number(event.target.value),
                    )
                  }
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">وزن به گرم</span>
                <input
                  type="number"
                  min="0"
                  value={form.weight}
                  onChange={(event) => updateField("weight", Number(event.target.value))}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">شناسه دسته‌بندی *</span>
                <input
                  required
                  value={form.categoryId}
                  onChange={(event) => updateField("categoryId", event.target.value)}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                  placeholder="شناسه Category از دیتابیس"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-bold">شناسه برند *</span>
                <input
                  required
                  value={form.brandId}
                  onChange={(event) => updateField("brandId", event.target.value)}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                  placeholder="شناسه Brand از دیتابیس"
                />
              </label>

              <label className="space-y-2 md:col-span-2">
                <span className="text-sm font-bold">توضیح کوتاه</span>
                <input
                  value={form.shortDescription ?? ""}
                  onChange={(event) =>
                    updateField("shortDescription", event.target.value)
                  }
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                />
              </label>

              <label className="space-y-2 md:col-span-2">
                <span className="text-sm font-bold">توضیحات کامل</span>
                <textarea
                  rows={4}
                  value={form.description ?? ""}
                  onChange={(event) => updateField("description", event.target.value)}
                  className="w-full rounded-xl border p-3 outline-none focus:border-blue-600"
                />
              </label>

              <div className="flex flex-wrap gap-6 md:col-span-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isNew}
                    onChange={(event) => updateField("isNew", event.target.checked)}
                  />
                  محصول جدید
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(event) =>
                      updateField("isBestSeller", event.target.checked)
                    }
                  />
                  پرفروش
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => updateField("isActive", event.target.checked)}
                  />
                  فعال در فروشگاه
                </label>
              </div>

              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {saving ? "در حال ذخیره..." : "ذخیره محصول"}
                </button>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border px-6 py-3 font-bold hover:bg-slate-50"
                >
                  انصراف
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b p-5">
            <label className="block">
              <span className="mb-2 block text-sm font-bold">جست‌وجوی محصول</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="نام، کد کالا، برند یا دسته‌بندی..."
                className="w-full rounded-xl border p-3 outline-none focus:border-blue-600 sm:max-w-lg"
              />
            </label>
          </div>

          {loading ? (
            <p className="p-10 text-center text-slate-500">در حال دریافت محصولات...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="p-10 text-center text-slate-500">
              محصولی پیدا نشد.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-right text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-4">محصول</th>
                    <th className="p-4">کد کالا</th>
                    <th className="p-4">برند</th>
                    <th className="p-4">قیمت</th>
                    <th className="p-4">وضعیت</th>
                    <th className="p-4">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="border-t hover:bg-slate-50">
                      <td className="p-4">
                        <p className="font-bold">{product.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{product.slug}</p>
                      </td>
                      <td dir="ltr" className="p-4 text-right">{product.sku}</td>
                      <td className="p-4">{product.brand?.name ?? "—"}</td>
                      <td className="p-4 font-bold">{money(product.price)}</td>
                      <td className="p-4">
                        <span
                          className={
                            product.isActive
                              ? "rounded-full bg-emerald-100 px-3 py-1 text-emerald-700"
                              : "rounded-full bg-slate-200 px-3 py-1 text-slate-600"
                          }
                        >
                          {product.isActive ? "فعال" : "غیرفعال"}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-blue-700 hover:bg-blue-50"
                          >
                            ویرایش
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(product)}
                            className="rounded-lg border border-rose-200 px-3 py-2 text-rose-700 hover:bg-rose-50"
                          >
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t p-4 text-sm text-slate-500">
            نمایش {filteredProducts.length} محصول از {products.length} محصول
          </div>
        </section>
      </div>
    </main>
  );
}
