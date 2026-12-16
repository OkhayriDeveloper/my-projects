
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  BookOpen,
} from "lucide-react";

import { usePortfolio } from "../context/usePortfolio";
import { getArticles } from "../services/article.service";
import type { Article } from "../types/article";

function ArticleDetails() {
  const { slug } = useParams();
  const { isFa } = usePortfolio();

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadArticle() {
      try {
        setLoading(true);
        setError("");

        const articles = await getArticles();

        const foundArticle = articles.find(
          (item) => item.slug === slug
        );

        if (isMounted) {
          setArticle(foundArticle ?? null);
        }
      } catch {
        if (isMounted) {
          setError(
            isFa
              ? "دریافت مقاله با خطا مواجه شد."
              : "Failed to load article."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadArticle();

    return () => {
      isMounted = false;
    };
  }, [slug, isFa]);

  const title = article
    ? isFa
      ? article.titleFa
      : article.titleEn
    : "";

  const content = article
    ? isFa
      ? article.contentFa
      : article.contentEn
    : "";

  const date = article?.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString(
        isFa ? "fa-IR" : "en-US"
      )
    : "";

  return (
    <section className="article-details-section">
      <div className="article-details-container">

        <Link to="/blog" className="article-back-link">
          {isFa ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
          {isFa ? "بازگشت به وبلاگ" : "Back to Blog"}
        </Link>

        {loading && (
          <p className="article-details-status">
            {isFa ? "در حال دریافت مقاله..." : "Loading article..."}
          </p>
        )}

        {!loading && error && (
          <p className="article-details-status article-details-error">
            {error}
          </p>
        )}

        {!loading && !error && !article && (
          <div className="article-details-not-found">
            <BookOpen size={45} />

            <h2>
              {isFa ? "مقاله پیدا نشد" : "Article Not Found"}
            </h2>

            <p>
              {isFa
                ? "این مقاله وجود ندارد یا منتشر نشده است."
                : "This article does not exist or has not been published."}
            </p>

            <Link to="/blog">
              {isFa ? "مشاهده مقالات" : "View Articles"}
            </Link>
          </div>
        )}

        {!loading && !error && article && (
          <article className="article-details-card">

            {article.coverImage && (
              <div className="article-details-image">
                <img
                  src={article.coverImage}
                  alt={title}
                />
              </div>
            )}

            <div className="article-details-content">

              <div className="article-details-date">
                <CalendarDays size={16} />
                <span>{date}</span>
              </div>

              <h1>{title}</h1>

              <p className="article-details-excerpt">
                {isFa ? article.excerptFa : article.excerptEn}
              </p>

              <div className="article-details-divider" />

              <div
                className="article-details-body"
                dir={isFa ? "rtl" : "ltr"}
              >
                {content.split("\n").map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

            </div>
          </article>
        )}

      </div>
    </section>
  );
}

export default ArticleDetails;
