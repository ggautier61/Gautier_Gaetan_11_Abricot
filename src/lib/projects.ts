import type { TaskStatus } from "./tasks";

export type ProjectMember = {
  id: string;
  firstName: string;
  lastName: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  totalTasks: number;
  doneTasks: number;
  owner: ProjectMember;
  members: ProjectMember[];
};

export type TaskComment = {
  id: string;
  author: ProjectMember;
  content: string;
  date: string;
};

export type ProjectTask = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: TaskStatus;
  assignees: ProjectMember[];
  comments: TaskComment[];
};

export type ProjectDetail = Project & { tasks: ProjectTask[] };

export function getInitials(person: Pick<ProjectMember, "firstName" | "lastName">) {
  return `${person.firstName[0] ?? ""}${person.lastName[0] ?? ""}`.toUpperCase();
}

export function getFullName(person: Pick<ProjectMember, "firstName" | "lastName">) {
  return `${person.firstName} ${person.lastName}`;
}

// TODO : remplacer ces données d'exemple par un appel à l'API.
const owner: ProjectMember = { id: "u1", firstName: "Alice", lastName: "Dupont" };
const members: ProjectMember[] = [
  { id: "u2", firstName: "Bertrand", lastName: "Dupont" },
  { id: "u3", firstName: "Anne", lastName: "Dupont" },
];

const taskStatuses: TaskStatus[] = ["todo", "in_progress", "done", "todo"];

function buildTasks(): ProjectTask[] {
  return taskStatuses.map((status, index) => ({
    id: String(index + 1),
    title: "Authentification JWT",
    description: "Implémenter le système d'authentification avec tokens JWT",
    dueDate: "9 mars",
    status,
    assignees: members,
    comments: [
      {
        id: `c${index + 1}`,
        author: members[0],
        content: "J'ai commencé l'intégration, je pousse une première version demain.",
        date: "8 mars",
      },
    ],
  }));
}

const MOCK_PROJECT_DETAILS: ProjectDetail[] = Array.from({ length: 9 }, (_, index) => {
  const tasks = buildTasks();
  return {
    id: String(index + 1),
    name: "Nom du projet",
    description:
      "Développement de la nouvelle version de l'API REST avec authentification JWT",
    totalTasks: tasks.length,
    doneTasks: tasks.filter((task) => task.status === "done").length,
    owner,
    members,
    tasks,
  };
});

/** Liste des projets (sans le détail des tâches). */
export const MOCK_PROJECTS: Project[] = MOCK_PROJECT_DETAILS.map(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ({ tasks, ...project }) => project,
);

/** Détail d'un projet, ou undefined s'il n'existe pas. */
export async function getProject(id: string): Promise<ProjectDetail | undefined> {
  // TODO : remplacer par l'appel à l'API (ex. fetch(`${API_URL}/projects/${id}`)).
  return MOCK_PROJECT_DETAILS.find((project) => project.id === id);
}
