
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";

import { usePortfolio } from "../../context/usePortfolio";

import {
  getAllAdminArticles,
  createArticle,
  updateArticle,
  deleteArticle,
} from "../../services/article.service";

import type { Article } from "../../types/article";
import type { ArticlePayload } from "../../services/article.service";

const emptyForm: ArticlePayload = {
  titleFa: "",
  titleEn: "",
  slug: "",
  excerptFa: "",
  excerptEn: "",
  contentFa: "",
  contentEn: "",
  coverImage: null,
  isPublished: false,
};

function AdminArticles() {
  const { isFa } = usePortfolio();
  const navigate = useNavigate();

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ArticlePayload>({ ...emptyForm });

  async function loadArticles() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllAdminArticles();
     setArticles(data);
    } catch {
      setError(
        isFa
          ? "دریافت مقالات با خطا مواجه شد."
          : "Failed to load articles."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchArticles() {
      try {
        const data = await getAllAdminArticles();

        if (!cancelled) {
          setArticles(data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            isFa
              ? "دریافت مقالات با خطا مواجه شد."
              : "Failed to load articles."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchArticles();

    return () => {
      cancelled = true;
    };
  }, [isFa]);

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditForm(article: Article) {
    setEditingId(article.id);

    setForm({
      titleFa: article.titleFa,
      titleEn: article.titleEn,
      slug: article.slug,
      excerptFa: article.excerptFa,
      excerptEn: article.excerptEn,
      contentFa: article.contentFa,
      contentEn: article.contentEn,
      coverImage: article.coverImage,
      isPublished: article.isPublished,
    });

    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleCheckbox(e: React.ChangeEvent<HTMLInputElement>) {
    const { checked } = e.target;

    setForm((previous) => ({
      ...previous,
      isPublished: checked,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const coverImage = form.coverImage?.trim() || "";

if (
  coverImage &&
  !(
    coverImage.startsWith("/uploads/") &&
    !coverImage.includes("..") &&
    /^[a-zA-Z0-9._/-]+$/.test(coverImage.slice("/uploads/".length))
  ) &&
  !/^https:\/\/[^/\s]+(?:\/.*)?$/i.test(coverImage)
) {
  setError(
    isFa
      ? "آدرس تصویر باید یک مسیر معتبر یا لینک HTTPS باشد."
      : "Image URL must be a valid local path or HTTPS link."
  );
  return;
}

    try {
      setSaving(true);
      setError("");

      const payload: ArticlePayload = {
        ...form,
        titleFa: form.titleFa.trim(),
        titleEn: form.titleEn.trim(),
        slug: form.slug.trim(),
        excerptFa: form.excerptFa.trim(),
        excerptEn: form.excerptEn.trim(),
        contentFa: form.contentFa.trim(),
        contentEn: form.contentEn.trim(),
        coverImage: form.coverImage?.trim() || null,
      };

      if (editingId !== null) {
        await updateArticle(editingId, payload);
      } else {
        await createArticle(payload);
      }

      closeForm();
      await loadArticles();
    } catch {
      setError(
        isFa
          ? "ذخیره مقاله با خطا مواجه شد. اطلاعات را بررسی کنید."
          : "Could not save article. Please check the information."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      isFa
        ? "آیا از حذف این مقاله مطمئن هستید؟"
        : "Are you sure you want to delete this article?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteArticle(id);
      await loadArticles();
    } catch {
      setError(
        isFa
          ? "حذف مقاله با خطا مواجه شد."
          : "Could not delete article."
      );
    }
  }

  return (
    <main
      className="portfolio dark-theme"
      dir={isFa ? "rtl" : "ltr"}
    >
      <section className="contact-section">
        <div className="section-heading">
          <span>ARTICLE MANAGEMENT</span>

          <h2>
            {isFa ? "مدیریت مقالات" : "Manage Articles"}
          </h2>

          <div className="heading-line" />
        </div>
        <div className="admin-back-wrapper">
          <button
            type="button"
            className="admin-back-button"
            onClick={() => navigate("/admin")}
          >
            {isFa ? "بازگشت به پنل مدیریت" : "Back to Dashboard"}
          </button>
        </div>
        <div className="admin-project-toolbar">
          <div>
            <FileText size={25} />

            <span>
              {isFa
                ? `${articles.length} مقاله ثبت شده`
                : `${articles.length} articles`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void loadArticles()}
          >
            <RefreshCw size={17} />
            {isFa ? "بروزرسانی" : "Refresh"}
          </button>

          <button type="button" onClick={openAddForm}>
            <Plus size={18} />
            {isFa ? "افزودن مقاله" : "Add Article"}
          </button>
        </div>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        {formOpen && (
          <form
            className="admin-project-form"
            onSubmit={handleSubmit}
          >
            <div className="admin-project-form-heading">
              <h3>
                {editingId !== null
                  ? isFa
                    ? "ویرایش مقاله"
                    : "Edit Article"
                  : isFa
                    ? "افزودن مقاله جدید"
                    : "Add New Article"}
              </h3>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-project-form-grid">
              <label>
                {isFa ? "عنوان فارسی" : "Persian Title"}

                <input
                  name="titleFa"
                  value={form.titleFa}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                {isFa ? "عنوان انگلیسی" : "English Title"}

                <input
                  name="titleEn"
                  value={form.titleEn}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "آدرس مقاله (Slug)" : "Article Slug"}

                <input
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="my-first-article"
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "خلاصه فارسی" : "Persian Excerpt"}

                <textarea
                  name="excerptFa"
                  value={form.excerptFa}
                  onChange={handleChange}
                  rows={3}
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "خلاصه انگلیسی" : "English Excerpt"}

                <textarea
                  name="excerptEn"
                  value={form.excerptEn}
                  onChange={handleChange}
                  rows={3}
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "متن کامل فارسی" : "Full Persian Content"}

                <textarea
                  name="contentFa"
                  value={form.contentFa}
                  onChange={handleChange}
                  rows={10}
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "متن کامل انگلیسی" : "Full English Content"}

                <textarea
                  name="contentEn"
                  value={form.contentEn}
                  onChange={handleChange}
                  rows={10}
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "آدرس تصویر جلد" : "Cover Image URL"}

                <input
                  name="coverImage"
                  value={form.coverImage ?? ""}
                  onChange={handleChange}
                  placeholder="/images/article-cover.jpg"
                />
              </label>
            </div>

            <div className="admin-project-options">
              <label>
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={handleCheckbox}
                />

                {isFa ? "انتشار مقاله" : "Publish Article"}
              </label>
            </div>

            <button
              className="admin-project-save"
              type="submit"
              disabled={saving}
            >
              <Save size={18} />

              {saving
                ? isFa
                  ? "در حال ذخیره..."
                  : "Saving..."
                : isFa
                  ? "ذخیره مقاله"
                  : "Save Article"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="admin-project-message">
            {isFa
              ? "در حال دریافت مقالات..."
              : "Loading articles..."}
          </p>
        ) : articles.length === 0 ? (
          <div className="admin-project-empty">
            <FileText size={42} />

            <h3>
              {isFa
                ? "هنوز مقاله‌ای ثبت نشده است"
                : "No articles yet"}
            </h3>

            <p>
              {isFa
                ? "برای شروع، اولین مقاله خود را اضافه کنید."
                : "Add your first article to get started."}
            </p>
          </div>
        ) : (
          <div className="admin-project-list">
            {articles.map((article) => (
              <article
                className="admin-project-item"
                key={article.id}
              >
                <div>
                  <h3>
                    {isFa ? article.titleFa : article.titleEn}
                  </h3>

                  <p>{article.slug}</p>

                  <span>
                    {article.isPublished
                      ? isFa
                        ? "منتشرشده"
                        : "Published"
                      : isFa
                        ? "پیش‌نویس"
                        : "Draft"}
                  </span>
                </div>

                <div className="admin-project-actions">
                  <button
                    type="button"
                    onClick={() => openEditForm(article)}
                    aria-label="Edit article"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(article.id)}
                    aria-label="Delete article"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminArticles;
