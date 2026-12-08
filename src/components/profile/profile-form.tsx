"use client";

import { useState, type SubmitEvent } from "react";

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

  const disabled = !isEditing;

  function startEditing() {
    setPassword("");
    setIsEditing(true);
  }

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    setLastNameValue(lastName);
    setFirstNameValue(firstName);
    setEmailValue(email);
    setPassword("");
    setIsEditing(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-[640px] flex-col gap-6">
      
      <div>
        <label htmlFor="profile-last-name" className={labelClass}>
          Nom
        </label>
        <input
          id="profile-last-name"
          name="lastName"
          value={lastNameValue}
          onChange={(event) => setLastNameValue(event.target.value)}
          disabled={disabled}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="profile-first-name" className={labelClass}>
          Prénom
        </label>
        <input
          id="profile-first-name"
          name="firstName"
          value={firstNameValue}
          onChange={(event) => setFirstNameValue(event.target.value)}
          disabled={disabled}
          className={inputClass}
        />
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
          value={emailValue}
          onChange={(event) => setEmailValue(event.target.value)}
          disabled={!isEditing}
          className={inputClass}
        />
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

      {isEditing ? (
        <button
          key="save"
          type="submit"
          className="mt-2 h-[50px] w-fit rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black"
        >
          Enregistrer les informations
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
