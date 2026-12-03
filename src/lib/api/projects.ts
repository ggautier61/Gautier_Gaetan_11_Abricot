import "server-only";

import type { Project, ProjectDetail } from "../projects";
import { ApiError, apiRequest } from "./client";
import { mapProject, mapTask } from "./mappers";
import type { ApiProject, ApiTask } from "./types";

async function getTasks(projectId: string, token: string) {
  const { tasks } = await apiRequest<{ tasks: ApiTask[] }>(
    `/projects/${encodeURIComponent(projectId)}/tasks`,
    { token }
  );
  return tasks.map(mapTask);
}

/** Liste des projets de l'utilisateur connecté, avec le compteur de tâches terminées. */
export async function getProjects(token: string): Promise<Project[]> {
  const { projects } = await apiRequest<{ projects: ApiProject[] }>("/projects", { token });

  return Promise.all(
    projects.map(async (project) => {
      try {
        const tasks = await getTasks(project.id, token);
        return mapProject(project, tasks);
      } catch {
        return mapProject(project, []);
      }
    })
  );
}

/** Détail d'un projet, ou `undefined` s'il n'existe pas / n'est pas accessible. */
export async function getProject(
  projectId: string,
  token: string
): Promise<ProjectDetail | undefined> {
  try {
    const [projectResponse, tasks] = await Promise.all([
      apiRequest<{ project: ApiProject }>(`/projects/${encodeURIComponent(projectId)}`, { token }),
      getTasks(projectId, token),
    ]);

    return { ...mapProject(projectResponse.project, tasks), tasks };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
      return undefined;
    }
    throw error;
  }
}
