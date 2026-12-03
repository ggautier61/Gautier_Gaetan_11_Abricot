export type AiErrorCode =
  | "missing_key"
  | "quota"
  | "unauthorized"
  | "unavailable"
  | "invalid_output"
  | "timeout"
  | "unknown";

export class AiError extends Error {
  constructor(
    readonly code: AiErrorCode,
    message: string
  ) {
    super(message);
    this.name = "AiError";
  }
}

/** Message utilisable dans l'interface, sans exposer de détails techniques. */
export function toUserMessage(error: unknown): string {
  if (error instanceof AiError) {
    switch (error.code) {
      case "missing_key":
        return "La génération IA n'est pas configurée (clé IA manquante). Contactez l'administrateur.";
      case "quota":
        return "Le quota IA est momentanément dépassé. Réessayez dans quelques minutes.";
      case "unauthorized":
        return "La clé IA est invalide. Contactez l'administrateur.";
      case "unavailable":
        return "Le service IA est temporairement indisponible. Réessayez plus tard.";
      case "invalid_output":
        return "L'IA n'a pas renvoyé de résultat exploitable. Reformulez votre demande et réessayez.";
      case "timeout":
        return "L'IA met trop de temps à répondre. Réessayez.";
      default:
        return "Une erreur est survenue lors de la génération. Réessayez.";
    }
  }
  return "Une erreur est survenue lors de la génération. Réessayez.";
}

function statusOf(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as { status?: unknown; statusCode?: unknown; code?: unknown };
  const value =
    candidate.statusCode ??
    candidate.status ??
    (typeof candidate.code === "number" ? candidate.code : undefined);
  return typeof value === "number" ? value : undefined;
}

function codeOf(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const candidate = error as { code?: unknown; status?: unknown };
  const value = typeof candidate.code === "string" ? candidate.code : candidate.status;
  return typeof value === "string" ? value.toUpperCase() : undefined;
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") {
    const candidate = error as { message?: unknown };
    if (typeof candidate.message === "string") return candidate.message;
  }
  return "";
}

/** Convertit une erreur du fournisseur IA en `AiError` exploitable. */
export function normalizeProviderError(error: unknown): AiError {
  if (error instanceof AiError) return error;

  const status = statusOf(error);
  const code = codeOf(error);
  const message = messageOf(error).toUpperCase();

  if (
    status === 429 ||
    code === "RESOURCE_EXHAUSTED" ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.includes("QUOTA")
  ) {
    return new AiError("quota", "Quota IA dépassé");
  }

  if (
    status === 401 ||
    status === 403 ||
    code === "UNAUTHENTICATED" ||
    code === "PERMISSION_DENIED" ||
    message.includes("UNAUTHENTICATED") ||
    message.includes("PERMISSION_DENIED") ||
    message.includes("API_KEY_INVALID") ||
    message.includes("API KEY NOT VALID")
  ) {
    return new AiError("unauthorized", "Clé IA invalide");
  }

  if (code === "DEADLINE_EXCEEDED" || message.includes("DEADLINE_EXCEEDED")) {
    return new AiError("timeout", "Délai IA dépassé");
  }

  if (
    (status !== undefined && status >= 500) ||
    code === "UNAVAILABLE" ||
    code === "INTERNAL" ||
    message.includes("UNAVAILABLE")
  ) {
    return new AiError("unavailable", "Service IA indisponible");
  }

  if (error instanceof Error && error.name === "AbortError") {
    return new AiError("timeout", "Délai IA dépassé");
  }

  return new AiError("unavailable", "Erreur du service IA");
}
