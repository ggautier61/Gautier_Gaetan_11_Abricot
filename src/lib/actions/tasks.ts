"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { createTask, updateTaskStatus } from "@/lib/api/tasks";
import type { ApiCreateTaskInput } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";
import type { TaskStatus } from "@/lib/tasks";

export type CreateTaskActionResult = { ok: true } | { ok: false; error: string };

type CreateTaskActionInput = {
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  assigneeIds: string[];
  status: TaskStatus;
};

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "done", "cancelled"];

export async function createTaskAction(
  input: CreateTaskActionInput
): Promise<CreateTaskActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const projectId = typeof input?.projectId === "string" ? input.projectId : "";
  const title = typeof input?.title === "string" ? input.title.trim().replace(/\s+/g, " ") : "";
  const description = typeof input?.description === "string" ? input.description.trim() : "";
  const dueDate = typeof input?.dueDate === "string" ? input.dueDate : "";
  const status = VALID_STATUSES.includes(input?.status) ? input.status : "todo";
  const assigneeIds = Array.isArray(input?.assigneeIds)
    ? input.assigneeIds.filter((id): id is string => typeof id === "string" && id.length > 0)
    : [];

  if (!projectId) {
    return { ok: false, error: "Projet introuvable." };
  }
  if (title.length < 2 || title.length > 200) {
    return { ok: false, error: "Le titre doit contenir entre 2 et 200 caractères." };
  }
  if (description.length > 1000) {
    return { ok: false, error: "La description ne peut pas dépasser 1000 caractères." };
  }
  if (!dueDate || Number.isNaN(new Date(dueDate).getTime())) {
    return { ok: false, error: "L'échéance est invalide." };
  }

  const payload: ApiCreateTaskInput = {
    title,
    ...(description ? { description } : {}),
    dueDate: new Date(dueDate).toISOString().slice(0, 10),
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
