import DemonstrationGrid from "../components/public/DemonstrationGrid";
import { Empty, ErrorState, Loading } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { useMetadata } from "../hooks/useMetadata";
import { useSite } from "../hooks/SiteContext";
import { listPublicProjects } from "../repositories/publicProjects";

export default function Demonstrations() {
  const { data } = useSite();
  const projects = useAsync(listPublicProjects, []);
  useMetadata(
    `Demonstrações — ${data.profile.name}`,
    "Explore demonstrações interativas de páginas de produto.",
  );
  const demonstrations = projects.data
    .filter((project) => project.hasLiveContent)
    .sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <main
      id="main-content"
      className="container catalog demonstration-catalog section"
    >
      <h1>Demonstrações</h1>
      {projects.loading ? (
        <Loading />
      ) : projects.error ? (
        <ErrorState error={projects.error} retry={projects.reload} />
      ) : demonstrations.length ? (
        <DemonstrationGrid projects={demonstrations} markFeatured />
      ) : (
        <Empty title="Demonstrações em breve" />
      )}
    </main>
  );
}
