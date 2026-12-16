
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  UserRound,
  Save,
  Mail,
  Phone,
  MapPin,
  Link,
  LoaderCircle,
} from "lucide-react";

import { usePortfolio } from "../../context/usePortfolio";

import {
  getProfile,
  updateProfile,
} from "../../services/profile.service";

import type { Profile } from "../../types/profile";
import type { UpdateProfilePayload } from "../../services/profile.service";

const emptyProfile: UpdateProfilePayload = {
  nameFa: "",
  nameEn: "",
  titleFa: "",
  titleEn: "",
  bioFa: "",
  bioEn: "",
  email: "",
  phone: "",
  location: "",
  github: "",
  linkedin: "",
  instagram: "",
};

function AdminProfile() {
  const { isFa } = usePortfolio();
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState<UpdateProfilePayload>(emptyProfile);

  const [, setProfile] = useState<Profile | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // دریافت اطلاعات پروفایل
  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const data: Profile | null = await getProfile();

        if (data) {
          setProfile(data);

          setFormData({
            nameFa: data.nameFa,
            nameEn: data.nameEn,
            titleFa: data.titleFa,
            titleEn: data.titleEn,
            bioFa: data.bioFa,
            bioEn: data.bioEn,
            email: data.email ?? "",
            phone: data.phone ?? "",
            location: data.location ?? "",
            github: data.github ?? "",
            linkedin: data.linkedin ?? "",
            instagram: data.instagram ?? "",
          });
        }
      } catch (err: unknown) {
        const status =
          typeof err === "object" &&
          err !== null &&
          "response" in err
            ? (
                err as {
                  response?: { status?: number };
                }
              ).response?.status
            : undefined;

        if (status === 404) {
          setFormData(emptyProfile);
        } else {
          

          setError(
            isFa
              ? "دریافت اطلاعات پروفایل با خطا مواجه شد."
              : "Failed to load profile information."
          );
        }
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, [isFa]);

  // تغییر مقادیر فرم
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  }

  // ذخیره اطلاعات پروفایل
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const textFields = [
  formData.nameFa,
  formData.nameEn,
  formData.titleFa,
  formData.titleEn,
  formData.bioFa,
  formData.bioEn,
  formData.location ?? "",
  formData.phone ?? "",
];

if (
  textFields.some(
    (value) => typeof value !== "string" || value.length > 10000
  ) ||
  !formData.nameFa.trim() ||
  !formData.nameEn.trim() ||
  !formData.titleFa.trim() ||
  !formData.titleEn.trim()
) {
  setError(
    isFa
      ? "اطلاعات پروفایل نامعتبر است یا طول یکی از فیلدها بیش از حد مجاز است."
      : "Profile information is invalid or one of the fields exceeds the allowed length."
  );
  return;
}
const socialUrls = [
  formData.github,
  formData.linkedin,
  formData.instagram,
].filter((url) => url?.trim());

const invalidSocialUrl = socialUrls.some((value) => {
  try {
    const url = new URL(value!);

    return (
      url.protocol !== "https:" ||
      !url.hostname ||
      Boolean(url.username) ||
      Boolean(url.password)
    );
  } catch {
    return true;
  }
});

if (invalidSocialUrl) {
  setError(
    isFa
      ? "لینک شبکه‌های اجتماعی باید معتبر و با HTTPS باشد."
      : "Social media links must be valid HTTPS URLs."
  );
  return;
}
const email = formData.email?.trim() ?? "";

if (
  email &&
  (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )
) {
  setError(
    isFa
      ? "آدرس ایمیل معتبر نیست."
      : "Email address is invalid."
  );
  return;
}
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const updatedProfile = await updateProfile(formData);

      setProfile((previous) =>
        previous
          ? { ...previous, ...updatedProfile }
          : updatedProfile
      );

      setSuccess(
        isFa
          ? "اطلاعات پروفایل با موفقیت ذخیره شد."
          : "Profile information saved successfully."
      );
    } catch (err) {
     

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            (isFa
              ? "ذخیره اطلاعات انجام نشد. لطفاً دوباره تلاش کنید."
              : "Failed to save profile. Please try again.")
        );
      } else {
        setError(
          isFa
            ? "خطای غیرمنتظره‌ای رخ داد."
            : "An unexpected error occurred."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  // نمایش حالت بارگذاری
  if (loading) {
    return (
      <main
        className="portfolio dark-theme"
        dir={isFa ? "rtl" : "ltr"}
      >
        <section className="contact-section">
          <div className="about-content">
            <LoaderCircle className="animate-spin" size={35} />

            <p>
              {isFa
                ? "در حال دریافت اطلاعات پروفایل..."
                : "Loading profile..."}
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main
      className="portfolio dark-theme"
      dir={isFa ? "rtl" : "ltr"}
    >
      <section className="contact-section">
        <div className="section-heading">
          <span>PROFILE MANAGEMENT</span>

          <h2>
            {isFa ? "مدیریت اطلاعات شخصی" : "Profile Management"}
          </h2>

          <div className="heading-line"></div>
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

        <div className="admin-dashboard">
          <div className="admin-welcome">
            <div>
              <h3>
                {isFa ? "اطلاعات پروفایل سایت" : "Site Profile"}
              </h3>

              <p>
                {isFa
                  ? "اطلاعات نمایش داده‌شده در سایت را مدیریت کنید."
                  : "Manage the information displayed on your website."}
              </p>
            </div>

            <UserRound size={30} />
          </div>

          <form
            className="contact-form admin-profile-form"
            onSubmit={handleSubmit}
          >
            {/* اطلاعات فارسی */}
            <div className="admin-profile-group">
              <h3>
                {isFa ? "اطلاعات فارسی" : "Persian Information"}
              </h3>

              <label htmlFor="nameFa">
                {isFa ? "نام فارسی" : "Persian Name"}
              </label>

              <input
                id="nameFa"
                name="nameFa"
                value={formData.nameFa}
                onChange={handleChange}
                required
              />

              <label htmlFor="titleFa">
                {isFa ? "عنوان شغلی فارسی" : "Persian Job Title"}
              </label>

              <input
                id="titleFa"
                name="titleFa"
                value={formData.titleFa}
                onChange={handleChange}
                required
              />

              <label htmlFor="bioFa">
                {isFa ? "معرفی فارسی" : "Persian Biography"}
              </label>

              <textarea
                id="bioFa"
                name="bioFa"
                rows={5}
                value={formData.bioFa}
                onChange={handleChange}
                required
              />
            </div>

            {/* اطلاعات انگلیسی */}
            <div className="admin-profile-group">
              <h3>
                {isFa ? "اطلاعات انگلیسی" : "English Information"}
              </h3>

              <label htmlFor="nameEn">English Name</label>

              <input
                id="nameEn"
                name="nameEn"
                value={formData.nameEn}
                onChange={handleChange}
                dir="ltr"
                required
              />

              <label htmlFor="titleEn">English Job Title</label>

              <input
                id="titleEn"
                name="titleEn"
                value={formData.titleEn}
                onChange={handleChange}
                dir="ltr"
                required
              />

              <label htmlFor="bioEn">English Biography</label>

              <textarea
                id="bioEn"
                name="bioEn"
                rows={5}
                value={formData.bioEn}
                onChange={handleChange}
                dir="ltr"
                required
              />
            </div>

            {/* اطلاعات تماس */}
            <div className="admin-profile-group">
              <h3>
                {isFa ? "اطلاعات تماس" : "Contact Information"}
              </h3>

              <label htmlFor="email">
                <Mail size={16} />
                {isFa ? "ایمیل" : "Email"}
              </label>

              <input
                id="email"
                name="email"
                type="email"
                maxLength={254}
                value={formData.email ?? ""}
                onChange={handleChange}
                dir="ltr"
              />

              <label htmlFor="phone">
                <Phone size={16} />
                {isFa ? "شماره تلفن" : "Phone"}
              </label>

              <input
                id="phone"
                name="phone"
                value={formData.phone ?? ""}
                onChange={handleChange}
                dir="ltr"
              />

              <label htmlFor="location">
                <MapPin size={16} />
                {isFa ? "موقعیت مکانی" : "Location"}
              </label>

              <input
                id="location"
                name="location"
                value={formData.location ?? ""}
                onChange={handleChange}
              />
            </div>

            {/* شبکه‌های اجتماعی */}
            <div className="admin-profile-group">
              <h3>
                {isFa ? "شبکه‌های اجتماعی" : "Social Networks"}
              </h3>

              <label htmlFor="github">
                <Link size={16} />
                GitHub
              </label>

              <input
                id="github"
                name="github"
                type="url"
                maxLength={2000}
                value={formData.github ?? ""}
                onChange={handleChange}
                dir="ltr"
              />

              <label htmlFor="linkedin">
                <Link size={16} />
                LinkedIn
              </label>

              <input
                id="linkedin"
                name="linkedin"
                type="url"
                maxLength={2000}
                value={formData.linkedin ?? ""}
                onChange={handleChange}
                dir="ltr"
              />

              <label htmlFor="instagram">
                <Link size={16} />
                Instagram
              </label>

              <input
                id="instagram"
                name="instagram"
                type="url"
                maxLength={2000}
                value={formData.instagram ?? ""}
                onChange={handleChange}
                dir="ltr"
              />
            </div>

            {error && (
              <p className="admin-error" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="admin-success" role="status">
                {success}
              </p>
            )}

            <button type="submit" disabled={saving}>
              {saving ? (
                <LoaderCircle className="animate-spin" size={19} />
              ) : (
                <Save size={19} />
              )}

              {saving
                ? isFa
                  ? "در حال ذخیره..."
                  : "Saving..."
                : isFa
                  ? "ذخیره اطلاعات پروفایل"
                  : "Save Profile"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default AdminProfile;
