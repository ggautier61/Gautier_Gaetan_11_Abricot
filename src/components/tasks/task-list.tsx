"use client";

import { useState } from "react";
import { SearchIcon } from "@/components/icons";
import type { Task } from "@/lib/tasks";
import { StatusBadge, TaskMeta, TaskTitle, ViewTaskButton } from "./task-parts";

/** Vue « Liste » : tâches assignées avec recherche. */
export default function TaskList({ tasks }: { tasks: Task[] }) {
  const [query, setQuery] = useState("");

  const search = query.trim().toLowerCase();
  const visibleTasks = search
    ? tasks.filter((task) =>
        `${task.title} ${task.description} ${task.projectName}`
          .toLowerCase()
          .includes(search),
      )
    : tasks;

  return (
    <section className="rounded-[10px] border border-grey-200 bg-white px-6 py-10 md:px-14">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-manrope mb-2 text-lg font-semibold">
            Mes tâches assignées
          </h2>
          <p className="text-grey-600">Par ordre de priorité</p>
        </div>

        <label className="relative w-full max-w-[357px]">
          <span className="sr-only">Rechercher une tâche</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une tâche"
            className="h-[63px] w-full rounded-[8px] border border-grey-200 bg-white pr-12 pl-8 outline-none placeholder:text-grey-600 focus:border-dark-orange"
          />
          <SearchIcon className="pointer-events-none absolute top-1/2 right-6 -translate-y-1/2 text-grey-600" />
        </label>
      </div>

      {visibleTasks.length === 0 ? (
        <p className="py-10 text-center text-grey-600">Aucune tâche trouvée.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {visibleTasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-col gap-4 rounded-[10px] border border-grey-200 px-4 py-4 md:flex-row md:items-end md:justify-between md:gap-6 md:px-10 md:py-6"
            >
              <div className="flex flex-col gap-2">
                <TaskTitle>{task.title}</TaskTitle>
                <p className="mb-4 text-xs text-grey-600">{task.description}</p>
                <TaskMeta task={task} />
              </div>
              <div className="flex flex-col items-start gap-3 md:items-end md:gap-6">
                <StatusBadge status={task.status} />
                <ViewTaskButton task={task} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
