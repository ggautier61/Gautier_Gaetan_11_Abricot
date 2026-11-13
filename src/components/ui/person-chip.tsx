import Avatar from "./avatar";
import { getFullName, getInitials, type ProjectMember } from "@/lib/projects";

type PersonChipProps = {
  person: ProjectMember;
  /** Si vrai : pastille orange + libellé « Propriétaire » à la place du nom. */
  isOwner?: boolean;
};

/** Pastille d'initiales + étiquette (nom ou « Propriétaire »). */
export default function PersonChip({ person, isOwner = false }: PersonChipProps) {
  return (
    <span className="inline-flex items-center gap-1">
      <Avatar
        initials={getInitials(person)}
        variant={isOwner ? "owner" : "member"}
        label={isOwner ? getFullName(person) : undefined}
      />
      <span
        className={`inline-flex h-[25px] items-center rounded-full px-4 text-xs ${
          isOwner ? "bg-light-orange text-dark-orange" : "bg-grey-200 text-grey-600"
        }`}
      >
        {isOwner ? "Propriétaire" : getFullName(person)}
      </span>
    </span>
  );
}
