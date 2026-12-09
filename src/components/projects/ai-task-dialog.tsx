"use client";

import { useState, type FormEvent } from "react";
import { PencilIcon, SparkleIcon, TrashIcon } from "@/components/icons";
import Modal from "@/components/ui/modal";
import { createTasksAction, generateTasksAction } from "@/lib/ai/actions";
import type { GeneratedTask } from "@/lib/ai/types";
import type { ProjectMember } from "@/lib/projects";
import CreateTaskDialog, { type TaskFormValues } from "./create-task-dialog";

type AiTaskDialogProps = {
  projectId: string;
  members: ProjectMember[];
};

/**
 * Bouton « IA » + modale :
 * 1. l'utilisateur décrit les tâches voulues ;
 * 2. la liste des tâches proposées s'affiche (« Vos tâches... »), modifiables / supprimables ;
 * 3. « + Ajouter les tâches » les enregistre dans le projet.
 */
export default function AiTaskDialog({ projectId, members }: AiTaskDialogProps) {
  const [prompt, setPrompt] = useState("");
  const [suggestions, setSuggestions] = useState<GeneratedTask[]>([]);
  const [editing, setEditing] = useState<GeneratedTask | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = prompt.trim() !== "" && !isGenerating && !isSaving;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateTasksAction(projectId, prompt.trim());
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuggestions((list) => [
        ...list,
        ...result.tasks.map((task) => ({ ...task, assigneeIds: [] })),
      ]);
      setPrompt("");
    } catch {
      setError("Une erreur est survenue lors de la génération. Réessayez.");
    } finally {
      setIsGenerating(false);
    }
  }

  function updateSuggestion(id: string, values: TaskFormValues) {
    setSuggestions((list) =>
      list.map((task) =>
        task.id === id
          ? {
              ...task,
              title: values.title,
              description: values.description,
              assigneeIds: values.assigneeIds,
              ...(values.dueDate ? { dueDate: values.dueDate } : {}),
            }
          : task,
      ),
    );
  }

  function removeSuggestion(id: string) {
    setSuggestions((list) => list.filter((task) => task.id !== id));
  }

  async function addTasks(close: () => void) {
    setIsSaving(true);
    setError(null);
    try {
      const result = await createTasksAction(projectId, suggestions);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      close();
    } catch {
      setError("Une erreur est survenue lors de l'ajout des tâches. Réessayez.");
    } finally {
      setIsSaving(false);
    }
  }

  function reset() {
    setPrompt("");
    setSuggestions([]);
    setEditing(null);
    setError(null);
    setIsGenerating(false);
    setIsSaving(false);
  }

  const hasSuggestions = suggestions.length > 0;
  const busy = isGenerating || isSaving;

  return (
    <Modal
      title={
        <>
          <SparkleIcon width={22} height={22} className="text-[#F28C38]" />
          {hasSuggestions ? "Vos tâches..." : "Créer une tâche"}
        </>
      }
      onClose={reset}
      contentClassName="flex h-[min(800px,calc(100dvh-2rem))] flex-col pb-10"
      renderTrigger={(open) => (
        <button
          type="button"
          onClick={open}
          className="flex h-[50px] items-center gap-2 rounded-[10px] bg-dark-orange px-6 text-white transition-opacity hover:opacity-90"
        >
          <SparkleIcon />
          IA
        </button>
      )}
    >
      {(close) => (
        <>
          {/* Tâches proposées */}
          <div aria-live="polite" className="-mx-1 flex-1 overflow-y-auto px-1">
            {hasSuggestions && (
              <>
                <ul className="flex flex-col gap-5">
                  {suggestions.map((task) => (
                    <li key={task.id}>
                      <SuggestionCard
                        task={task}
                        disabled={busy}
                        onEdit={() => setEditing(task)}
                        onRemove={() => removeSuggestion(task.id)}
                      />
                    </li>
                  ))}
                </ul>
                <div className="flex justify-center py-5">
                  <button
                    type="button"
                    onClick={() => addTasks(close)}
                    disabled={busy}
                    className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? "Ajout en cours…" : "+ Ajouter les tâches"}
                  </button>
                </div>
              </>
            )}
            {isGenerating && (
              <p className="py-4 text-center text-grey-600">Génération des tâches…</p>
            )}
          </div>

          {/* Champ de saisie, séparé de la liste par un trait sur toute la largeur */}
          <div
            className={`pt-6 ${hasSuggestions ? "-mx-6 border-t border-grey-200 px-6 md:-mx-[56px] md:px-[56px]" : ""}`}
          >
            {error && (
              <p role="alert" className="mb-4 text-xs text-error-red">
                {error}
              </p>
            )}
            <form
              onSubmit={handleSubmit}
              aria-busy={busy}
              className="flex h-[60px] items-center gap-3 rounded-full bg-[#F9FAFB] pr-3 pl-6 focus-within:ring-1 focus-within:ring-dark-orange"
            >
              <label htmlFor="ai-task-prompt" className="sr-only">
                Décrivez les tâches que vous souhaitez ajouter
              </label>
              <input
                id="ai-task-prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Décrivez les tâches que vous souhaitez ajouter..."
                autoComplete="off"
                disabled={busy}
                className="h-full flex-1 bg-transparent text-xs outline-none placeholder:text-[#171717] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!canSubmit}
                aria-label="Envoyer"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-dark-orange text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <SparkleIcon width={12} height={12} />
              </button>
            </form>
          </div>

          {editing && (
            <CreateTaskDialog
              key={editing.id}
              mode="edit"
              projectId={projectId}
              members={members}
              open={true}
              onOpenChange={(nextOpen) => {
                if (!nextOpen) setEditing(null);
              }}
              initialValues={{
                title: editing.title,
                description: editing.description,
                dueDate: editing.dueDate ?? "",
                assigneeIds: [],
                status: "todo",
              }}
              onSave={(values) => {
                updateSuggestion(editing.id, values);
                setEditing(null);
              }}
            />
          )}
        </>
      )}
    </Modal>
  );
}

type SuggestionCardProps = {
  task: GeneratedTask;
  disabled: boolean;
  onEdit: () => void;
  onRemove: () => void;
};

/** Carte d'une tâche proposée. */
function SuggestionCard({ task, disabled, onEdit, onRemove }: SuggestionCardProps) {
  return (
    <article className="rounded-[10px] border border-grey-200 px-8 py-7">
      <h3 className="font-manrope mb-3 text-lg font-semibold">{task.title}</h3>
      <p className="mb-5 text-grey-600">{task.description}</p>
      <div className="flex items-center text-xs text-grey-600">
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="flex items-center gap-1.5 hover:text-error-red disabled:cursor-not-allowed disabled:opacity-60"
        >
          <TrashIcon width={14} height={14} />
          Supprimer
        </button>
        <span aria-hidden="true" className="mx-3">
          |
        </span>
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          className="flex items-center gap-1.5 hover:text-dark-orange disabled:cursor-not-allowed disabled:opacity-60"
        >
          <PencilIcon width={14} height={14} />
          Modifier
        </button>
      </div>
    </article>
  );
}
