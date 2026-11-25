import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { getProfile } from "./api";
import { getSession } from "./session";
import type { AuthUser } from "./types";

export const getCurrentUser = cache(async (): Promise<AuthUser> => {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  try {
    const { user } = await getProfile(session.token);
    return user;
  } catch {
    redirect("/login");
  }
});
