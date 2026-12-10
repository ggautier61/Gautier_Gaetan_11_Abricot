"use client";

import { useId, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { ChevronDownIcon } from "@/components/icons";
import Modal from "@/components/ui/modal";
import { createTaskAction } from "@/lib/actions/tasks";
import { getFullName, type ProjectMember } from "@/lib/projects";
import { STATUS_CONFIG, STATUS_ORDER, type TaskStatus } from "@/lib/tasks";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 outline-none focus:border-dark-orange text-[12px]";
const labelClass = "mb-2 block";

export type TaskFormValues = {
  title: string;
  description: string;
  dueDate: string;
  assigneeIds: string[];
  status: TaskStatus;
};

const EMPTY_TASK: TaskFormValues = {
  title: "",
  description: "",
  dueDate: "",
  assigneeIds: [],
  status: "todo",
};

type CreateTaskDialogProps = {
  projectId: string;
  /** Personnes à qui la tâche peut être assignée. */
  members: ProjectMember[];
  mode?: "create" | "edit";
  initialValues?: TaskFormValues;
  onSave?: (values: TaskFormValues) => void | Promise<void>;
  renderTrigger?: (open: () => void) => ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  submitLabel?: string;
};

/** Modale de création / modification d'une tâche. */
export default function CreateTaskDialog({
  projectId,
  members,
  mode = "create",
  initialValues,
  onSave,
  renderTrigger,
  open,
  onOpenChange,
  title,
  submitLabel,
}: CreateTaskDialogProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const baseId = useId();
  const isEdit = mode === "edit";
  const defaults = initialValues ?? EMPTY_TASK;

  const [formTitle, setFormTitle] = useState(defaults.title);
  const [description, setDescription] = useState(defaults.description);
  const [dueDate, setDueDate] = useState(defaults.dueDate);
  const [assigneeIds, setAssigneeIds] = useState<string[]>(defaults.assigneeIds);
  const [status, setStatus] = useState<TaskStatus>(defaults.status);
  const [assigneesOpen, setAssigneesOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    formTitle.trim() !== "" && description.trim() !== "" && dueDate !== "" && !isSaving;
  const assigneeCount = assigneeIds.length;
  const assigneeLabel =
    assigneeCount > 0
      ? `${assigneeCount} collaborateur${assigneeCount > 1 ? "s" : ""}`
      : null;

  function resetForm() {
    formRef.current?.reset();
    const next = initialValues ?? EMPTY_TASK;
    setFormTitle(next.title);
    setDescription(next.description);
    setDueDate(next.dueDate);
    setAssigneeIds(next.assigneeIds);
    setStatus(next.status);
    setAssigneesOpen(false);
    setError(null);
    setIsSaving(false);
  }

  function toggleAssignee(id: string) {
    setAssigneeIds((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
    );
  }

  async function handleSubmit(event: SubmitEvent, close: () => void) {
    event.preventDefault();
    if (!canSubmit) return;

    const values: TaskFormValues = {
      title: formTitle.trim(),
      description: description.trim(),
      dueDate,
      assigneeIds,
      status,
    };

    setIsSaving(true);
    setError(null);
    try {
      if (isEdit) {
        await onSave?.(values);
        close();
        return;
      }

      const result = await createTaskAction({ projectId, ...values });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      resetForm();
      close();
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      setError(
        message ||
          (isEdit
            ? "Impossible d'enregistrer la tâche. Réessayez."
            : "Impossible de créer la tâche. Réessayez."),
      );
    } finally {
      setIsSaving(false);
    }
  }

  const modalTitle = title ?? (isEdit ? "Modifier" : "Créer une tâche");
  const modalSubmitLabel =
    submitLabel ?? (isSaving ? (isEdit ? "Enregistrement…" : "Ajout en cours…") : isEdit ? "Enregistrer" : "+ Ajouter une tâche");

  return (
    <Modal
      title={modalTitle}
      onClose={resetForm}
      contentClassName="md:px-[70px]"
      open={open}
      onOpenChange={onOpenChange}
      renderTrigger={
        renderTrigger ??
        (mode === "create"
          ? (openModal) => (
              <button
                type="button"
                onClick={openModal}
                className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black"
              >
                Créer une tâche
              </button>
            )
          : undefined)
      }
    >
      {(close) => (
        <form
          ref={formRef}
          onSubmit={(event) => handleSubmit(event, close)}
          className="flex flex-col gap-6"
        >
          <div>
            <label htmlFor={`${baseId}-title`} className={labelClass}>
              Titre
            </label>
            <input
              id={`${baseId}-title`}
              name="title"
              required
              value={formTitle}
              onChange={(event) => setFormTitle(event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor={`${baseId}-description`} className={labelClass}>
              Description
            </label>
            <input
              id={`${baseId}-description`}
              name="description"
              required
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor={`${baseId}-due-date`} className={labelClass}>
              Échéance
            </label>
            <input
              id={`${baseId}-due-date`}
              name="dueDate"
              type="date"
              required
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className={`${inputClass} text-grey-600`}
            />
          </div>

          <div className="relative">
            <span id={`${baseId}-assignees-label`} className={labelClass}>
              Assigné à :
            </span>
            <button
              type="button"
              aria-labelledby={`${baseId}-assignees-label`}
              aria-expanded={assigneesOpen}
              aria-controls={`${baseId}-assignees-list`}
              onClick={() => setAssigneesOpen((value) => !value)}
              className={`${inputClass} flex items-center justify-between gap-2 text-left text-xs`}
            >
              <span className={assigneeLabel ? "" : "text-grey-600"}>
                {assigneeLabel ?? "Choisir un ou plusieurs collaborateurs"}
              </span>
              <ChevronDownIcon
                width={20}
                height={20}
                className={`shrink-0 transition-transform ${assigneesOpen ? "rotate-180" : ""}`}
              />
            </button>

            {assigneesOpen && (
              <ul
                id={`${baseId}-assignees-list`}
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
            <legend className={`${labelClass} mb-4`}>Statut :</legend>
            <div className="flex flex-wrap gap-2">
              {STATUS_ORDER.map((value) => (
                <label
                  key={value}
                  className={`inline-flex h-[25px] cursor-pointer items-center rounded-full px-4 ${labelClass} outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-dark-orange ${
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
            <p role="alert" className={`${labelClass} text-error-red`}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            aria-busy={isSaving}
            className="mt-8 h-[50px] w-fit rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-grey-200 disabled:text-grey-600"
          >
            {modalSubmitLabel}
          </button>
        </form>
      )}
    </Modal>
  );
}
