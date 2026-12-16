
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Menu,
  X,
  Globe2,
  Home,
  User,
  BriefcaseBusiness,
  BookOpen,
  Mail,
  ShieldCheck,
  Layers,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { useSiteProfile } from "../hooks/useSiteProfile";

function Header() {
  const { setLanguage, isFa } = usePortfolio();
  const { profile } = useSiteProfile();

  const [mobileMenu, setMobileMenu] = useState(false);

  const name = profile
    ? isFa
      ? profile.nameFa
      : profile.nameEn
    : "Sajjad Okhayri";

  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Sajjad";
  const lastName = nameParts.slice(1).join(" ");

  const navItems = [
    {
      title: isFa ? "خانه" : "Home",
      link: "/",
      icon: <Home size={15} />,
    },
    {
      title: isFa ? "درباره من" : "About",
      link: "/about",
      icon: <User size={15} />,
    },
    {
      title: isFa ? "مهارت‌ها" : "Skills",
      link: "/skills",
      icon: <Layers size={15} />,
    },
    {
      title: isFa ? "پروژه‌ها" : "Projects",
      link: "/projects",
      icon: <BriefcaseBusiness size={15} />,
    },
    {
      title: isFa ? "وبلاگ" : "Blog",
      link: "/blog",
      icon: <BookOpen size={15} />,
    },
    {
      title: isFa ? "ارتباط" : "Contact",
      link: "/contact",
      icon: <Mail size={15} />,
    },
  ];

  return (
    <header className="header">
      <div className="header-container">
        <NavLink to="/" className="brand">
          <span className="brand-symbol">
            {firstName.charAt(0)}
          </span>

          <span className="brand-name">
            {firstName} <span>{lastName}</span>
          </span>
        </NavLink>

        <nav className={`navigation ${mobileMenu ? "nav-open" : ""}`}>
          {navItems.map((item) => (
            <NavLink
              key={item.link}
              to={item.link}
              onClick={() => setMobileMenu(false)}
            >
              {item.icon}
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button
            className="icon-button language-button"
            onClick={() => setLanguage(isFa ? "en" : "fa")}
            aria-label="Change language"
          >
            <Globe2 size={17} />
            <span>{isFa ? "FA | EN" : "EN | FA"}</span>
          </button>

          <NavLink to="/admin" className="admin-button">
            <ShieldCheck size={17} />
            <span>{isFa ? "مدیریت" : "Admin"}</span>
          </NavLink>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
