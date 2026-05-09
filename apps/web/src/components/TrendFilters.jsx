export default function TrendFilters({
  query,
  onQueryChange,
  platformFilter,
  onPlatformFilterChange,
  languageFilter,
  onLanguageFilterChange,
  velocityFilter,
  onVelocityFilterChange,
  sortMode,
  onSortModeChange,
  platforms,
  languages,
  onRefresh
}) {
  return (
    <section className="filters-panel">
      <div className="search-row">
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="ابحث داخل الترندات..."
        />

        <button onClick={onRefresh}>
          تحديث
        </button>
      </div>

      <div className="filter-row">
        <select
          value={platformFilter}
          onChange={(e) => onPlatformFilterChange(e.target.value)}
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
          onChange={(e) => onLanguageFilterChange(e.target.value)}
        >
          <option value="all">كل اللغات</option>
          {languages.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>

        <select
          value={velocityFilter}
          onChange={(e) => onVelocityFilterChange(e.target.value)}
        >
          <option value="all">كل الحالات</option>
          <option value="rising">صاعد</option>
          <option value="stable">مستقر</option>
          <option value="falling">هابط</option>
        </select>

        <select
          value={sortMode}
          onChange={(e) => onSortModeChange(e.target.value)}
        >
          <option value="score">الأقوى Score</option>
          <option value="latest">الأحدث</option>
          <option value="posts">الأكثر منشورات</option>
          <option value="sources">الأكثر مصادر</option>
        </select>
      </div>
    </section>
  );
}
