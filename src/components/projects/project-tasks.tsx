"use client";

import { useState } from "react";
import {
  CalendarIcon,
  ChevronDownIcon,
  ListIcon,
  SearchIcon,
} from "@/components/icons";
import type { ProjectMember, ProjectTask } from "@/lib/projects";
import { STATUS_CONFIG, STATUS_ORDER, type TaskStatus } from "@/lib/tasks";
import ProjectTaskCard from "./project-task-card";

type View = "list" | "calendar";

const views: { value: View; label: string; Icon: typeof ListIcon }[] = [
  { value: "list", label: "Liste", Icon: ListIcon },
  { value: "calendar", label: "Calendrier", Icon: CalendarIcon },
];

type ProjectTasksProps = {
  projectId: string;
  members: ProjectMember[];
  tasks: ProjectTask[];
};

/** Bloc « Tâches » du détail d'un projet : vue, filtre par statut, recherche. */
export default function ProjectTasks({ projectId, members, tasks }: ProjectTasksProps) {
  const [view, setView] = useState<View>("list");
  const [status, setStatus] = useState<TaskStatus | "">("");
  const [query, setQuery] = useState("");

  const search = query.trim().toLowerCase();
  const visibleTasks = tasks.filter(
    (task) =>
      (!status || task.status === status) &&
      (!search || `${task.title} ${task.description}`.toLowerCase().includes(search)),
  );

  return (
    <section className="rounded-[10px] border border-grey-200 bg-white px-6 py-10 md:px-14">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-manrope mb-2 text-lg font-semibold">Tâches</h2>
          <p className="text-grey-600">Par ordre de priorité</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Affichage des tâches" className="flex gap-2">
            {views.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={`flex h-[45px] items-center gap-3 rounded-[4px] px-4 text-dark-orange transition-colors ${
                  view === value ? "bg-light-orange" : "bg-white hover:bg-light-orange"
                }`}
              >
                <Icon />
                {label}
              </button>
            ))}
          </div>

          <label className="relative">
            <span className="sr-only">Filtrer par statut</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as TaskStatus | "")}
              className="h-[63px] w-[152px] appearance-none rounded-[8px] border border-grey-200 bg-white pr-10 pl-6 text-grey-600 outline-none focus:border-dark-orange"
            >
              <option value="">Statut</option>
              {STATUS_ORDER.map((value) => (
                <option key={value} value={value}>
                  {STATUS_CONFIG[value].label}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-grey-600" />
          </label>

          <label className="relative w-full sm:w-[293px]">
            <span className="sr-only">Rechercher une tâche</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une tâche"
              className="h-[63px] w-full rounded-[8px] border border-grey-200 bg-white pr-12 pl-6 outline-none placeholder:text-grey-600 focus:border-dark-orange"
            />
            <SearchIcon className="pointer-events-none absolute top-1/2 right-6 -translate-y-1/2 text-grey-600" />
          </label>
        </div>
      </div>

      {view === "calendar" ? (
        // TODO : vue calendrier, à faire quand la maquette sera disponible
        <p className="py-10 text-center text-grey-600">
          La vue calendrier n’est pas encore disponible.
        </p>
      ) : visibleTasks.length === 0 ? (
        <p className="py-10 text-center text-grey-600">Aucune tâche trouvée.</p>
      ) : (
        <ul className="mx-auto flex max-w-[1000px] flex-col gap-4">
          {visibleTasks.map((task) => (
            <li key={task.id}>
              <ProjectTaskCard task={task} projectId={projectId} members={members} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
