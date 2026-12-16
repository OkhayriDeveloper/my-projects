
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Code2,
  Server,
  Layers,
  CalendarDays,
  ArrowUpLeft,
  ArrowUpRight,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { getArticles } from "../services/article.service";
import type { Article } from "../types/article";

function getArticleIcon(index: number) {
  const icons = [Code2, Server, Layers];
  return icons[index % icons.length];
}

function Blog() {
  const { isFa } = usePortfolio();

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadArticles() {
      try {
        setLoading(true);
        setError("");

        const data = await getArticles();

        if (isMounted) {
          setArticles(data);
        }
      } catch {
        if (isMounted) {
          setError(
            isFa
              ? "دریافت مقالات با خطا مواجه شد."
              : "Failed to load articles."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadArticles();

    return () => {
      isMounted = false;
    };
  }, [isFa]);

  return (
    <section className="blog-section" id="blog">
      <div className="blog-header">
        <div className="section-heading">
          <span>04 / LATEST ARTICLES</span>

          <h2>{isFa ? "وبلاگ و مقالات" : "Blog & Articles"}</h2>

          <div className="heading-line"></div>

          <p>
            {isFa
              ? "مطالب آموزشی و نکات مفید دنیای برنامه‌نویسی و وب."
              : "Tutorials and useful insights from the world of web development."}
          </p>
        </div>
      </div>

      {loading && (
        <p className="blog-status">
          {isFa ? "در حال دریافت مقالات..." : "Loading articles..."}
        </p>
      )}

      {!loading && error && (
        <p className="blog-status blog-error">
          {error}
        </p>
      )}

      {!loading && !error && articles.length === 0 && (
        <p className="blog-status">
          {isFa
            ? "هنوز مقاله‌ای منتشر نشده است."
            : "No articles have been published yet."}
        </p>
      )}

      {!loading && !error && articles.length > 0 && (
        <div className="blog-grid">
          {articles.map((article, index) => {
            const Icon = getArticleIcon(index);

            const title = isFa
              ? article.titleFa
              : article.titleEn;

            const description = isFa
              ? article.excerptFa
              : article.excerptEn;

            const date = article.publishedAt
              ? new Date(article.publishedAt).toLocaleDateString(
                  isFa ? "fa-IR" : "en-US"
                )
              : "";

            return (
              <article className="blog-card" key={article.id}>
                <div className="blog-image">
                  {article.coverImage ? (
                    <img
                      src={article.coverImage}
                      alt={title}
                      className="blog-cover"
                    />
                  ) : (
                    <>
                      <Icon size={45} />
                      <span>SAJJAD OKHAYRI</span>
                    </>
                  )}
                </div>

                <div className="blog-info">
                  <span className="blog-date">
                    <CalendarDays size={13} />
                    {date}
                  </span>

                  <h3>{title}</h3>

                  <p>{description}</p>

                  <Link
                    to={`/blog/${article.slug}`}
                    className="project-link"
                  >
                    {isFa ? "مطالعه بیشتر" : "Read More"}
                                  
                    {isFa ? (
                      <ArrowUpLeft size={16} />
                    ) : (
                      <ArrowUpRight size={16} />
                    )}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Blog;
