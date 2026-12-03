import "server-only";

import { randomUUID } from "node:crypto";
import type { ProjectDetail } from "../projects";
import { getChatModel } from "./config";
import { AiError, normalizeProviderError } from "./errors";
import { buildTaskMessages } from "./prompt";
import { buildProjectContextText, retrieveProjectContext } from "./retrieval";
import { parseGeneratedTasks } from "./schema";
import type { GeneratedTask } from "./types";

const TIMEOUT_MS = 60_000;
const MAX_ATTEMPTS = 2;

function contentToText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          const text = (part as { text?: unknown }).text;
          return typeof text === "string" ? text : "";
        }
        return "";
      })
      .join("");
  }
  return "";
}

/** Extrait le premier tableau/objet JSON d'une réponse (même entourée de Markdown). */
function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.search(/[[{]/);
  if (start === -1) throw new AiError("invalid_output", "Réponse IA vide");

  const open = cleaned[start];
  const close = open === "[" ? "]" : "}";
  const end = cleaned.lastIndexOf(close);
  if (end <= start) throw new AiError("invalid_output", "JSON incomplet");

  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    throw new AiError("invalid_output", "JSON invalide");
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new AiError("timeout", "Délai IA dépassé")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

async function callModel(
  project: ProjectDetail,
  prompt: string,
  context: string,
  correction?: string
): Promise<string> {
  const messages = buildTaskMessages({
    prompt,
    context,
    project,
    today: new Date().toISOString().slice(0, 10),
    correction,
  });

  const response = await withTimeout(getChatModel().chat({ messages }), TIMEOUT_MS);
  return contentToText(response.message.content);
}

/** Génère une liste de tâches à partir du projet (RAG) et de la demande de l'utilisateur. */
export async function generateTasks(
  project: ProjectDetail,
  prompt: string
): Promise<GeneratedTask[]> {
  try {
    let context: string;
    try {
      context = await retrieveProjectContext(project, prompt);
    } catch (error) {
      if (error instanceof AiError && error.code === "missing_key") throw error;
      console.error("[AI] RAG indisponible, repli sur le contexte complet", error);
      context = buildProjectContextText(project);
    }

    const allowedMemberIds = [project.owner, ...project.members].map((member) => member.id);
    let correction: string | undefined;

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      try {
        const text = await callModel(project, prompt, context, correction);
        const tasks = parseGeneratedTasks(extractJson(text), allowedMemberIds);
        return tasks.map((task) => ({ id: randomUUID(), ...task }));
      } catch (error) {
        if (error instanceof AiError && error.code === "invalid_output" && attempt === 0) {
          correction =
            "ta réponse précédente n'était pas un tableau JSON valide. Réponds uniquement avec un tableau JSON conforme au format demandé.";
          continue;
        }
        throw error;
      }
    }

    throw new AiError("invalid_output", "Réponse IA inexploitable");
  } catch (error) {
    throw normalizeProviderError(error);
  }
}
