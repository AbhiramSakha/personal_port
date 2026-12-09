import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(ROOT_DIR, "public", "projects.json");

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "AbhiramSakha";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

// Curated display metadata so featured and active portfolio repositories
// keep clean titles, descriptions, and tech tags while stars, forks,
// languages, and timestamps stay synced from GitHub.
const CURATED_REPOS = {
  "chemistry-frontend": {
    displayName: "Chemistry Frontend",
    description:
      "Interactive frontend web application built with JavaScript for exploring chemistry concepts and workflows.",
    tech: ["JavaScript", "Frontend", "Web App"],
  },
  PowerBi_retail_sales: {
    displayName: "Power BI Retail Sales",
    description:
      "Retail sales analytics and Python data processing pipeline paired with Power BI insights and reporting.",
    tech: ["Python", "Power BI", "Data Analytics"],
  },
  "Air-Quality-checker": {
    displayName: "Air Quality Checker",
    description:
      "Web application for monitoring and checking air quality metrics with a clean responsive interface.",
    tech: ["HTML", "CSS", "JavaScript"],
  },
  "Learning-Courses": {
    displayName: "Learning Courses",
    description:
      "Curated web interface showcasing structured learning courses, modules, and interactive study resources.",
    tech: ["HTML", "CSS", "Web Design"],
  },
  Mvr: {
    displayName: "MVR Web Project",
    description:
      "Modern responsive web interface crafted with custom CSS styling and clean component structure.",
    tech: ["CSS", "HTML", "Responsive UI"],
  },
  "ai-generator": {
    displayName: "AI Generator",
    description:
      "AI-powered web application interface for generating and previewing intelligent outputs.",
    tech: ["CSS", "JavaScript", "AI"],
  },
  Sample_Jarvis_Preparetion: {
    displayName: "Jarvis Assistant Prototype",
    description:
      "Python-based personal voice/automation assistant prototype exploring task execution and AI workflows.",
    tech: ["Python", "Automation", "AI"],
  },
  Octacept: {
    displayName: "Octacept",
    description:
      "TypeScript web application engineered with modern component architecture and responsive styling.",
    tech: ["TypeScript", "React", "Web App"],
  },
  Techsaksham_Train: {
    displayName: "TechSaksham AI/ML Training",
    description:
      "Machine learning notebooks and applied data science exercises built during the TechSaksham training program.",
    tech: ["Python", "Jupyter", "Machine Learning"],
  },
  Unstop_100_days_Challenge: {
    displayName: "Unstop 100 Days Challenge",
    description:
      "Python algorithmic problem-solving and daily coding challenge solutions for the 100-day coding streak.",
    tech: ["Python", "DSA", "Problem Solving"],
  },
  Hospital_Management: {
    displayName: "Hospital Management System",
    description:
      "TypeScript application for managing hospital operations, patient workflows, and scheduling.",
    tech: ["TypeScript", "React", "Full Stack"],
  },
  personal_port: {
    displayName: "Personal Portfolio",
    description:
      "Developer portfolio built with React, TypeScript, Tailwind CSS, and Framer Motion showcasing projects and GitHub activity.",
    tech: ["TypeScript", "React", "TailwindCSS"],
  },
  "Smart-Task": {
    displayName: "Smart Task",
    description:
      "Task management web application designed for organizing daily productivity and tracking priorities.",
    tech: ["HTML", "CSS", "JavaScript"],
  },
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

function parseStreakFromContributionsHtml(html) {
  const cellMatches = [...html.matchAll(/<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)];
  const cells = cellMatches
    .map((m) => {
      const tag = m[0];
      const date = m[1];
      const levelMatch = tag.match(/data-level="(\d+)"/);
      const level = levelMatch ? parseInt(levelMatch[1], 10) : 0;
      return { date, level };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  if (cells.length === 0) {
    return null;
  }

  let idx = cells.length - 1;
  const activeToday = cells[idx].level > 0;
  if (cells[idx].level === 0) {
    idx -= 1;
  }

  let current = 0;
  let startDate = null;
  const lastActiveDate = idx >= 0 && cells[idx].level > 0 ? cells[idx].date : null;
  while (idx >= 0 && cells[idx].level > 0) {
    startDate = cells[idx].date;
    current += 1;
    idx -= 1;
  }

  let longest = 0;
  let running = 0;
  for (const cell of cells) {
    if (cell.level > 0) {
      running += 1;
      if (running > longest) {
        longest = running;
      }
    } else {
      running = 0;
    }
  }

  return {
    current,
    longest,
    startDate,
    lastActiveDate,
    activeToday,
    recentDays: cells.slice(-14),
  };
}

async function fetchContributionsAndStreak(username) {
  try {
    const html = await fetchText(`https://github.com/users/${username}/contributions`);
    const match = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
    const contributions = match ? parseInt(match[1].replace(/,/g, ""), 10) : null;
    const streak = parseStreakFromContributionsHtml(html);
    return { contributions, streak };
  } catch {
    return { contributions: null, streak: null };
  }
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

  const { contributions, streak } = await fetchContributionsAndStreak(username);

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
    streak,
    rawRepos: repos.map((repo) => ({
      name: repo.name,
      description: repo.description || "",
      language: repo.language || "",
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      html_url: repo.html_url,
      homepage: repo.homepage || "",
      updated_at: repo.pushed_at || repo.updated_at || "",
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

  const { contributions, streak } = await fetchContributionsAndStreak(username);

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
    streak,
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
      present: false,
    };
  });

  // Present repositories order: original (non-fork) repos sorted by most recently updated
  normalized.sort((a, b) => {
    if (a.fork !== b.fork) return a.fork ? 1 : -1;
    const dateDiff = (b.updated_at || "").localeCompare(a.updated_at || "");
    if (dateDiff !== 0) return dateDiff;
    return (b.stars || 0) - (a.stars || 0);
  });

  // Mark top 6 most recent non-fork project repos (excluding the profile README repo) as present
  let presentCount = 0;
  for (const repo of normalized) {
    if (
      !repo.fork &&
      repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase() &&
      presentCount < 6
    ) {
      repo.present = true;
      presentCount += 1;
    }
  }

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

  const streak = fetched.streak || {
    current: 0,
    longest: 0,
    startDate: null,
    lastActiveDate: null,
    activeToday: false,
    recentDays: [],
  };

  const coreData = {
    username: GITHUB_USERNAME,
    profile: {
      ...fetched.profile,
      total_stars: totalStars,
    },
    streak,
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
    streak: coreData.streak,
    languages: coreData.languages,
    repositories: coreData.repositories,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(
    `Wrote ${repositories.length} repositories (${totalStars} total stars, ${streak.current}-day streak) to ${OUTPUT_PATH}`
  );
}

main().catch((err) => {
  console.error("Failed to update projects.json:", err);
  process.exitCode = 1;
});
