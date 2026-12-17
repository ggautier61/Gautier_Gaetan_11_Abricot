import "server-only";

import type { AuthResult, AuthUser, UpdateProfileInput } from "./types";

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
};

type RequestOptions = {
  method?: string;
  body?: string;
  token?: string;
};

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

function getApiUrl(path: string) {
  const baseUrl = (process.env.API_URL ?? "http://localhost:8000").replace(/\/$/, "");
  return `${baseUrl}${path}`;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(getApiUrl(path), {
    method: options.method ?? "GET",
    body: options.body,
    headers,
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload?.success || payload.data === undefined) {
    throw new AuthApiError(
      payload?.message ?? "Impossible de contacter le service d'authentification",
      response.status
    );
  }

  return payload.data;
}

async function requestVoid(path: string, options: RequestOptions = {}): Promise<void> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(getApiUrl(path), {
    method: options.method ?? "GET",
    body: options.body,
    headers,
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<unknown> | null;

  if (!response.ok || !payload?.success) {
    throw new AuthApiError(
      payload?.message ?? "Impossible de contacter le service d'authentification",
      response.status
    );
  }
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  return request<AuthResult>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function loginUser(input: { email: string; password: string }) {
  return request<AuthResult>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getProfile(token: string) {
  return request<{ user: AuthUser }>("/auth/profile", { token });
}

export function updateProfile(token: string, input: UpdateProfileInput) {
  return request<{ user: AuthUser }>("/auth/profile", {
    method: "PUT",
    body: JSON.stringify(input),
    token,
  });
}

export function updatePassword(
  token: string,
  input: { currentPassword: string; newPassword: string }
) {
  return requestVoid("/auth/password", {
    method: "PUT",
    body: JSON.stringify(input),
    token,
  });
}
