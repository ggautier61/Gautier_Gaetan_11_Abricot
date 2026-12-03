"use client";

import { useRef, useState, type FormEvent } from "react";
import { ChevronDownIcon } from "@/components/icons";
import Modal from "@/components/ui/modal";
import { createTaskAction } from "@/lib/actions/tasks";
import { getFullName, type ProjectMember } from "@/lib/projects";
import { STATUS_CONFIG, STATUS_ORDER, type TaskStatus } from "@/lib/tasks";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 outline-none focus:border-dark-orange";
const labelClass = "mb-2 block";

type CreateTaskDialogProps = {
  projectId: string;
  /** Personnes à qui la tâche peut être assignée. */
  members: ProjectMember[];
};

/** Bouton « Créer une tâche » + modale de création. */
export default function CreateTaskDialog({ projectId, members }: CreateTaskDialogProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [assigneesOpen, setAssigneesOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    title.trim() !== "" && description.trim() !== "" && dueDate !== "" && !isSaving;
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
    setError(null);
    setIsSaving(false);
  }

  function toggleAssignee(id: string) {
    setAssigneeIds((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>, close: () => void) {
    event.preventDefault();
    if (!canSubmit) return;

    setIsSaving(true);
    setError(null);
    try {
      const result = await createTaskAction({
        projectId,
        title: title.trim(),
        description: description.trim(),
        dueDate,
        assigneeIds,
        status,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      resetForm();
      close();
    } catch {
      setError("Impossible de créer la tâche. Réessayez.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      title="Créer une tâche"
      onClose={resetForm}
      contentClassName="md:px-[70px]"
      renderTrigger={(open) => (
        <button
          type="button"
          onClick={open}
          className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black"
        >
          Créer une tâche
        </button>
      )}
    >
      {(close) => (
        <form
          ref={formRef}
          onSubmit={(event) => handleSubmit(event, close)}
          className="flex flex-col gap-6"
        >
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

          {error && (
            <p role="alert" className="text-xs text-error-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            aria-busy={isSaving}
            className="mt-8 h-[50px] w-fit rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-grey-200 disabled:text-grey-600"
          >
            {isSaving ? "Ajout en cours…" : "+ Ajouter une tâche"}
          </button>
        </form>
      )}
    </Modal>
  );
}
