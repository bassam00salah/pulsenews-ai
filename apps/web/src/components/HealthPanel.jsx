export default function HealthPanel({ health }) {
  if (!health) {
    return null;
  }

  const sources = health.sources || [];
  const failedSources = sources.filter((source) => source.status === "error");

  return (
    <section className="health-panel">
      <div className="health-header">
        <div>
          <h2>صحة المصادر</h2>
          <p>
            آخر فحص: {formatDate(health.updatedAt)}
          </p>
        </div>

        <div className="health-summary">
          <div className="health-pill ok">
            <strong>{health.okSources || 0}</strong>
            <span>يعمل</span>
          </div>

          <div className="health-pill error">
            <strong>{health.failedSources || 0}</strong>
            <span>فشل</span>
          </div>

          <div className="health-pill total">
            <strong>{health.totalSources || 0}</strong>
            <span>مصدر</span>
          </div>
        </div>
      </div>

      {failedSources.length > 0 ? (
        <div className="health-alert">
          يوجد {failedSources.length} مصدر يحتاج مراجعة.
        </div>
      ) : (
        <div className="health-ok-message">
          كل المصادر تعمل بنجاح.
        </div>
      )}

      <div className="health-list">
        {sources.map((source) => (
          <div key={`${source.platform}_${source.name}`} className="health-source">
            <div>
              <strong>{source.name}</strong>
              <span>{source.platform}</span>
            </div>

            <div className="health-source-meta">
              <span>{source.postsCount || 0} منشور</span>
              <span>{source.durationMs || 0}ms</span>
              <span className={`source-status ${source.status}`}>
                {source.status === "ok" ? "يعمل" : "فشل"}
              </span>
            </div>

            {source.status === "error" ? (
              <p className="source-error">{source.error}</p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function formatDate(value) {
  if (!value) return "غير محدد";

  try {
    return new Date(value).toLocaleString("ar-EG", {
      dateStyle: "short",
      timeStyle: "short"
    });
  } catch {
    return "غير محدد";
  }
}
