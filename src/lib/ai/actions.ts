"use server";

import { revalidatePath } from "next/cache";
import { getProject } from "@/lib/api/projects";
import { createTask } from "@/lib/api/tasks";
import type { ApiCreateTaskInput } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";
import { PRIORITY_CONFIG, type TaskPriority } from "@/lib/tasks";
import { toUserMessage } from "./errors";
import { generateTasks } from "./generate";
import type { CreateTasksResult, GenerateTasksResult, GeneratedTask } from "./types";

const MAX_PROMPT_LENGTH = 2000;

export async function generateTasksAction(
  projectId: string,
  prompt: string
): Promise<GenerateTasksResult> {
  const trimmedPrompt = typeof prompt === "string" ? prompt.trim() : "";
  if (typeof projectId !== "string" || !projectId) {
    return { ok: false, error: "Projet introuvable." };
  }
  if (!trimmedPrompt) {
    return { ok: false, error: "Décrivez les tâches que vous souhaitez ajouter." };
  }
  if (trimmedPrompt.length > MAX_PROMPT_LENGTH) {
    return { ok: false, error: "Votre demande est trop longue (2000 caractères maximum)." };
  }

  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  try {
    const project = await getProject(projectId, session.token);
    if (!project) {
      return { ok: false, error: "Projet introuvable ou accès refusé." };
    }

    const tasks = await generateTasks(project, trimmedPrompt);
    return { ok: true, tasks };
  } catch (error) {
    console.error("[AI] generateTasksAction", error);
    return { ok: false, error: toUserMessage(error) };
  }
}

function toCreateInput(task: GeneratedTask): ApiCreateTaskInput | null {
  const title =
    typeof task?.title === "string"
      ? task.title.trim().replace(/\s+/g, " ").slice(0, 200)
      : "";
  if (title.length < 2) return null;

  const description =
    typeof task.description === "string" ? task.description.trim().slice(0, 1000) : "";

  const priority: TaskPriority =
    task.priority && task.priority in PRIORITY_CONFIG ? task.priority : "MEDIUM";

  const dueDate =
    typeof task.dueDate === "string" && !Number.isNaN(new Date(task.dueDate).getTime())
      ? new Date(task.dueDate).toISOString().slice(0, 10)
      : undefined;

  const assigneeIds = Array.isArray(task.assigneeIds)
    ? task.assigneeIds.filter((id): id is string => typeof id === "string" && id.length > 0)
    : [];

  return {
    title,
    ...(description ? { description } : {}),
    priority,
    ...(dueDate ? { dueDate } : {}),
    ...(assigneeIds.length > 0 ? { assigneeIds } : {}),
  };
}

export async function createTasksAction(
  projectId: string,
  tasks: GeneratedTask[]
): Promise<CreateTasksResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous.", created: 0, failed: 0 };
  }

  const safeTasks = Array.isArray(tasks) ? tasks.slice(0, 10) : [];
  if (typeof projectId !== "string" || !projectId || safeTasks.length === 0) {
    return { ok: false, error: "Aucune tâche à ajouter.", created: 0, failed: 0 };
  }

  let created = 0;
  let failed = 0;

  for (const task of safeTasks) {
    const input = toCreateInput(task);
    if (!input) {
      failed++;
      continue;
    }

    try {
      await createTask(projectId, input, session.token);
      created++;
    } catch (error) {
      console.error("[AI] createTasksAction", error);
      failed++;
    }
  }

  if (created > 0) {
    revalidatePath(`/projects/${projectId}`);
  }

  if (created === 0) {
    return { ok: false, error: "Impossible d'ajouter les tâches au projet.", created, failed };
  }

  return { ok: true, created, failed };
}
