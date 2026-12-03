import "server-only";

import type { ProjectTask } from "../projects";
import type { TaskStatus } from "../tasks";
import { apiRequest } from "./client";
import { STATUS_TO_API, mapTask } from "./mappers";
import type { ApiCreateTaskInput, ApiTask } from "./types";

export async function getProjectTasks(projectId: string, token: string): Promise<ProjectTask[]> {
  const { tasks } = await apiRequest<{ tasks: ApiTask[] }>(
    `/projects/${encodeURIComponent(projectId)}/tasks`,
    { token }
  );
  return tasks.map(mapTask);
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
