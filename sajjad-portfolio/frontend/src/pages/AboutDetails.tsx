import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { getProfile } from "../services/profile.service";

import type { Profile } from "../types/profile";

function AboutDetails() {
  const { isFa } = usePortfolio();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data);
      } catch {
        setError(
          isFa
            ? "دریافت اطلاعات با مشکل مواجه شد."
            : "Failed to load information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isFa]);

  const title = isFa
    ? profile?.moreAboutTitleFa
    : profile?.moreAboutTitleEn;

  const intro = isFa
    ? profile?.moreAboutIntroFa
    : profile?.moreAboutIntroEn;

  const content = isFa
    ? profile?.moreAboutContentFa
    : profile?.moreAboutContentEn;

  return (
    <main
      className="about-details-page"
      dir={isFa ? "rtl" : "ltr"}
    >
      <div className="about-details-container">
        <Link to="/about" className="about-details-back">
          <ArrowRight size={18} />
          {isFa ? "بازگشت به درباره من" : "Back to About"}
        </Link>

        {loading ? (
          <div className="about-details-loading">
            <LoaderCircle className="loading-icon" size={32} />
            <p>{isFa ? "در حال دریافت اطلاعات..." : "Loading..."}</p>
          </div>
        ) : error ? (
          <p className="about-details-error">{error}</p>
        ) : (
          <>
            <header className="about-details-header">
              <span>
                {isFa ? "بیشتر درباره من" : "MORE ABOUT ME"}
              </span>

              <h1>{title || (isFa ? "درباره من" : "About Me")}</h1>

              {intro && <p>{intro}</p>}
            </header>

            {content && (
              <section className="about-details-content">
                <p>{content}</p>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default AboutDetails;