"use client";

import { useState, type SubmitEvent } from "react";
import { changePasswordAction, updateProfileAction } from "@/lib/auth/actions";
import type { ChangePasswordField, UpdateProfileField } from "@/lib/auth/types";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 outline-none focus:border-dark-orange disabled:bg-[#F9FAFB] disabled:text-grey-600";
const labelClass = "mb-2 block";
const PASSWORD_MASK = "•••••••••••";

type CombinedField = UpdateProfileField | ChangePasswordField;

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
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<CombinedField, string>>
  >({});

  const disabled = !isEditing;

  function startEditing() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
    setSuccess(null);
    setFieldErrors({});
    setIsEditing(true);
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (isSaving) return;

    setError(null);
    setSuccess(null);
    setFieldErrors({});
    setIsSaving(true);

    try {
      const profileResult = await updateProfileAction({
        firstName: firstNameValue,
        lastName: lastNameValue,
        email: emailValue,
      });

      if (!profileResult.ok) {
        setError(profileResult.error ?? "Impossible d'enregistrer les informations. Réessayez.");
        setFieldErrors(profileResult.fieldErrors ?? {});
        return;
      }

      const parts = (profileResult.user.name ?? "").trim().split(/\s+/).filter(Boolean);
      setFirstNameValue(parts[0] ?? "");
      setLastNameValue(parts.slice(1).join(" "));
      setEmailValue(profileResult.user.email);

      const wantsPasswordChange =
        currentPassword.length > 0 ||
        newPassword.length > 0 ||
        confirmPassword.length > 0;

      if (wantsPasswordChange) {
        const passwordResult = await changePasswordAction({
          currentPassword,
          newPassword,
          confirmPassword,
        });

        if (!passwordResult.ok) {
          setError(
            passwordResult.error ??
              "Impossible de mettre à jour le mot de passe. Réessayez."
          );
          setFieldErrors(passwordResult.fieldErrors ?? {});
          return;
        }

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }

      setIsEditing(false);
      setSuccess(
        wantsPasswordChange
          ? "Informations et mot de passe mis à jour."
          : "Informations enregistrées."
      );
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

      {isEditing ? (
        <>
          <div>
            <label htmlFor="profile-current-password" className={labelClass}>
              Mot de passe actuel
            </label>
            <input
              id="profile-current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              disabled={isSaving}
              aria-invalid={Boolean(fieldErrors.currentPassword)}
              aria-describedby={
                fieldErrors.currentPassword ? "profile-current-password-error" : undefined
              }
              className={inputClass}
            />
            {fieldErrors.currentPassword ? (
              <p id="profile-current-password-error" className="mt-2 text-sm text-error-red">
                {fieldErrors.currentPassword}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="profile-new-password" className={labelClass}>
              Nouveau mot de passe
            </label>
            <input
              id="profile-new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              disabled={isSaving}
              aria-invalid={Boolean(fieldErrors.newPassword)}
              aria-describedby={
                fieldErrors.newPassword ? "profile-new-password-error" : undefined
              }
              className={inputClass}
            />
            {fieldErrors.newPassword ? (
              <p id="profile-new-password-error" className="mt-2 text-sm text-error-red">
                {fieldErrors.newPassword}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="profile-confirm-password" className={labelClass}>
              Confirmation du mot de passe
            </label>
            <input
              id="profile-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={isSaving}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword ? "profile-confirm-password-error" : undefined
              }
              className={inputClass}
            />
            {fieldErrors.confirmPassword ? (
              <p id="profile-confirm-password-error" className="mt-2 text-sm text-error-red">
                {fieldErrors.confirmPassword}
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <div>
          <label htmlFor="profile-password" className={labelClass}>
            Mot de passe
          </label>
          <input
            id="profile-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={PASSWORD_MASK}
            disabled
            className={inputClass}
          />
        </div>
      )}

      {error ? (
        <p role="alert" className="text-sm text-error-red">
          {error}
        </p>
      ) : null}

      {success ? (
        <p role="status" className="text-sm text-success-green">
          {success}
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
