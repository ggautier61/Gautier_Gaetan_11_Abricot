import type { Metadata } from "next";
import PageHeading, { CreateProjectButton } from "@/components/layout/page-heading";
import ProjectCard from "@/components/projects/project-card";
import { MOCK_PROJECTS } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projets | Abricot",
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-6 py-20">
      <PageHeading
        title="Mes projets"
        subtitle="Gérez vos projets"
        action={<CreateProjectButton />}
      />

      {MOCK_PROJECTS.length === 0 ? (
        <p className="text-grey-600">Vous n’avez pas encore de projet.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
