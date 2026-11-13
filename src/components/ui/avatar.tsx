type AvatarProps = {
  initials: string;
  /** "owner" = fond orange clair (utilisateur courant / propriétaire), "member" = fond gris. */
  variant?: "owner" | "member";
  className?: string;
  label?: string;
};

/** Pastille ronde avec les initiales d'une personne. */
export default function Avatar({
  initials,
  variant = "owner",
  className = "size-[27px] text-[10px]",
  label,
}: AvatarProps) {
  return (
    <span
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${
        variant === "owner" ? "bg-light-orange" : "bg-grey-200"
      } ${className}`}
    >
      {initials}
      {label && <span className="sr-only"> ({label})</span>}
    </span>
  );
}
