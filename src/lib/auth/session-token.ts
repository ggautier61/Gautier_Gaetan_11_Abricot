import { EncryptJWT, decodeJwt, jwtDecrypt } from "jose";

export const SESSION_COOKIE = "abricot_session";

const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60;

async function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET doit contenir au moins 32 caractères");
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return new Uint8Array(digest);
}

export function getTokenExpiration(token: string) {
  try {
    const { exp } = decodeJwt(token);
    return typeof exp === "number"
      ? exp
      : Math.floor(Date.now() / 1000) + SEVEN_DAYS_IN_SECONDS;
  } catch {
    return Math.floor(Date.now() / 1000) + SEVEN_DAYS_IN_SECONDS;
  }
}

export async function createSessionToken(token: string, expiresAt: number) {
  return new EncryptJWT({ token })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .encrypt(await getKey());
}

export async function readSessionToken(
  value: string | undefined
): Promise<{ token: string } | null> {
  if (!value) {
    return null;
  }

  const key = await getKey();

  try {
    const { payload } = await jwtDecrypt(value, key);
    if (typeof payload.token !== "string" || !payload.token) {
      return null;
    }
    if (
      typeof payload.exp === "number" &&
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { token: payload.token };
  } catch {
    return null;
  }
}
