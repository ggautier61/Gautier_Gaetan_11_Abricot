import "server-only";

import { cookies } from "next/headers";
import {
  createSessionToken,
  getTokenExpiration,
  readSessionToken,
  SESSION_COOKIE,
} from "./session-token";

export async function createSession(token: string) {
  const expiresAt = getTokenExpiration(token);
  const value = await createSessionToken(token, expiresAt);

  (await cookies()).set(SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(expiresAt * 1000),
    path: "/",
  });
}

export async function getSession() {
  return readSessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}
