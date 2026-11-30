import { useCallback } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import LiveHtml from "../components/blocks/LiveHtml";
import { Empty, ErrorState, Loading } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { useMetadata } from "../hooks/useMetadata";
import { useSite } from "../hooks/SiteContext";
import { getPublicProject } from "../repositories/publicProjects";
import { isLiveHtmlBlock } from "../types/content";

export default function Demonstration() {
  const { slug = "" } = useParams();
  const loader = useCallback(() => getPublicProject(slug), [slug]);
  const state = useAsync(loader, null);
  const { data } = useSite();
  const project = state.data?.slug === slug ? state.data : null;
  const demonstrations = project?.blocks
    .filter((block) => isLiveHtmlBlock(block) && block.content.html?.trim())
    .sort((a, b) => a.sort_order - b.sort_order);
  useMetadata(
    `${project?.title || "Demonstração"} — ${data.profile.name}`,
    project?.excerpt || "Demonstração interativa de uma página de produto.",
  );

  return (
    <main id="main-content" className="container section demonstration-page">
      <Link className="editorial-link demonstration-back" to="/demonstracoes">
        <ArrowLeft size={16} aria-hidden="true" /> Voltar às demonstrações
      </Link>
      {state.loading ? (
        <Loading label="Carregando demonstração…" />
      ) : state.error ? (
        <ErrorState error={state.error} retry={state.reload} />
      ) : !project || !demonstrations?.length ? (
        <Empty title="Demonstração indisponível" />
      ) : (
        <>
          <h1>{project.title}</h1>
          {demonstrations.map(({ id, content }) => (
            <div className="demonstration-block" key={id}>
              {demonstrations.length > 1 && content.title && (
                <h2>{content.title}</h2>
              )}
              <LiveHtml
                html={content.html ?? ""}
                title={content.title || project.title}
                standalone
              />
            </div>
          ))}
        </>
      )}
    </main>
  );
}
