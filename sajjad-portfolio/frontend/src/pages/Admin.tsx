
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  ArrowRight,
  LogOut,
  FolderKanban,
  Code2,
  FileText,
  MessageSquare,
  LoaderCircle,
  UserRound,
  BookOpen,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { loginAdmin, logoutAdmin, getAdminToken } from "../services/auth.service";
import {
  getAdminProfile,
  getDashboardStats,
} from "../services/admin.service";

import type { Admin as AdminType } from "../types/auth";

interface DashboardStats {
  projects: {
    total: number;
    published: number;
  };
  skills: {
    total: number;
  };
  articles: {
    total: number;
    published: number;
  };
  messages: {
    total: number;
    unread: number;
  };
}

function Admin() {
  const { isFa } = usePortfolio();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [admin, setAdmin] = useState<AdminType | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    const [profile, dashboard] = await Promise.all([
      getAdminProfile(),
      getDashboardStats(),
    ]);

    setAdmin(profile);
    setStats(dashboard);
  }

 
  useEffect(() => {
  async function loadDashboard() {
    const [profile, dashboard] = await Promise.all([
      getAdminProfile(),
      getDashboardStats(),
    ]);

    setAdmin(profile);
    setStats(dashboard);
  }

  async function checkLogin() {
    const token = getAdminToken();

    if (!token || !token.trim()) {
      logoutAdmin();
      setChecking(false);
      return;
    }

    try {
      await loadDashboard();
    } catch (error: unknown) {
      setAdmin(null);
      setStats(null);

      if (
        isAxiosError(error) &&
        (error.response?.status === 401 ||
          error.response?.status === 403)
      ) {
        logoutAdmin();
      } else {
        setError(
          isFa
            ? "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید."
            : "Could not connect to the server. Please try again."
        );
      }
    } finally {
      setChecking(false);
    }
  }

  void checkLogin();
}, [isFa]);


  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const normalizedEmail = email.trim();

if (
  !normalizedEmail ||
  normalizedEmail.length > 254 ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
  !password ||
  password.length > 128
) {
  setError(
    isFa
      ? "ایمیل یا رمز عبور معتبر نیست."
      : "Email or password is invalid."
  );
  return;
}

    setError("");
    setLoading(true);

    try {
      await loginAdmin({ email: normalizedEmail, password });
      await loadDashboard();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (err as { response?: { data?: { message?: string } } })
              .response?.data?.message
          : undefined;

      setError(
        message ||
          (isFa
            ? "ورود انجام نشد. اطلاعات را بررسی کنید."
            : "Login failed. Please check your details.")
      );

      
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    logoutAdmin();
    setAdmin(null);
    setStats(null);
    setEmail("");
    setPassword("");
    setError("");
  }

  const dashboardCards = [
    {
      title: isFa ? "پروژه‌ها" : "Projects",
      value: stats?.projects.total ?? 0,
      subtitle: isFa
        ? `${stats?.projects.published ?? 0} پروژه منتشرشده`
        : `${stats?.projects.published ?? 0} published`,
      icon: FolderKanban,
    },
    {
  title: isFa ? "اطلاعات شخصی" : "Profile",
  value: "✦",
  subtitle: isFa ? "مدیریت اطلاعات سایت" : "Manage site profile",
  icon: UserRound,
},
  {
  title: isFa ? "درباره من" : "About Me",
  value: "✦",
  subtitle: isFa
    ? "مدیریت محتوای بخش درباره من"
    : "Manage About section content",
  icon: BookOpen,
},
    {
      title: isFa ? "مهارت‌ها" : "Skills",
      value: stats?.skills.total ?? 0,
      subtitle: isFa ? "مهارت ثبت‌شده" : "Total skills",
      icon: Code2,
    },
    {
      title: isFa ? "مقالات" : "Articles",
      value: stats?.articles.total ?? 0,
      subtitle: isFa
        ? `${stats?.articles.published ?? 0} مقاله منتشرشده`
        : `${stats?.articles.published ?? 0} published`,
      icon: FileText,
    },
    {
      title: isFa ? "پیام‌ها" : "Messages",
      value: stats?.messages.total ?? 0,
      subtitle: isFa
        ? `${stats?.messages.unread ?? 0} پیام خوانده‌نشده`
        : `${stats?.messages.unread ?? 0} unread`,
      icon: MessageSquare,
    },
  ];

  return (
    <main
      className="portfolio dark-theme admin-page"
      dir={isFa ? "rtl" : "ltr"}
    >
      <section className="contact-section">
        <div className="section-heading">
          <span>ADMINISTRATION</span>

          <h2>{isFa ? "پنل مدیریت" : "Admin Panel"}</h2>

          <div className="heading-line"></div>
        </div>

        {checking ? (
          <div className="about-content">
            <LoaderCircle className="animate-spin" size={35} />
            <p>{isFa ? "در حال بررسی ورود..." : "Checking session..."}</p>
          </div>
        ) : !admin ? (
          <div className="about-content admin-login">
              <button
                type="button"
                className="admin-login-back"
                onClick={() => navigate("/")}
              >
                <ArrowRight size={18} />
                {isFa ? "بازگشت به صفحه اصلی" : "Back to Home"}
              </button>
            
              <ShieldCheck size={48} />

            <h3>
              {isFa ? "ورود مدیر سایت" : "Administrator Login"}
            </h3>

            <p>
              {isFa
                ? "برای دسترسی به پنل مدیریت وارد شوید."
                : "Sign in to access the administration panel."}
            </p>

            <form className="contact-form" onSubmit={handleLogin}>
              <label htmlFor="admin-email">
                {isFa ? "ایمیل" : "Email"}
              </label>

              <div className="admin-input">
                <Mail size={18} />

                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isFa ? "ایمیل مدیر" : "Admin email"}
                  autoComplete="username"
                  required
                />
              </div>

              <label htmlFor="admin-password">
                {isFa ? "رمز عبور" : "Password"}
              </label>

              <div className="admin-input">
                <LockKeyhole size={18} />

                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isFa ? "رمز عبور" : "Password"}
                  autoComplete="current-password"
                  required
                />
              </div>

              {error && (
                <p className="admin-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading}>
                {loading
                  ? isFa
                    ? "در حال ورود..."
                    : "Signing in..."
                  : isFa
                    ? "ورود به پنل"
                    : "Sign in"}
              </button>
            </form>
          </div>
        ) : (
         <div className="admin-dashboard">
  <div className="admin-welcome">
    <div>
      <h3>
        {isFa
          ? `خوش آمدید، ${admin.name}`
          : `Welcome, ${admin.name}`}
      </h3>

      <p>{admin.email}</p>
    </div>

    <button
      type="button"
      className="admin-logout"
      onClick={handleLogout}
    >
      <LogOut size={18} />
      {isFa ? "خروج" : "Logout"}
    </button>
  </div>

  <div className="admin-stats-grid">
    {dashboardCards.map((card) => {
      const Icon = card.icon;

      return (
        <div
          className="admin-stat-card"
          key={card.title}
          onClick={() => {
              if (card.title === (isFa ? "پروژه‌ها" : "Projects")) {
                navigate("/admin/projects");
              } else if (card.title === (isFa ? "مهارت‌ها" : "Skills")) {
                navigate("/admin/skills");
              } else if (card.title === (isFa ? "مقالات" : "Articles")) {
                navigate("/admin/articles");
              } else if (card.title === (isFa ? "پیام‌ها" : "Messages")) {
                navigate("/admin/messages");
              }else if (card.title === (isFa ? "اطلاعات شخصی" : "Profile")) {
                navigate("/admin/profile");
              }else if (card.title === (isFa ? "درباره من" : "About Me")) {
                navigate("/admin/about");
              }
            }}
          style={{
            cursor: "pointer",
          }}
        >
          <Icon size={27} />

          <h4>{card.title}</h4>

          <strong>{card.value}</strong>

          <p>{card.subtitle}</p>
        </div>
      );
    })}
  </div>
</div>
        )}
      </section>
    </main>
  );
}

export default Admin;
