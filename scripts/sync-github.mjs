#!/usr/bin/env node
/**
 * Syncs Chinmoy's live GitHub contribution heatmap and basic public profile metrics
 * into `frontend/src/data/github-data.json`.
 *
 * Uses `GITHUB_TOKEN` automatically if provided (higher rate limits for REST API),
 * and works zero-config for public repositories and contributions.
 */

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = process.env.GITHUB_USERNAME || 'imChinmoy';
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(__dirname, '../frontend/src/data/github-data.json');

const LANG_COLORS = {
  TypeScript: '#2B5CFF',
  JavaScript: '#FFD23F',
  Dart: '#00B4AB',
  Kotlin: '#7F52FF',
  Python: '#3572A5',
  'C++': '#FF5E3A',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Shell: '#2A9D5C',
};

const ghHeaders = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'portfolio-github-sync',
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
};

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
}

function computeLongestStreak(days) {
  let max = 0;
  let current = 0;
  for (const d of days) {
    if (d.count > 0) {
      current += 1;
      if (current > max) max = current;
    } else {
      current = 0;
    }
  }
  return max;
}

function computeCurrentStreak(days) {
  let streak = 0;
  // Allow today to have 0 commits while keeping yesterday's active streak alive
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i -= 1;
  while (i >= 0 && days[i].count > 0) {
    streak += 1;
    i -= 1;
  }
  return streak;
}

async function main() {
  console.log(`Syncing GitHub data for @${USERNAME}...`);

  const [contribRes, userRes, reposRes] = await Promise.all([
    fetchJson(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`),
    fetchJson(`https://api.github.com/users/${USERNAME}`, ghHeaders),
    fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`, ghHeaders),
  ]);

  const contributions = Array.isArray(contribRes.contributions)
    ? contribRes.contributions.map((c) => ({
        date: c.date,
        count: Number(c.count) || 0,
        level: Math.min(4, Math.max(0, Number(c.level) || 0)),
      }))
    : [];

  const totalLastYear =
    Number(contribRes?.total?.lastYear) ||
    contributions.reduce((acc, c) => acc + c.count, 0);

  // Aggregate primary language counts across non-fork public repos
  const langCounts = {};
  for (const repo of Array.isArray(reposRes) ? reposRes : []) {
    if (repo.fork || !repo.language) continue;
    langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
  }

  const totalLangRepos = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      repos: count,
      percent: Math.round((count / totalLangRepos) * 100),
      color: LANG_COLORS[name] || '#6B655C',
    }));

  // Normalize percentages to sum nicely to 100
  if (languages.length > 0) {
    const sum = languages.reduce((acc, l) => acc + l.percent, 0);
    if (sum !== 100) {
      languages[0].percent = Math.max(1, languages[0].percent + (100 - sum));
    }
  }

  // Pick a few pinned/popular repo URLs if present
  const repoUrlMap = {};
  for (const repo of Array.isArray(reposRes) ? reposRes : []) {
    if (repo.name && repo.html_url) {
      repoUrlMap[repo.name.toLowerCase()] = {
        url: repo.html_url,
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
      };
    }
  }

  const payload = {
    username: USERNAME,
    syncedAt: new Date().toISOString(),
    profileUrl: userRes.html_url || `https://github.com/${USERNAME}`,
    publicRepos: Number(userRes.public_repos) || 0,
    followers: Number(userRes.followers) || 0,
    totalLastYear,
    currentStreak: computeCurrentStreak(contributions),
    longestStreak: computeLongestStreak(contributions),
    languages,
    repoLinks: repoUrlMap,
    contributions,
  };

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  console.log(
    `Saved ${contributions.length} days (${totalLastYear} contributions, ${payload.publicRepos} repos) -> ${OUT_FILE}`
  );
}

main().catch((err) => {
  console.error('GitHub sync failed:', err.message);
  process.exit(1);
});
