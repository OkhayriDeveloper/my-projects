
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wrench,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";

import { usePortfolio } from "../../context/usePortfolio";

import {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from "../../services/skill.service";

import type { Skill } from "../../types/skill";
import type { SkillPayload } from "../../services/skill.service";

const emptyForm: SkillPayload = {
  name: "",
  category: "",
  level: 0,
  icon: "",
  descriptionFa: "",
  descriptionEn: "",
  sortOrder: 0,
};

function AdminSkills() {
  const { isFa } = usePortfolio();
  const navigate = useNavigate();

  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<SkillPayload>({ ...emptyForm });

  // دریافت و مرتب‌سازی مهارت‌ها
  const loadSkills = useCallback(async () => {
    try {
      const data = await getSkills();

      const sortedSkills = [...data].sort(
        (a, b) => a.sortOrder - b.sortOrder
      );

      setSkills(sortedSkills);
      setError("");
    } catch (err) {
      console.error("LOAD SKILLS ERROR:", err);

      setError(
        isFa
          ? "دریافت مهارت‌ها با خطا مواجه شد."
          : "Failed to load skills."
      );
    } finally {
      setLoading(false);
    }
  }, [isFa]);

  // دریافت اولیه مهارت‌ها
  useEffect(() => {
  let isMounted = true;

  async function fetchSkills() {
    try {
      const data = await getSkills();

      if (!isMounted) return;

      const sortedSkills = [...data].sort(
        (a, b) => a.sortOrder - b.sortOrder
      );

      setSkills(sortedSkills);
      setError("");
    } catch (err) {
      if (!isMounted) return;

      console.error("LOAD SKILLS ERROR:", err);

      setError(
        isFa
          ? "دریافت مهارت‌ها با خطا مواجه شد."
          : "Failed to load skills."
      );
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }

  void fetchSkills();

  return () => {
    isMounted = false;
  };
}, [isFa]);
  // باز کردن فرم افزودن
  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setFormOpen(true);
  }

  // باز کردن فرم ویرایش
  function openEditForm(skill: Skill) {
    setEditingId(skill.id);

    setForm({
      name: skill.name,
      category: skill.category,
      level: skill.level,
      icon: skill.icon,
      descriptionFa: skill.descriptionFa,
      descriptionEn: skill.descriptionEn,
      sortOrder: skill.sortOrder,
    });

    setError("");
    setFormOpen(true);
  }

  // بستن فرم
  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  }

  // مدیریت تغییر فیلدها
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "level" || name === "sortOrder"
          ? Number(value)
          : value,
    }));
  }

  // اعتبارسنجی و ثبت مهارت
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    if (
      !Number.isInteger(form.level) ||
      form.level < 0 ||
      form.level > 100 ||
      !Number.isInteger(form.sortOrder) ||
      form.sortOrder < 0
    ) {
      setError(
        isFa
          ? "سطح مهارت باید عدد صحیح بین ۰ تا ۱۰۰ و ترتیب نمایش عدد صحیح نامنفی باشد."
          : "Skill level must be an integer from 0 to 100, and sort order must be a non-negative integer."
      );
      return;
    }

    const textValues = [
      form.name,
      form.category,
      form.icon ?? "",
      form.descriptionFa ?? "",
      form.descriptionEn ?? "",
    ];

    if (
      textValues.some(
        (value) => typeof value !== "string" || value.length > 10000
      ) ||
      !form.name.trim() ||
      !form.category.trim()
    ) {
      setError(
        isFa
          ? "نام، دسته‌بندی یا توضیحات مهارت معتبر نیست."
          : "Skill name, category, or descriptions are invalid."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload: SkillPayload = {
        ...form,
        name: form.name.trim(),
        category: form.category.trim(),
        icon: form.icon?.trim() || null,
        descriptionFa: form.descriptionFa?.trim() || null,
        descriptionEn: form.descriptionEn?.trim() || null,
      };

      if (editingId !== null) {
        await updateSkill(editingId, payload);
      } else {
        await createSkill(payload);
      }

      closeForm();
      await loadSkills();
    } catch (err) {
      console.error("SAVE SKILL ERROR:", err);

      setError(
        isFa
          ? "ذخیره مهارت با خطا مواجه شد. اطلاعات را بررسی کنید."
          : "Could not save skill. Please check the information."
      );
    } finally {
      setSaving(false);
    }
  }

  // حذف مهارت
  async function handleDelete(id: number) {
    if (saving) return;

    const confirmed = window.confirm(
      isFa
        ? "آیا از حذف این مهارت مطمئن هستید؟"
        : "Are you sure you want to delete this skill?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");

      await deleteSkill(id);
      await loadSkills();
    } catch (err) {
      console.error("DELETE SKILL ERROR:", err);

      setError(
        isFa
          ? "حذف مهارت با خطا مواجه شد."
          : "Could not delete skill."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="portfolio dark-theme" dir={isFa ? "rtl" : "ltr"}>
      <section className="contact-section">
        <div className="section-heading">
          <span>SKILL MANAGEMENT</span>

          <h2>{isFa ? "مدیریت مهارت‌ها" : "Manage Skills"}</h2>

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
            <Wrench size={25} />

            <span>
              {isFa
                ? `${skills.length} مهارت ثبت شده`
                : `${skills.length} skills`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void loadSkills()}
            disabled={saving}
          >
            <RefreshCw size={17} />
            {isFa ? "بروزرسانی" : "Refresh"}
          </button>

          <button
            type="button"
            onClick={openAddForm}
            disabled={saving}
          >
            <Plus size={18} />
            {isFa ? "افزودن مهارت" : "Add Skill"}
          </button>
        </div>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        {formOpen && (
          <form className="admin-project-form" onSubmit={handleSubmit}>
            <div className="admin-project-form-heading">
              <h3>
                {editingId !== null
                  ? isFa
                    ? "ویرایش مهارت"
                    : "Edit Skill"
                  : isFa
                    ? "افزودن مهارت جدید"
                    : "Add New Skill"}
              </h3>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-project-form-grid">
              <label>
                {isFa ? "نام مهارت" : "Skill Name"}

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="React"
                  required
                />
              </label>

              <label>
                {isFa ? "دسته‌بندی" : "Category"}

                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder={isFa ? "فرانت‌اند" : "Frontend"}
                  required
                />
              </label>

              <label>
                {isFa ? "سطح مهارت (۰ تا ۱۰۰)" : "Skill Level (0-100)"}

                <input
                  type="number"
                  name="level"
                  min="0"
                  max="100"
                  step="1"
                  value={form.level}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                {isFa ? "نام آیکون (اختیاری)" : "Icon Name (Optional)"}

                <input
                  name="icon"
                  value={form.icon ?? ""}
                  onChange={handleChange}
                  placeholder="Code2"
                />
              </label>

              <label>
                {isFa ? "ترتیب نمایش" : "Sort Order"}

                <input
                  type="number"
                  name="sortOrder"
                  min="0"
                  step="1"
                  value={form.sortOrder}
                  onChange={handleChange}
                />
              </label>

              <label className="full-width">
                {isFa ? "توضیحات فارسی" : "Persian Description"}

                <textarea
                  name="descriptionFa"
                  value={form.descriptionFa ?? ""}
                  onChange={handleChange}
                  rows={3}
                />
              </label>

              <label className="full-width">
                {isFa ? "توضیحات انگلیسی" : "English Description"}

                <textarea
                  name="descriptionEn"
                  value={form.descriptionEn ?? ""}
                  onChange={handleChange}
                  rows={3}
                />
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
                  ? "ذخیره مهارت"
                  : "Save Skill"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="admin-project-message">
            {isFa ? "در حال دریافت مهارت‌ها..." : "Loading skills..."}
          </p>
        ) : skills.length === 0 ? (
          <div className="admin-project-empty">
            <Wrench size={42} />

            <h3>
              {isFa
                ? "هنوز مهارتی ثبت نشده است"
                : "No skills yet"}
            </h3>

            <p>
              {isFa
                ? "برای شروع، اولین مهارت خود را اضافه کنید."
                : "Add your first skill to get started."}
            </p>
          </div>
        ) : (
          <div className="admin-project-list">
            {skills.map((skill) => (
              <article className="admin-project-item" key={skill.id}>
                <div>
                  <h3>{skill.name}</h3>

                  <p>
                    {skill.category} — {skill.level}%
                  </p>

                  <span>
                    {isFa
                      ? `ترتیب نمایش: ${skill.sortOrder}`
                      : `Order: ${skill.sortOrder}`}
                  </span>
                </div>

                <div className="admin-project-actions">
                  <button
                    type="button"
                    onClick={() => openEditForm(skill)}
                    aria-label="Edit skill"
                    disabled={saving}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(skill.id)}
                    aria-label="Delete skill"
                    disabled={saving}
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

export default AdminSkills;
