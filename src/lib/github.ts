// Runs at build time in Node (see vite.config.ts), never in the browser.
// The app only imports the Repo type.

const USER = "dariandieck";

// Projects I contributed to that belong to another account.
const COLLABORATIONS = ["F1nnSBK/hyperxiv"];

export type Repo = {
  name: string;
  description: string | null;
  languages: string[];
  url: string;
  homepage: string | null;
  pushedAt: string;
  // Account that owns the repo, if it is not mine.
  collaborator: string | null;
};

type ApiRepo = {
  name: string;
  full_name: string;
  owner: { login: string };
  description: string | null;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

// Throws on failure, so a broken build never replaces the live site with an
// empty project list.
export async function fetchRepos(): Promise<Repo[]> {
  const [own, ...collaborations] = await Promise.all([
    get<ApiRepo[]>(`/users/${USER}/repos?per_page=100`),
    ...COLLABORATIONS.map((repo) => get<ApiRepo>(`/repos/${repo}`)),
  ]);

  const repos = [...own.filter((repo) => !repo.fork), ...collaborations]
    .filter((repo) => !repo.archived)
    .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at));

  return Promise.all(
    repos.map(async (repo) => ({
      name: repo.name,
      description: repo.description,
      languages: await fetchTopLanguages(repo.full_name),
      url: repo.html_url,
      homepage: normalizeUrl(repo.homepage),
      pushedAt: repo.pushed_at,
      collaborator: repo.owner.login === USER ? null : repo.owner.login,
    })),
  );
}

// The three languages with the most code.
async function fetchTopLanguages(repo: string) {
  const bytes = await get<Record<string, number>>(`/repos/${repo}/languages`);
  return Object.entries(bytes)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([language]) => language);
}

async function get<T>(path: string): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      // Optional: raises the limit of 60 requests per hour and IP address.
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(
      `GitHub API ${path}: ${response.status} ${await response.text()}`,
    );
  }
  return (await response.json()) as T;
}

// GitHub stores the homepage exactly as typed, often without a protocol.
function normalizeUrl(url: string | null) {
  if (!url) return null;
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}
