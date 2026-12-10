import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/** Only web and mail links; anything else (javascript:, data:...) is dropped. */
function safeUrl(url: string) {
  return /^(https?:|mailto:|\/|#)/i.test(url.trim()) ? url : "";
}

const components: Components = {
  a: ({ href, children }) => {
    const external = Boolean(href && /^https?:/i.test(href));
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
      >
        {children}
      </a>
    );
  },
  img: ({ src, alt }) =>
    typeof src === "string" && /^https:/i.test(src) ? (
      // Instructor-provided images from any https host; sizes are unknown.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ?? ""} loading="lazy" />
    ) : null,
};

/**
 * Renders lesson notes written in Markdown. Raw HTML in the notes is not
 * rendered (react-markdown escapes it), so notes can't inject scripts.
 */
export function NotesMarkdown({ source }: { source: string }) {
  return (
    <div className="notes-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
        urlTransform={safeUrl}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
