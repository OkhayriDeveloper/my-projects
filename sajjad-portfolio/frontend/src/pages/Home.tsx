
import { useEffect, useState } from "react";
import {
  Code2,
  FileText,
} from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolio } from "../context/usePortfolio";
import { getProfile } from "../services/profile.service";
import type { Profile } from "../types/profile";

function Home() {
  const { isFa } = usePortfolio();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
  let isMounted = true;

  async function loadProfile() {
    try {
      const data = await getProfile();

      if (isMounted) {
        setProfile(data);
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }

  loadProfile();

  return () => {
    isMounted = false;
  };
}, []);

  const name = profile
    ? isFa
      ? profile.nameFa
      : profile.nameEn
    : "Sajjad Okhayri";

  const title = profile
    ? isFa
      ? profile.titleFa
      : profile.titleEn
    : isFa
      ? "طراح وب و توسعه‌دهنده نرم‌افزار"
      : "Web Designer & Developer";

  const bio = profile
    ? isFa
      ? profile.bioFa
      : profile.bioEn
    : isFa
      ? "با ترکیب خلاقیت و تکنولوژی، تجربه‌ای متفاوت در دنیای وب بسازیم."
      : "Combining creativity and technology to build unique web experiences.";

  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Sajjad";
  const lastName = nameParts.slice(1).join(" ");
if (loading) {
  return (
    <section className="hero" id="home" aria-busy="true">
      <div className="hero-container">
        <p>{isFa ? "در حال دریافت اطلاعات..." : "Loading profile..."}</p>
      </div>
    </section>
  );}
  return(<section className="hero" id="home" aria-busy={loading}>
      <div className="hero-container">
        <div className="hero-content">
          <div className="availability">
            <span className="status-dot"></span>

            {isFa
              ? "آماده برای همکاری‌های جدید"
              : "Available for new projects"}
          </div>

          <p className="hero-intro">
            {isFa ? "سلام، من هستم" : "Hello, I'm"}
          </p>

          <h1>
            {firstName}
            <span> {lastName}</span>
          </h1>

          <div className="hero-divider">
            <span></span>
            <Code2 size={19} />
            <span></span>
          </div>

          <h2>{title}</h2>

          <p className="hero-description">{bio}</p>

          <div className="hero-buttons">
            <Link to="/projects" className="primary-button">
              <Code2 size={17} />
              {isFa ? "مشاهده نمونه‌کارها" : "Explore My Work"}
            </Link>
                      
            <Link to="/about" className="secondary-button">
              <FileText size={17} />
              {isFa ? "درباره من" : "About Me"}
            </Link>
          </div>

          
<div className="hero-social">
  <span>{isFa ? "دنبال کنید" : "FOLLOW ME"}</span>

  <div className="social-line"></div>

  {profile?.github && (
    <a
      href={profile.github}
      target="_blank"
      rel="noreferrer"
      aria-label="GitHub"
    >
      <img
        src={`${import.meta.env.BASE_URL}github.svg`}
        className="social-icon-image"
        alt="GitHub"
      />
    </a>
  )}

  {profile?.linkedin && (
    <a
      href={profile.linkedin}
      target="_blank"
      rel="noreferrer"
      aria-label="LinkedIn"
    >
      <img
        src={`${import.meta.env.BASE_URL}linkedin.svg`}
        className="social-icon-image"
        alt="LinkedIn"
      />
    </a>
  )}

  {profile?.instagram && (
    <a
      href={profile.instagram}
      target="_blank"
      rel="noreferrer"
      aria-label="Instagram"
    >
      <img
        src={`${import.meta.env.BASE_URL}instagram.svg`}
        className="social-icon-image"
        alt="Instagram"
      />
    </a>
  )}
</div>

        </div>

        <div className="hero-visual">
          <div className="laptop-glow"></div>

          <div className="laptop-orbit orbit-a"></div>
          <div className="laptop-orbit orbit-b"></div>

          <div className="laptop-scene">
            <div className="laptop-screen">
              <div className="laptop-screen-inner">
                <span className="laptop-code">&lt;/&gt;</span>
              </div>
            </div>

            <div className="laptop-base">
              <div className="laptop-keyboard"></div>
              <div className="laptop-trackpad"></div>
            </div>
          </div>

          <div className="laptop-particle particle-one">✦</div>
          <div className="laptop-particle particle-two">✧</div>
          <div className="laptop-particle particle-three">✦</div>
        </div>
      </div>

      <div className="hero-footer">
        <span>© 2026 SAJJAD OKHAYRI</span>

        <span>
          {isFa ? "خلاقیت بدون مرز" : "CREATIVITY WITHOUT LIMITS"}
        </span>
      </div>
    </section>
  );
}

export default Home;
