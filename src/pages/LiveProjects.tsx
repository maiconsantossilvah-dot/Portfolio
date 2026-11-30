import { useAsync } from "../hooks/useAsync";
import { useMetadata } from "../hooks/useMetadata";
import { useSite } from "../hooks/SiteContext";
import { listPublicProjects } from "../repositories/publicProjects";
import { Empty, ErrorState, Loading } from "../components/ui";
import { ProjectCard } from "../components/public/ProjectCard";
import ProjectShowcase from "../components/public/ProjectShowcase";

export default function LiveProjects() {
  const { data } = useSite();
  const projects = useAsync(listPublicProjects, []);
  useMetadata(
    `Conteúdos navegáveis — ${data.profile.name}`,
    "Explore o conteúdo das páginas de produto ao vivo.",
  );
  const navigable = projects.data.filter((project) => project.hasLiveContent);
  const featured = navigable.filter((project) => project.featured);
  const other = navigable.filter((project) => !project.featured);

  return (
    <main id="main-content" className="container catalog live-catalog section">
      <h1>Conteúdos navegáveis</h1>
      {projects.loading ? (
        <Loading />
      ) : projects.error ? (
        <ErrorState error={projects.error} retry={projects.reload} />
      ) : navigable.length ? (
        <>
          {featured.length > 0 && (
            <section
              className="live-catalog-section"
              aria-labelledby="live-catalog-featured"
            >
              <h2 id="live-catalog-featured">Em destaque</h2>
              <ProjectShowcase projects={featured} />
            </section>
          )}
          {other.length > 0 && (
            <section
              className="live-catalog-section"
              aria-labelledby="live-catalog-more"
            >
              <h2 id="live-catalog-more">
                {featured.length ? "Mais conteúdos" : "Projetos ao vivo"}
              </h2>
              <div className="project-grid">
                {other.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <Empty title="Conteúdos navegáveis em breve" />
      )}
    </main>
  );
}
