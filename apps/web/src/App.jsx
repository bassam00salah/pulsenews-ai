import { useEffect, useMemo, useState } from "react";
import {
  getPosts,
  getSourcesHealth,
  getTrends
} from "./services/dataApi.js";
import HealthPanel from "./components/HealthPanel.jsx";
import TrendCard from "./components/TrendCard.jsx";
import TrendDetails from "./components/TrendDetails.jsx";
import TrendFilters from "./components/TrendFilters.jsx";

export default function App() {
  const [trends, setTrends] = useState([]);
  const [posts, setPosts] = useState([]);
  const [health, setHealth] = useState(null);
  const [selectedTrend, setSelectedTrend] = useState(null);
  const [status, setStatus] = useState("loading");

  const [query, setQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [velocityFilter, setVelocityFilter] = useState("all");
  const [sortMode, setSortMode] = useState("score");

  useEffect(() => {
    loadData();

    const timer = setInterval(loadData, 60_000);
    return () => clearInterval(timer);
  }, []);

  async function loadData() {
    try {
      setStatus("loading");

      const [nextTrends, nextPosts, nextHealth] = await Promise.all([
        getTrends(),
        getPosts(),
        getSourcesHealth()
      ]);

      setTrends(Array.isArray(nextTrends) ? nextTrends : []);
      setPosts(Array.isArray(nextPosts) ? nextPosts : []);
      setHealth(nextHealth || null);
      setStatus("ready");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  const availablePlatforms = useMemo(() => {
    const values = new Set();

    trends.forEach((trend) => {
      trend.platforms?.forEach((platform) => values.add(platform));
    });

    return Array.from(values).sort();
  }, [trends]);

  const availableLanguages = useMemo(() => {
    const values = new Set();

    trends.forEach((trend) => {
      trend.languages?.forEach((language) => values.add(language));
    });

    return Array.from(values).sort();
  }, [trends]);

  const filteredTrends = useMemo(() => {
    const value = query.trim().toLowerCase();

    const result = trends.filter((trend) => {
      if (platformFilter !== "all") {
        const hasPlatform = trend.platforms?.includes(platformFilter);
        if (!hasPlatform) return false;
      }

      if (languageFilter !== "all") {
        const hasLanguage = trend.languages?.includes(languageFilter);
        if (!hasLanguage) return false;
      }

      if (velocityFilter !== "all" && trend.velocity !== velocityFilter) {
        return false;
      }

      if (!value) return true;

      const haystack = [
        trend.title,
        trend.summary,
        ...(trend.entities || []),
        ...(trend.topHashtags || []),
        ...(trend.topKeywords || []),
        ...(trend.topSources || [])
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(value);
    });

    return sortTrends(result, sortMode);
  }, [
    trends,
    query,
    platformFilter,
    languageFilter,
    velocityFilter,
    sortMode
  ]);

  const stats = useMemo(() => {
    const totalPosts = posts.length;
    const totalTrends = trends.length;
    const risingTrends = trends.filter((trend) => trend.velocity === "rising").length;
    const platformsCount = availablePlatforms.length;
    const languagesCount = availableLanguages.length;

    return {
      totalPosts,
      totalTrends,
      risingTrends,
      platformsCount,
      languagesCount
    };
  }, [posts, trends, availablePlatforms, availableLanguages]);

  return (
    <main className="app" dir="rtl">
      <header className="hero">
        <div>
          <p className="eyebrow">PulseNews AI</p>
          <h1>رادار الترندات الاجتماعية</h1>
          <p className="hero-text">
            كروت ترندات يتم توليدها من المنشورات العامة، مع إمكانية فتح كل ترند
            لرؤية المنشورات المرتبطة به ومصدرها ومنصتها ولغتها.
          </p>
        </div>

        <div className="hero-panel">
          <strong>{stats.totalTrends}</strong>
          <span>ترند نشط</span>
        </div>
      </header>

      {selectedTrend ? (
        <TrendDetails
          trend={selectedTrend}
          posts={posts}
          onBack={() => setSelectedTrend(null)}
        />
      ) : (
        <>
          <section className="stats-grid">
            <StatCard label="المنشورات" value={stats.totalPosts} />
            <StatCard label="الترندات الصاعدة" value={stats.risingTrends} />
            <StatCard label="المنصات" value={stats.platformsCount} />
            <StatCard label="اللغات" value={stats.languagesCount} />
          </section>

          <HealthPanel health={health} />

          <TrendFilters
            query={query}
            onQueryChange={setQuery}
            platformFilter={platformFilter}
            onPlatformFilterChange={setPlatformFilter}
            languageFilter={languageFilter}
            onLanguageFilterChange={setLanguageFilter}
            velocityFilter={velocityFilter}
            onVelocityFilterChange={setVelocityFilter}
            sortMode={sortMode}
            onSortModeChange={setSortMode}
            platforms={availablePlatforms}
            languages={availableLanguages}
            onRefresh={loadData}
          />

          {status === "loading" && trends.length === 0 ? (
            <div className="empty-state">جاري تحميل الترندات...</div>
          ) : null}

          {status === "error" ? (
            <div className="error-state">
              حدث خطأ أثناء تحميل ملفات البيانات. تأكد من وجود ملفات JSON داخل
              public/data.
            </div>
          ) : null}

          <div className="results-line">
            يتم عرض {filteredTrends.length} ترند من أصل {trends.length}
          </div>

          <section className="trends-grid">
            {filteredTrends.map((trend) => (
              <TrendCard
                key={trend.id}
                trend={trend}
                onClick={setSelectedTrend}
              />
            ))}
          </section>

          {status === "ready" && filteredTrends.length === 0 ? (
            <div className="empty-state">
              لا توجد ترندات مطابقة للفلاتر الحالية.
            </div>
          ) : null}
        </>
      )}
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function sortTrends(items, sortMode) {
  const copy = [...items];

  if (sortMode === "latest") {
    return copy.sort(
      (a, b) => new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0)
    );
  }

  if (sortMode === "posts") {
    return copy.sort((a, b) => (b.postsCount || 0) - (a.postsCount || 0));
  }

  if (sortMode === "sources") {
    return copy.sort((a, b) => (b.sourcesCount || 0) - (a.sourcesCount || 0));
  }

  return copy.sort((a, b) => (b.score || 0) - (a.score || 0));
}
