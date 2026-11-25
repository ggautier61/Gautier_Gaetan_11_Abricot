"use client";

import { useActionState } from "react";
import type { ReactNode } from "react";
import type { AuthActionState } from "@/lib/auth/types";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 text-[#171717] outline-none focus:border-dark-orange";

const errorClass = "mt-2 text-sm text-error-red";

type AuthFormProps = {
  action: (state: AuthActionState, formData: FormData) => Promise<AuthActionState>;
  submitLabel: string;
  passwordAutoComplete: "current-password" | "new-password";
  showName?: boolean;
  next?: string;
  children?: ReactNode;
};

const initialState: AuthActionState = {};

export default function AuthForm({
  action,
  submitLabel,
  passwordAutoComplete,
  showName = false,
  next,
  children,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col">
      {state.error ? (
        <p role="alert" className="mb-4 text-sm text-error-red">
          {state.error}
        </p>
      ) : null}

      {showName ? (
        <>
          <label htmlFor="name" className="mb-2">
            Nom
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            minLength={2}
            required
            aria-invalid={Boolean(state.fieldErrors?.name)}
            aria-describedby={state.fieldErrors?.name ? "name-error" : undefined}
            className={`${inputClass} ${state.fieldErrors?.name ? "mb-2" : "mb-6"}`}
          />
          {state.fieldErrors?.name ? (
            <p id="name-error" className={`${errorClass} mb-4`}>
              {state.fieldErrors.name}
            </p>
          ) : null}
        </>
      ) : null}

      <label htmlFor="email" className="mb-2">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        aria-invalid={Boolean(state.fieldErrors?.email)}
        aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
        className={`${inputClass} ${state.fieldErrors?.email ? "mb-2" : "mb-6"}`}
      />
      {state.fieldErrors?.email ? (
        <p id="email-error" className={`${errorClass} mb-4`}>
          {state.fieldErrors.email}
        </p>
      ) : null}

      <label htmlFor="password" className="mb-2">
        Mot de passe
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete={passwordAutoComplete}
        required
        aria-invalid={Boolean(state.fieldErrors?.password)}
        aria-describedby={state.fieldErrors?.password ? "password-error" : undefined}
        className={inputClass}
      />
      {state.fieldErrors?.password ? (
        <p id="password-error" className={errorClass}>
          {state.fieldErrors.password}
        </p>
      ) : null}

      {next ? <input type="hidden" name="next" value={next} /> : null}

      <button
        type="submit"
        disabled={pending}
        className="mx-auto mt-8 h-[50px] w-[248px] rounded-[10px] bg-[#1F1F1F] text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? "Envoi…" : submitLabel}
      </button>

      {children}
    </form>
  );
}
