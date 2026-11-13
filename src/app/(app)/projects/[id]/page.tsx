import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon, SparkleIcon } from "@/components/icons";
import ProjectTasks from "@/components/projects/project-tasks";
import PersonChip from "@/components/ui/person-chip";
import { getProject } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projet | Abricot",
};

export default function ProjectPage(props: PageProps<"/projects/[id]">) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-6 py-20">
      {/* L'identifiant du projet vient de l'URL : cette partie est rendue à la demande. */}
      <Suspense fallback={<p className="text-grey-600">Chargement du projet…</p>}>
        <ProjectDetail params={props.params} />
      </Suspense>
    </div>
  );
}

async function ProjectDetail({
  params,
}: {
  params: PageProps<"/projects/[id]">["params"];
}) {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) notFound();

  const contributorCount = project.members.length + 1; // membres + propriétaire

  return (
    <>
      {/* En-tête du projet */}
      <div className="mb-10 flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-start gap-4">
          <Link
            href="/projects"
            aria-label="Retour aux projets"
            className="flex size-[57px] shrink-0 items-center justify-center rounded-[10px] border border-grey-200 bg-white hover:bg-light-orange"
          >
            <ArrowLeftIcon />
          </Link>
          <div>
            <div className="mb-3 flex items-baseline gap-3">
              <h1 className="font-manrope text-2xl font-semibold">{project.name}</h1>
              {/* TODO : ouvrir la modification du projet */}
              <button
                type="button"
                className="text-xs text-dark-orange underline underline-offset-2 hover:opacity-80"
              >
                Modifier
              </button>
            </div>
            <p className="text-lg text-grey-600">{project.description}</p>
          </div>
        </div>

        <div className="flex gap-2">
          {/* TODO : ouvrir la création de tâche */}
          <button
            type="button"
            className="h-[50px] rounded-[10px] bg-[#1F1F1F] px-5 text-white transition-colors hover:bg-black"
          >
            Créer une tâche
          </button>
          {/* TODO : fonctionnalité IA */}
          <button
            type="button"
            className="flex h-[50px] items-center gap-2 rounded-[10px] bg-dark-orange px-6 text-white transition-opacity hover:opacity-90"
          >
            <SparkleIcon />
            IA
          </button>
        </div>
      </div>

      {/* Contributeurs */}
      <section className="mb-12 flex flex-wrap items-center justify-between gap-4 rounded-[10px] bg-[#F3F4F6] px-14 py-6">
        <h2 className="flex items-baseline gap-3">
          <span className="font-manrope text-lg font-semibold">Contributeurs</span>
          <span className="text-grey-600">{contributorCount} personnes</span>
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <PersonChip person={project.owner} isOwner />
          {project.members.map((member) => (
            <PersonChip key={member.id} person={member} />
          ))}
        </div>
      </section>

      <ProjectTasks tasks={project.tasks} />
    </>
  );
}
