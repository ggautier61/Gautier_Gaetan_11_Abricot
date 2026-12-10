import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import AiTaskDialog from "@/components/projects/ai-task-dialog";
import CreateTaskDialog from "@/components/projects/create-task-dialog";
import ProjectDialog from "@/components/projects/project-dialog";
import ProjectTasks from "@/components/projects/project-tasks";
import PersonChip from "@/components/ui/person-chip";
import { getProject } from "@/lib/api/projects";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Projet | Abricot",
};

export default function ProjectPage(props: PageProps<"/projects/[id]">) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-6 py-10 md:py-20">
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
  const session = await getSession();
  const project = session
    ? await getProject(id, session.token).catch(() => undefined)
    : undefined;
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
            <div className="mb-3 flex flex-wrap items-baseline gap-3">
              <h1 className="font-manrope text-2xl font-semibold">{project.name}</h1>
              <ProjectDialog
                mode="edit"
                project={{
                  id: project.id,
                  name: project.name,
                  description: project.description,
                  contributors: project.members,
                }}
              />
            </div>
            <p className="text-lg text-grey-600">{project.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <CreateTaskDialog projectId={project.id} members={[project.owner, ...project.members]} />
          <AiTaskDialog projectId={project.id} members={[project.owner, ...project.members]} />
        </div>
      </div>

      {/* Contributeurs */}
      <section className="mb-12 flex flex-wrap items-center justify-between gap-4 rounded-[10px] bg-[#F3F4F6] px-4 py-6 md:px-14">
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

      <ProjectTasks tasks={project.tasks} projectId={project.id} members={[project.owner, ...project.members]} />
    </>
  );
}
