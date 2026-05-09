const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "into", "about",
  "after", "before", "over", "under", "more", "less", "than",
  "من", "في", "على", "عن", "إلى", "الى", "أن", "إن", "ما", "لا", "لم",
  "لن", "قد", "هذا", "هذه", "ذلك", "تلك", "هو", "هي", "هم", "كان",
  "كانت", "بعد", "قبل", "مع", "ضد", "بين", "كل"
]);

export function extractHashtags(text) {
  return Array.from(text.matchAll(/#[\p{L}\p{N}_]+/gu)).map((m) => m[0]);
}

export function extractEntities(text, entitiesConfig) {
  const lower = String(text || "").toLowerCase();
  const found = [];

  for (const [entity, aliases] of Object.entries(entitiesConfig)) {
    const matched = aliases.some((alias) =>
      lower.includes(String(alias).toLowerCase())
    );

    if (matched) {
      found.push(entity);
    }
  }

  return found;
}

export function extractKeywords(text, limit = 10) {
  const words = String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}#\s]/gu, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(Boolean)
    .filter((word) => word.length >= 3)
    .filter((word) => !STOPWORDS.has(word))
    .filter((word) => !word.startsWith("http"));

  const counts = new Map();

  for (const word of words) {
    counts.set(word, (counts.get(word) || 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}
