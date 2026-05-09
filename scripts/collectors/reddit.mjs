import Parser from "rss-parser";
import crypto from "crypto";

const parser = new Parser();

function hash(input) {
  return crypto.createHash("sha1").update(String(input)).digest("hex");
}

export async function collectReddit(source) {
  const res = await fetch(source.url, {
    headers: {
      "User-Agent": "PulseNewsAI/0.1 personal trend monitor"
    }
  });

  if (!res.ok) {
    throw new Error(`Reddit RSS failed: ${res.status} ${res.statusText}`);
  }

  const xml = await res.text();
  const feed = await parser.parseString(xml);

  return feed.items.map((item) => {
    const text = `${item.title || ""}\n${item.contentSnippet || ""}`.trim();

    return {
      id: `reddit_${hash(item.link || item.guid || item.title)}`,
      platform: "reddit",
      source: source.name,
      language: source.languageHint || "en",
      text,
      url: item.link || source.url,
      publishedAt: item.isoDate || new Date().toISOString()
    };
  });
}
