
import { useEffect, useState } from "react";
import {
  Code2,
  ArrowUpLeft,
  ArrowUpRight,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { getProfile } from "../services/profile.service";
import { getAboutItems } from "../services/about.service";

import type { Profile } from "../types/profile";
import type { AboutItem } from "../types/about";

function About() {
  const { isFa } = usePortfolio();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [aboutItems, setAboutItems] = useState<AboutItem[]>([]);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAbout() {
      const [profileResult, itemsResult] = await Promise.allSettled([
        getProfile(),
        getAboutItems(),
      ]);

      if (!isMounted) return;

      if (profileResult.status === "fulfilled") {
        setProfile(profileResult.value);
      } else {
        console.error("Failed to load profile:", profileResult.reason);
      }

      if (itemsResult.status === "fulfilled") {
        setAboutItems(itemsResult.value);
      } else {
        console.error("Failed to load About items:", itemsResult.reason);
      }
    }

    void loadAbout();

    return () => {
      isMounted = false;
    };
  }, []);

  const name = profile
    ? isFa
      ? profile.nameFa
      : profile.nameEn
    : "سجاد اخویری";

  const title = profile
    ? isFa
      ? profile.titleFa
      : profile.titleEn
    : isFa
      ? "علاقه‌مند به طراحی، برنامه‌نویسی و خلق ایده‌های جدید"
      : "Passionate About Design, Development & Innovation";

  const bio = profile
    ? isFa
      ? profile.bioFa
      : profile.bioEn
    : isFa
      ? "من سجاد اخویری هستم؛ طراح وب و توسعه‌دهنده نرم‌افزار. به ساخت تجربه‌های دیجیتال زیبا، کاربردی و مدرن علاقه دارم. هدف من تبدیل ایده‌ها به محصولات واقعی و خلق راهکارهای خلاقانه است."
      : "I am a web designer and software developer. I enjoy creating beautiful, useful and modern digital experiences.";

  const aboutLabel = profile
    ? isFa
      ? profile.aboutLabelFa
      : profile.aboutLabelEn
    : isFa
      ? "مسیر من در دنیای فناوری"
      : "MY JOURNEY";

  const aboutTagline = profile
    ? isFa
      ? profile.aboutTaglineFa
      : profile.aboutTaglineEn
    : isFa
      ? "طراحی · توسعه · خلاقیت"
      : "DESIGN · DEVELOP · CREATE";

  const aboutButton = profile
    ? isFa
      ? profile.aboutButtonFa
      : profile.aboutButtonEn
    : isFa
      ? "بیشتر بخوانید"
      : "Read More";
const moreAboutTitle = isFa
  ? profile?.moreAboutTitleFa
  : profile?.moreAboutTitleEn;

const moreAboutIntro = isFa
  ? profile?.moreAboutIntroFa
  : profile?.moreAboutIntroEn;

const moreAboutContent = isFa
  ? profile?.moreAboutContentFa
  : profile?.moreAboutContentEn;

const hasMoreAboutContent = Boolean(
  moreAboutTitle?.trim() ||
  moreAboutIntro?.trim() ||
  moreAboutContent?.trim()
);
  return (
    <section className="about-section" id="about">
      <div className="about-grid">
        <div className="about-visual">
          <div className="about-frame">
            <div className="about-monogram">
              {name.charAt(0)}
            </div>

            <Code2 size={35} />

            <span>{name.toUpperCase()}</span>
            <small>{aboutTagline}</small>
          </div>

          <div className="about-decoration">01</div>
        </div>

        <div className="about-content">
          <div className="section-heading">
            <span>01 / ABOUT ME</span>

            <h2>{isFa ? "درباره من" : "About Me"}</h2>

            <div className="heading-line"></div>
          </div>

          <span className="gold-label">
            {aboutLabel}
          </span>

          <h3>{title}</h3>

          <p>{bio}</p>

          <div className="about-details">
            {aboutItems.map((item, index) => (
              <div key={item.id}>
                <span>
                  {String(index + 1).padStart(2, "0")}
                </span>

                {isFa ? item.titleFa : item.titleEn}
              </div>
            ))}
          </div>

          <button
  type="button"
  className="text-link"
  onClick={() => setShowMore((previous) => !previous)}
  aria-expanded={showMore}
>
  {showMore
    ? isFa
      ? "بستن توضیحات"
      : "Show Less"
    : aboutButton}

  {isFa ? (
    <ArrowUpLeft size={18} />
  ) : (
    <ArrowUpRight size={18} />
  )}
</button>

{showMore && hasMoreAboutContent && (
  <div className="about-more-section">
    <header className="about-more-header">
      <h3>
        {isFa
          ? profile?.moreAboutTitleFa || "درباره من"
          : profile?.moreAboutTitleEn || "About Me"}
      </h3>

      <p>
        {isFa
          ? profile?.moreAboutIntroFa
          : profile?.moreAboutIntroEn}
      </p>
    </header>

    <div className="about-more-content">
      <p>
        {isFa
          ? profile?.moreAboutContentFa
          : profile?.moreAboutContentEn}
      </p>
    </div>
  </div>
)}
        </div>
      </div>
    </section>
  );
}

export default About;
