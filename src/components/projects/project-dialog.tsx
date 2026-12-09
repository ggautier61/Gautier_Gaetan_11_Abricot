"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { ChevronDownIcon } from "@/components/icons";
import Avatar from "@/components/ui/avatar";
import Modal from "@/components/ui/modal";
import {
  createProjectAction,
  searchUsersAction,
  updateProjectAction,
} from "@/lib/actions/projects";
import { getFullName, getInitials, type ProjectMember } from "@/lib/projects";

const inputClass =
  "h-[53px] w-full rounded-[4px] border border-grey-200 bg-white px-4 outline-none focus:border-dark-orange";
const labelClass = "mb-2 block";

type ProjectDialogProps =
  | { mode: "create" }
  | {
      mode: "edit";
      project: {
        id: string;
        name: string;
        description: string;
        contributors: ProjectMember[];
      };
    };

/** Modale de création / modification d'un projet. */
export default function ProjectDialog(props: ProjectDialogProps) {
  const editProject = props.mode === "edit" ? props.project : null;
  const initialContributors = editProject?.contributors ?? [];

  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;
  const contributorsLabelId = `${baseId}-contributors-label`;
  const contributorsListId = `${baseId}-contributors-list`;
  const searchId = `${baseId}-contributors-search`;

  const [name, setName] = useState(editProject?.name ?? "");
  const [description, setDescription] = useState(editProject?.description ?? "");
  const [contributors, setContributors] = useState<ProjectMember[]>(initialContributors);
  const [isContributorsOpen, setIsContributorsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProjectMember[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = editProject !== null;
  const canSubmit = name.trim() !== "" && description.trim() !== "" && !isSaving;
  const selectedNames = contributors.map(getFullName).join(", ");
  const triggerLabel = isEdit
    ? `${contributors.length} contributeur${contributors.length > 1 ? "s" : ""}`
    : selectedNames || "Choisir un ou plusieurs contributeurs";
  const options = mergeContributors(initialContributors, results, contributors);

  useEffect(() => {
    if (!isContributorsOpen) return;

    const trimmed = query.trim();
    let active = true;

    const timeout = setTimeout(
      () => {
        if (!active) return;

        if (trimmed.length < 2) {
          setResults([]);
          setIsSearching(false);
          return;
        }

        setIsSearching(true);
        searchUsersAction(trimmed)
          .then((result) => {
            if (!active) return;
            if (result.ok) {
              setResults(result.users);
            } else {
              setResults([]);
              setError(result.error);
            }
          })
          .catch(() => {
            if (active) {
              setResults([]);
              setError("Impossible de rechercher des utilisateurs.");
            }
          })
          .finally(() => {
            if (active) setIsSearching(false);
          });
      },
      trimmed.length < 2 ? 0 : 300
    );

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [query, isContributorsOpen]);

  function reset() {
    setName(editProject?.name ?? "");
    setDescription(editProject?.description ?? "");
    setContributors(initialContributors);
    setIsContributorsOpen(false);
    setQuery("");
    setResults([]);
    setIsSearching(false);
    setIsSaving(false);
    setError(null);
  }

  function toggleContributor(person: ProjectMember) {
    setContributors((list) =>
      list.some((contributor) => contributor.id === person.id)
        ? list.filter((contributor) => contributor.id !== person.id)
        : [...list, person]
    );
  }

  function toggleContributorsOpen() {
    if (isContributorsOpen) {
      setIsContributorsOpen(false);
      setQuery("");
      setResults([]);
      setIsSearching(false);
      return;
    }
    setIsContributorsOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>, close: () => void) {
    event.preventDefault();
    if (!canSubmit) return;

    setIsSaving(true);
    setError(null);

    try {
      if (editProject) {
        const result = await updateProjectAction({
          projectId: editProject.id,
          name: name.trim(),
          description: description.trim(),
          contributors: contributors.map(({ id, email }) => ({ id, email })),
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
      } else {
        const result = await createProjectAction({
          name: name.trim(),
          description: description.trim(),
          contributorEmails: contributors.map((contributor) => contributor.email),
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
      }

      reset();
      close();
    } catch {
      setError("Impossible d'enregistrer le projet. Réessayez.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal
      title={isEdit ? "Modifier le projet" : "Créer un projet"}
      onClose={reset}
      contentClassName="md:px-[70px]"
      renderTrigger={(open) =>
        isEdit ? (
          <button
            type="button"
            onClick={open}
            className="text-xs text-dark-orange underline underline-offset-2 hover:opacity-80"
          >
            Modifier
          </button>
        ) : (
          <button
            type="button"
            onClick={open}
            className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-8 text-white transition-colors hover:bg-black"
          >
            + Créer un projet
          </button>
        )
      }
    >
      {(close) => (
        <form
          onSubmit={(event) => handleSubmit(event, close)}
          className="flex flex-col gap-6"
        >
          <div>
            <label htmlFor={titleId} className={labelClass}>
              Titre*
            </label>
            <input
              id={titleId}
              name="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor={descriptionId} className={labelClass}>
              Description*
            </label>
            <input
              id={descriptionId}
              name="description"
              required
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={inputClass}
            />
          </div>

          <div className="relative">
            <span id={contributorsLabelId} className={labelClass}>
              Contributeurs
            </span>
            <button
              type="button"
              aria-labelledby={contributorsLabelId}
              aria-expanded={isContributorsOpen}
              aria-controls={contributorsListId}
              onClick={toggleContributorsOpen}
              className={`${inputClass} flex items-center justify-between gap-2 text-left text-xs`}
            >
              <span className={contributors.length > 0 ? "" : "text-grey-600"}>
                {triggerLabel}
              </span>
              <ChevronDownIcon
                width={20}
                height={20}
                className={`shrink-0 transition-transform ${isContributorsOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isContributorsOpen && (
              <div
                id={contributorsListId}
                className="absolute z-20 mt-1 w-full rounded-[4px] border border-grey-200 bg-white shadow-lg"
              >
                <div className="border-b border-grey-200 p-2">
                  <label htmlFor={searchId} className="sr-only">
                    Rechercher un contributeur
                  </label>
                  <input
                    id={searchId}
                    type="search"
                    autoComplete="off"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.preventDefault();
                    }}
                    placeholder="Rechercher par nom ou email"
                    className="h-10 w-full rounded-[4px] border border-grey-200 px-3 text-xs outline-none focus:border-dark-orange"
                  />
                  <p className="mt-1 px-1 text-[11px] text-grey-600" aria-live="polite">
                    {query.trim().length < 2
                      ? "Saisissez au moins 2 caractères."
                      : isSearching
                        ? "Recherche…"
                        : ""}
                  </p>
                </div>

                <ul className="max-h-[220px] overflow-y-auto py-1">
                  {options.length === 0 ? (
                    <li className="px-4 py-3 text-xs text-grey-600">
                      {query.trim().length >= 2 && !isSearching
                        ? "Aucun utilisateur trouvé."
                        : "Aucun contributeur pour le moment."}
                    </li>
                  ) : (
                    options.map((person) => (
                      <li key={person.id}>
                        <label className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-[#F9FAFB]">
                          <input
                            type="checkbox"
                            checked={contributors.some(
                              (contributor) => contributor.id === person.id
                            )}
                            onChange={() => toggleContributor(person)}
                            className="accent-dark-orange"
                          />
                          <Avatar
                            variant="member"
                            initials={getInitials(person)}
                            label={getFullName(person)}
                            className="size-[26px] text-[10px]"
                          />
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate text-xs">{getFullName(person)}</span>
                            <span className="truncate text-[10px] text-grey-600">
                              {person.email}
                            </span>
                          </span>
                        </label>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>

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
            {isSaving
              ? isEdit
                ? "Enregistrement…"
                : "Ajout en cours…"
              : isEdit
                ? "Enregistrer"
                : "+ Ajouter un projet"}
          </button>
        </form>
      )}
    </Modal>
  );
}

function mergeContributors(...groups: ProjectMember[][]): ProjectMember[] {
  const seen = new Set<string>();
  const merged: ProjectMember[] = [];

  for (const group of groups) {
    for (const person of group) {
      if (seen.has(person.id)) continue;
      seen.add(person.id);
      merged.push(person);
    }
  }

  return merged;
}
