import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";

import { usePortfolio } from "../../context/usePortfolio";

import {
  getAllAdminProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../../services/project.service";

import type { Project } from "../../types/project";
import type { ProjectPayload } from "../../services/project.service";

const emptyForm: ProjectPayload = {
  titleFa: "",
  titleEn: "",
  slug: "",
  category: "",
  descriptionFa: "",
  descriptionEn: "",

  // اطلاعات تکمیلی پروژه
  technologies: "",
  featuresFa: "",
  featuresEn: "",

  imageUrl: null,
  demoUrl: null,
  githubUrl: null,
  featured: false,
  isPublished: false,
  sortOrder: 0,
};

function AdminProjects() {
  const { isFa } = usePortfolio();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProjectPayload>(emptyForm);

  async function loadProjects() {
    try {
      setLoading(true);
      setError("");

      const data = await getAllAdminProjects();
      setProjects(data);
    } catch {
      setError(
        isFa
          ? "دریافت پروژه‌ها با خطا مواجه شد."
          : "Failed to load projects."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchProjects() {
      try {
        const data = await getAllAdminProjects();

        if (!cancelled) {
          setProjects(data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError(
            isFa
              ? "دریافت پروژه‌ها با خطا مواجه شد."
              : "Failed to load projects."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchProjects();

    return () => {
      cancelled = true;
    };
  }, [isFa]);

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditForm(project: Project) {
    setEditingId(project.id);

    setForm({
      titleFa: project.titleFa,
      titleEn: project.titleEn,
      slug: project.slug,
      category: project.category,
      descriptionFa: project.descriptionFa,
      descriptionEn: project.descriptionEn,

      // اطلاعات تکمیلی پروژه
      technologies: project.technologies ?? "",
      featuresFa: project.featuresFa ?? "",
      featuresEn: project.featuresEn ?? "",

      imageUrl: project.imageUrl,
      demoUrl: project.demoUrl,
      githubUrl: project.githubUrl,
      featured: project.featured,
      isPublished: project.isPublished,
      sortOrder: project.sortOrder,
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
      [name]: name === "sortOrder" ? Number(value) : value,
    }));
  }

  function handleCheckbox(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: checked,
    }));
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await updateProject(editingId, form);
      } else {
        await createProject(form);
      }

      closeForm();
      await loadProjects();
    } catch (error: unknown) {
  if (axios.isAxiosError(error)) {
    console.error("Project save error:", error.response?.data);
    console.error("HTTP status:", error.response?.status);
  } else {
    console.error("Unexpected error:", error);
  }

  setError(
    isFa
      ? "ذخیره پروژه با خطا مواجه شد. اطلاعات را بررسی کنید."
      : "Could not save project. Please check the information."
  );
}
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      isFa
        ? "آیا از حذف این پروژه مطمئن هستید؟"
        : "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteProject(id);
      await loadProjects();
    } catch {
      setError(
        isFa
          ? "حذف پروژه با خطا مواجه شد."
          : "Could not delete project."
      );
    }
  }

  return (
    <main
      className="portfolio dark-theme"
      dir={isFa ? "rtl" : "ltr"}
    >
      <section className="contact-section">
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
            <FolderKanban size={25} />
            <span>
              {isFa
                ? `${projects.length} پروژه ثبت شده`
                : `${projects.length} projects`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void loadProjects()}
          >
            <RefreshCw size={17} />
            {isFa ? "بروزرسانی" : "Refresh"}
          </button>

          <button
            type="button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            {isFa ? "افزودن پروژه" : "Add Project"}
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
                    ? "ویرایش پروژه"
                    : "Edit Project"
                  : isFa
                    ? "افزودن پروژه جدید"
                    : "Add New Project"}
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

              <label>
                {isFa ? "آدرس پروژه (Slug)" : "Project Slug"}
                <input
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="my-project"
                  required
                />
              </label>

              <label>
                {isFa ? "دسته‌بندی" : "Category"}
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "توضیحات فارسی" : "Persian Description"}
                <textarea
                  name="descriptionFa"
                  value={form.descriptionFa}
                  onChange={handleChange}
                  rows={4}
                  required
                />
              </label>

              <label className="full-width">
                {isFa ? "توضیحات انگلیسی" : "English Description"}
                <textarea
                  name="descriptionEn"
                  value={form.descriptionEn}
                  onChange={handleChange}
                  rows={4}
                  required
                />
              </label>

              {/* فناوری‌های استفاده‌شده */}
              <label className="full-width">
                {isFa
                  ? "فناوری‌های استفاده‌شده"
                  : "Technologies Used"}

                <input
                  name="technologies"
                  value={form.technologies}
                  onChange={handleChange}
                  placeholder="React, TypeScript, Node.js, Prisma"
                />

                <small>
                  {isFa
                    ? "فناوری‌ها را با کاما (,) از هم جدا کن."
                    : "Separate technologies with commas (,)."}
                </small>
              </label>

              {/* امکانات فارسی */}
              <label className="full-width">
                {isFa
                  ? "امکانات پروژه (فارسی)"
                  : "Project Features (Persian)"}

                <textarea
                  name="featuresFa"
                  value={form.featuresFa ?? ""}
                  onChange={handleChange}
                  rows={5}
                  placeholder={"طراحی واکنش‌گرا\nپنل مدیریت\nسیستم ورود کاربران"}
                />

                <small>
                  {isFa
                    ? "هر امکان را در یک خط جداگانه بنویس."
                    : "Write each feature on a separate line."}
                </small>
              </label>

              {/* امکانات انگلیسی */}
              <label className="full-width">
                {isFa
                  ? "امکانات پروژه (انگلیسی)"
                  : "Project Features (English)"}

                <textarea
                  name="featuresEn"
                  value={form.featuresEn ?? ""}
                  onChange={handleChange}
                  rows={5}
                  placeholder={"Responsive Design\nAdmin Dashboard\nUser Authentication"}
                />

                <small>
                  {isFa
                    ? "هر امکان را در یک خط جداگانه بنویس."
                    : "Write each feature on a separate line."}
                </small>
              </label>

              <label>
                {isFa ? "آدرس تصویر" : "Image URL"}
                <input
                  name="imageUrl"
                  value={form.imageUrl ?? ""}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </label>

              <label>
                {isFa ? "لینک دمو" : "Demo URL"}
                <input
                  name="demoUrl"
                  value={form.demoUrl ?? ""}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </label>

              <label>
                {isFa ? "لینک گیت‌هاب" : "GitHub URL"}
                <input
                  name="githubUrl"
                  value={form.githubUrl ?? ""}
                  onChange={handleChange}
                  placeholder="https://github.com/..."
                />
              </label>

              <label>
                {isFa ? "ترتیب نمایش" : "Sort Order"}
                <input
                  type="number"
                  name="sortOrder"
                  min="0"
                  value={form.sortOrder}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div className="admin-project-options">
              <label>
                <input
                  type="checkbox"
                  name="featured"
                  checked={form.featured}
                  onChange={handleCheckbox}
                />
                {isFa ? "پروژه ویژه" : "Featured Project"}
              </label>

              <label>
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={handleCheckbox}
                />
                {isFa ? "انتشار پروژه" : "Publish Project"}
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
                  ? "ذخیره پروژه"
                  : "Save Project"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="admin-project-message">
            {isFa
              ? "در حال دریافت پروژه‌ها..."
              : "Loading projects..."}
          </p>
        ) : projects.length === 0 ? (
          <div className="admin-project-empty">
            <FolderKanban size={42} />

            <h3>
              {isFa
                ? "هنوز پروژه‌ای ثبت نشده است"
                : "No projects yet"}
            </h3>

            <p>
              {isFa
                ? "برای شروع، اولین پروژه خود را اضافه کنید."
                : "Add your first project to get started."}
            </p>
          </div>
        ) : (
          <div className="admin-project-list">
            {projects.map((project) => (
              <article
                className="admin-project-item"
                key={project.id}
              >
                <div>
                  <h3>
                    {isFa ? project.titleFa : project.titleEn}
                  </h3>

                  <p>{project.category}</p>

                  <span>
                    {project.isPublished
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
                    onClick={() => openEditForm(project)}
                    aria-label="Edit project"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(project.id)}
                    aria-label="Delete project"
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

export default AdminProjects;
