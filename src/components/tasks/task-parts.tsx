import Link from "next/link";
import { CalendarIcon, CommentIcon, FolderIcon } from "@/components/icons";
import { STATUS_CONFIG, type Task, type TaskStatus } from "@/lib/tasks";

/** Pastille de statut : « À faire », « En cours », « Terminée ». */
export function StatusBadge({ status }: { status: TaskStatus }) {
  const { label, badgeClass } = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex h-[25px] shrink-0 items-center rounded-full px-4 text-xs ${badgeClass}`}
    >
      {label}
    </span>
  );
}

/** Ligne d'infos : projet | échéance | nombre de commentaires. */
export function TaskMeta({ task }: { task: Task }) {
  return (
    <ul className="flex flex-wrap items-center gap-y-1 text-xs text-grey-600 [&>li+li]:before:mx-3 [&>li+li]:before:text-grey-600 [&>li+li]:before:content-['|']">
      <li className="flex items-center gap-1.5">
        <FolderIcon />
        <span className="sr-only">Projet :</span>
        {task.projectName}
      </li>
      <li className="flex items-center gap-1.5">
        <CalendarIcon />
        <span className="sr-only">Échéance :</span>
        {task.dueDate}
      </li>
      <li className="flex items-center gap-1.5">
        <CommentIcon />
        {task.commentCount}
        <span className="sr-only">commentaires</span>
      </li>
    </ul>
  );
}

/** Bouton « Voir » noir. */
export function ViewTaskButton({ task }: { task: Task }) {
  return (
    <Link
      href={`/projects/${task.projectId}`}
      aria-label={`Voir la tâche ${task.title}`}
      className="inline-flex h-[50px] w-[121px] shrink-0 items-center justify-center rounded-[10px] bg-[#1F1F1F] text-white transition-colors hover:bg-black"
    >
      Voir
    </Link>
  );
}

export function TaskTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-manrope text-lg leading-tight font-semibold">{children}</h3>
  );
}
