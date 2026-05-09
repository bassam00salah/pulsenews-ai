import fs from "fs/promises";
import { collectTelegram } from "./collectors/telegram.mjs";
import { collectReddit } from "./collectors/reddit.mjs";
import {
  extractEntities,
  extractHashtags,
  extractKeywords
} from "./extractSignals.mjs";
import { clusterPostsIntoTrends } from "./clusterTrends.mjs";

const DATA_DIR = "apps/web/public/data";
const POSTS_FILE = `${DATA_DIR}/posts.latest.json`;
const TRENDS_FILE = `${DATA_DIR}/trends.latest.json`;
const HEALTH_FILE = `${DATA_DIR}/sources.health.json`;

const sources = await readJson("config/sources.json", {});
const entitiesConfig = await readJson("config/entities.json", {});

const health = [];
let newPosts = [];

await collectFromGroup({
  platform: "telegram",
  sources: sources.telegram || [],
  collector: collectTelegram
});

await collectFromGroup({
  platform: "reddit",
  sources: sources.reddit || [],
  collector: collectReddit
});

newPosts = newPosts.map(enrichPost);

const oldPosts = await readJson(POSTS_FILE, []);
const mergedPosts = keepRecent(dedupePosts([...oldPosts, ...newPosts]), 48)
  .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

const trends = clusterPostsIntoTrends(mergedPosts);

await fs.mkdir(DATA_DIR, { recursive: true });

await writeJson(POSTS_FILE, mergedPosts);
await writeJson(TRENDS_FILE, trends);
await writeJson(HEALTH_FILE, {
  updatedAt: new Date().toISOString(),
  totalSources: health.length,
  okSources: health.filter((item) => item.status === "ok").length,
  failedSources: health.filter((item) => item.status === "error").length,
  sources: health
});

console.log("--------------------------------------------------");
console.log(`New posts: ${newPosts.length}`);
console.log(`Total recent posts: ${mergedPosts.length}`);
console.log(`Trends: ${trends.length}`);
console.log(`Saved: ${POSTS_FILE}`);
console.log(`Saved: ${TRENDS_FILE}`);
console.log(`Saved: ${HEALTH_FILE}`);

async function collectFromGroup({ platform, sources, collector }) {
  for (const source of sources) {
    const startedAt = Date.now();

    try {
      const posts = await collector(source);
      newPosts.push(...posts);

      health.push({
        platform,
        name: source.name,
        url: source.url,
        status: "ok",
        postsCount: posts.length,
        durationMs: Date.now() - startedAt,
        checkedAt: new Date().toISOString()
      });

      console.log(`${platform}: ${source.name} -> ${posts.length} posts`);
    } catch (err) {
      health.push({
        platform,
        name: source.name,
        url: source.url,
        status: "error",
        postsCount: 0,
        error: err.message,
        durationMs: Date.now() - startedAt,
        checkedAt: new Date().toISOString()
      });

      console.error(`${platform} collector failed: ${source.name}`, err.message);
    }
  }
}

function enrichPost(post) {
  const text = post.text || "";

  return {
    ...post,
    hashtags: extractHashtags(text),
    entities: extractEntities(text, entitiesConfig),
    keywords: extractKeywords(text, 12),
    collectedAt: new Date().toISOString()
  };
}

async function readJson(path, fallback) {
  try {
    const raw = await fs.readFile(path, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(path, data) {
  await fs.writeFile(path, JSON.stringify(data, null, 2), "utf8");
}

function dedupePosts(items) {
  const map = new Map();

  for (const item of items) {
    if (!item?.id) continue;
    map.set(item.id, item);
  }

  return Array.from(map.values());
}

function keepRecent(items, hours) {
  const cutoff = Date.now() - hours * 60 * 60 * 1000;

  return items.filter((item) => {
    const t = new Date(item.publishedAt).getTime();
    return Number.isFinite(t) && t >= cutoff;
  });
}
