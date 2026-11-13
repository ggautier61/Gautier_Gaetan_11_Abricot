import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KanbanIcon, ListIcon } from "@/components/icons";
import KanbanBoard from "@/components/tasks/kanban-board";
import TaskList from "@/components/tasks/task-list";
import { MOCK_TASKS, MOCK_USER } from "@/lib/tasks";

export const metadata: Metadata = {
  title: "Tableau de bord | Abricot",
};

const views = [
  { value: "list", label: "Liste", Icon: ListIcon },
  { value: "kanban", label: "Kanban", Icon: KanbanIcon },
] as const;

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-6 py-20">
      <div className="mb-12 flex flex-wrap items-start justify-between gap-6">
        <div>
          <h1 className="font-manrope mb-4 text-2xl font-semibold">Tableau de bord</h1>
          <p className="text-lg">
            Bonjour {MOCK_USER.firstName} {MOCK_USER.lastName}, voici un aperçu de vos
            projets et tâches
          </p>
        </div>

        {/* TODO : ouvrir la création de projet */}
        <button
          type="button"
          className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-8 text-white transition-colors hover:bg-black"
        >
          + Créer un projet
        </button>
      </div>

      {/* La partie qui lit l'URL (?view=…) est rendue à la demande, le reste est pré-rendu. */}
      <Suspense fallback={<p className="text-grey-600">Chargement des tâches…</p>}>
        <TasksView searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function TasksView({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  // La vue est dans l'URL (?view=kanban) : on peut la partager ou la mettre en favori.
  const { view } = await searchParams;
  const currentView = view === "kanban" ? "kanban" : "list";

  return (
    <>
      <nav aria-label="Affichage des tâches" className="mb-10 flex gap-2">
        {views.map(({ value, label, Icon }) => {
          const active = currentView === value;
          return (
            <Link
              key={value}
              href={value === "list" ? "/dashboard" : "/dashboard?view=kanban"}
              aria-current={active ? "page" : undefined}
              className={`flex h-[45px] items-center gap-3 rounded-[4px] px-5 text-dark-orange transition-colors ${
                active ? "bg-light-orange" : "bg-white hover:bg-light-orange"
              }`}
            >
              <Icon />
              {label}
            </Link>
          );
        })}
      </nav>

      {currentView === "kanban" ? (
        <KanbanBoard tasks={MOCK_TASKS} />
      ) : (
        <TaskList tasks={MOCK_TASKS} />
      )}
    </>
  );
}
