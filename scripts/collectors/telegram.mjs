import * as cheerio from "cheerio";
import crypto from "crypto";

function hash(input) {
  return crypto.createHash("sha1").update(String(input)).digest("hex");
}

function cleanText(text) {
  return String(text || "")
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function parseViews(value) {
  if (!value) return null;

  const raw = String(value).trim().toLowerCase();

  if (raw.endsWith("k")) {
    return Math.round(Number.parseFloat(raw) * 1000);
  }

  if (raw.endsWith("m")) {
    return Math.round(Number.parseFloat(raw) * 1000000);
  }

  const n = Number.parseInt(raw.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
}

export async function collectTelegram(source) {
  const res = await fetch(source.url, {
    headers: {
      "User-Agent": "PulseNewsAI/0.1 personal trend monitor"
    }
  });

  if (!res.ok) {
    throw new Error(`Telegram page failed: ${res.status} ${res.statusText}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const posts = [];

  $(".tgme_widget_message").each((_, el) => {
    const message = $(el);

    const text = cleanText(message.find(".tgme_widget_message_text").text());
    const link = message.find(".tgme_widget_message_date").attr("href");
    const datetime = message.find("time").attr("datetime");
    const viewsText = message.find(".tgme_widget_message_views").text();
    const views = parseViews(viewsText);

    if (!text || !link) return;

    posts.push({
      id: `telegram_${hash(link)}`,
      platform: "telegram",
      source: source.name,
      language: source.languageHint || "unknown",
      text,
      url: link,
      publishedAt: datetime || new Date().toISOString(),
      engagement: {
        views
      }
    });
  });

  return posts;
}
