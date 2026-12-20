import type { Theme } from "../lib/useTheme";
import { find, list } from "./files";

type Context = { cwd: string; theme: Theme; history: string[] };

// What a command prints and what it asks the site to do. Nothing typed by the
// visitor is ever executed, only the commands below exist.
type Result = {
  output?: string[];
  goTo?: string;
  openUrl?: string;
  theme?: Theme;
  clear?: boolean;
  exit?: boolean;
};

type Command = {
  help?: string; // Commands without help are hidden.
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
          .map(([name, command]) => `${name.padEnd(9)}${command.help}`),
        "",
        "Tab completes, arrow up brings back old commands.",
      ),
  },
  ls: {
    help: "list files and pages",
    run: (args, { cwd }) => {
      const target = args.find((arg) => !arg.startsWith("-")) ?? ".";
      const found = find(cwd, target);
      if (!found) return say(`ls: ${target}: no such file or directory`);
      if (found.node.type === "file") return say(target);
      return say(list(found.path).join("  "));
    },
  },
  cd: {
    help: "go to a page, for example: cd portfolio",
    run: ([target = "/"], { cwd }) => {
      const found = find(cwd, target);
      if (!found) return say(`cd: ${target}: no such directory`);
      if (found.node.type === "file") {
        return say(`cd: ${target}: not a directory, try: cat ${target}`);
      }
      return found.path === cwd ? {} : { goTo: found.path };
    },
  },
  cat: {
    help: "read a file",
    run: ([target], { cwd }) => {
      if (!target) return say("usage: cat <file>");
      const found = find(cwd, target);
      if (!found) return say(`cat: ${target}: no such file`);
      if (found.node.type === "directory") {
        return say(`cat: ${target}: is a directory, try: cd ${target}`);
      }
      return say(...found.node.content);
    },
  },
  open: {
    help: "open a project in a new tab",
    run: ([target], { cwd }) => {
      if (!target) return say("usage: open <project>");
      const found = find(cwd, target);
      if (!found) return say(`open: ${target}: no such file`);
      if (found.node.type === "directory") {
        return found.path === cwd ? {} : { goTo: found.path };
      }
      if (!found.node.url) return say(`open: ${target}: try: cat ${target}`);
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
  whoami: { help: "find out who you are", run: () => say("visitor") },
  pwd: { help: "show the current path", run: (_, { cwd }) => say(cwd) },
  clear: { help: "clear the terminal", run: () => ({ clear: true }) },
  exit: { help: "close the terminal", run: () => ({ exit: true }) },

  echo: { run: (args) => say(args.join(" ")) },
  date: { run: () => say(new Date().toString()) },
  history: {
    run: (_, { history }) =>
      say(...history.map((line, i) => `${String(i + 1).padStart(3)}  ${line}`)),
  },
  uname: { run: () => say("DarianOS") },
  neofetch: {
    run: (_, { theme }) =>
      say(
        "visitor@dariandieck.com",
        "-----------------------",
        `Build:  ${__COMMIT_HASH__}`,
        "Host:   Cloudflare",
        "Shell:  homemade",
        `Theme:  ${theme}`,
      ),
  },
  sudo: {
    run: () =>
      say("visitor is not in the sudoers file. This incident will be reported."),
  },
  rm: { run: () => say("rm: nice try") },
  vim: { run: () => say("vim: better not, you would never get out again") },
};

export function run(input: string, context: Context): Result {
  const [name = "", ...args] = input.trim().split(/\s+/);
  if (!name) return {};
  if (!Object.hasOwn(commands, name)) {
    return say(`${name}: command not found, try: help`);
  }
  return commands[name].run(args, context);
}

// Completes the last word. Returns the options if there is more than one.
export function complete(input: string, cwd: string) {
  const start = input.lastIndexOf(" ") + 1;
  const word = input.slice(start);
  const isCommand = input.slice(0, start).trim() === "";

  const slash = word.lastIndexOf("/") + 1;
  const folder = find(cwd, word.slice(0, slash) || ".");
  const names = isCommand
    ? Object.keys(commands).filter((name) => commands[name].help)
    : folder
      ? list(folder.path)
      : [];

  const typed = isCommand ? word : word.slice(slash);
  const options = names.filter((name) =>
    name.toLowerCase().startsWith(typed.toLowerCase()),
  );
  if (options.length === 0) return { input, options };

  const before = input.slice(0, input.length - typed.length);
  if (options.length === 1) {
    const end = options[0].endsWith("/") ? "" : " ";
    return { input: before + options[0] + end, options: [] };
  }
  const shared = sharedStart(options);
  return {
    input: before + (shared.length > typed.length ? shared : typed),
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
