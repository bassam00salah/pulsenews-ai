export default function TrendCard({ trend, onClick }) {
  const velocityLabel = getVelocityLabel(trend.velocity);

  return (
    <button className="trend-card" onClick={() => onClick(trend)}>
      <div className="trend-card-top">
        <span className={`velocity ${trend.velocity}`}>
          {velocityLabel}
        </span>

        <span className="score">
          Score {trend.score}
        </span>
      </div>

      <h3>{trend.title}</h3>

      <p className="summary">
        {trend.summary}
      </p>

      <div className="meta-row">
        <span>{trend.postsCount} منشور</span>
        <span>{trend.sourcesCount} مصدر</span>
        <span>{trend.platforms?.join(" · ")}</span>
      </div>

      {trend.topSources?.length ? (
        <div className="sources-line">
          {trend.topSources.slice(0, 3).join("، ")}
        </div>
      ) : null}

      <div className="chips">
        {trend.topHashtags?.slice(0, 4).map((tag) => (
          <span key={tag} className="chip hashtag">
            {tag}
          </span>
        ))}

        {trend.entities?.slice(0, 4).map((entity) => (
          <span key={entity} className="chip entity">
            {entity}
          </span>
        ))}

        {trend.topKeywords?.slice(0, 3).map((keyword) => (
          <span key={keyword} className="chip keyword">
            {keyword}
          </span>
        ))}
      </div>

      <div className="languages">
        {trend.languages?.map((lang) => (
          <span key={lang}>{lang}</span>
        ))}
      </div>
    </button>
  );
}

function getVelocityLabel(value) {
  if (value === "rising") return "صاعد";
  if (value === "falling") return "هابط";
  return "مستقر";
}
