export type TaskStatus = "todo" | "in_progress" | "done";

export type Task = {
  id: string;
  title: string;
  description: string;
  projectName: string;
  dueDate: string;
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
};

export const STATUS_ORDER: TaskStatus[] = ["todo", "in_progress", "done"];

// TODO : remplacer ces données d'exemple par un appel à l'API.
export const MOCK_USER = { firstName: "Alice", lastName: "Dupont" };

const statuses: TaskStatus[] = [
  "todo", "in_progress", "todo", "todo", "todo", "todo",
  "in_progress", "in_progress", "in_progress",
  "done", "done", "done", "done",
];

export const MOCK_TASKS: Task[] = statuses.map((status, index) => ({
  id: String(index + 1),
  title: "Nom de la tâche",
  description: "Description de la tâche",
  projectName: "Nom du projet",
  dueDate: "9 mars",
  commentCount: 2,
  status,
}));
