import type { TaskPriority } from "../tasks";

/** Tâche proposée par l'IA, éditable avant enregistrement. */
export type GeneratedTask = {
  /** Identifiant temporaire côté client (clé React). */
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  /** Date ISO (YYYY-MM-DD) ou undefined. */
  dueDate?: string;
  assigneeIds: string[];
};

export type GenerateTasksResult =
  | { ok: true; tasks: GeneratedTask[] }
  | { ok: false; error: string };

export type CreateTasksResult =
  | { ok: true; created: number; failed: number }
  | { ok: false; error: string; created: number; failed: number };
