"use client";

import { useState, type FormEvent } from "react";
import { PencilIcon, SparkleIcon, TrashIcon } from "@/components/icons";
import Modal from "@/components/ui/modal";
import { suggestTasks, type SuggestedTask } from "@/lib/ai";

/**
 * Bouton « IA » + modale :
 * 1. l'utilisateur décrit les tâches voulues ;
 * 2. la liste des tâches proposées s'affiche (« Vos tâches... »), modifiables / supprimables ;
 * 3. « + Ajouter les tâches » les ajoute au projet.
 */
export default function AiTaskDialog() {
  const [prompt, setPrompt] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestedTask[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const canSubmit = prompt.trim() !== "" && !isGenerating;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setIsGenerating(true);
    try {
      const newTasks = await suggestTasks(prompt.trim());
      setSuggestions((list) => [...list, ...newTasks]);
      setPrompt("");
    } finally {
      setIsGenerating(false);
    }
  }

  function updateSuggestion(updated: SuggestedTask) {
    setSuggestions((list) => list.map((task) => (task.id === updated.id ? updated : task)));
  }

  function removeSuggestion(id: string) {
    setSuggestions((list) => list.filter((task) => task.id !== id));
  }

  function addTasks(close: () => void) {
    // TODO : envoyer `suggestions` à l'API pour créer les tâches dans le projet.
    close();
  }

  const hasSuggestions = suggestions.length > 0;

  return (
    <Modal
      title={
        <>
          <SparkleIcon width={22} height={22} className="text-[#F28C38]" />
          {hasSuggestions ? "Vos tâches..." : "Créer une tâche"}
        </>
      }
      onClose={() => {
        setPrompt("");
        setSuggestions([]);
      }}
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
                        onSave={updateSuggestion}
                        onRemove={() => removeSuggestion(task.id)}
                      />
                    </li>
                  ))}
                </ul>
                <div className="flex justify-center py-5">
                  <button
                    type="button"
                    onClick={() => addTasks(close)}
                    className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black"
                  >
                    + Ajouter les tâches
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
            <form
              onSubmit={handleSubmit}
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
                className="h-full flex-1 bg-transparent text-xs outline-none placeholder:text-[#171717]"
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
        </>
      )}
    </Modal>
  );
}

type SuggestionCardProps = {
  task: SuggestedTask;
  onSave: (task: SuggestedTask) => void;
  onRemove: () => void;
};

/** Carte d'une tâche proposée, avec modification sur place. */
function SuggestionCard({ task, onSave, onRemove }: SuggestionCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);

  const fieldClass =
    "w-full rounded-[4px] border border-grey-200 px-3 py-2 outline-none focus:border-dark-orange";

  if (isEditing) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) return;
          onSave({ ...task, title: title.trim(), description: description.trim() });
          setIsEditing(false);
        }}
        className="flex flex-col gap-3 rounded-[10px] border border-dark-orange px-8 py-6"
      >
        <label className="sr-only" htmlFor={`${task.id}-title`}>
          Nom de la tâche
        </label>
        <input
          id={`${task.id}-title`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          autoFocus
          className={`${fieldClass} font-manrope text-lg font-semibold`}
        />
        <label className="sr-only" htmlFor={`${task.id}-description`}>
          Description de la tâche
        </label>
        <input
          id={`${task.id}-description`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={fieldClass}
        />
        <div className="flex gap-3 text-xs">
          <button
            type="submit"
            className="h-9 rounded-[8px] bg-[#1F1F1F] px-4 text-white hover:bg-black"
          >
            Enregistrer
          </button>
          <button
            type="button"
            onClick={() => {
              setTitle(task.title);
              setDescription(task.description);
              setIsEditing(false);
            }}
            className="h-9 rounded-[8px] px-4 text-grey-600 hover:bg-grey-200"
          >
            Annuler
          </button>
        </div>
      </form>
    );
  }

  return (
    <article className="rounded-[10px] border border-grey-200 px-8 py-7">
      <h3 className="font-manrope mb-3 text-lg font-semibold">{task.title}</h3>
      <p className="mb-7 text-grey-600">{task.description}</p>
      <div className="flex items-center text-xs text-grey-600">
        <button
          type="button"
          onClick={onRemove}
          className="flex items-center gap-1.5 hover:text-error-red"
        >
          <TrashIcon width={14} height={14} />
          Supprimer
        </button>
        <span aria-hidden="true" className="mx-3">
          |
        </span>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="flex items-center gap-1.5 hover:text-dark-orange"
        >
          <PencilIcon width={14} height={14} />
          Modifier
        </button>
      </div>
    </article>
  );
}
