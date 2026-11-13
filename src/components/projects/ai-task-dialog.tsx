"use client";

import { useState, type FormEvent } from "react";
import { SparkleIcon } from "@/components/icons";
import Modal from "@/components/ui/modal";

/** Bouton « IA » + modale de création de tâches à partir d'une description libre. */
export default function AiTaskDialog() {
  const [prompt, setPrompt] = useState("");
  const [requests, setRequests] = useState<string[]>([]);

  const canSubmit = prompt.trim() !== "";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    // TODO : envoyer la demande à l'API IA et afficher les tâches proposées.
    setRequests((list) => [...list, prompt.trim()]);
    setPrompt("");
  }

  return (
    <Modal
      title={
        <>
          <SparkleIcon width={22} height={22} className="text-[#F28C38]" />
          Créer une tâche
        </>
      }
      onClose={() => {
        setPrompt("");
        setRequests([]);
      }}
      contentClassName="flex h-[min(800px,calc(100dvh-2rem))] flex-col"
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
      {() => (
        <>
          {/* Zone où s'afficheront les tâches proposées par l'IA */}
          <div aria-live="polite" className="mb-6 flex-1 overflow-y-auto">
            {requests.length > 0 && (
              <ul className="flex flex-col gap-4">
                {requests.map((request, index) => (
                  <li key={index} className="flex flex-col items-end gap-2">
                    <p className="max-w-[85%] rounded-[10px] bg-light-orange px-4 py-3 leading-normal">
                      {request}
                    </p>
                    <p className="text-xs text-grey-600">
                      La génération par IA n’est pas encore branchée.
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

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
        </>
      )}
    </Modal>
  );
}
