"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { createTask, deleteTask, updateTask, updateTaskStatus } from "@/lib/api/tasks";
import type { ApiCreateTaskInput } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";
import type { TaskStatus } from "@/lib/tasks";

export type CreateTaskActionResult = { ok: true } | { ok: false; error: string };
export type UpdateTaskActionResult = { ok: true } | { ok: false; error: string };
export type DeleteTaskActionResult = { ok: true } | { ok: false; error: string };

type CreateTaskActionInput = {
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  assigneeIds: string[];
  status: TaskStatus;
};

type UpdateTaskActionInput = CreateTaskActionInput & { taskId: string };

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "done", "cancelled"];

type NormalizedTaskInput = {
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  assigneeIds: string[];
  status: TaskStatus;
};

function normalizeTaskInput(
  input: CreateTaskActionInput
): { error: string } | { value: NormalizedTaskInput } {
  const projectId = typeof input?.projectId === "string" ? input.projectId : "";
  const title = typeof input?.title === "string" ? input.title.trim().replace(/\s+/g, " ") : "";
  const description = typeof input?.description === "string" ? input.description.trim() : "";
  const dueDate = typeof input?.dueDate === "string" ? input.dueDate : "";
  const status = VALID_STATUSES.includes(input?.status) ? input.status : "todo";
  const assigneeIds = Array.isArray(input?.assigneeIds)
    ? input.assigneeIds.filter((id): id is string => typeof id === "string" && id.length > 0)
    : [];

  if (!projectId) {
    return { error: "Projet introuvable." };
  }
  if (title.length < 2 || title.length > 200) {
    return { error: "Le titre doit contenir entre 2 et 200 caractères." };
  }
  if (description.length > 1000) {
    return { error: "La description ne peut pas dépasser 1000 caractères." };
  }
  if (!dueDate || Number.isNaN(new Date(dueDate).getTime())) {
    return { error: "L'échéance est invalide." };
  }

  return {
    value: {
      projectId,
      title,
      description,
      dueDate: new Date(dueDate).toISOString().slice(0, 10),
      assigneeIds,
      status,
    },
  };
}

export async function createTaskAction(
  input: CreateTaskActionInput
): Promise<CreateTaskActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const normalized = normalizeTaskInput(input);
  if ("error" in normalized) {
    return { ok: false, error: normalized.error };
  }

  const { projectId, title, description, dueDate, assigneeIds, status } = normalized.value;
  const payload: ApiCreateTaskInput = {
    title,
    ...(description ? { description } : {}),
    dueDate,
    ...(assigneeIds.length > 0 ? { assigneeIds } : {}),
  };

  try {
    const created = await createTask(projectId, payload, session.token);
    if (status !== "todo") {
      await updateTaskStatus(projectId, created.id, status, session.token);
    }
    revalidatePath(`/projects/${projectId}`);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Impossible de créer la tâche. Réessayez." };
  }
}

export async function updateTaskAction(
  input: UpdateTaskActionInput
): Promise<UpdateTaskActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const taskId = typeof input?.taskId === "string" ? input.taskId : "";
  if (!taskId) {
    return { ok: false, error: "Tâche introuvable." };
  }

  const normalized = normalizeTaskInput(input);
  if ("error" in normalized) {
    return { ok: false, error: normalized.error };
  }

  const { projectId, title, description, dueDate, assigneeIds, status } = normalized.value;

  try {
    await updateTask(
      projectId,
      taskId,
      { title, description, dueDate, assigneeIds, status },
      session.token
    );
    revalidatePath(`/projects/${projectId}`);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Impossible d'enregistrer la tâche. Réessayez." };
  }
}

export async function deleteTaskAction(
  projectId: string,
  taskId: string
): Promise<DeleteTaskActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }
  if (typeof projectId !== "string" || !projectId) {
    return { ok: false, error: "Projet introuvable." };
  }
  if (typeof taskId !== "string" || !taskId) {
    return { ok: false, error: "Tâche introuvable." };
  }

  try {
    await deleteTask(projectId, taskId, session.token);
    revalidatePath(`/projects/${projectId}`);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, error: error.message };
    }
    return { ok: false, error: "Impossible de supprimer la tâche. Réessayez." };
  }
}
