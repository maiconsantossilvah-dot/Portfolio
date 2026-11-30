import { useCallback, useId, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { useAsync } from "../../hooks/useAsync";
import { Loading } from "../ui";

export default function LiveHtml({
  html,
  title,
  preview = false,
  standalone = false,
}: {
  html: string;
  title: string;
  preview?: boolean;
  standalone?: boolean;
}) {
  const id = useId();
  const [openedHtml, setOpenedHtml] = useState<string | null>(null);
  const [mode, setMode] = useState<"wide" | "mobile">("wide");
  const source = standalone ? html : openedHtml;
  const load = useCallback(async () => {
    if (source === null) return null;
    const { makeLiveHtmlDocument } = await import("../../lib/liveHtml");
    return { source, ...makeLiveHtmlDocument(source) };
  }, [source]);
  const { data, loading, error, reload } = useAsync(load, null);
  const document = data && data.source === source ? data : null;
  const pending = source !== null && (loading || (!document && !error));
  const needsUpdate = openedHtml !== null && openedHtml !== html;

  function toggle() {
    if (document && !needsUpdate) setOpenedHtml(null);
    else if (openedHtml === html) reload();
    else setOpenedHtml(html);
  }

  return (
    <div className="live-html">
      <div className="live-html-toolbar">
        {!standalone && (
          <button
            className={`button ${document ? "secondary" : "primary"}`}
            type="button"
            aria-expanded={document !== null}
            aria-controls={id}
            disabled={pending || !html.trim()}
            onClick={toggle}
          >
            {pending
              ? "Carregando…"
              : needsUpdate
                ? "Atualizar prévia"
                : document
                  ? "Fechar conteúdo"
                  : preview
                    ? "Conferir HTML"
                    : "Abrir demonstração"}
          </button>
        )}
        {document && (
          <div
            className="segmented live-html-modes"
            role="group"
            aria-label="Largura da visualização"
          >
            <button
              type="button"
              aria-pressed={mode === "wide"}
              onClick={() => setMode("wide")}
            >
              <Monitor size={16} aria-hidden="true" /> Largura da página
            </button>
            <button
              type="button"
              aria-pressed={mode === "mobile"}
              onClick={() => setMode("mobile")}
            >
              <Smartphone size={16} aria-hidden="true" /> Mobile
            </button>
          </div>
        )}
      </div>
      {standalone && pending && <Loading label="Carregando demonstração…" />}
      {source !== null && !pending && Boolean(error) && (
        <p className="notice error" role="alert">
          {preview
            ? "Não foi possível abrir a prévia. Confira se o HTML tem conteúdo visível."
            : "Este conteúdo está indisponível no momento."}
        </p>
      )}
      <div id={id} hidden={!document}>
        {document && (
          <>
            <p className="small muted live-html-hint">
              Role dentro da visualização para explorar toda a página.
            </p>
            <iframe
              className={`live-html-frame ${mode === "mobile" ? "live-html-mobile" : ""}`}
              title={title}
              // HTML sandbox couples autoplay to allow-scripts. The srcdoc CSP still blocks all scripts.
              sandbox={document.allowAutoplay ? "allow-scripts" : ""}
              allow={document.allowAutoplay ? "autoplay *" : undefined}
              srcDoc={document.srcDoc}
              referrerPolicy="no-referrer"
            />
          </>
        )}
      </div>
    </div>
  );
}
