export type TaskStatus = "todo" | "in_progress" | "done" | "cancelled";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  projectName: string;
  dueDate: string;
  dueDateValue: string | null;
  commentCount: number;
  status: TaskStatus;
};

/** Libellé et couleurs du badge pour chaque statut (couleurs de la maquette). */
export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; columnTitle: string; badgeClass: string }
> = {
  todo: {
    label: "À faire",
    columnTitle: "À faire",
    badgeClass: "bg-error-red-light text-error-red",
  },
  in_progress: {
    label: "En cours",
    columnTitle: "En cours",
    badgeClass: "bg-warning-orange-light text-warning-orange",
  },
  done: {
    label: "Terminée",
    columnTitle: "Terminées",
    badgeClass: "bg-success-green-light text-success-green",
  },
  cancelled: {
    label: "Annulée",
    columnTitle: "Annulées",
    badgeClass: "bg-grey-200 text-grey-600",
  },
};

export const STATUS_ORDER: TaskStatus[] = ["todo", "in_progress", "done"];

/** Libellé des priorités renvoyées par l'IA. */
export const PRIORITY_CONFIG: Record<TaskPriority, { label: string }> = {
  LOW: { label: "Basse" },
  MEDIUM: { label: "Moyenne" },
  HIGH: { label: "Haute" },
  URGENT: { label: "Urgente" },
};

const statuses: TaskStatus[] = [
  "todo", "in_progress", "todo", "todo", "todo", "todo",
  "in_progress", "in_progress", "in_progress",
  "done", "done", "done", "done",
];

export const MOCK_TASKS: Task[] = statuses.map((status, index) => ({
  id: String(index + 1),
  projectId: "1",
  title: "Nom de la tâche",
  description: "Description de la tâche",
  projectName: "Nom du projet",
  dueDate: "9 mars",
  dueDateValue: "2026-03-09",
  commentCount: 2,
  status,
}));

export function compareTasksByDueDate(a: Pick<Task, "dueDateValue">, b: Pick<Task, "dueDateValue">) {
  if (!a.dueDateValue && !b.dueDateValue) return 0;
  if (!a.dueDateValue) return 1;
  if (!b.dueDateValue) return -1;
  return a.dueDateValue.localeCompare(b.dueDateValue);
}
