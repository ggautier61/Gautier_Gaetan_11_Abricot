import { CalendarIcon, ChevronDownIcon, MoreIcon } from "@/components/icons";
import { StatusBadge } from "@/components/tasks/task-parts";
import Avatar from "@/components/ui/avatar";
import PersonChip from "@/components/ui/person-chip";
import { getFullName, getInitials, type ProjectTask } from "@/lib/projects";

/** Carte d'une tâche dans le détail d'un projet, avec ses commentaires repliables. */
export default function ProjectTaskCard({ task }: { task: ProjectTask }) {
  return (
    <article className="rounded-[10px] border border-grey-200 bg-white">
      <div className="flex items-start justify-between gap-4 px-10 pt-6 pb-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-manrope text-lg font-semibold">{task.title}</h3>
            <StatusBadge status={task.status} />
          </div>
          <p className="mb-4 text-xs text-grey-600">{task.description}</p>

          <p className="mb-4 flex items-center gap-1.5 text-xs">
            <span className="text-grey-600">Échéance :</span>
            <CalendarIcon width={14} height={14} />
            {task.dueDate}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-grey-600">Assigné à :</span>
            {task.assignees.map((person) => (
              <PersonChip key={person.id} person={person} />
            ))}
          </div>
        </div>

        {/* TODO : menu d'actions (modifier, supprimer…) */}
        <button
          type="button"
          aria-label={`Actions pour la tâche ${task.title}`}
          className="flex size-[57px] shrink-0 items-center justify-center rounded-[10px] border border-grey-200 hover:bg-[#F9FAFB]"
        >
          <MoreIcon />
        </button>
      </div>

      {/* <details> : accordéon natif du navigateur, sans JavaScript. */}
      <details className="group mx-10 border-t border-grey-200">
        <summary className="flex cursor-pointer list-none items-center justify-between py-6 text-xs [&::-webkit-details-marker]:hidden">
          Commentaires ({task.comments.length})
          <ChevronDownIcon className="rotate-180 transition-transform group-open:rotate-0" />
        </summary>

        {task.comments.length === 0 ? (
          <p className="pb-6 text-xs text-grey-600">Aucun commentaire.</p>
        ) : (
          <ul className="flex flex-col gap-4 pb-6">
            {task.comments.map((comment) => (
              <li key={comment.id} className="flex gap-3">
                <Avatar
                  initials={getInitials(comment.author)}
                  variant="member"
                  label={getFullName(comment.author)}
                />
                <div className="flex-1 rounded-[10px] bg-[#F9FAFB] px-4 py-3 text-xs">
                  <p className="mb-1 flex justify-between gap-2">
                    <span className="font-semibold">{getFullName(comment.author)}</span>
                    <span className="text-grey-600">{comment.date}</span>
                  </p>
                  <p className="leading-normal">{comment.content}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </details>
    </article>
  );
}
