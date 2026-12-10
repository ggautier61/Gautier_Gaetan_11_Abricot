"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarIcon, ChevronDownIcon, MoreIcon } from "@/components/icons";
import CreateTaskDialog, { type TaskFormValues } from "@/components/projects/create-task-dialog";
import { StatusBadge } from "@/components/tasks/task-parts";
import Avatar from "@/components/ui/avatar";
import PersonChip from "@/components/ui/person-chip";
import { deleteTaskAction, updateTaskAction } from "@/lib/actions/tasks";
import { getFullName, getInitials, type ProjectMember, type ProjectTask } from "@/lib/projects";

type ProjectTaskCardProps = {
  task: ProjectTask;
  projectId: string;
  members: ProjectMember[];
};

/** Carte d'une tâche dans le détail d'un projet, avec ses commentaires repliables. */
export default function ProjectTaskCard({ task, projectId, members }: ProjectTaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  async function handleSave(values: TaskFormValues) {
    const result = await updateTaskAction({ projectId, taskId: task.id, ...values });
    if (!result.ok) {
      throw new Error(result.error);
    }
  }

  async function handleDelete() {
    setMenuOpen(false);
    if (!window.confirm(`Supprimer la tâche « ${task.title} » ?`)) return;
    setIsDeleting(true);
    const result = await deleteTaskAction(projectId, task.id);
    if (!result.ok) {
      setIsDeleting(false);
      window.alert(result.error);
    }
  }

  return (
    <article className="rounded-[10px] border border-grey-200 bg-white">
      <div className="flex items-start justify-between gap-4 px-4 pt-6 pb-6 md:px-10">
        <div className="flex min-w-0 flex-col gap-2">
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

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-label={`Actions pour la tâche ${task.title}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex size-[57px] shrink-0 items-center justify-center rounded-[10px] border border-grey-200 hover:bg-[#F9FAFB]"
          >
            <MoreIcon />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Actions de la tâche"
              className="absolute right-0 z-10 mt-2 min-w-[160px] rounded-[10px] border border-grey-200 bg-white py-2 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setEditOpen(true);
                }}
                className="flex w-full items-center px-4 py-2 text-left text-xs hover:bg-[#F9FAFB]"
              >
                Modifier
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={isDeleting}
                onClick={handleDelete}
                className="flex w-full items-center px-4 py-2 text-left text-xs text-error-red hover:bg-[#F9FAFB] disabled:opacity-60"
              >
                {isDeleting ? "Suppression…" : "Supprimer"}
              </button>
            </div>
          )}
        </div>
      </div>

      {editOpen && (
        <CreateTaskDialog
          mode="edit"
          projectId={projectId}
          members={members}
          open={editOpen}
          onOpenChange={setEditOpen}
          initialValues={{
            title: task.title,
            description: task.description,
            dueDate: task.dueDateValue?.slice(0, 10) ?? "",
            assigneeIds: task.assignees.map((person) => person.id),
            status: task.status,
          }}
          onSave={handleSave}
        />
      )}

      <details className="group mx-4 border-t border-grey-200 md:mx-10">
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
