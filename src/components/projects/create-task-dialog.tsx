"use client";

import { useRef, useState, type FormEvent } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { getFullName, type ProjectMember } from "@/lib/projects";
import { STATUS_CONFIG, STATUS_ORDER, type TaskStatus } from "@/lib/tasks";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 outline-none focus:border-dark-orange";
const labelClass = "mb-2 block";

type CreateTaskDialogProps = {
  /** Personnes à qui la tâche peut être assignée. */
  members: ProjectMember[];
};

/** Bouton « Créer une tâche » + modale de création. */
export default function CreateTaskDialog({ members }: CreateTaskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [assigneesOpen, setAssigneesOpen] = useState(false);

  const canSubmit = title.trim() !== "" && description.trim() !== "" && dueDate !== "";
  const selectedNames = members
    .filter((member) => assigneeIds.includes(member.id))
    .map(getFullName)
    .join(", ");

  function resetForm() {
    formRef.current?.reset();
    setTitle("");
    setDescription("");
    setDueDate("");
    setAssigneeIds([]);
    setStatus("todo");
    setAssigneesOpen(false);
  }

  function toggleAssignee(id: string) {
    setAssigneeIds((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    const newTask = {
      title: title.trim(),
      description: description.trim(),
      dueDate,
      assigneeIds,
      status,
    };
    // TODO : envoyer newTask à l'API puis rafraîchir la liste des tâches.
    void newTask;
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black"
      >
        Créer une tâche
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="create-task-title"
        onClose={resetForm}
        // Clic sur le fond assombri (en dehors du contenu) : ferme la modale.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-[600px] rounded-[10px] bg-white p-0 text-[#171717] backdrop:bg-black/40"
      >
        <div className="relative px-6 py-14 md:px-[70px]">
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => dialogRef.current?.close()}
            className="absolute top-6 right-6 flex size-8 items-center justify-center rounded-full text-grey-600 hover:bg-grey-200"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>

          <h2 id="create-task-title" className="font-manrope mb-10 text-2xl font-semibold">
            Créer une tâche
          </h2>

          <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
              <label htmlFor="task-title" className={labelClass}>
                Titre*
              </label>
              <input
                id="task-title"
                name="title"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="task-description" className={labelClass}>
                Description*
              </label>
              <input
                id="task-description"
                name="description"
                required
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="task-due-date" className={labelClass}>
                Échéance*
              </label>
              <input
                id="task-due-date"
                name="dueDate"
                type="date"
                required
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className={`${inputClass} text-grey-600`}
              />
            </div>

            <div className="relative">
              <span id="task-assignees-label" className={labelClass}>
                Assigné à :
              </span>
              <button
                type="button"
                aria-labelledby="task-assignees-label"
                aria-expanded={assigneesOpen}
                aria-controls="task-assignees-list"
                onClick={() => setAssigneesOpen((open) => !open)}
                className={`${inputClass} flex items-center justify-between gap-2 text-left text-xs`}
              >
                <span className={selectedNames ? "" : "text-grey-600"}>
                  {selectedNames || "Choisir un ou plusieurs collaborateurs"}
                </span>
                <ChevronDownIcon
                  width={20}
                  height={20}
                  className={`shrink-0 transition-transform ${assigneesOpen ? "rotate-180" : ""}`}
                />
              </button>

              {assigneesOpen && (
                <ul
                  id="task-assignees-list"
                  className="absolute z-10 mt-1 w-full rounded-[4px] border border-grey-200 bg-white py-2 shadow-lg"
                >
                  {members.map((member) => (
                    <li key={member.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-[#F9FAFB]">
                        <input
                          type="checkbox"
                          name="assigneeIds"
                          value={member.id}
                          checked={assigneeIds.includes(member.id)}
                          onChange={() => toggleAssignee(member.id)}
                          className="accent-dark-orange"
                        />
                        {getFullName(member)}
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <fieldset>
              <legend className={labelClass}>Statut :</legend>
              <div className="flex flex-wrap gap-2">
                {STATUS_ORDER.map((value) => (
                  <label
                    key={value}
                    className={`inline-flex h-[25px] cursor-pointer items-center rounded-full px-4 text-xs outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-dark-orange ${
                      STATUS_CONFIG[value].badgeClass
                    } ${status === value ? "ring-1 ring-current" : "opacity-80 hover:opacity-100"}`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={value}
                      checked={status === value}
                      onChange={() => setStatus(value)}
                      className="sr-only"
                    />
                    {STATUS_CONFIG[value].label}
                  </label>
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={!canSubmit}
              className="mt-8 h-[50px] w-fit rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-grey-200 disabled:text-grey-600"
            >
              + Ajouter une tâche
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
