/** Types renvoyés par l'API backend (Express + Prisma). */

export type ApiUser = {
  id: string;
  email: string;
  name: string;
};

export type ApiProjectMember = {
  id: string;
  role: string;
  joinedAt: string;
  userId: string;
  projectId: string;
  user: ApiUser;
};

export type ApiProject = {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  owner: ApiUser;
  members: ApiProjectMember[];
  _count?: { tasks: number };
  userRole?: string;
};

export type ApiTaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";

export type ApiTaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type ApiComment = {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: ApiUser;
};

export type ApiTaskAssignee = {
  id: string;
  assignedAt: string;
  user: ApiUser;
};

export type ApiTask = {
  id: string;
  title: string;
  description: string | null;
  status: ApiTaskStatus;
  priority: ApiTaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  projectId: string;
  creatorId: string;
  creator: ApiUser;
  assignees?: ApiTaskAssignee[];
  comments?: ApiComment[];
};

export type ApiCreateTaskInput = {
  title: string;
  description?: string;
  priority?: ApiTaskPriority;
  dueDate?: string;
  assigneeIds?: string[];
};

export type ApiCreateProjectInput = {
  name: string;
  description?: string;
  contributors?: string[];
};

export type ApiUpdateProjectInput = {
  name?: string;
  description?: string;
};
