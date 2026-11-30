import DOMPurify from "dompurify";
import { liveHtmlLimit } from "../types/content";
import { safeUrl } from "./validation";

const tags = [
  "html",
  "head",
  "body",
  "style",
  "main",
  "header",
  "footer",
  "nav",
  "section",
  "article",
  "aside",
  "div",
  "span",
  "p",
  "br",
  "wbr",
  "hr",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "strong",
  "b",
  "em",
  "i",
  "small",
  "sub",
  "sup",
  "s",
  "u",
  "mark",
  "abbr",
  "time",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "dl",
  "dt",
  "dd",
  "table",
  "caption",
  "colgroup",
  "col",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "figure",
  "figcaption",
  "picture",
  "img",
  "video",
  "audio",
  "source",
  "details",
  "summary",
  "label",
  "input",
  "a",
];
const attributes = [
  "id",
  "class",
  "style",
  "lang",
  "dir",
  "role",
  "title",
  "hidden",
  "tabindex",
  "for",
  "name",
  "type",
  "checked",
  "disabled",
  "open",
  "src",
  "srcset",
  "sizes",
  "media",
  "poster",
  "alt",
  "width",
  "height",
  "loading",
  "decoding",
  "autoplay",
  "controls",
  "loop",
  "muted",
  "playsinline",
  "preload",
  "href",
  "datetime",
  "colspan",
  "rowspan",
  "scope",
  "start",
  "reversed",
  "value",
];
const policy =
  "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src https: data:; media-src https:; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'";
const dataImage =
  /^data:image\/(?:png|jpeg|webp|avif|gif);base64,[a-z0-9+/=]+$/i;

function stripInvalidSources(element: Element) {
  for (const name of ["src", "poster"]) {
    const value = element.getAttribute(name);
    if (
      value &&
      !safeUrl(value) &&
      !(element.localName === "img" && dataImage.test(value))
    ) {
      element.removeAttribute(name);
    }
  }
  const sourceSet = element.getAttribute("srcset");
  if (
    sourceSet &&
    !sourceSet.split(",").every((candidate) => {
      const [url, descriptor, ...extra] = candidate.trim().split(/\s+/);
      return (
        !!safeUrl(url) &&
        extra.length === 0 &&
        (!descriptor || /^(?:[1-9]\d*w|\d+(?:\.\d+)?x)$/.test(descriptor))
      );
    })
  )
    element.removeAttribute("srcset");
}

export function makeLiveHtmlDocument(html: string) {
  if (html.length > liveHtmlLimit) throw new Error("HTML muito longo.");
  const source = html.trim();
  const fenced = source.match(/^```(?:html)?[ \t]*\r?\n([\s\S]*?)\r?\n```$/i);
  const clean = DOMPurify.sanitize(fenced?.[1] ?? source, {
    ALLOWED_TAGS: tags,
    ALLOWED_ATTR: attributes,
    WHOLE_DOCUMENT: true,
    RETURN_DOM: true,
  });
  const head = clean.querySelector("head");
  const body = clean.querySelector("body");
  if (!head || !body) throw new Error("Documento HTML inválido.");

  for (const element of clean.querySelectorAll("[src], [srcset], [poster]"))
    stripInvalidSources(element);
  for (const input of clean.querySelectorAll("input")) {
    if (input.type !== "radio" && input.type !== "checkbox") input.remove();
  }
  for (const anchor of clean.querySelectorAll("a[href]")) {
    const target = anchor.getAttribute("href");
    if (target?.startsWith("#"))
      anchor.setAttribute("href", `about:srcdoc${target}`);
    else anchor.removeAttribute("href");
  }
  const reduceMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  let allowAutoplay = false;
  for (const media of clean.querySelectorAll("video, audio")) {
    const mutedAutoplay =
      !reduceMotion &&
      media.localName === "video" &&
      media.hasAttribute("autoplay") &&
      media.hasAttribute("muted");

    if (mutedAutoplay) {
      media.setAttribute("playsinline", "");
      allowAutoplay = true;
    } else {
      media.removeAttribute("autoplay");
      media.setAttribute("controls", "");
    }

    if (!media.hasAttribute("preload"))
      media.setAttribute("preload", "metadata");
  }
  if (
    !body.textContent?.trim() &&
    !body.querySelector(
      "img[src], picture source[srcset], video[src], audio[src], video source[src], audio source[src]",
    )
  ) {
    throw new Error("O HTML não contém conteúdo que possa ser exibido.");
  }

  const csp = clean.ownerDocument.createElement("meta");
  csp.httpEquiv = "Content-Security-Policy";
  csp.content = policy;
  const referrer = clean.ownerDocument.createElement("meta");
  referrer.name = "referrer";
  referrer.content = "no-referrer";
  const viewport = clean.ownerDocument.createElement("meta");
  viewport.name = "viewport";
  viewport.content = "width=device-width, initial-scale=1";
  const defaults = clean.ownerDocument.createElement("style");
  defaults.textContent =
    "html { color-scheme: light; } body { margin: 0; overflow-wrap: anywhere; } :where(img, video) { max-width: 100%; }";
  head.prepend(csp, referrer, viewport, defaults);
  if (!clean.getAttribute("lang")) clean.setAttribute("lang", "pt-BR");
  return { srcDoc: `<!doctype html>\n${clean.outerHTML}`, allowAutoplay };
}
