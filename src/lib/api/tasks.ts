import "server-only";

import type { ProjectTask } from "../projects";
import { compareTasksByDueDate, type Task, type TaskStatus } from "../tasks";
import { apiRequest } from "./client";
import { STATUS_TO_API, mapTask } from "./mappers";
import { getProjects } from "./projects";
import type { ApiCreateTaskInput, ApiTask } from "./types";

export async function getProjectTasks(projectId: string, token: string): Promise<ProjectTask[]> {
  const { tasks } = await apiRequest<{ tasks: ApiTask[] }>(
    `/projects/${encodeURIComponent(projectId)}/tasks`,
    { token }
  );
  return tasks.map(mapTask);
}

export async function getAssignedTasksForUser(userId: string, token: string): Promise<Task[]> {
  const projects = await getProjects(token);
  const projectTasks = await Promise.all(
    projects.map(async (project) => {
      try {
        const tasks = await getProjectTasks(project.id, token);
        return tasks
          .filter((task) => task.assignees.some((assignee) => assignee.id === userId))
          .map((task) => ({
            id: task.id,
            projectId: project.id,
            title: task.title,
            description: task.description,
            projectName: project.name,
            dueDate: task.dueDate,
            dueDateValue: task.dueDateValue,
            commentCount: task.comments.length,
            status: task.status,
          }));
      } catch {
        return [] as Task[];
      }
    })
  );

  return projectTasks.flat().sort(compareTasksByDueDate);
}

export async function createTask(
  projectId: string,
  input: ApiCreateTaskInput,
  token: string
): Promise<ProjectTask> {
  const { task } = await apiRequest<{ task: ApiTask }>(
    `/projects/${encodeURIComponent(projectId)}/tasks`,
    { method: "POST", body: input, token }
  );
  return mapTask(task);
}

export async function updateTaskStatus(
  projectId: string,
  taskId: string,
  status: TaskStatus,
  token: string
): Promise<void> {
  await apiRequest<unknown>(
    `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
    { method: "PUT", body: { status: STATUS_TO_API[status] }, token }
  );
}

export type ApiUpdateTaskInput = {
  title: string;
  description: string;
  dueDate: string;
  assigneeIds: string[];
  status: TaskStatus;
};

export async function updateTask(
  projectId: string,
  taskId: string,
  input: ApiUpdateTaskInput,
  token: string
): Promise<void> {
  await apiRequest<unknown>(
    `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
    {
      method: "PUT",
      body: {
        title: input.title,
        description: input.description,
        dueDate: input.dueDate,
        assigneeIds: input.assigneeIds,
        status: STATUS_TO_API[input.status],
      },
      token,
    }
  );
}

export async function deleteTask(
  projectId: string,
  taskId: string,
  token: string
): Promise<void> {
  await apiRequest<unknown>(
    `/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
    { method: "DELETE", token }
  );
}
