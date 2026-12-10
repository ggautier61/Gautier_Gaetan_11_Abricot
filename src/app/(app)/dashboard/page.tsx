import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KanbanIcon, ListIcon } from "@/components/icons";
import PageHeading from "@/components/layout/page-heading";
import ProjectDialog from "@/components/projects/project-dialog";
import KanbanBoard from "@/components/tasks/kanban-board";
import TaskList from "@/components/tasks/task-list";
import { getAssignedTasksForUser } from "@/lib/api/tasks";
import { getCurrentUser } from "@/lib/auth/dal";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Tableau de bord | Abricot",
};

const views = [
  { value: "list", label: "Liste", Icon: ListIcon },
  { value: "kanban", label: "Kanban", Icon: KanbanIcon },
] as const;

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-6 py-10 md:py-20">
      <Suspense
        fallback={
          <PageHeading
            title="Tableau de bord"
            subtitle="Bonjour, voici un aperçu de vos projets et tâches"
            action={<ProjectDialog mode="create" />}
          />
        }
      >
        <DashboardHeading />
      </Suspense>

      <Suspense fallback={<p className="text-grey-600">Chargement des tâches…</p>}>
        <TasksView searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function DashboardHeading() {
  const user = await getCurrentUser();

  return (
    <PageHeading
      title="Tableau de bord"
      subtitle={`Bonjour ${user.name ?? user.email}, voici un aperçu de vos projets et tâches`}
      action={<ProjectDialog mode="create" />}
    />
  );
}

async function TasksView({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const { view } = await searchParams;
  const currentView = view === "kanban" ? "kanban" : "list";
  const [session, user] = await Promise.all([getSession(), getCurrentUser()]);

  if (!session) {
    return <p className="text-grey-600">Votre session a expiré. Reconnectez-vous.</p>;
  }

  const tasks = await getAssignedTasksForUser(user.id, session.token).catch(() => null);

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

      {tasks === null ? (
        <p className="text-grey-600">
          Impossible de charger vos tâches. Vérifiez que le serveur est démarré.
        </p>
      ) : currentView === "kanban" ? (
        <KanbanBoard tasks={tasks} />
      ) : (
        <TaskList tasks={tasks} />
      )}
    </>
  );
}
