import type {
  Project,
  ProjectMember,
  ProjectTask,
  TaskComment,
} from "../projects";
import type { TaskStatus } from "../tasks";
import type { ApiTask, ApiTaskStatus, ApiUser } from "./types";

const STATUS_FROM_API: Record<ApiTaskStatus, TaskStatus> = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
  CANCELLED: "cancelled",
};

export const STATUS_TO_API: Record<TaskStatus, ApiTaskStatus> = {
  todo: "TODO",
  in_progress: "IN_PROGRESS",
  done: "DONE",
  cancelled: "CANCELLED",
};

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(date);
}

function splitName(user: ApiUser): ProjectMember {
  const fallback = user.email.split("@")[0] ?? "";
  const parts = (user.name?.trim() || fallback).split(/\s+/).filter(Boolean);
  const firstName = parts.shift() ?? "";
  return { id: user.id, email: user.email, firstName, lastName: parts.join(" ") };
}

export function mapMember(user: ApiUser): ProjectMember {
  return splitName(user);
}

export function mapComment(comment: {
  id: string;
  content: string;
  createdAt: string;
  author: ApiUser;
}): TaskComment {
  return {
    id: comment.id,
    author: splitName(comment.author),
    content: comment.content,
    date: formatDate(comment.createdAt),
  };
}

export function mapTask(task: ApiTask): ProjectTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description ?? "",
    dueDate: formatDate(task.dueDate),
    dueDateValue: task.dueDate ?? null,
    status: STATUS_FROM_API[task.status],
    assignees: (task.assignees ?? []).map((assignee) => splitName(assignee.user)),
    comments: (task.comments ?? []).map(mapComment),
  };
}

export function mapProject(
  project: {
    id: string;
    name: string;
    description: string | null;
    owner: ApiUser;
    members: { user: ApiUser }[];
    _count?: { tasks: number };
  },
  tasks: ProjectTask[]
): Project {
  return {
    id: project.id,
    name: project.name,
    description: project.description ?? "",
    totalTasks: project._count?.tasks ?? tasks.length,
    doneTasks: tasks.filter((task) => task.status === "done").length,
    owner: splitName(project.owner),
    members: project.members.map((member) => splitName(member.user)),
  };
}
