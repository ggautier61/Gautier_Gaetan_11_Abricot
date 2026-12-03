import { z } from "zod";
import { PRIORITY_CONFIG, type TaskPriority } from "../tasks";
import { AiError } from "./errors";
import type { GeneratedTask } from "./types";

export const MAX_GENERATED_TASKS = 8;

const rawTaskSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  priority: z.string().optional(),
  dueDate: z.string().optional(),
  assigneeIds: z.array(z.string()).optional(),
});

const rawTasksSchema = z.array(rawTaskSchema);

const PRIORITIES = Object.keys(PRIORITY_CONFIG) as TaskPriority[];

function normalizePriority(value: string | undefined): TaskPriority {
  const normalized = value?.trim().toUpperCase();
  return PRIORITIES.find((priority) => priority === normalized) ?? "MEDIUM";
}

function normalizeDueDate(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString().slice(0, 10);
}

/**
 * Valide et nettoie la réponse du modèle. Les tâches inexploitables sont écartées ;
 * une erreur est levée si plus aucune tâche ne reste.
 */
export function parseGeneratedTasks(
  input: unknown,
  allowedMemberIds: string[]
): Omit<GeneratedTask, "id">[] {
  const arrayInput =
    Array.isArray(input) ||
    !input ||
    typeof input !== "object" ||
    !("tasks" in input)
      ? input
      : (input as { tasks: unknown }).tasks;

  const parsed = rawTasksSchema.safeParse(arrayInput);
  if (!parsed.success) {
    throw new AiError("invalid_output", "La réponse du modèle n'est pas un tableau de tâches");
  }

  const allowed = new Set(allowedMemberIds);
  const tasks = parsed.data.flatMap((raw) => {
    const title = raw.title.trim().replace(/\s+/g, " ").slice(0, 200);
    if (title.length < 2) return [];

    const description = (raw.description ?? "").trim().slice(0, 1000);
    const dueDate = normalizeDueDate(raw.dueDate);
    const assigneeIds = (raw.assigneeIds ?? []).filter((id) => allowed.has(id));

    return [
      {
        title,
        description,
        priority: normalizePriority(raw.priority),
        ...(dueDate ? { dueDate } : {}),
        assigneeIds,
      },
    ];
  });

  if (tasks.length === 0) {
    throw new AiError("invalid_output", "Aucune tâche exploitable dans la réponse du modèle");
  }

  return tasks.slice(0, MAX_GENERATED_TASKS);
}
