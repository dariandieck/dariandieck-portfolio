import { projects, type Project } from "../data/projects.ts";

// The file system of the terminal. Directories are the pages of this site and
// have the same path as in the URL.
export type Node =
  | { type: "directory"; children: string[] }
  | { type: "file"; content: string[]; url?: string };

const fileName = (project: Project) => project.name.replace(/\s+/g, "-");

const nodes = new Map<string, Node>([
  ["/", { type: "directory", children: ["about.txt", "portfolio"] }],
  [
    "/about.txt",
    {
      type: "file",
      content: ["Darian Dieck", "Dual study program @ DHBW Ravensburg"],
    },
  ],
  ["/portfolio", { type: "directory", children: projects.map(fileName) }],
  ...projects.map((project): [string, Node] => [
    `/portfolio/${fileName(project)}`,
    {
      type: "file",
      url: project.website || project.sourceCode,
      content: [
        project.description,
        project.collaborators.length > 0 &&
          `Together with ${project.collaborators.join(", ")}.`,
        project.technologies.join(", "),
        project.website,
        project.sourceCode,
      ].filter((line) => typeof line === "string" && line !== "") as string[],
    },
  ]),
]);

// Finds a file or directory, relative to the current one. Ignores upper and
// lower case, so nobody has to remember how a project is spelled.
export function find(cwd: string, input: string) {
  const absolute = /^[/~]/.test(input);
  const path = absolute ? [] : cwd.split("/").filter(Boolean);
  for (const part of input.replace(/^~/, "").split("/")) {
    if (part === "..") path.pop();
    else if (part !== "" && part !== ".") path.push(part);
  }

  const wanted = `/${path.join("/")}`.toLowerCase();
  for (const [path, node] of nodes) {
    if (path.toLowerCase() === wanted) return { path, node };
  }
}

// The names in a directory, directories with a slash at the end.
export function list(path: string) {
  const node = nodes.get(path);
  if (node?.type !== "directory") return [];
  return node.children.map((name) => {
    const child = nodes.get(`${path === "/" ? "" : path}/${name}`);
    return child?.type === "directory" ? `${name}/` : name;
  });
}
