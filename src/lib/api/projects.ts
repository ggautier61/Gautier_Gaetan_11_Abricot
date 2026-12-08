import "server-only";

import type { Project, ProjectDetail, ProjectMember } from "../projects";
import { ApiError, apiRequest } from "./client";
import { mapMember, mapProject, mapTask } from "./mappers";
import type {
  ApiCreateProjectInput,
  ApiProject,
  ApiTask,
  ApiUpdateProjectInput,
  ApiUser,
} from "./types";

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

/** Crée un projet et renvoie sa représentation (sans tâches). */
export async function createProject(
  input: ApiCreateProjectInput,
  token: string
): Promise<Project> {
  const { project } = await apiRequest<{ project: ApiProject }>("/projects", {
    method: "POST",
    body: input,
    token,
  });
  return mapProject(project, []);
}

/** Met à jour le nom et/ou la description d'un projet. */
export async function updateProject(
  projectId: string,
  input: ApiUpdateProjectInput,
  token: string
): Promise<void> {
  await apiRequest<unknown>(`/projects/${encodeURIComponent(projectId)}`, {
    method: "PUT",
    body: input,
    token,
  });
}

/** Ajoute un contributeur (par email) à un projet. */
export async function addContributor(
  projectId: string,
  email: string,
  token: string
): Promise<void> {
  await apiRequest<unknown>(
    `/projects/${encodeURIComponent(projectId)}/contributors`,
    { method: "POST", body: { email }, token }
  );
}

/** Retire un contributeur d'un projet. */
export async function removeContributor(
  projectId: string,
  userId: string,
  token: string
): Promise<void> {
  await apiRequest<unknown>(
    `/projects/${encodeURIComponent(projectId)}/contributors/${encodeURIComponent(userId)}`,
    { method: "DELETE", token }
  );
}

/** Recherche des utilisateurs par nom ou email (au moins 2 caractères). */
export async function searchUsers(query: string, token: string): Promise<ProjectMember[]> {
  const { users } = await apiRequest<{ users: ApiUser[] }>(
    `/users/search?query=${encodeURIComponent(query)}`,
    { token }
  );
  return users.map(mapMember);
}
