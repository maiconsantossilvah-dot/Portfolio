import type { PublicProject } from "../../repositories/publicProjects";
import { ProjectCard } from "./ProjectCard";

export default function ProjectShowcase({
  projects,
}: {
  projects: PublicProject[];
}) {
  const [lead, ...rest] = projects;
  if (!lead) return null;
  return (
    <>
      <ProjectCard project={lead} lead />
      {rest.length > 0 && (
        <div className="project-grid featured-grid">
          {rest.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </>
  );
}
