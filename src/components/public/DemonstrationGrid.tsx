import { Play } from "lucide-react";
import { Link } from "react-router-dom";
import type { PublicProject } from "../../repositories/publicProjects";
import { ProjectCover } from "./ProjectCover";

export default function DemonstrationGrid({
  projects,
  markFeatured = false,
}: {
  projects: PublicProject[];
  markFeatured?: boolean;
}) {
  return (
    <ul className="demonstration-grid" role="list">
      {projects.map((project) => (
        <li key={project.id}>
          <Link
            className="demonstration-card"
            to={`/demonstracoes/${project.slug}`}
          >
            <div
              className="project-cover demonstration-cover"
              aria-hidden="true"
            >
              <ProjectCover project={project} />
              <span className="demonstration-play">
                <Play size={16} />
              </span>
            </div>
            {markFeatured && project.featured && (
              <span className="demonstration-featured">Em destaque</span>
            )}
            <span className="demonstration-title">{project.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
