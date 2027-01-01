#!/usr/bin/env node
/**
 * Syncs a public LeetCode submission calendar heatmap and solved-problem counts
 * into `frontend/src/data/leetcode-data.json`.
 *
 * Usage:
 *   LEETCODE_USERNAME=<your_username> node scripts/sync-leetcode.mjs
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = (process.env.LEETCODE_USERNAME || '').trim();
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(__dirname, '../frontend/src/data/leetcode-data.json');

if (!USERNAME) {
  console.error('Set LEETCODE_USERNAME before running sync-leetcode.mjs');
  process.exit(1);
}

const QUERY = `
  query userProfileAndCalendar($username: String!, $year: Int) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      userCalendar(year: $year) {
        activeYears
        streak
        totalActiveDays
        submissionCalendar
      }
    }
  }
`;

function toLevel(count) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

function buildLast365Days(calendarMap) {
  const days = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  for (let i = 364; i >= 0; i -= 1) {
    const dt = new Date(today);
    dt.setUTCDate(today.getUTCDate() - i);
    const key = dt.toISOString().slice(0, 10);
    const count = Number(calendarMap.get(key) || 0);
    days.push({
      date: key,
      count,
      level: toLevel(count),
    });
  }
  return days;
}

function computeLongestStreak(days) {
  let max = 0;
  let cur = 0;
  for (const d of days) {
    if (d.count > 0) {
      cur += 1;
      if (cur > max) max = cur;
    } else {
      cur = 0;
    }
  }
  return max;
}

async function fetchCalendarYear(year) {
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: 'https://leetcode.com',
      'User-Agent': 'portfolio-leetcode-sync',
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { username: USERNAME, year },
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from LeetCode GraphQL`);
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '));
  }
  return json.data?.matchedUser || null;
}

async function main() {
  const currentYear = new Date().getUTCFullYear();
  console.log(`Syncing LeetCode data for @${USERNAME}...`);

  const [curr, prev] = await Promise.all([
    fetchCalendarYear(currentYear),
    fetchCalendarYear(currentYear - 1),
  ]);

  if (!curr) {
    throw new Error(`LeetCode user "${USERNAME}" not found`);
  }

  const calendarMap = new Map();
  for (const block of [prev, curr]) {
    const rawStr = block?.userCalendar?.submissionCalendar;
    if (!rawStr) continue;
    const parsed = JSON.parse(rawStr);
    for (const [ts, count] of Object.entries(parsed)) {
      const dateStr = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
      calendarMap.set(dateStr, (calendarMap.get(dateStr) || 0) + Number(count));
    }
  }

  const contributions = buildLast365Days(calendarMap);
  const totalSubmissions = contributions.reduce((acc, d) => acc + d.count, 0);

  const acCounts = {};
  for (const row of curr.submitStatsGlobal?.acSubmissionNum || []) {
    acCounts[row.difficulty] = Number(row.count) || 0;
  }

  const payload = {
    configured: true,
    username: curr.username || USERNAME,
    syncedAt: new Date().toISOString(),
    profileUrl: `https://leetcode.com/u/${curr.username || USERNAME}/`,
    ranking: Number(curr.profile?.ranking) || null,
    totalSolved: acCounts.All || 0,
    easySolved: acCounts.Easy || 0,
    mediumSolved: acCounts.Medium || 0,
    hardSolved: acCounts.Hard || 0,
    totalActiveDays: Number(curr.userCalendar?.totalActiveDays) || contributions.filter((d) => d.count > 0).length,
    longestStreak: Math.max(
      Number(curr.userCalendar?.streak) || 0,
      computeLongestStreak(contributions)
    ),
    totalLastYear: totalSubmissions,
    contributions,
  };

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(
    `Saved ${contributions.length} days (${payload.totalSolved} solved, ${totalSubmissions} submissions) -> ${OUT_FILE}`
  );
}

main().catch((err) => {
  console.error('LeetCode sync failed:', err.message);
  process.exit(1);
});
