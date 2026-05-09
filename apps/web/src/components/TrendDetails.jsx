import { useMemo, useState } from "react";
import PostCard from "./PostCard.jsx";

export default function TrendDetails({ trend, posts, onBack }) {
  const [platformFilter, setPlatformFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");

  const relatedPosts = useMemo(() => {
    const ids = new Set(trend.relatedPostIds || []);

    return posts
      .filter((post) => ids.has(post.id))
      .filter((post) => {
        if (platformFilter !== "all" && post.platform !== platformFilter) {
          return false;
        }

        if (languageFilter !== "all" && post.language !== languageFilter) {
          return false;
        }

        return true;
      });
  }, [posts, trend, platformFilter, languageFilter]);

  const platforms = trend.platforms || [];
  const languages = trend.languages || [];

  return (
    <section className="details">
      <button className="back-button" onClick={onBack}>
        رجوع إلى الترندات
      </button>

      <div className="details-header">
        <div>
          <h2>{trend.title}</h2>
          <p>{trend.summary}</p>
        </div>

        <div className="details-score">
          <span>{trend.score}</span>
          <small>Trend Score</small>
        </div>
      </div>

      <div className="details-stats">
        <div>
          <strong>{trend.postsCount}</strong>
          <span>منشور</span>
        </div>

        <div>
          <strong>{trend.sourcesCount}</strong>
          <span>مصدر</span>
        </div>

        <div>
          <strong>{platforms.length}</strong>
          <span>منصة</span>
        </div>

        <div>
          <strong>{languages.length}</strong>
          <span>لغة</span>
        </div>
      </div>

      <div className="filters">
        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
        >
          <option value="all">كل المنصات</option>
          {platforms.map((platform) => (
            <option key={platform} value={platform}>
              {platform}
            </option>
          ))}
        </select>

        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
        >
          <option value="all">كل اللغات</option>
          {languages.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </div>

      <div className="posts-list">
        {relatedPosts.length === 0 ? (
          <div className="empty-state">
            لا توجد منشورات مطابقة للفلاتر الحالية.
          </div>
        ) : (
          relatedPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>
    </section>
  );
}
