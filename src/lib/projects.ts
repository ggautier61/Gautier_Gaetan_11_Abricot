import type { TaskStatus } from "./tasks";

export type ProjectMember = {
  id: string;
  email: string;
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
  dueDateValue: string | null;
  status: TaskStatus;
  assignees: ProjectMember[];
  comments: TaskComment[];
};

export type ProjectDetail = Project & { tasks: ProjectTask[] };

export function getInitials(person: Pick<ProjectMember, "firstName" | "lastName">) {
  return `${person.firstName[0] ?? ""}${person.lastName[0] ?? ""}`.toUpperCase();
}

export function getFullName(person: Pick<ProjectMember, "firstName" | "lastName">) {
  return `${person.firstName} ${person.lastName}`.trim();
}
