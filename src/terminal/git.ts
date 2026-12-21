// Git commands for looking at the history of this site, which is read at build
// time in scripts/git-history.ts.
const { commits, branches, graph } = __GIT_HISTORY__;

const REPO = "https://github.com/dariandieck/dariandieck-portfolio";

export const branchNames = branches.map(({ name }) => name);

type GitCommand = (args: string[]) => string[];

const commands: Record<string, GitCommand> = {
  log: (args) => {
    const limit = readLimit(args);
    if (args.includes("--graph")) return cutGraph(limit).map(addNames);

    const name = readName(args) ?? "main";
    const branch = branches.find((branch) => branch.name === name);
    if (!branch) return unknown(name);
    const hashes = branch.commits.slice(0, limit);
    if (args.includes("--oneline")) {
      return hashes.map((hash) => addNames(`${hash} ${commits[hash].subject}`));
    }
    return hashes.flatMap((hash, i) => [...(i > 0 ? [""] : []), ...full(hash)]);
  },
  show: (args) => {
    const name = readName(args) ?? "main";
    const tip = branches.find((branch) => branch.name === name)?.commits[0];
    const hash =
      tip ??
      (name.length >= 4
        ? Object.keys(commits).find((hash) => hash.startsWith(name.slice(0, 7)))
        : undefined);
    return hash ? full(hash) : unknown(name);
  },
  branch: (args) => {
    const width = Math.max(...branchNames.map((name) => name.length));
    return branches.map(({ name, commits: [tip] }) => {
      const line = `${name === "main" ? "*" : " "} ${name}`;
      return args.some((arg) => /^-a?v/.test(arg))
        ? `${line.padEnd(width + 2)} ${tip} ${commits[tip].subject}`
        : line;
    });
  },
  status: () => ["On branch main", "nothing to commit, working tree clean"],
  diff: () => [],
  blame: () => ["It was Darian. It is always Darian (or maybe Claude, too?)."],
  remote: () => [`origin  ${REPO}.git`],
  pull: () => ["Already up to date."],
  clone: () => [
    REPO,
    "",
    "There is no disk in here, but feel free to do it in your own terminal:",
    `git clone ${REPO}.git`,
  ],
};

const READ_ONLY = /^(add|checkout|commit|merge|push|rebase|reset|rm|switch)$/;

export const gitCommands = Object.keys(commands);

export function git([name, ...args]: string[]) {
  if (!name || name === "help" || name === "--help") {
    return [
      "usage: git <command>",
      "",
      ...gitCommands.map((command) => `   ${command}`),
      "",
      "Try: git log --graph",
    ];
  }
  if (READ_ONLY.test(name)) {
    return [`fatal: cannot ${name}: you can look, but not touch`];
  }
  if (!Object.hasOwn(commands, name)) {
    return [`git: '${name}' is not a git command. See 'git help'.`];
  }
  return commands[name](args);
}

const unknown = (name: string) => [
  `fatal: ambiguous argument '${name}': unknown revision`,
];

// One commit like in git log, merges also name their parents.
function full(hash: string) {
  const { date, parents, subject } = commits[hash];
  return [
    addNames(`commit ${hash}`),
    ...(parents.length > 1 ? [`Merge: ${parents.join(" ")}`] : []),
    "Author: Darian Dieck",
    `Date:   ${date}`,
    "",
    `    ${subject}`,
  ];
}

// Adds the branches that end at a commit, for example: d7a3476 (main).
function addNames(line: string) {
  return line.replace(/\b[0-9a-f]{7}\b/, (hash) => {
    const names = branches
      .filter((branch) => branch.commits[0] === hash)
      .map(({ name }) => name);
    return names.length > 0 ? `${hash} (${names.join(", ")})` : hash;
  });
}

// Understands -3, -n3 and -n 3.
function readLimit(args: string[]) {
  const match = /(?:^| )-n? ?(\d+)(?: |$)/.exec(args.join(" "));
  return match ? Number(match[1]) : undefined;
}

// The first argument that is no option and no number behind -n.
function readName(args: string[]) {
  return args.find((arg, i) => !arg.startsWith("-") && args[i - 1] !== "-n");
}

// Ends the graph after the given number of commits.
function cutGraph(limit = Infinity) {
  let count = 0;
  const end = graph.findIndex(
    (line) => /^[|\\/ ]*\*/.test(line) && ++count > limit,
  );
  return end === -1 ? graph : graph.slice(0, end);
}
