
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Code2,
  ArrowUpLeft,
  ArrowUpRight,
} from "lucide-react";
import { usePortfolio } from "../context/usePortfolio";
import { getProjects } from "../services/project.service";
import type { Project } from "../types/project";
import { getProjectImage } from "../utils/getProjectImage";

function Projects() {
  const { isFa } = usePortfolio();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      try {
        setLoading(true);
        setError("");

        const data = await getProjects();

        if (isMounted) {
          setProjects(data);
        }
      } catch {
        if (isMounted) {
          setError(
            isFa
              ? "دریافت پروژه‌ها با خطا مواجه شد."
              : "Failed to load projects."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, [isFa]);

  return (
    <section className="projects-section" id="projects">
      <div className="section-heading">
        <span>03 / SELECTED WORK</span>

        <h2>
          {isFa ? "نمونه‌کارهای من" : "Selected Projects"}
        </h2>

        <div className="heading-line"></div>

        <p>
          {isFa
            ? "برخی از پروژه‌های طراحی و توسعه وب."
            : "A selection of my web design and development projects."}
        </p>
      </div>

      {loading && (
        <p className="projects-status">
          {isFa ? "در حال دریافت پروژه‌ها..." : "Loading projects..."}
        </p>
      )}

      {!loading && error && (
        <p className="projects-status projects-error">
          {error}
        </p>
      )}

      {!loading && !error && projects.length === 0 && (
        <p className="projects-status">
          {isFa
            ? "هنوز پروژه‌ای منتشر نشده است."
            : "No projects have been published yet."}
        </p>
      )}

      {!loading && !error && projects.length > 0 && (
        <div className="projects-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.id}>
              <div className="project-preview">
                {getProjectImage(project.imageUrl) ? (
  		<img
    		src={getProjectImage(project.imageUrl) ?? ""}
                    alt={isFa ? project.titleFa : project.titleEn}
                    className="project-image"
                  />
                ) : (
                  <div className="preview-window">
                    <div className="preview-top">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>

                    <div className="preview-content">
                      <Code2 size={38} />
                      <strong>
                        {project.titleEn || "PROJECT"}
                      </strong>
                      <small>SAJJAD OKHAYRI</small>
                    </div>
                  </div>
                )}

                <span className="project-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="project-info">
                <span className="project-type">
                  {project.category}
                </span>

                <h3>
                  {isFa ? project.titleFa : project.titleEn}
                </h3>

                <p>
                  {isFa
                    ? project.descriptionFa
                    : project.descriptionEn}
                </p>

                <Link
                  to={`/projects/${project.slug}`}
                  className="project-link"
                >
                  {isFa ? "مشاهده جزئیات" : "View Details"}
                                  
                  {isFa ? (
                    <ArrowUpLeft size={17} />
                  ) : (
                    <ArrowUpRight size={17} />
                  )}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Projects;
