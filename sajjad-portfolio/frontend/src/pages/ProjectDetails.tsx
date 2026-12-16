
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  GitBranch,
  ExternalLink,
  Code2,
  CheckCircle2,
  Layers,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { getProjects } from "../services/project.service";
import type { Project } from "../types/project";
import { getProjectImage } from "../utils/getProjectImage";

function ProjectDetails() {
  const { slug } = useParams();
  const { isFa } = usePortfolio();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProject() {
      try {
        setLoading(true);
        setError("");

        const projects = await getProjects();

        const selectedProject = projects.find(
          (item) => item.slug === slug
        );

        if (isMounted) {
          setProject(selectedProject || null);
        }
      } catch {
        if (isMounted) {
          setError(
            isFa
              ? "دریافت اطلاعات پروژه با خطا مواجه شد."
              : "Failed to load project details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      isMounted = false;
    };
  }, [slug, isFa]);

  if (loading) {
    return (
      <section className="project-details-page">
        <p className="projects-status">
          {isFa ? "در حال دریافت اطلاعات..." : "Loading..."}
        </p>
      </section>
    );
  }

  if (error || !project) {
    return (
      <section className="project-details-page">
        <h2>
          {error ||
            (isFa ? "پروژه پیدا نشد." : "Project not found.")}
        </h2>

        <Link to="/projects" className="project-back-link">
          {isFa ? "بازگشت به پروژه‌ها" : "Back to projects"}
        </Link>
      </section>
    );
  }

  const technologies = project.technologies
    ? project.technologies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  const featuresText = isFa
    ? project.featuresFa
    : project.featuresEn;

  const features = featuresText
    ? featuresText
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  return (
    <section className="project-details-page">
      <div className="project-details-container">
        <Link to="/projects" className="project-back-link">
          {isFa ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
          {isFa ? "بازگشت به نمونه‌کارها" : "Back to projects"}
        </Link>

        <div className="project-details-heading">
          <span>{project.category}</span>

          <h1>
            {isFa ? project.titleFa : project.titleEn}
          </h1>

          <p>
            {isFa
              ? project.descriptionFa
              : project.descriptionEn}
          </p>
        </div>

        <div className="project-details-image">
          {getProjectImage(project.imageUrl) ? (
  	<img
   	 src={getProjectImage(project.imageUrl) ?? ""}
              alt={isFa ? project.titleFa : project.titleEn}
            />
          ) : (
            <div className="project-details-placeholder">
              <Code2 size={60} />
            </div>
          )}
        </div>

        {technologies.length > 0 && (
          <div className="project-details-section">
            <h2>
              <Layers size={22} />
              {isFa ? "فناوری‌های استفاده‌شده" : "Technologies Used"}
            </h2>

            <div className="project-technologies">
              {technologies.map((technology, index) => (
                <span key={`${technology}-${index}`}>
                  {technology}
                </span>
              ))}
            </div>
          </div>
        )}

        {features.length > 0 && (
          <div className="project-details-section">
            <h2>
              <CheckCircle2 size={22} />
              {isFa ? "امکانات پروژه" : "Project Features"}
            </h2>

            <ul className="project-features">
              {features.map((feature, index) => (
                <li key={index}>
                  <CheckCircle2 size={18} />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="project-details-actions">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={18} />
              {isFa ? "مشاهده دمو" : "Live Demo"}
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
            >
              <GitBranch size={18} />
              {isFa ? "مشاهده گیت‌هاب" : "View GitHub"}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProjectDetails;
