const WEAK_KEYWORDS = new Set([
  "news", "breaking", "update", "video", "watch", "live", "report",
  "says", "said", "after", "before", "about", "over", "under",
  "عاجل", "خبر", "فيديو", "شاهد", "تحديث", "مصدر", "مصادر",
  "اليوم", "الآن", "الان", "جديد", "صور", "تقرير"
]);

export function clusterPostsIntoTrends(posts) {
  const clusters = new Map();

  for (const post of posts) {
    const key = buildClusterKey(post);

    if (!clusters.has(key)) {
      clusters.set(key, {
        id: `trend_${key}`,
        seedPost: post,
        posts: [],
        entities: new Set(),
        hashtags: new Set(),
        keywords: new Set(),
        platforms: new Set(),
        sources: new Set(),
        languages: new Set()
      });
    }

    const cluster = clusters.get(key);

    cluster.posts.push(post);
    post.entities?.forEach((x) => cluster.entities.add(x));
    post.hashtags?.forEach((x) => cluster.hashtags.add(x));
    post.keywords?.forEach((x) => cluster.keywords.add(x));
    cluster.platforms.add(post.platform);
    cluster.sources.add(post.source);
    cluster.languages.add(post.language);
  }

  return Array.from(clusters.values())
    .map(toTrend)
    .filter((trend) => trend.postsCount >= 1)
    .sort((a, b) => b.score - a.score);
}

function buildClusterKey(post) {
  const hashtags = cleanList(post.hashtags || []);
  const entities = cleanList(post.entities || []);
  const keywords = cleanList(post.keywords || []).filter(
    (word) => !WEAK_KEYWORDS.has(word)
  );

  if (hashtags[0]) {
    return normalizeKey(`tag_${hashtags[0]}`);
  }

  if (entities[0] && entities[1]) {
    return normalizeKey(`entities_${entities.slice(0, 2).sort().join("_")}`);
  }

  if (entities[0] && keywords[0]) {
    return normalizeKey(`topic_${entities[0]}_${keywords[0]}`);
  }

  if (entities[0]) {
    return normalizeKey(`entity_${entities[0]}`);
  }

  if (keywords[0] && keywords[1]) {
    return normalizeKey(`keywords_${keywords[0]}_${keywords[1]}`);
  }

  if (keywords[0]) {
    return normalizeKey(`keyword_${keywords[0]}`);
  }

  return normalizeKey(`general_${post.source || "source"}`);
}

function toTrend(cluster) {
  const postsCount = cluster.posts.length;
  const sourcesCount = cluster.sources.size;
  const platformsCount = cluster.platforms.size;
  const languagesCount = cluster.languages.size;

  const recent6hCount = countRecent(cluster.posts, 6);
  const recent24hCount = countRecent(cluster.posts, 24);

  const recencyScore = recent6hCount * 4 + recent24hCount;
  const engagementScore = calculateEngagementScore(cluster.posts);

  const score =
    postsCount * 2 +
    sourcesCount * 5 +
    platformsCount * 8 +
    languagesCount * 6 +
    recencyScore +
    engagementScore;

  return {
    id: cluster.id,
    title: buildTrendTitle(cluster),
    summary: buildSummary(cluster),
    score,
    velocity: buildVelocity(postsCount, recent6hCount),
    postsCount,
    sourcesCount,
    platforms: Array.from(cluster.platforms),
    languages: Array.from(cluster.languages),
    entities: Array.from(cluster.entities),
    topHashtags: Array.from(cluster.hashtags).slice(0, 8),
    topKeywords: Array.from(cluster.keywords)
      .filter((word) => !WEAK_KEYWORDS.has(word))
      .slice(0, 10),
    topSources: Array.from(cluster.sources).slice(0, 8),
    relatedPostIds: cluster.posts.map((p) => p.id),
    firstSeenAt: oldestDate(cluster.posts),
    lastUpdated: latestDate(cluster.posts)
  };
}

function buildTrendTitle(cluster) {
  const hashtag = Array.from(cluster.hashtags)[0];
  const entities = Array.from(cluster.entities);
  const keywords = Array.from(cluster.keywords).filter(
    (word) => !WEAK_KEYWORDS.has(word)
  );

  if (hashtag) return `تصاعد الحديث حول ${hashtag}`;

  if (entities.length >= 2) {
    return `ترند مرتبط بـ ${entities[0]} و ${entities[1]}`;
  }

  if (entities[0] && keywords[0]) {
    return `تصاعد المنشورات حول ${entities[0]} / ${keywords[0]}`;
  }

  if (entities[0]) {
    return `تصاعد المنشورات حول ${entities[0]}`;
  }

  if (keywords[0] && keywords[1]) {
    return `ترند صاعد: ${keywords[0]} / ${keywords[1]}`;
  }

  if (keywords[0]) {
    return `ترند صاعد: ${keywords[0]}`;
  }

  return cluster.seedPost.text.slice(0, 80);
}

function buildSummary(cluster) {
  const platforms = Array.from(cluster.platforms).join("، ");
  const languages = Array.from(cluster.languages).join("، ");

  return `تم رصد ${cluster.posts.length} منشور/منشورات مرتبطة عبر ${platforms} بلغات: ${languages}.`;
}

function buildVelocity(postsCount, recent6hCount) {
  if (postsCount <= 1) return "stable";

  const ratio = recent6hCount / postsCount;

  if (ratio >= 0.65) return "rising";
  if (ratio <= 0.2) return "falling";
  return "stable";
}

function calculateEngagementScore(posts) {
  const totalViews = posts.reduce((sum, post) => {
    const views = post.engagement?.views;
    return sum + (Number.isFinite(views) ? views : 0);
  }, 0);

  if (totalViews <= 0) return 0;
  if (totalViews >= 1000000) return 20;
  if (totalViews >= 250000) return 14;
  if (totalViews >= 50000) return 8;
  if (totalViews >= 10000) return 4;
  return 1;
}

function countRecent(posts, hours) {
  const cutoff = Date.now() - hours * 60 * 60 * 1000;

  return posts.filter((post) => {
    const t = new Date(post.publishedAt).getTime();
    return Number.isFinite(t) && t >= cutoff;
  }).length;
}

function latestDate(posts) {
  const latest = posts
    .map((p) => new Date(p.publishedAt).getTime())
    .filter(Number.isFinite)
    .sort((a, b) => b - a)[0];

  return latest ? new Date(latest).toISOString() : new Date().toISOString();
}

function oldestDate(posts) {
  const oldest = posts
    .map((p) => new Date(p.publishedAt).getTime())
    .filter(Number.isFinite)
    .sort((a, b) => a - b)[0];

  return oldest ? new Date(oldest).toISOString() : new Date().toISOString();
}

function cleanList(items) {
  return Array.from(
    new Set(
      items
        .map((item) => String(item || "").trim().toLowerCase())
        .filter(Boolean)
    )
  );
}

function normalizeKey(value) {
  return String(value || "general")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_#]+/gu, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 120);
}
