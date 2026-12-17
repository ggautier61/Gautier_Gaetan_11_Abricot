"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import {
  AuthApiError,
  loginUser,
  registerUser,
  updatePassword,
  updateProfile,
} from "@/lib/auth/api";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "@/lib/auth/schemas";
import { createSession, getSession } from "@/lib/auth/session";
import type {
  AuthActionState,
  ChangePasswordField,
  ChangePasswordInput,
  ChangePasswordResult,
  UpdateProfileField,
  UpdateProfileResult,
} from "@/lib/auth/types";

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

type UpdateProfileActionInput = {
  firstName: string;
  lastName: string;
  email: string;
};

function updateProfileFieldErrorsFrom(
  error: ZodError
): Partial<Record<UpdateProfileField, string>> {
  const errors: Partial<Record<UpdateProfileField, string>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      (field === "firstName" || field === "lastName" || field === "email") &&
      !errors[field]
    ) {
      errors[field] = issue.message;
    }
  }

  return errors;
}

export async function updateProfileAction(
  input: UpdateProfileActionInput
): Promise<UpdateProfileResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const parsed = updateProfileSchema.safeParse({
    firstName: input?.firstName,
    lastName: input?.lastName,
    email: input?.email,
  });

  if (!parsed.success) {
    return { ok: false, fieldErrors: updateProfileFieldErrorsFrom(parsed.error) };
  }

  const name = `${parsed.data.firstName} ${parsed.data.lastName}`.trim();

  try {
    const { user } = await updateProfile(session.token, {
      name,
      email: parsed.data.email,
    });
    refresh();
    return { ok: true, user };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

function changePasswordFieldErrorsFrom(
  error: ZodError
): Partial<Record<ChangePasswordField, string>> {
  const errors: Partial<Record<ChangePasswordField, string>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      (field === "currentPassword" ||
        field === "newPassword" ||
        field === "confirmPassword") &&
      !errors[field]
    ) {
      errors[field] = issue.message;
    }
  }

  return errors;
}

export async function changePasswordAction(
  input: ChangePasswordInput
): Promise<ChangePasswordResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: input?.currentPassword,
    newPassword: input?.newPassword,
    confirmPassword: input?.confirmPassword,
  });

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: changePasswordFieldErrorsFrom(parsed.error),
    };
  }

  try {
    await updatePassword(session.token, {
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}
