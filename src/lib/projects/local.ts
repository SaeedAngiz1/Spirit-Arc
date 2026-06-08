import type { DiagramData, DiagramEdge, DiagramNode } from "@/lib/ai/provider";

export const PROJECTS_STORAGE_KEY = "spirit-arc-projects";
export const ACTIVE_PROJECT_STORAGE_KEY = "spirit-arc-active-project-id";

export interface ProjectSnapshot {
  id: string;
  name: string;
  slug: string;
  roomId: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  reasoning: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectGraphInput {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  reasoning?: string | null;
}

export function createProjectSlug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "untitled-project"
  );
}

export function createProjectId(name: string, date = new Date()): string {
  return `${createProjectSlug(name)}-${date.getTime().toString(36)}`;
}

export function createProjectRoomId(projectId: string): string {
  return `spirit-arc-${projectId}`;
}

export function createProjectSnapshot(
  name: string,
  graph: ProjectGraphInput,
  date = new Date()
): ProjectSnapshot {
  const projectName = name.trim() || "Untitled Project";
  const id = createProjectId(projectName, date);
  const timestamp = date.toISOString();

  return {
    id,
    name: projectName,
    slug: createProjectSlug(projectName),
    roomId: createProjectRoomId(id),
    nodes: graph.nodes,
    edges: graph.edges,
    reasoning: graph.reasoning || "",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function updateProjectSnapshot(
  project: ProjectSnapshot,
  graph: ProjectGraphInput,
  name = project.name,
  date = new Date()
): ProjectSnapshot {
  const projectName = name.trim() || project.name;

  return {
    ...project,
    name: projectName,
    slug: createProjectSlug(projectName),
    nodes: graph.nodes,
    edges: graph.edges,
    reasoning: graph.reasoning || "",
    updatedAt: date.toISOString(),
  };
}

export function sortProjectSnapshots(projects: ProjectSnapshot[]): ProjectSnapshot[] {
  return [...projects].sort((a, b) => {
    const updatedDelta = Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    return updatedDelta || a.name.localeCompare(b.name);
  });
}

export function isProjectSnapshot(value: unknown): value is ProjectSnapshot {
  if (typeof value !== "object" || value === null) return false;

  const candidate = value as Partial<ProjectSnapshot>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.slug === "string" &&
    typeof candidate.roomId === "string" &&
    Array.isArray(candidate.nodes) &&
    Array.isArray(candidate.edges) &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string"
  );
}

export function parseStoredProjects(raw: string | null): ProjectSnapshot[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortProjectSnapshots(parsed.filter(isProjectSnapshot)) : [];
  } catch {
    return [];
  }
}

export function toDiagramData(project: ProjectSnapshot): DiagramData {
  return {
    nodes: project.nodes,
    edges: project.edges,
    reasoning: project.reasoning,
  };
}
