"use server";

import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { AuthApiError, loginUser, registerUser } from "@/lib/auth/api";
import { loginSchema, registerSchema } from "@/lib/auth/schemas";
import { createSession } from "@/lib/auth/session";
import type { AuthActionState } from "@/lib/auth/types";

function fieldErrorsFrom(error: ZodError): AuthActionState["fieldErrors"] {
  const errors: NonNullable<AuthActionState["fieldErrors"]> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      (field === "name" || field === "email" || field === "password") &&
      !errors[field]
    ) {
      errors[field] = issue.message;
    }
  }

  return errors;
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function safeNext(value: FormDataEntryValue | null) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return "/dashboard";
  }

  try {
    const url = new URL(value, "https://abricot.local");
    if (url.origin !== "https://abricot.local") {
      return "/dashboard";
    }
    return `${url.pathname}${url.search}`;
  } catch {
    return "/dashboard";
  }
}

function errorMessage(error: unknown) {
  if (error instanceof AuthApiError) {
    return error.message;
  }
  return "Une erreur est survenue, veuillez réessayer";
}

export async function loginAction(
  _state: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: readString(formData, "email"),
    password: readString(formData, "password"),
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  let result;
  try {
    result = await loginUser(parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }

  await createSession(result.token);
  redirect(safeNext(formData.get("next")));
}

export async function registerAction(
  _state: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: readString(formData, "name"),
    email: readString(formData, "email"),
    password: readString(formData, "password"),
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  let result;
  try {
    result = await registerUser(parsed.data);
  } catch (error) {
    return { error: errorMessage(error) };
  }

  await createSession(result.token);
  redirect("/dashboard");
}
