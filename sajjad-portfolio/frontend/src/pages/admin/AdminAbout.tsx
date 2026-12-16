import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Save,
  LoaderCircle,
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import { usePortfolio } from "../../context/usePortfolio";

import {
  getProfile,
  updateProfile,
} from "../../services/profile.service";

import {
  getAboutItems,
  createAboutItem,
  updateAboutItem,
  deleteAboutItem,
} from "../../services/about.service";

import type { Profile } from "../../types/profile";
import type { AboutItem } from "../../types/about";

interface AboutFormData {
  titleFa: string;
  titleEn: string;
  bioFa: string;
  bioEn: string;
  aboutLabelFa: string;
  aboutLabelEn: string;
  aboutItem1Fa: string;
  aboutItem1En: string;
  aboutItem2Fa: string;
  aboutItem2En: string;
  aboutItem3Fa: string;
  aboutItem3En: string;
  aboutTaglineFa: string;
  aboutTaglineEn: string;
  aboutButtonFa: string;
  aboutButtonEn: string;
  moreAboutTitleFa: string;
  moreAboutTitleEn: string;
  moreAboutIntroFa: string;
  moreAboutIntroEn: string;
  moreAboutContentFa: string;
  moreAboutContentEn: string;
}

interface ItemFormData {
  titleFa: string;
  titleEn: string;
  sortOrder: number;
}

const emptyForm: AboutFormData = {
  titleFa: "",
  titleEn: "",
  bioFa: "",
  bioEn: "",
  aboutLabelFa: "مسیر من در دنیای فناوری",
  aboutLabelEn: "MY JOURNEY",
  aboutItem1Fa: "طراحی وب مدرن",
  aboutItem1En: "Modern Web Design",
  aboutItem2Fa: "توسعه نرم‌افزار",
  aboutItem2En: "Software Development",
  aboutItem3Fa: "یادگیری مستمر",
  aboutItem3En: "Continuous Learning",
  aboutTaglineFa: "طراحی · توسعه · خلاقیت",
  aboutTaglineEn: "DESIGN · DEVELOP · CREATE",
  aboutButtonFa: "بیشتر بخوانید",
  aboutButtonEn: "Read More",
  moreAboutTitleFa: "درباره من",
  moreAboutTitleEn: "About Me",
  moreAboutIntroFa: "",
  moreAboutIntroEn: "",
  moreAboutContentFa: "",
  moreAboutContentEn: "",
};

const emptyItemForm: ItemFormData = {
  titleFa: "",
  titleEn: "",
  sortOrder: 0,
};

function AdminAbout() {
  const { isFa } = usePortfolio();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [formData, setFormData] = useState<AboutFormData>(emptyForm);
  const [activeAboutSection, setActiveAboutSection] = useState<
    "main" | "details"
  >("main");

  const [items, setItems] = useState<AboutItem[]>([]);
  const [itemForm, setItemForm] =
    useState<ItemFormData>(emptyItemForm);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [itemSaving, setItemSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [itemError, setItemError] = useState("");
  const [itemSuccess, setItemSuccess] = useState("");

  async function loadItems() {
    const data = await getAboutItems();
    setItems(data);
  }

  useEffect(() => {
    async function loadAbout() {
      try {
        setLoading(true);
        setError("");

        const [profileData, itemsData] = await Promise.all([
          getProfile(),
          getAboutItems(),
        ]);

        setProfile(profileData);
        setItems(itemsData);

        if (profileData) {
          setFormData({
            titleFa: profileData.titleFa,
            titleEn: profileData.titleEn,
            bioFa: profileData.bioFa,
            bioEn: profileData.bioEn,
            aboutLabelFa: profileData.aboutLabelFa,
            aboutLabelEn: profileData.aboutLabelEn,
            aboutItem1Fa: profileData.aboutItem1Fa,
            aboutItem1En: profileData.aboutItem1En,
            aboutItem2Fa: profileData.aboutItem2Fa,
            aboutItem2En: profileData.aboutItem2En,
            aboutItem3Fa: profileData.aboutItem3Fa,
            aboutItem3En: profileData.aboutItem3En,
            aboutTaglineFa: profileData.aboutTaglineFa,
            aboutTaglineEn: profileData.aboutTaglineEn,
            aboutButtonFa: profileData.aboutButtonFa,
            aboutButtonEn: profileData.aboutButtonEn,
            moreAboutTitleFa: profileData.moreAboutTitleFa,
            moreAboutTitleEn: profileData.moreAboutTitleEn,
            moreAboutIntroFa: profileData.moreAboutIntroFa,
            moreAboutIntroEn: profileData.moreAboutIntroEn,
            moreAboutContentFa: profileData.moreAboutContentFa,
            moreAboutContentEn: profileData.moreAboutContentEn,
          });
        }
      } catch (err) {
        console.error("LOAD ABOUT ERROR:", err);
        setError(
          isFa
            ? "دریافت اطلاعات با خطا مواجه شد."
            : "Failed to load information."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadAbout();
  }, [isFa]);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const textValues = Object.values(formData);

if (
  textValues.some(
    (value) => typeof value !== "string" || value.length > 10000
  ) ||
  !formData.titleFa.trim() ||
  !formData.titleEn.trim()
) {
  setError(
    isFa
      ? "اطلاعات بخش درباره من نامعتبر است یا طول یکی از فیلدها بیش از حد مجاز است."
      : "About information is invalid or one of the fields exceeds the allowed length."
  );
  return;
}

    if (!profile) {
      setError(
        isFa
          ? "ابتدا اطلاعات پروفایل سایت را ثبت کنید."
          : "Please create the site profile first."
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const updatedProfile = await updateProfile({
        nameFa: profile.nameFa,
        nameEn: profile.nameEn,
        titleFa: formData.titleFa,
        titleEn: formData.titleEn,
        bioFa: formData.bioFa,
        bioEn: formData.bioEn,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        github: profile.github,
        linkedin: profile.linkedin,
        instagram: profile.instagram,
        aboutLabelFa: formData.aboutLabelFa,
        aboutLabelEn: formData.aboutLabelEn,
        aboutItem1Fa: formData.aboutItem1Fa,
        aboutItem1En: formData.aboutItem1En,
        aboutItem2Fa: formData.aboutItem2Fa,
        aboutItem2En: formData.aboutItem2En,
        aboutItem3Fa: formData.aboutItem3Fa,
        aboutItem3En: formData.aboutItem3En,
        aboutTaglineFa: formData.aboutTaglineFa,
        aboutTaglineEn: formData.aboutTaglineEn,
        aboutButtonFa: formData.aboutButtonFa,
        aboutButtonEn: formData.aboutButtonEn,
        moreAboutTitleFa: formData.moreAboutTitleFa,
        moreAboutTitleEn: formData.moreAboutTitleEn,
        moreAboutIntroFa: formData.moreAboutIntroFa,
        moreAboutIntroEn: formData.moreAboutIntroEn,
        moreAboutContentFa: formData.moreAboutContentFa,
        moreAboutContentEn: formData.moreAboutContentEn,
      });

      setProfile(updatedProfile);

      setSuccess(
        isFa
          ? "اطلاعات بخش درباره من ذخیره شد."
          : "About information saved successfully."
      );
    } catch (err) {
      console.error("UPDATE ABOUT ERROR:", err);
      setError(
        isFa
          ? "ذخیره اطلاعات انجام نشد."
          : "Failed to save information."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleItemChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setItemForm((previous) => ({
      ...previous,
      [name]: name === "sortOrder" ? Number(value) : value,
    }));

    setItemError("");
    setItemSuccess("");
  }

  function resetItemForm() {
    setItemForm(emptyItemForm);
    setEditingId(null);
    setItemError("");
    setItemSuccess("");
  }

  function startEditing(item: AboutItem) {
    setEditingId(item.id);

    setItemForm({
      titleFa: item.titleFa,
      titleEn: item.titleEn,
      sortOrder: item.sortOrder,
    });

    setItemError("");
    setItemSuccess("");
  }

  async function handleItemSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (
  !itemForm.titleFa.trim() ||
  !itemForm.titleEn.trim() ||
  itemForm.titleFa.length > 200 ||
  itemForm.titleEn.length > 200 ||
  !Number.isInteger(itemForm.sortOrder) ||
  itemForm.sortOrder < 0
) {
  setItemError(
    isFa
      ? "عنوان‌ها باید حداکثر ۲۰۰ کاراکتر باشند و ترتیب نمایش عدد صحیح نامنفی باشد."
      : "Titles must be at most 200 characters, and display order must be a non-negative integer."
  );
  return;
}

    if (!itemForm.titleFa.trim() || !itemForm.titleEn.trim()) {
      setItemError(
        isFa
          ? "عنوان فارسی و انگلیسی الزامی هستند."
          : "Both Persian and English titles are required."
      );
      return;
    }

    setItemSaving(true);
    setItemError("");
    setItemSuccess("");

    try {
      const payload = {
        titleFa: itemForm.titleFa.trim(),
        titleEn: itemForm.titleEn.trim(),
        sortOrder: itemForm.sortOrder,
      };

      if (editingId !== null) {
        await updateAboutItem(editingId, payload);

        setItemSuccess(
          isFa ? "آیتم ویرایش شد." : "Item updated successfully."
        );
      } else {
        await createAboutItem(payload);

        setItemSuccess(
          isFa ? "آیتم جدید اضافه شد." : "New item added successfully."
        );
      }

      await loadItems();
      resetItemForm();
    } catch (err) {
      console.error("SAVE ABOUT ITEM ERROR:", err);

      setItemError(
        isFa
          ? "ذخیره آیتم انجام نشد."
          : "Failed to save item."
      );
    } finally {
      setItemSaving(false);
    }
  }

  async function handleDeleteItem(id: number) {
    if (!Number.isInteger(id) || id <= 0) {
  setItemError(
    isFa ? "شناسه آیتم نامعتبر است." : "Invalid item ID."
  );
  return;
}
    const confirmed = window.confirm(
      isFa
        ? "آیا از حذف این آیتم مطمئن هستید؟"
        : "Are you sure you want to delete this item?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setItemError("");
    setItemSuccess("");

    try {
      await deleteAboutItem(id);

      await loadItems();

      if (editingId === id) {
        resetItemForm();
      }

      setItemSuccess(
        isFa ? "آیتم حذف شد." : "Item deleted successfully."
      );
    } catch (err) {
      console.error("DELETE ABOUT ITEM ERROR:", err);

      setItemError(
        isFa
          ? "حذف آیتم انجام نشد."
          : "Failed to delete item."
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <main className="portfolio dark-theme" dir={isFa ? "rtl" : "ltr"}>
        <section className="contact-section">
          <div className="about-content">
            <LoaderCircle className="animate-spin" size={35} />
            <p>
              {isFa ? "در حال دریافت اطلاعات..." : "Loading information..."}
            </p>
          </div>
        </section>
      </main>
    );
  }

  const inputField = (
    id: keyof AboutFormData,
    label: string,
    english = false,
    multiline = false,
    required = true
  ) => (
    <>
      <label htmlFor={id}>{label}</label>

      {multiline ? (
        <textarea
          id={id}
          name={id}
          value={formData[id]}
          onChange={handleChange}
          rows={5}
          dir={english ? "ltr" : "rtl"}
          required={required}
        />
      ) : (
        <input
          id={id}
          name={id}
          value={formData[id]}
          onChange={handleChange}
          dir={english ? "ltr" : "rtl"}
          required={required}
        />
      )}
    </>
  );

  return (
    <main className="portfolio dark-theme" dir={isFa ? "rtl" : "ltr"}>
      <section className="contact-section">
        <div className="section-heading">
          <span>ABOUT SECTION MANAGEMENT</span>

          <h2>
            {isFa ? "مدیریت بخش درباره من" : "About Section Management"}
          </h2>

          <div className="heading-line"></div>
        </div>

        <div className="admin-back-wrapper">
          <button
            type="button"
            className="admin-back-button"
            onClick={() => navigate("/admin")}
          >
            <ArrowRight size={17} />
            {isFa ? "بازگشت به پنل مدیریت" : "Back to Dashboard"}
          </button>
        </div>

        <div className="admin-dashboard">
          <div className="admin-welcome">
            <div>
              <h3>
                {isFa ? "محتوای بخش درباره من" : "About Section Content"}
              </h3>

              <p>
                {isFa
                  ? "عنوان، توضیحات و متن‌های نمایشی را ویرایش کنید."
                  : "Edit the title, description and displayed content."}
              </p>
            </div>

            <BookOpen size={30} />
          </div>

          <div className="about-admin-tabs">
            <button
              type="button"
              className={activeAboutSection === "main" ? "active" : ""}
              onClick={() => setActiveAboutSection("main")}
            >
              {isFa ? "درباره من" : "About Me"}
            </button>

            <button
              type="button"
              className={activeAboutSection === "details" ? "active" : ""}
              onClick={() => setActiveAboutSection("details")}
            >
              {isFa ? "جزئیات بیشتر" : "More Details"}
            </button>
          </div>

          <form
            className="contact-form admin-profile-form"
            onSubmit={handleSubmit}
          >
            {activeAboutSection === "main" && (
              <>
                <div className="admin-profile-group">
                  <h3>اطلاعات فارسی</h3>

                  {inputField("titleFa", "عنوان اصلی درباره من")}
                  {inputField("bioFa", "توضیحات درباره من", false, true)}
                  {inputField("aboutLabelFa", "عنوان کوچک بخش")}
                  {inputField("aboutItem1Fa", "عنوان قدیمی اول")}
                  {inputField("aboutItem2Fa", "عنوان قدیمی دوم")}
                  {inputField("aboutItem3Fa", "عنوان قدیمی سوم")}
                  {inputField("aboutTaglineFa", "نوشته تزئینی داخل کادر")}
                  {inputField("aboutButtonFa", "متن دکمه")}
                </div>

                <div className="admin-profile-group">
                  <h3>English Information</h3>

                  {inputField("titleEn", "Main About Title", true)}
                  {inputField("bioEn", "About Description", true, true)}
                  {inputField("aboutLabelEn", "Section Label", true)}
                  {inputField("aboutItem1En", "Old First Item", true)}
                  {inputField("aboutItem2En", "Old Second Item", true)}
                  {inputField("aboutItem3En", "Old Third Item", true)}
                  {inputField("aboutTaglineEn", "Decorative Tagline", true)}
                  {inputField("aboutButtonEn", "Button Text", true)}
                </div>
              </>
            )}

            {activeAboutSection === "details" && (
              <div className="admin-profile-group">
                <h3>صفحه بیشتر درباره من</h3>

                {inputField("moreAboutTitleFa", "عنوان صفحه (فارسی)")}
                {inputField("moreAboutIntroFa", "مقدمه (فارسی)", false, true, false)}
                {inputField("moreAboutContentFa", "متن کامل (فارسی)", false, true, false)}

                <hr />

                <h3>More About Page</h3>

                {inputField("moreAboutTitleEn", "Page Title (English)", true)}
                {inputField("moreAboutIntroEn", "Introduction (English)", true, true, false)}
                {inputField("moreAboutContentEn", "Full Content (English)", true, true, false)}
              </div>
            )}

            {error && <p className="admin-error" role="alert">{error}</p>}
            {success && <p className="admin-success" role="status">{success}</p>}

            <button type="submit" disabled={saving || !profile}>
              {saving ? (
                <LoaderCircle className="animate-spin" size={19} />
              ) : (
                <Save size={19} />
              )}

              {saving
                ? isFa ? "در حال ذخیره..." : "Saving..."
                : activeAboutSection === "main"
                  ? isFa ? "ذخیره اطلاعات درباره من" : "Save About Information"
                  : isFa ? "ذخیره جزئیات بیشتر" : "Save More Details"}
            </button>
          </form>

          {activeAboutSection === "main" && (
            <>
              <div className="admin-welcome" style={{ marginTop: "40px" }}>
                <div>
                  <h3>
                    {isFa ? "مدیریت آیتم‌های درباره من" : "Manage About Items"}
                  </h3>

                  <p>
                    {isFa
                      ? "آیتم‌های دلخواه خود را اضافه، ویرایش یا حذف کنید."
                      : "Add, edit or delete your About items."}
                  </p>
                </div>

                <BookOpen size={30} />
              </div>

              <form
                className="contact-form admin-profile-form"
                onSubmit={handleItemSubmit}
              >
                <div className="admin-profile-group">
                  <h3>
                    {editingId !== null
                      ? isFa ? "ویرایش آیتم" : "Edit Item"
                      : isFa ? "افزودن آیتم جدید" : "Add New Item"}
                  </h3>

                  <label htmlFor="itemTitleFa">عنوان فارسی</label>
                  <input
                    id="itemTitleFa"
                    name="titleFa"
                    value={itemForm.titleFa}
                    onChange={handleItemChange}
                    required
                  />

                  <label htmlFor="itemTitleEn">English Title</label>
                  <input
                    id="itemTitleEn"
                    name="titleEn"
                    value={itemForm.titleEn}
                    onChange={handleItemChange}
                    dir="ltr"
                    required
                  />

                  <label htmlFor="itemSortOrder">
                    {isFa ? "ترتیب نمایش" : "Display Order"}
                  </label>

                  <input
                    id="itemSortOrder"
                    name="sortOrder"
                    type="number"
                    min="0"
                    value={itemForm.sortOrder}
                    onChange={handleItemChange}
                    required
                  />
                </div>

                {itemError && (
                  <p className="admin-error" role="alert">{itemError}</p>
                )}

                {itemSuccess && (
                  <p className="admin-success" role="status">{itemSuccess}</p>
                )}

                <button type="submit" disabled={itemSaving}>
                  {itemSaving ? (
                    <LoaderCircle className="animate-spin" size={19} />
                  ) : editingId !== null ? (
                    <Save size={19} />
                  ) : (
                    <Plus size={19} />
                  )}

                  {itemSaving
                    ? isFa ? "در حال ذخیره..." : "Saving..."
                    : editingId !== null
                      ? isFa ? "ذخیره ویرایش" : "Save Changes"
                      : isFa ? "افزودن آیتم" : "Add Item"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="admin-back-button"
                    onClick={resetItemForm}
                  >
                    <X size={18} />
                    {isFa ? "لغو ویرایش" : "Cancel Editing"}
                  </button>
                )}
              </form>

              <div className="admin-profile-group" style={{ marginTop: "30px" }}>
                <h3>
                  {isFa ? "فهرست آیتم‌ها" : "Items List"}
                </h3>

                {items.length === 0 ? (
                  <p>
                    {isFa ? "هنوز آیتمی ثبت نشده است." : "No items found."}
                  </p>
                ) : (
                  items.map((item, index) => (
                    <div
                      key={item.id}
                      className="about-item-row"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "15px",
                        flexWrap: "wrap",
                        padding: "18px",
                        marginBottom: "12px",
                        border: "1px solid rgba(214, 173, 96, 0.25)",
                        borderRadius: "12px",
                        background: "rgba(255,255,255,0.025)",
                      }}
                    >
                      <div>
                        <strong style={{ color: "var(--gold)" }}>
                          {String(index + 1).padStart(2, "0")}
                        </strong>

                        <p style={{ margin: "8px 0 4px" }}>
                          {item.titleFa}
                        </p>

                        <small dir="ltr">
                          {item.titleEn}
                        </small>

                        <small style={{ display: "block", marginTop: "6px" }}>
                          {isFa
                            ? `ترتیب: ${item.sortOrder}`
                            : `Order: ${item.sortOrder}`}
                        </small>
                      </div>

                      <div className="about-item-actions">
                        <button
                          type="button"
                          className="admin-back-button"
                          onClick={() => startEditing(item)}
                        >
                          <Pencil size={16} />
                          {isFa ? "ویرایش" : "Edit"}
                        </button>

                        <button
                          type="button"
                          className="admin-back-button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDeleteItem(item.id)}
                        >
                          {deletingId === item.id ? (
                            <LoaderCircle className="animate-spin" size={16} />
                          ) : (
                            <Trash2 size={16} />
                          )}

                          {isFa ? "حذف" : "Delete"}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminAbout;
