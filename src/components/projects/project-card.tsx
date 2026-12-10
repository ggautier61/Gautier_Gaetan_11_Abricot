import Link from "next/link";
import { TeamIcon } from "@/components/icons";
import Avatar from "@/components/ui/avatar";
import { getInitials, type Project } from "@/lib/projects";

export default function ProjectCard({ project }: { project: Project }) {
  const progress =
    project.totalTasks === 0
      ? 0
      : Math.round((project.doneTasks / project.totalTasks) * 100);
  const teamSize = project.members.length + 1; // membres + propriétaire

  return (
    <article className="relative flex flex-col rounded-[10px] border border-grey-200 bg-white px-5 py-6 transition-colors focus-within:border-dark-orange hover:border-dark-orange md:px-[34px] md:py-[30px]">
      <h2 className="font-manrope mb-2 text-lg font-semibold">
        {/* Le lien couvre toute la carte grâce à after:absolute after:inset-0 */}
        <Link
          href={`/projects/${project.id}`}
          className="outline-none after:absolute after:inset-0 after:content-['']"
        >
          {project.name}
        </Link>
      </h2>
      <p className="mb-8 text-grey-600">{project.description}</p>

      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="text-grey-600">Progression</span>
        <span>{progress}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Progression du projet"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="mb-2 h-[7px] overflow-hidden rounded-full bg-grey-200"
      >
        <div className="h-full rounded-full bg-dark-orange" style={{ width: `${progress}%` }} />
      </div>
      <p className="mb-10 text-[10px] text-grey-600">
        {project.doneTasks}/{project.totalTasks} tâches terminées
      </p>

      <p className="mt-auto mb-3 flex items-center gap-2 text-[10px] text-grey-600">
        <TeamIcon width={14} height={14} />
        Équipe ({teamSize})
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <Avatar
          initials={getInitials(project.owner)}
          label={`${project.owner.firstName} ${project.owner.lastName}`}
        />
        <span className="inline-flex h-[25px] items-center rounded-full bg-light-orange px-4 text-xs text-dark-orange">
          Propriétaire
        </span>
        <div className="ml-1 flex -space-x-1.5">
          {project.members.map((member) => (
            <Avatar
              key={member.id}
              variant="member"
              initials={getInitials(member)}
              label={`${member.firstName} ${member.lastName}`}
              className="size-[27px] text-[10px] ring-2 ring-white"
            />
          ))}
        </div>
      </div>
    </article>
  );
}
