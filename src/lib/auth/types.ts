export type AuthUser = {
  id: string;
  email: string;
  name: string | null;
};

export type AuthResult = {
  user: AuthUser;
  token: string;
};

export type AuthField = "name" | "email" | "password";

export type AuthActionState = {
  error?: string;
  fieldErrors?: Partial<Record<AuthField, string>>;
};

export type UpdateProfileInput = {
  name: string;
  email: string;
};

export type UpdateProfileField = "firstName" | "lastName" | "email";

export type UpdateProfileResult =
  | { ok: true; user: AuthUser }
  | {
      ok: false;
      error?: string;
      fieldErrors?: Partial<Record<UpdateProfileField, string>>;
    };
