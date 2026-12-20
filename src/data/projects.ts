import data from "./projects.json";

export type Project = {
  // Owner and name on GitHub. Links the entry to its repo, do not edit.
  repo: string;
  name: string;
  description: string;
  technologies: string[];
  keywords: string[];
  website: string;
  sourceCode: string;
  collaborators: string[];
  createdAt: string;
  updatedAt: string;
  include: boolean;
};

const all: Project[] = data;

// In the order of projects.json.
export const projects = all.filter((project) => project.include);
