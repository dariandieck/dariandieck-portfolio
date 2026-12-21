import type { Theme } from "../lib/useTheme";
import { children, find, list, type Node } from "./files";
import { branchNames, git, gitCommands } from "./git";
import {
  browser,
  buildDate,
  engine,
  loadTime,
  packages,
  resolution,
  terminalSize,
  uptime,
} from "./system";
import type { ProgramName } from "./Terminal";

const USER = "visitor";
const HOST = "dariandieck";

// Looks like bash on Linux, but is none.
export const userAndHost = `${USER}@${HOST}`;
export const greeting = [
  `build ${__COMMIT_HASH__}`,
  "Type help to see what you can do.",
  "",
];

// What an effect gets to work with.
export type Stage = {
  terminal: HTMLElement;
  print: (...lines: string[]) => void;
};

type Context = { cwd: string; theme: Theme; history: string[] };

// What a command prints and what it asks the site to do. Nothing typed by the
// visitor is ever executed, only the commands below exist.
type Result = {
  output?: string[];
  goTo?: string;
  openUrl?: string;
  theme?: Theme;
  // Loaded when needed. The next command has to wait until it is over.
  effect?: (stage: Stage) => Promise<void>;
  program?: ProgramName;
  clear?: boolean;
  exit?: boolean;
};

type Command = {
  help?: string; // Commands without help are not in the list, only Tab knows them.
  subcommands?: string[];
  run: (args: string[], context: Context) => Result;
};

const say = (...output: string[]): Result => ({ output });

const commands: Record<string, Command> = {
  help: {
    help: "show this list",
    run: () =>
      say(
        ...Object.entries(commands)
          .filter(([, command]) => command.help)
          .map(([name, command]) => `${name.padEnd(12)}${command.help}`),
      ),
  },
  ls: {
    help: "list files and pages",
    run: (args, { cwd }) => {
      const flags = args.filter((arg) => arg.startsWith("-")).join("");
      const target = args.find((arg) => !arg.startsWith("-")) ?? ".";
      const found = find(cwd, target);
      if (!found) {
        return say(`ls: cannot access '${target}': No such file or directory`);
      }
      const { path, node } = found;
      const isFile = node.type === "file";
      if (!flags.includes("l")) {
        return say(isFile ? target : list(path).join("  "));
      }
      if (isFile) return say(longLine(target, node));
      const entries = children(path);
      return say(
        `total ${entries.length}`,
        ...entries.map(({ name, node }) => longLine(name, node)),
      );
    },
  },
  cd: {
    help: "navigate the website, for example: cd portfolio",
    run: ([target = "/"], { cwd }) => {
      const found = find(cwd, target);
      if (!found) return say(`bash: cd: ${target}: No such file or directory`);
      if (found.node.type === "file") {
        return say(`bash: cd: ${target}: Not a directory`);
      }
      return found.path === cwd ? {} : { goTo: found.path };
    },
  },
  cat: {
    help: "read a file",
    run: ([target], { cwd }) => {
      if (!target) return say("usage: cat <file>");
      const found = find(cwd, target);
      if (!found) return say(`cat: ${target}: No such file or directory`);
      if (found.node.type === "directory") {
        return say(`cat: ${target}: Is a directory`);
      }
      return say(...found.node.content);
    },
  },
  open: {
    help: "open a project in a new tab",
    run: ([target], { cwd }) => {
      if (!target) return say("usage: open <project>");
      const found = find(cwd, target);
      if (!found) return say(`open: ${target}: No such file or directory`);
      if (found.node.type === "directory") {
        return found.path === cwd ? {} : { goTo: found.path };
      }
      if (!found.node.url) return say(`open: ${target}: Nothing to open`);
      return { openUrl: found.node.url, output: [found.node.url] };
    },
  },
  theme: {
    help: "switch between light and dark",
    run: ([name], { theme }) => {
      if (!name) return { theme: theme === "dark" ? "light" : "dark" };
      if (name === "light" || name === "dark") return { theme: name };
      return say("usage: theme [light|dark]");
    },
  },
  git: {
    help: "explore the repo of this website: log, branch, show...",
    subcommands: gitCommands,
    run: (args) => say(...git(args)),
  },
  whoami: { help: "find out who you are", run: () => say(`${USER} (a special one)`) },
  tree: {
    help: "show everything as a tree",
    run: (_, { cwd }) => say(".", ...branches(cwd)),
  },
  snake: { help: "play a round of snake", run: () => ({ program: "snake" }) },
  confetti: {
    help: "celebrate something",
    run: () => ({
      effect: async (stage) =>
        (await import("./effects/confetti")).confetti(stage),
    }),
  },
  exit: { help: "close the terminal", run: () => ({ exit: true }) },

  clear: { run: () => ({ clear: true }) },
  pwd: { run: (_, { cwd }) => say(cwd) },
  hidden: {
    run: () =>
      say(
        Object.keys(commands)
          .filter((name) => !commands[name].help)
          .join("  "),
      ),
  },
  echo: { run: (args) => say(args.join(" ")) },
  date: { run: () => say(new Date().toString()) },
  history: {
    run: (_, { history }) =>
      say(...history.map((line, i) => `${String(i + 1).padStart(3)}  ${line}`)),
  },
  ll: { run: (args, context) => commands.ls.run(["-l", ...args], context) },
  hostname: { run: () => say(HOST) },
  uname: { run: (args) => say(...uname(args)) },
  neofetch: {
    run: (_, { theme }) =>
      say(
        userAndHost,
        "-------------------",
        "Host:        Cloudflare",
        `Kernel:      ${engine()}`,
        `Build:       ${__COMMIT_HASH__} (${buildDate})`,
        `Uptime:      ${uptime()}`,
        `Loaded in:   ${loadTime()}`,
        `Packages:    ${packages} (npm)`,
        "Shell:       bash (well, almost)",
        `Terminal:    ${terminalSize()}`,
        `Resolution:  ${resolution()}`,
        `Browser:     ${browser()}`,
        `Theme:       ${theme}`,
      ),
  },
  sudo: {
    run: ([name, ...args], context) =>
      name === "rm"
        ? commands.rm.run(args, context)
        : say(
            `${USER} is not in the sudoers file. This incident will be reported.`,
          ),
  },
  rm: {
    run: (args) => {
      const flags = args.filter((arg) => arg.startsWith("-")).join("");
      if (!/r/i.test(flags)) {
        return say("rm: Permission denied. Nice try, but what about -rf?");
      }
      return {
        effect: async (stage) =>
          (await import("./effects/collapse")).collapse(stage),
      };
    },
  },
  say: {
    run: (args) =>
      args.length === 0
        ? say("usage: say <text>")
        : {
            effect: async (stage) =>
              (await import("./effects/speak")).speak(args.join(" "), stage),
          },
  },
  sl: { run: () => ({ program: "sl" }) },
  vim: { run: () => say("vim: better not, you would never get out again") },
};

// Always in the same order and without a flag only the name, as in Linux.
function uname(args: string[]) {
  const parts: Record<string, string> = {
    s: engine(),
    n: HOST,
    r: __COMMIT_HASH__,
    v: buildDate,
    m: "web",
  };
  const flags = args.join("").replaceAll("-", "") || "s";
  const wrong = [...flags].find((flag) => flag !== "a" && !(flag in parts));
  const invalid = args.find((arg) => !/^-\w/.test(arg));
  if (invalid || wrong) {
    return [
      invalid
        ? `uname: extra operand '${invalid}'`
        : `uname: invalid option -- '${wrong}'`,
      "usage: uname [-asnrvm]",
      "  -a  everything       -r  build",
      "  -s  browser engine   -v  date of the build",
      "  -n  host             -m  platform",
    ];
  }
  const shown = Object.keys(parts).filter(
    (flag) => flags.includes("a") || flags.includes(flag),
  );
  return [shown.map((flag) => parts[flag]).join(" ")];
}

// One line of ls -l. Everything is read-only, as nothing here can be changed.
function longLine(name: string, node: Node) {
  const isDirectory = node.type === "directory";
  const size = isDirectory ? 4096 : node.content.join("\n").length;
  return [
    isDirectory ? "dr-xr-xr-x" : "-r--r--r--",
    "darian",
    String(size).padStart(4),
    node.modified,
    isDirectory && !name.endsWith("/") ? `${name}/` : name,
  ].join(" ");
}

function branches(path: string, indent = ""): string[] {
  return children(path).flatMap(({ name, path }, i, all) => {
    const last = i === all.length - 1;
    return [
      `${indent}${last ? "└── " : "├── "}${name}`,
      ...branches(path, indent + (last ? "    " : "│   ")),
    ];
  });
}

export function run(input: string, context: Context): Result {
  const [name = "", ...args] = input.trim().split(/\s+/);
  if (!name) return {};
  if (!Object.hasOwn(commands, name)) {
    return say(`bash: ${name}: command not found`, "Type help for a list.");
  }
  return commands[name].run(args, context);
}

// Completes the last word. Returns the options if there is more than one.
export function complete(input: string, cwd: string) {
  const start = input.lastIndexOf(" ") + 1;
  const word = input.slice(start);
  const before = input.slice(0, start).trim();
  const isCommand = before === "";
  const subcommands = before.startsWith("git ")
    ? branchNames
    : Object.hasOwn(commands, before)
      ? commands[before].subcommands
      : undefined;

  const slash = word.lastIndexOf("/") + 1;
  const folder = find(cwd, word.slice(0, slash) || ".");
  const names = isCommand
    ? Object.keys(commands)
    : (subcommands ?? (folder ? list(folder.path) : []));

  const typed = isCommand ? word : word.slice(slash);
  const options = names.filter((name) =>
    name.toLowerCase().startsWith(typed.toLowerCase()),
  );
  if (options.length === 0) return { input, options };

  const kept = input.slice(0, input.length - typed.length);
  if (options.length === 1) {
    const end = options[0].endsWith("/") ? "" : " ";
    return { input: kept + options[0] + end, options: [] };
  }
  const shared = sharedStart(options);
  return {
    input: kept + (shared.length > typed.length ? shared : typed),
    options,
  };
}

function sharedStart(words: string[]) {
  let end = 0;
  const same = (word: string) =>
    word[end]?.toLowerCase() === words[0][end]?.toLowerCase();
  while (end < words[0].length && words.every(same)) end++;
  return words[0].slice(0, end);
}
