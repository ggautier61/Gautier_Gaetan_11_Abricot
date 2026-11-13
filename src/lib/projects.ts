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

export function getInitials(person: Pick<ProjectMember, "firstName" | "lastName">) {
  return `${person.firstName[0] ?? ""}${person.lastName[0] ?? ""}`.toUpperCase();
}

// TODO : remplacer ces données d'exemple par un appel à l'API.
const owner: ProjectMember = { id: "u1", firstName: "Alice", lastName: "Dupont" };
const members: ProjectMember[] = [
  { id: "u2", firstName: "Bruno", lastName: "Chevalier" },
  { id: "u3", firstName: "Camille", lastName: "Vidal" },
];

export const MOCK_PROJECTS: Project[] = Array.from({ length: 9 }, (_, index) => ({
  id: String(index + 1),
  name: "Nom du projet",
  description:
    "Développement de la nouvelle version de l'API REST avec authentification JWT",
  totalTasks: 2,
  doneTasks: 0,
  owner,
  members,
}));
