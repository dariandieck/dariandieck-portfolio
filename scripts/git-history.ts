// Reads the history for the git commands in the terminal, at build time. All of
// it is public on the site, so this is only hash, day and first line of the
// message, and only branches that are on GitHub.

import { execFileSync } from "node:child_process";

const LIMIT = "-n10"; // Per branch, older commits never reach the site.
const REMOTE = "refs/remotes/origin/";

export function git(...args: string[]) {
  return execFileSync("git", args, {
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    timeout: 30_000,
  }).trimEnd();
}

export function readGitHistory(commitSha: string): GitHistory {
  if (process.env.WORKERS_CI) fetchMissing();

  const tips = git("for-each-ref", "--format=%(refname) %(objectname)", REMOTE)
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [ref, sha] = line.split(" ");
      return { name: ref.slice(REMOTE.length), sha };
    })
    .filter(({ name }) => name !== "HEAD" && name !== "main");
  const mainTip = { name: "main", sha: commitSha };

  const commits: GitHistory["commits"] = {};
  const branches = [mainTip, ...tips].map(({ name, sha }) => ({
    name,
    commits: git("log", sha, LIMIT, "--abbrev=7", "--format=%h%x09%cs%x09%p%x09%s")
      .split("\n")
      .map((line) => {
        const [hash, date, parents, ...subject] = line.split("\t");
        commits[hash] = {
          date,
          parents: parents.split(" ").filter(Boolean),
          subject: subject.join(" "),
        };
        return hash;
      }),
  }));

  const graph = git(
    "log",
    ...[mainTip, ...tips].map(({ sha }) => sha),
    LIMIT,
    "--graph",
    "--abbrev=7",
    "--format=%h %s",
  ).split("\n");

  return { commits, branches, graph };
}

// Cloudflare may check out only the newest commit of one branch.
function fetchMissing() {
  const shallow = git("rev-parse", "--is-shallow-repository") === "true";
  try {
    git(
      "fetch",
      "--quiet",
      ...(shallow ? ["--deepen=50"] : []),
      "origin",
      `+refs/heads/*:${REMOTE}*`,
    );
  } catch {
    console.warn("Could not load the full git history, git log will be short.");
  }
}
