// Writes src/data/projects.json from my public GitHub repos.
// Run it by hand: npm run projects
//
// Edits in projects.json survive: projects.github.json remembers what GitHub
// returned last time. A field that differs from it was edited by hand and stays
// as it is; every other field gets the new value from GitHub.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Project } from "../src/data/projects.ts";

const USER = "dariandieck";

// Projects I contributed to that belong to another account.
const COLLABORATIONS = ["F1nnSBK/hyperxiv"];

const CONFIG = new URL("../src/data/projects.json", import.meta.url);
const LAST_FETCH = new URL("./projects.github.json", import.meta.url);

type ApiRepo = {
  name: string;
  full_name: string;
  owner: { login: string };
  description: string | null;
  topics: string[];
  html_url: string;
  homepage: string | null;
  created_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

// "order" is my own choice and does not come from GitHub.
type GitHubProject = Omit<Project, "order">;

const fetched = await fetchProjects();
const config = read<Project>(CONFIG);
const lastFetch = read<GitHubProject>(LAST_FETCH);

const log: string[] = [];
const find = <T extends GitHubProject>(projects: T[], repo: string) =>
  projects.find((project) => project.repo === repo);

const updated = config.map((project) => {
  const fresh = find(fetched, project.repo);
  if (!fresh) {
    log.push(`! ${project.repo}: not found on GitHub anymore, left as it is`);
    return project;
  }
  return merge(project, fresh, find(lastFetch, project.repo));
});

// New projects go to the end.
let lastOrder = Math.max(0, ...updated.map((project) => project.order));
for (const fresh of fetched) {
  if (find(config, fresh.repo)) continue;
  const { include, ...fields } = fresh;
  updated.push({ ...fields, order: ++lastOrder, include });
  log.push(`+ ${fresh.repo}: new, order: ${lastOrder}, include: ${include}`);
}

write(
  CONFIG,
  updated.sort((a, b) => a.order - b.order),
);
// Repos that are gone stay remembered, in case they come back.
write(LAST_FETCH, [
  ...fetched,
  ...lastFetch.filter((project) => !find(fetched, project.repo)),
]);
console.log(log.join("\n") || "Nothing changed.");

function merge(
  current: Project,
  fresh: GitHubProject,
  last?: GitHubProject,
): Project {
  // Fields that are not from GitHub stay, "include" stays last.
  const { include: _, ...fields } = { ...fresh, ...current };
  const merged: Record<string, unknown> = { ...fields, include: undefined };

  for (const key of Object.keys(fresh) as (keyof GitHubProject)[]) {
    const missing = !(key in current);
    const edited = !missing && (!last || !same(current[key], last[key]));
    merged[key] = edited ? current[key] : fresh[key];

    if (edited && !same(current[key], fresh[key])) {
      log.push(`  ${current.repo}: kept your "${key}"`);
    } else if (!same(current[key], fresh[key])) {
      log.push(`~ ${current.repo}: updated "${key}"`);
    }
  }
  return merged as Project;
}

function same(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function read<T>(file: URL): T[] {
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
}

function write(file: URL, projects: GitHubProject[]) {
  writeFileSync(file, `${JSON.stringify(projects, null, 2)}\n`);
}

async function fetchProjects(): Promise<GitHubProject[]> {
  const [own, ...collaborations] = await Promise.all([
    get<ApiRepo[]>(`/users/${USER}/repos?per_page=100`),
    ...COLLABORATIONS.map((repo) => get<ApiRepo>(`/repos/${repo}`)),
  ]);
  const repos = [...own, ...collaborations].sort((a, b) =>
    b.pushed_at.localeCompare(a.pushed_at),
  );

  return Promise.all(
    repos.map(async (repo) => ({
      repo: repo.full_name,
      name: repo.name,
      description: repo.description ?? "",
      technologies: await fetchTopLanguages(repo.full_name),
      keywords: repo.topics,
      website: normalizeUrl(repo.homepage),
      sourceCode: repo.html_url,
      collaborators: repo.owner.login === USER ? [] : [repo.owner.login],
      createdAt: repo.created_at.slice(0, 10),
      updatedAt: repo.pushed_at.slice(0, 10),
      include: !repo.fork && !repo.archived,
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
  if (!url) return "";
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}
