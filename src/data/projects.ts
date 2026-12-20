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
  // Position on the page, lowest first. Not from GitHub, so never overwritten.
  order: number;
  include: boolean;
};

const all: Project[] = data;

export const projects = all
  .filter((project) => project.include)
  .sort((a, b) => a.order - b.order);
