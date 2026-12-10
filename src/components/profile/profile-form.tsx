"use client";

import { useState, type SubmitEvent } from "react";
import { updateProfileAction } from "@/lib/auth/actions";
import type { UpdateProfileField } from "@/lib/auth/types";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 outline-none focus:border-dark-orange disabled:bg-[#F9FAFB] disabled:text-grey-600";
const labelClass = "mb-2 block";
const PASSWORD_MASK = "•••••••••••";

type ProfileFormProps = {
  firstName: string;
  lastName: string;
  email: string;
};

export default function ProfileForm({ firstName, lastName, email }: ProfileFormProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [lastNameValue, setLastNameValue] = useState(lastName);
  const [firstNameValue, setFirstNameValue] = useState(firstName);
  const [emailValue, setEmailValue] = useState(email);
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<UpdateProfileField, string>>
  >({});

  const disabled = !isEditing;

  function startEditing() {
    setPassword("");
    setError(null);
    setFieldErrors({});
    setIsEditing(true);
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (isSaving) return;

    setError(null);
    setFieldErrors({});
    setIsSaving(true);

    try {
      const result = await updateProfileAction({
        firstName: firstNameValue,
        lastName: lastNameValue,
        email: emailValue,
      });

      if (!result.ok) {
        setError(result.error ?? "Impossible d'enregistrer les informations. Réessayez.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      const parts = (result.user.name ?? "").trim().split(/\s+/).filter(Boolean);
      setFirstNameValue(parts[0] ?? "");
      setLastNameValue(parts.slice(1).join(" "));
      setEmailValue(result.user.email);
      setPassword("");
      setIsEditing(false);
    } catch {
      setError("Impossible d'enregistrer les informations. Réessayez.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-full flex-col gap-6">
      
      <div>
        <label htmlFor="profile-last-name" className={labelClass}>
          Nom
        </label>
        <input
          id="profile-last-name"
          name="lastName"
          autoComplete="family-name"
          required
          value={lastNameValue}
          onChange={(event) => setLastNameValue(event.target.value)}
          disabled={disabled || isSaving}
          aria-invalid={Boolean(fieldErrors.lastName)}
          aria-describedby={fieldErrors.lastName ? "profile-last-name-error" : undefined}
          className={inputClass}
        />
        {fieldErrors.lastName ? (
          <p id="profile-last-name-error" className="mt-2 text-sm text-error-red">
            {fieldErrors.lastName}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="profile-first-name" className={labelClass}>
          Prénom
        </label>
        <input
          id="profile-first-name"
          name="firstName"
          autoComplete="given-name"
          required
          value={firstNameValue}
          onChange={(event) => setFirstNameValue(event.target.value)}
          disabled={disabled || isSaving}
          aria-invalid={Boolean(fieldErrors.firstName)}
          aria-describedby={
            fieldErrors.firstName ? "profile-first-name-error" : undefined
          }
          className={inputClass}
        />
        {fieldErrors.firstName ? (
          <p id="profile-first-name-error" className="mt-2 text-sm text-error-red">
            {fieldErrors.firstName}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="profile-email" className={labelClass}>
          Email
        </label>
        <input
          id="profile-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={emailValue}
          onChange={(event) => setEmailValue(event.target.value)}
          disabled={disabled || isSaving}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "profile-email-error" : undefined}
          className={inputClass}
        />
        {fieldErrors.email ? (
          <p id="profile-email-error" className="mt-2 text-sm text-error-red">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="profile-password" className={labelClass}>
          Mot de passe
        </label>
        <input
          id="profile-password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={isEditing ? password : PASSWORD_MASK}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={isEditing ? "Nouveau mot de passe" : undefined}
          disabled={disabled}
          className={inputClass}
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-error-red">
          {error}
        </p>
      ) : null}

      {isEditing ? (
        <button
          key="save"
          type="submit"
          disabled={isSaving}
          aria-busy={isSaving}
          className="mt-2 h-[50px] w-fit rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSaving ? "Enregistrement…" : "Enregistrer les informations"}
        </button>
      ) : (
        <button
          key="edit"
          type="button"
          onClick={startEditing}
          className="mt-2 h-[50px] w-fit rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black hover:cursor-pointer"
        >
          Modifier les informations
        </button>
      )}
    </form>
  );
}
