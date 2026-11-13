"use client";

import type { FormEvent, ReactNode } from "react";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 text-[#171717] outline-none focus:border-dark-orange";

type AuthFormProps = {
  submitLabel: string;
  /** "current-password" pour la connexion, "new-password" pour l'inscription. */
  passwordAutoComplete: "current-password" | "new-password";
  /** Contenu affiché sous le bouton (ex. lien « Mot de passe oublié? »). */
  children?: ReactNode;
};

/** Formulaire email + mot de passe commun aux pages Connexion / Inscription. */
export default function AuthForm({
  submitLabel,
  passwordAutoComplete,
  children,
}: AuthFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Empêche l'envoi par défaut (qui mettrait le mot de passe dans l'URL).
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    // TODO : appeler l'API (connexion ou inscription) avec data.get("email") / data.get("password")
    void data;
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <label htmlFor="email" className="mb-2">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        className={`${inputClass} mb-6`}
      />

      <label htmlFor="password" className="mb-2">
        Mot de passe
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete={passwordAutoComplete}
        required
        className={inputClass}
      />

      <button
        type="submit"
        className="mx-auto mt-8 h-[50px] w-[248px] rounded-[10px] bg-[#1F1F1F] text-white transition-colors hover:bg-black"
      >
        {submitLabel}
      </button>

      {children}
    </form>
  );
}
