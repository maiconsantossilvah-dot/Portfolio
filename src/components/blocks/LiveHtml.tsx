import { useId, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";

export default function LiveHtml({
  html,
  title,
  preview = false,
}: {
  html: string;
  title: string;
  preview?: boolean;
}) {
  const id = useId();
  const [document, setDocument] = useState<{
    html: string;
    srcDoc: string;
    allowAutoplay: boolean;
  } | null>(null);
  const [mode, setMode] = useState<"wide" | "mobile">("wide");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const needsUpdate = document !== null && document.html !== html;

  async function toggle() {
    setError(false);
    if (document && !needsUpdate) {
      setDocument(null);
      return;
    }
    setLoading(true);
    try {
      const { makeLiveHtmlDocument } = await import("../../lib/liveHtml");
      setDocument({ html, ...makeLiveHtmlDocument(html) });
    } catch {
      setDocument(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="live-html">
      <div className="live-html-toolbar">
        <button
          className={`button ${document ? "secondary" : "primary"}`}
          type="button"
          aria-expanded={document !== null}
          aria-controls={id}
          disabled={loading || !html.trim()}
          onClick={() => void toggle()}
        >
          {loading
            ? "Carregando…"
            : needsUpdate
              ? "Atualizar prévia"
              : document
                ? "Fechar conteúdo"
                : preview
                  ? "Conferir HTML"
                  : "Abrir conteúdo ao vivo"}
        </button>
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
      {error && (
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
