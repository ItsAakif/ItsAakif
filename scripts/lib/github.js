// GitHub fetchers: GraphQL + REST (SPEC §8.2). Never writes files.
// Throws typed errors: NetworkError, RateLimitError, NotFoundError.

import { LOGIN } from "../config.js";

const GRAPHQL_URL = "https://api.github.com/graphql";
const REST_URL = "https://api.github.com";

export class NetworkError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = "NetworkError";
    if (cause) this.cause = cause;
  }
}

export class RateLimitError extends Error {
  constructor(message, retryAfter = 0) {
    super(message);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
  }
}

function resolveToken(token) {
  return token || process.env.GH_TOKEN || process.env.GITHUB_TOKEN || null;
}

async function ghFetch(url, { token, method = "GET", body, headers = {} } = {}) {
  const finalToken = resolveToken(token);
  const h = {
    Accept: "application/vnd.github+json",
    "User-Agent": "profile-pixel-studio",
    "X-GitHub-Api-Version": "2022-11-28",
    ...headers,
  };
  if (finalToken) h.Authorization = `Bearer ${finalToken}`;

  let res;
  try {
    res = await fetch(url, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  } catch (err) {
    throw new NetworkError(`fetch failed: ${url}`, err);
  }

  if (res.status === 404) throw new NotFoundError(`not found: ${url}`);
  if (res.status === 403 || res.status === 429) {
    const retryAfter = Number(res.headers.get("retry-after")) || 0;
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (retryAfter || remaining === "0") throw new RateLimitError(`rate limited: ${url}`, retryAfter);
  }
  if (!res.ok) throw new NetworkError(`HTTP ${res.status}: ${url}`);
  return res.json();
}

async function graphql(token, query, variables) {
  const json = await ghFetch(GRAPHQL_URL, { token, method: "POST", body: { query, variables } });
  if (json.errors && json.errors.length) {
    const message = json.errors.map((e) => e.message).join("; ");
    if (/rate limit|abuse/i.test(message)) throw new RateLimitError(message, 0);
    throw new NetworkError(`GraphQL error: ${message}`);
  }
  return json.data;
}

/** user(login:) -> §7.user */
export async function fetchUser(token) {
  const query = `query($login:String!){
    user(login:$login){
      login name location avatarUrl bio createdAt
      followers{ totalCount }
      repositories(privacy:PUBLIC, ownerAffiliations:OWNER){ totalCount }
    }
  }`;
  const data = await graphql(token, query, { login: LOGIN });
  const u = data.user;
  // GraphQL omits disabled repos (e.g. a disabled fork), so
  // repositories.totalCount can under-count versus the number GitHub shows on
  // the profile. REST /users/:login public_repos is authoritative.
  let publicRepos = u.repositories.totalCount;
  try {
    const rest = await ghFetch(`${REST_URL}/users/${LOGIN}`, { token });
    if (typeof rest.public_repos === "number") publicRepos = rest.public_repos;
  } catch {
    // Keep the GraphQL count if the REST lookup fails.
  }
  return {
    login: u.login,
    name: u.name || "",
    location: u.location || "",
    avatarUrl: u.avatarUrl || "",
    bio: u.bio || "",
    createdAt: u.createdAt,
    followers: u.followers.totalCount,
    publicRepos,
  };
}

/** ISO yyyy-mm-dd for a Date. */
function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

/** GitHub clips the first/last week of a bounded range; pad to a full Sunday-first week (SPEC §7). */
function padWeek(days) {
  while (days.length < 7) {
    const first = new Date(`${days[0].date}T00:00:00Z`);
    if (first.getUTCDay() !== 0) {
      first.setUTCDate(first.getUTCDate() - 1);
      days.unshift({ date: isoDay(first), count: 0 });
    } else {
      const last = new Date(`${days[days.length - 1].date}T00:00:00Z`);
      last.setUTCDate(last.getUTCDate() + 1);
      days.push({ date: isoDay(last), count: 0 });
    }
  }
  return days;
}

/** contributionsCollection between ISO instants -> { total, weeks[], per-type counts } */
export async function fetchYearContributions(token, from, to) {
  const query = `query($login:String!,$from:DateTime!,$to:DateTime!){
    user(login:$login){
      contributionsCollection(from:$from,to:$to){
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        restrictedContributionsCount
        contributionCalendar{
          totalContributions
          weeks{ contributionDays{ date contributionCount } }
        }
      }
    }
  }`;
  const data = await graphql(token, query, { login: LOGIN, from, to });
  const c = data.user.contributionsCollection;
  const cal = c.contributionCalendar;
  return {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w) => ({
      days: padWeek(
        w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
      ),
    })),
    commitContributions: c.totalCommitContributions,
    pullRequestContributions: c.totalPullRequestContributions,
    issueContributions: c.totalIssueContributions,
    restrictedContributions: c.restrictedContributionsCount,
  };
}

/** Sum of per-calendar-year contributions -> { total, perYear } */
export async function fetchAllTimeContributions(token, createdYear) {
  const now = new Date();
  const thisYear = now.getUTCFullYear();
  let total = 0;
  const perYear = {};
  for (let year = createdYear; year <= thisYear; year++) {
    const from = `${year}-01-01T00:00:00Z`;
    const to = year === thisYear ? now.toISOString() : `${year + 1}-01-01T00:00:00Z`;
    const r = await fetchYearContributions(token, from, to);
    perYear[year] = r.total;
    total += r.total;
  }
  return { total, perYear };
}

/** REST /users/:login/repos paged -> [{ name, stars, language, description, url, fork }] */
export async function fetchStarTotals(token, login = LOGIN) {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await ghFetch(
      `${REST_URL}/users/${login}/repos?per_page=100&page=${page}&type=owner&sort=pushed`,
      { token },
    );
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  return repos.map((r) => ({
    name: r.name,
    stars: r.stargazers_count,
    language: r.language,
    description: r.description,
    url: r.html_url,
    fork: r.fork,
  }));
}

/** REST commits?per_page=1, fallback /users/:login/events/public */
export async function fetchLatestCommit(token, owner, repo) {
  const commits = await ghFetch(`${REST_URL}/repos/${owner}/${repo}/commits?per_page=1`, { token });
  if (Array.isArray(commits) && commits.length) {
    const c = commits[0];
    return {
      sha: String(c.sha || "").slice(0, 7),
      message: String(c.commit?.message || "").split("\n")[0],
      date: c.commit?.author?.date || c.commit?.committer?.date || null,
    };
  }
  const events = await ghFetch(`${REST_URL}/users/${owner}/events/public?per_page=100`, { token });
  const ev = events.find((e) => e.type === "PushEvent" && e.repo?.name === `${owner}/${repo}`);
  if (ev) {
    const commitsArr = ev.payload?.commits || [];
    const last = commitsArr[commitsArr.length - 1] || {};
    return {
      sha: String(ev.payload?.head || "").slice(0, 7),
      message: String(last.message || "").split("\n")[0],
      date: ev.created_at || null,
    };
  }
  return null;
}

/** REST /repos/:owner/:repo/languages aggregated -> { language: bytes } */
export async function fetchLanguages(token, owner, repos) {
  const out = {};
  for (const repo of repos) {
    const name = typeof repo === "string" ? repo : repo.name;
    try {
      const langs = await ghFetch(`${REST_URL}/repos/${owner}/${name}/languages`, { token });
      for (const [lang, bytes] of Object.entries(langs)) out[lang] = (out[lang] || 0) + bytes;
    } catch (err) {
      if (err instanceof NotFoundError) continue;
      // Per-repo permission errors (e.g. restricted/disabled repos) must not abort aggregation.
      if (err instanceof NetworkError && /HTTP 40[34]/.test(err.message)) continue;
      throw err;
    }
  }
  return out;
}

export default {
  fetchUser,
  fetchYearContributions,
  fetchAllTimeContributions,
  fetchStarTotals,
  fetchLatestCommit,
  fetchLanguages,
  NetworkError,
  RateLimitError,
  NotFoundError,
};
