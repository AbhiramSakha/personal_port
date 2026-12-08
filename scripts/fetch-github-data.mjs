import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(ROOT_DIR, "public", "projects.json");

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "AbhiramSakha";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

// Curated display metadata for featured portfolio repositories so automated
// refreshes preserve clean titles, descriptions, and tech tags while updating
// stars, forks, languages, and new repositories from GitHub.
const CURATED_REPOS = {
  FMML_Project_and_Labs: {
    displayName: "FMML Project & Labs",
    description:
      "Machine Learning project and lab submissions covering supervised/unsupervised learning, neural networks, and model evaluation techniques.",
    tech: ["Python", "Jupyter", "scikit-learn", "NumPy", "Pandas"],
    featured: true,
  },
  "APSSDC_CS-PROJECT-Batch-2": {
    displayName: "APSSDC CS Project Batch 2",
    description:
      "Comprehensive computer science project built during APSSDC training, focusing on Python-based application development and real-world problem solving.",
    tech: ["Python", "Flask", "MySQL"],
    featured: true,
  },
  "APSSDC_AIML-PROJECT-Batch-3": {
    displayName: "APSSDC AI/ML Project Batch 3",
    description:
      "AI and Machine Learning project built during APSSDC training, implementing ML models for data analysis and predictions.",
    tech: ["Python", "TensorFlow", "Pandas", "Matplotlib"],
    featured: true,
  },
  ICT_Academy_Java: {
    displayName: "ICT Academy Java",
    description:
      "Java programming coursework and projects from ICT Academy training, covering OOP concepts and application development.",
    tech: ["Java", "OOP", "Data Structures"],
    language: "Java",
    featured: true,
  },
  "Colab-Submissions-": {
    displayName: "Colab Submissions",
    description:
      "Collection of Google Colab notebooks for Project Nest, featuring data analysis, ML experiments, and interactive visualizations.",
    tech: ["Python", "Colab", "NumPy", "Pandas"],
    featured: true,
  },
  "FMML-Module-5-Project": {
    displayName: "FMML Module 5 Project",
    description:
      "Advanced ML module project focusing on deep learning fundamentals, model optimization, and neural network architectures.",
    tech: ["Python", "Deep Learning", "PyTorch"],
    featured: true,
  },
};

const LANGUAGE_COLORS = {
  Python: "bg-blue-500",
  "Jupyter Notebook": "bg-orange-500",
  Java: "bg-red-500",
  JavaScript: "bg-yellow-400",
  TypeScript: "bg-sky-400",
  HTML: "bg-emerald-400",
  CSS: "bg-purple-400",
  Other: "bg-gray-400",
};

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function formatRepoTitle(name) {
  return name.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}

async function fetchText(url, headers = {}) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "personal-port-sync",
      ...headers,
    },
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} for ${url}`);
    err.status = res.status;
    throw err;
  }
  return res.text();
}

async function fetchJson(url) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "personal-port-sync",
  };
  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = new Error(`GitHub API HTTP ${res.status}: ${body.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function fetchContributionsCount(username) {
  try {
    const html = await fetchText(`https://github.com/users/${username}/contributions`);
    const match = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
    if (match) {
      return parseInt(match[1].replace(/,/g, ""), 10);
    }
  } catch {
    // ignore and let caller fall back
  }
  return null;
}

async function fetchViaGitHubRestApi(username) {
  const user = await fetchJson(`https://api.github.com/users/${username}`);
  const repos = [];
  let page = 1;
  while (true) {
    const batch = await fetchJson(
      `https://api.github.com/users/${username}/repos?per_page=100&sort=updated&page=${page}`
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }

  const contributions = await fetchContributionsCount(username);

  return {
    profile: {
      name: user.name || "Abhiram Sakha",
      bio: user.bio || "Full Stack Developer & AI Engineer",
      public_repos: user.public_repos ?? repos.length,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      contributions: contributions ?? 1660,
      html_url: user.html_url || `https://github.com/${username}`,
    },
    rawRepos: repos.map((repo) => ({
      name: repo.name,
      description: repo.description || "",
      language: repo.language || "",
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      html_url: repo.html_url,
      homepage: repo.homepage || "",
      updated_at: repo.updated_at || repo.pushed_at || "",
      fork: Boolean(repo.fork),
    })),
  };
}

function parseHtmlRepos(html, username) {
  const blocks = html.split(/<li[^>]*itemprop="owns"[^>]*>/i).slice(1);
  return blocks.map((block) => {
    const endIdx = block.indexOf("</li>");
    const b = endIdx !== -1 ? block.slice(0, endIdx) : block;
    const nameMatch = b.match(/itemprop="name codeRepository"[^>]*>\s*([^<]+)\s*<\/a>/i);
    const descMatch = b.match(/itemprop="description"[^>]*>([\s\S]*?)<\/p>/i);
    const langMatch = b.match(/itemprop="programmingLanguage"[^>]*>([^<]+)<\/span>/i);
    const starsMatch = b.match(/href="[^"]*\/stargazers"[^>]*>[\s\S]*?<\/svg>\s*([\d,]+)/i);
    const forksMatch = b.match(/href="[^"]*\/forks"[^>]*>[\s\S]*?<\/svg>\s*([\d,]+)/i);
    const updatedMatch = b.match(/<relative-time[^>]*datetime="([^"]+)"/i);
    const isFork = /Forked from/i.test(b);

    const name = nameMatch ? decodeHtml(nameMatch[1]) : "";
    return {
      name,
      description: descMatch ? decodeHtml(descMatch[1].replace(/<[^>]+>/g, "")) : "",
      language: langMatch ? decodeHtml(langMatch[1]) : "",
      topics: [],
      stars: starsMatch ? parseInt(starsMatch[1].replace(/,/g, ""), 10) : 0,
      forks: forksMatch ? parseInt(forksMatch[1].replace(/,/g, ""), 10) : 0,
      html_url: `https://github.com/${username}/${name}`,
      homepage: "",
      updated_at: updatedMatch ? updatedMatch[1] : "",
      fork: isFork,
    };
  });
}

async function fetchViaPublicHtml(username) {
  const profileHtml = await fetchText(`https://github.com/${username}`);
  const counterMatch = profileHtml.match(/Repositories[\s\S]{0,200}?Counter[^>]*>(\d+)</i);
  const followersMatch = profileHtml.match(/<span class="text-bold color-fg-default">(\d+)<\/span>\s*followers/i);
  const followingMatch = profileHtml.match(/<span class="text-bold color-fg-default">(\d+)<\/span>\s*following/i);

  const rawRepos = [];
  let page = 1;
  while (page <= 10) {
    const html = await fetchText(`https://github.com/${username}?page=${page}&tab=repositories`);
    const parsed = parseHtmlRepos(html, username);
    if (parsed.length === 0) break;
    rawRepos.push(...parsed);
    if (!html.includes(`page=${page + 1}`)) break;
    page += 1;
  }

  const contributions = await fetchContributionsCount(username);

  return {
    profile: {
      name: "Abhiram Sakha",
      bio: "Full Stack Developer & AI Engineer",
      public_repos: counterMatch ? parseInt(counterMatch[1], 10) : rawRepos.length,
      followers: followersMatch ? parseInt(followersMatch[1], 10) : 0,
      following: followingMatch ? parseInt(followingMatch[1], 10) : 0,
      contributions: contributions ?? 1660,
      html_url: `https://github.com/${username}`,
    },
    rawRepos,
  };
}

function buildLanguagesSummary(repositories) {
  const nonForks = repositories.filter((r) => !r.fork);
  const source = nonForks.length > 0 ? nonForks : repositories;

  const counts = {};
  for (const repo of source) {
    const lang = repo.language && repo.language.trim() ? repo.language.trim() : "Other";
    counts[lang] = (counts[lang] || 0) + 1;
  }

  const total = Object.values(counts).reduce((sum, c) => sum + c, 0) || 1;
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  const top = sorted.slice(0, 5);
  const restCount = sorted.slice(5).reduce((sum, [, count]) => sum + count, 0);
  if (restCount > 0) {
    const existingOther = top.find(([name]) => name === "Other");
    if (existingOther) {
      existingOther[1] += restCount;
    } else {
      top.push(["Other", restCount]);
    }
  }

  let runningPct = 0;
  return top.map(([name, count], idx) => {
    const pct =
      idx === top.length - 1
        ? Math.max(1, 100 - runningPct)
        : Math.max(1, Math.round((count / total) * 100));
    runningPct += pct;
    return {
      name,
      pct,
      count,
      color: LANGUAGE_COLORS[name] || "bg-gray-400",
    };
  });
}

function normalizeRepositories(rawRepos) {
  const normalized = rawRepos.map((repo) => {
    const curated = CURATED_REPOS[repo.name] || {};
    const language = repo.language || curated.language || "Other";
    const description =
      curated.description ||
      repo.description ||
      (language !== "Other"
        ? `${language} project repository by ${GITHUB_USERNAME}.`
        : `Public GitHub repository by ${GITHUB_USERNAME}.`);

    const tech =
      curated.tech && curated.tech.length > 0
        ? curated.tech
        : repo.topics && repo.topics.length > 0
        ? repo.topics.slice(0, 5)
        : language !== "Other"
        ? [language]
        : ["GitHub"];

    return {
      name: repo.name,
      displayName: curated.displayName || formatRepoTitle(repo.name),
      description,
      tech,
      language,
      stars: repo.stars ?? 0,
      forks: repo.forks ?? 0,
      html_url: repo.html_url,
      homepage: repo.homepage || "",
      updated_at: repo.updated_at || "",
      fork: Boolean(repo.fork),
      featured: Boolean(curated.featured),
    };
  });

  const featuredOrder = Object.keys(CURATED_REPOS);
  normalized.sort((a, b) => {
    if (a.featured && b.featured) {
      return featuredOrder.indexOf(a.name) - featuredOrder.indexOf(b.name);
    }
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.fork !== b.fork) return a.fork ? 1 : -1;
    if (b.stars !== a.stars) return b.stars - a.stars;
    return (b.updated_at || "").localeCompare(a.updated_at || "");
  });

  return normalized;
}

async function main() {
  let fetched;
  try {
    fetched = await fetchViaGitHubRestApi(GITHUB_USERNAME);
    console.log("Fetched GitHub data via REST API.");
  } catch (apiErr) {
    console.warn(`REST API unavailable (${apiErr.message}). Falling back to public GitHub HTML...`);
    fetched = await fetchViaPublicHtml(GITHUB_USERNAME);
    console.log("Fetched GitHub data via public HTML.");
  }

  if (!fetched.rawRepos || fetched.rawRepos.length === 0) {
    throw new Error("No repositories returned; aborting without overwriting projects.json.");
  }

  const repositories = normalizeRepositories(fetched.rawRepos);
  const totalStars = repositories.reduce((sum, r) => sum + (r.stars || 0), 0);
  const languages = buildLanguagesSummary(repositories);

  const coreData = {
    username: GITHUB_USERNAME,
    profile: {
      ...fetched.profile,
      total_stars: totalStars,
    },
    languages,
    repositories,
  };

  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      const existing = JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8"));
      const { updatedAt: _prevUpdatedAt, ...existingCore } = existing;
      if (JSON.stringify(existingCore) === JSON.stringify(coreData)) {
        console.log("No changes detected in GitHub data; keeping existing projects.json.");
        return;
      }
    } catch {
      // Ignore invalid existing JSON and overwrite
    }
  }

  const payload = {
    username: coreData.username,
    updatedAt: new Date().toISOString(),
    profile: coreData.profile,
    languages: coreData.languages,
    repositories: coreData.repositories,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(
    `Wrote ${repositories.length} repositories (${totalStars} total stars) to ${OUTPUT_PATH}`
  );
}

main().catch((err) => {
  console.error("Failed to update projects.json:", err);
  process.exitCode = 1;
});
