
import { NavLink } from "react-router-dom";
import { ChevronUp } from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { useSiteProfile } from "../hooks/useSiteProfile";

function Footer() {
  const { isFa } = usePortfolio();
  const { profile } = useSiteProfile();

  const name = profile
    ? isFa
      ? profile.nameFa
      : profile.nameEn
    : "Sajjad Okhayri";

  const navItems = [
    { title: isFa ? "خانه" : "Home", link: "/" },
    { title: isFa ? "درباره من" : "About", link: "/about" },
    { title: isFa ? "پروژه‌ها" : "Projects", link: "/projects" },
    { title: isFa ? "وبلاگ" : "Blog", link: "/blog" },
    { title: isFa ? "ارتباط" : "Contact", link: "/contact" },
  ];

  return (
    <footer className="footer">
      <div className="footer-brand">
        <span>{name}</span>
        <p>
          © {new Date().getFullYear()}{" "}
          {isFa ? "تمامی حقوق محفوظ است." : "All rights reserved."}
        </p>
      </div>

      <nav className="footer-nav">
        {navItems.map((item) => (
          <NavLink to={item.link} key={item.link}>
            {item.title}
          </NavLink>
        ))}
      </nav>

      
      <div className="footer-social">
        {profile?.github && (
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <img src={`${import.meta.env.BASE_URL}github.svg`} className="social-icon-image" />
          </a>
        )}
      
        {profile?.linkedin && (
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <img src={`${import.meta.env.BASE_URL}linkedin.svg`} className="social-icon-image" />
          </a>
        )}
      
        {profile?.instagram && (
          <a href={profile.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
            <img src={`${import.meta.env.BASE_URL}instagram.svg`} className="social-icon-image" />
          </a>
        )}
      </div>


      <NavLink to="/" className="back-to-top" aria-label="Back to top">
        <ChevronUp size={22} />
      </NavLink>
    </footer>
  );
}

export default Footer;
