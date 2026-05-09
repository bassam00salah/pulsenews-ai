export async function getTrends() {
  return fetchJson("/data/trends.latest.json", "Failed to load trends");
}

export async function getPosts() {
  return fetchJson("/data/posts.latest.json", "Failed to load posts");
}

export async function getSourcesHealth() {
  return fetchJson("/data/sources.health.json", "Failed to load sources health");
}

async function fetchJson(path, errorMessage) {
  const res = await fetch(`${path}?t=${Date.now()}`, {
    cache: "no-store"
  });

  if (!res.ok) {
    throw new Error(errorMessage);
  }

  return res.json();
}
