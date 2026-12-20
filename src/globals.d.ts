type GitHistory = {
  commits: Record<string, { date: string; parents: string[]; subject: string }>;
  // Newest commit first, main is the first branch.
  branches: { name: string; commits: string[] }[];
  // Lines of git log --graph over all branches.
  graph: string[];
};

// Replaced at build time, see vite.config.ts.
declare const __COMMIT_HASH__: string;
declare const __GIT_HISTORY__: GitHistory;
