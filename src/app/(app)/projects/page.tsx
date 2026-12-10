import type { Metadata } from "next";
import { Suspense } from "react";
import PageHeading from "@/components/layout/page-heading";
import ProjectCard from "@/components/projects/project-card";
import ProjectDialog from "@/components/projects/project-dialog";
import { getProjects } from "@/lib/api/projects";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Projets | Abricot",
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-6 py-10 md:py-20">
      <PageHeading
        title="Mes projets"
        subtitle="Gérez vos projets"
        action={<ProjectDialog mode="create" />}
      />

      <Suspense fallback={<p className="text-grey-600">Chargement des projets…</p>}>
        <ProjectsList />
      </Suspense>
    </div>
  );
}

async function ProjectsList() {
  const session = await getSession();
  if (!session) {
    return <p className="text-grey-600">Votre session a expiré. Reconnectez-vous.</p>;
  }

  const projects = await getProjects(session.token).catch(() => null);
  if (!projects) {
    return (
      <p className="text-grey-600">
        Impossible de charger vos projets. Vérifiez que le serveur est démarré.
      </p>
    );
  }

  if (projects.length === 0) {
    return <p className="text-grey-600">Vous n’avez pas encore de projet.</p>;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
