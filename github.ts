const USER = "dariandieck";

export type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  url: string;
  homepage: string | null;
  pushedAt: string;
};

type ApiRepo = {
  name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

// Runs at build time, see vite.config.ts. Throws on failure, so a broken build
// never replaces the live site with an empty project list.
export async function fetchRepos(): Promise<Repo[]> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(
    `https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        // Optional: raises the limit of 60 requests per hour and IP address.
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      signal: AbortSignal.timeout(15_000),
    },
  );
  if (!response.ok) {
    throw new Error(`GitHub API: ${response.status} ${await response.text()}`);
  }

  const repos = (await response.json()) as ApiRepo[];
  return repos
    .filter((repo) => !repo.fork && !repo.archived)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      url: repo.html_url,
      homepage: normalizeUrl(repo.homepage),
      pushedAt: repo.pushed_at,
    }));
}

// GitHub stores the homepage exactly as typed, often without a protocol.
function normalizeUrl(url: string | null) {
  if (!url) return null;
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}
