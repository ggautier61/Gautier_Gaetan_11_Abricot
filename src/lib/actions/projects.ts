"use server";

import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api/client";
import {
  addContributor,
  createProject,
  getProject,
  removeContributor,
  searchUsers,
  updateProject,
} from "@/lib/api/projects";
import { getSession } from "@/lib/auth/session";
import type { ProjectMember } from "@/lib/projects";

export type ProjectActionResult = { ok: true } | { ok: false; error: string };
export type SearchUsersActionResult =
  | { ok: true; users: ProjectMember[] }
  | { ok: false; error: string };

type SelectedContributor = { id: string; email: string };

type CreateProjectActionInput = {
  name: string;
  description: string;
  contributorEmails: string[];
};

type UpdateProjectActionInput = {
  projectId: string;
  name: string;
  description: string;
  contributors: SelectedContributor[];
};

const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 500;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeName(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function normalizeDescription(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function validateProjectFields(name: string, description: string): string | null {
  if (name.length < 2) {
    return "Le titre doit contenir au moins 2 caractères.";
  }
  if (name.length > MAX_NAME_LENGTH) {
    return "Le titre ne peut pas dépasser 100 caractères.";
  }
  if (!description) {
    return "La description est obligatoire.";
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return "La description ne peut pas dépasser 500 caractères.";
  }
  return null;
}

function sanitizeEmails(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const emails = value
    .filter((email): email is string => typeof email === "string")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => EMAIL_REGEX.test(email));
  return Array.from(new Set(emails));
}

function sanitizeContributors(value: unknown): SelectedContributor[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const contributors: SelectedContributor[] = [];

  for (const item of value) {
    if (typeof item !== "object" || item === null) continue;
    const { id, email } = item as { id?: unknown; email?: unknown };
    const contributorId = typeof id === "string" ? id.trim() : "";
    const contributorEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!contributorId || !EMAIL_REGEX.test(contributorEmail) || seen.has(contributorId)) {
      continue;
    }
    seen.add(contributorId);
    contributors.push({ id: contributorId, email: contributorEmail });
  }

  return contributors;
}

function toErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) return error.message;
  return fallback;
}

export async function createProjectAction(
  input: CreateProjectActionInput
): Promise<ProjectActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const name = normalizeName(input?.name);
  const description = normalizeDescription(input?.description);
  const contributorEmails = sanitizeEmails(input?.contributorEmails);

  const validationError = validateProjectFields(name, description);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  try {
    await createProject(
      {
        name,
        description,
        ...(contributorEmails.length > 0 ? { contributors: contributorEmails } : {}),
      },
      session.token
    );
    revalidatePath("/projects");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: toErrorMessage(error, "Impossible de créer le projet. Réessayez."),
    };
  }
}

export async function updateProjectAction(
  input: UpdateProjectActionInput
): Promise<ProjectActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const projectId = typeof input?.projectId === "string" ? input.projectId.trim() : "";
  if (!projectId) {
    return { ok: false, error: "Projet introuvable." };
  }

  const name = normalizeName(input?.name);
  const description = normalizeDescription(input?.description);
  const selected = sanitizeContributors(input?.contributors);

  const validationError = validateProjectFields(name, description);
  if (validationError) {
    return { ok: false, error: validationError };
  }

  try {
    await updateProject(projectId, { name, description }, session.token);

    const project = await getProject(projectId, session.token);
    if (!project) {
      return { ok: false, error: "Projet introuvable ou accès refusé." };
    }

    const currentIds = new Set(project.members.map((member) => member.id));
    const selectedIds = new Set(selected.map((contributor) => contributor.id));

    for (const member of project.members) {
      if (!selectedIds.has(member.id)) {
        await removeContributor(projectId, member.id, session.token);
      }
    }

    for (const contributor of selected) {
      if (!currentIds.has(contributor.id)) {
        await addContributor(projectId, contributor.email, session.token);
      }
    }

    revalidatePath("/projects");
    revalidatePath(`/projects/${projectId}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: toErrorMessage(error, "Impossible d'enregistrer le projet. Réessayez."),
    };
  }
}

export async function searchUsersAction(query: string): Promise<SearchUsersActionResult> {
  const trimmed = typeof query === "string" ? query.trim() : "";
  if (trimmed.length < 2) {
    return { ok: true, users: [] };
  }

  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  try {
    return { ok: true, users: await searchUsers(trimmed, session.token) };
  } catch (error) {
    return {
      ok: false,
      error: toErrorMessage(error, "Impossible de rechercher des utilisateurs."),
    };
  }
}
