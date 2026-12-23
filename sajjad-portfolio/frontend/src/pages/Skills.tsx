
import { useEffect, useState } from "react";
import {
  Code2,
  Layers,
  Palette,
  Server,
  Database,
  Terminal,
  Globe,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { getSkills } from "../services/skill.service";
import type { Skill } from "../types/skill";

const skillIcons = {
  react: Layers,
  typescript: Code2,
  javascript: Code2,
  tailwind: Palette,
  node: Server,
  database: Database,
  html: Globe,
  css: Palette,
  default: Terminal,
};

function getSkillIcon(name: string) {
  const normalizedName = name.toLowerCase();

  if (normalizedName.includes("react")) return skillIcons.react;
  if (normalizedName.includes("typescript")) return skillIcons.typescript;
  if (normalizedName.includes("javascript")) return skillIcons.javascript;
  if (normalizedName.includes("tailwind")) return skillIcons.tailwind;
  if (normalizedName.includes("node")) return skillIcons.node;
  if (
    normalizedName.includes("sql") ||
    normalizedName.includes("mongo") ||
    normalizedName.includes("database")
  ) {
    return skillIcons.database;
  }
  if (normalizedName.includes("html")) return skillIcons.html;
  if (normalizedName.includes("css")) return skillIcons.css;

  return skillIcons.default;
}

function Skills() {
  const { isFa } = usePortfolio();

  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadSkills() {
      try {
        setLoading(true);
        setError("");

        const data = await getSkills();

        if (isMounted) {
          setSkills(
  [...data].sort((a, b) => a.sortOrder - b.sortOrder)
);
        }
      } catch {
        if (isMounted) {
          setError(
            isFa
              ? "دریافت مهارت‌ها با خطا مواجه شد."
              : "Failed to load skills."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadSkills();

    return () => {
      isMounted = false;
    };
  }, [isFa]);

  return (
    <section className="skills-section" id="skills">
      <div className="skills-about-heading">
        <div className="section-heading">
          <span>02 / MY EXPERTISE</span>

          <h2>{isFa ? "مهارت‌های من" : "My Skills"}</h2>

          <div className="heading-line"></div>
        </div>
      </div>

      {loading && (
        <p className="skills-status">
          {isFa ? "در حال دریافت مهارت‌ها..." : "Loading skills..."}
        </p>
      )}

      {!loading && error && (
        <p className="skills-status">
          {error}
        </p>
      )}

      {!loading && !error && skills.length === 0 && (
        <p className="skills-status">
          {isFa
            ? "هنوز مهارتی ثبت نشده است."
            : "No skills have been added yet."}
        </p>
      )}

      {!loading && !error && skills.length > 0 && (
        <div className="skills-grid">
          {skills.map((skill) => {
            const Icon = getSkillIcon(skill.name);

            return (
              <div className="skill-card" key={skill.id}>
                <div className="skill-icon">
                  <Icon />
                </div>

                <div>
                  <h3>{skill.name}</h3>

                  <p>
                    {(isFa
                      ? skill.descriptionFa
                      : skill.descriptionEn) || skill.category}
                  </p>
                </div>

                <span className="skill-code">
                  {skill.level}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Skills;
