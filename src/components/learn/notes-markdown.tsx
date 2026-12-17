import type { ReactNode } from "react";
import { Children, cloneElement, isValidElement, type ReactElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { AlertTriangle, Info, Lightbulb, Sparkles, Star, Target } from "lucide-react";
import { headingId } from "@/lib/notes-toc";
import { BoxesViz } from "@/components/notes/boxes-viz";
import { CodeBlock, CodeTabs } from "@/components/notes/code-block";
import { DiagramViz } from "@/components/notes/diagram-viz";
import { FlowViz } from "@/components/notes/flow-viz";
import { LoopViz } from "@/components/notes/loop-viz";
import { QuizBlock } from "@/components/notes/quiz-block";
import { TraceViz } from "@/components/notes/trace-viz";

/** Only web and mail links; anything else (javascript:, data:...) is dropped. */
function safeUrl(url: string) {
  return /^(https?:|mailto:|\/|#)/i.test(url.trim()) ? url : "";
}

type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: { hProperties?: Record<string, unknown> };
};

const CALLOUTS = ["note", "tip", "important", "warning", "mistake", "interview", "example"] as const;
type Callout = (typeof CALLOUTS)[number];

/**
 * `> [!TIP]` (and NOTE, IMPORTANT, WARNING, MISTAKE, INTERVIEW, EXAMPLE) at the
 * start of a quote turns it into a coloured callout box.
 */
function remarkCallouts() {
  const walk = (node: MdNode) => {
    if (node.type === "blockquote") {
      const first = node.children?.[0];
      const text = first?.type === "paragraph" ? first.children?.[0] : undefined;
      const match = text?.type === "text" ? text.value?.match(/^\[!(\w+)\][ \t]*\n?/) : null;
      const kind = match?.[1].toLowerCase() as Callout | undefined;
      if (text && match && kind && CALLOUTS.includes(kind)) {
        text.value = text.value!.slice(match[0].length);
        node.data = { ...node.data, hProperties: { className: `callout callout-${kind}` } };
      }
    }
    node.children?.forEach(walk);
  };
  return (tree: MdNode) => walk(tree);
}

const CALLOUT_META: Record<Callout, { title: string; icon: ReactNode }> = {
  note: { title: "Note", icon: <Info className="size-4" /> },
  tip: { title: "Tip", icon: <Lightbulb className="size-4" /> },
  important: { title: "Important", icon: <Star className="size-4" /> },
  warning: { title: "Watch out", icon: <AlertTriangle className="size-4" /> },
  mistake: { title: "Common mistake", icon: <AlertTriangle className="size-4" /> },
  interview: { title: "Interview corner", icon: <Target className="size-4" /> },
  example: { title: "Example", icon: <Sparkles className="size-4" /> },
};

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) {
    return textOf((node as { props: { children?: ReactNode } }).props.children);
  }
  return "";
}

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: { className?: unknown };
  children?: HastNode[];
};

function hastText(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(hastText).join("");
}

/** Fenced blocks with these languages become interactive visuals. */
function renderFence(lang: string, code: string) {
  switch (lang) {
    case "trace":
      return <TraceViz source={code} />;
    case "flow":
      return <FlowViz source={code} />;
    case "loop":
      return <LoopViz source={code} />;
    case "quiz":
      return <QuizBlock source={code} />;
    case "boxes":
      return <BoxesViz source={code} />;
    case "diagram":
      return <DiagramViz source={code} />;
    case "code":
      return <CodeTabs source={code} />;
    default:
      return <CodeBlock code={code} lang={lang} />;
  }
}

/**
 * Tables stay a grid on desktop. On phones each row becomes a small card,
 * with the column heading copied into `data-label` so it can be shown
 * beside each cell instead of forcing a sideways scroll.
 */
function NotesTable({ children }: { children?: ReactNode }) {
  const parts = Children.toArray(children).filter(isValidElement) as ReactElement<{
    children?: ReactNode;
  }>[];
  const head = parts.find((part) => part.type === "thead");
  const body = parts.find((part) => part.type === "tbody");

  if (!head || !body) {
    return (
      <div className="notes-table">
        <table>{children}</table>
      </div>
    );
  }

  const headRow = Children.toArray(head.props.children).find(isValidElement) as
    | ReactElement<{ children?: ReactNode }>
    | undefined;
  const labels = headRow ? Children.toArray(headRow.props.children).map(textOf) : [];

  const rows = Children.toArray(body.props.children).map((row) => {
    if (!isValidElement(row)) return row;
    const element = row as ReactElement<{ children?: ReactNode }>;
    const cells = Children.toArray(element.props.children).map((cell, index) =>
      isValidElement(cell)
        ? cloneElement(cell as ReactElement<{ "data-label"?: string }>, {
            "data-label": labels[index] ?? "",
          })
        : cell,
    );
    return cloneElement(element, { children: cells });
  });

  return (
    <div className="notes-table">
      <table>
        {head}
        {cloneElement(body, { children: rows })}
      </table>
    </div>
  );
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
      // Admin-provided images from any https host; sizes are unknown.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt ?? ""} loading="lazy" />
    ) : null,
  h2: ({ children }) => <h2 id={headingId(textOf(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={headingId(textOf(children))}>{children}</h3>,
  pre: ({ node }) => {
    const code = (node as HastNode | undefined)?.children?.find((child) => child.tagName === "code");
    const classes = code?.properties?.className;
    const lang =
      (Array.isArray(classes) ? classes : [])
        .map(String)
        .find((c) => c.startsWith("language-"))
        ?.slice("language-".length) ?? "";
    return renderFence(lang, hastText(code).replace(/\n$/, ""));
  },
  blockquote: ({ className, children }) => {
    const kind = className?.match(/callout-(\w+)/)?.[1] as Callout | undefined;
    if (!kind || !CALLOUT_META[kind]) return <blockquote>{children}</blockquote>;
    const meta = CALLOUT_META[kind];
    return (
      <aside className={`callout callout-${kind}`}>
        <p className="callout-title">
          {meta.icon}
          {meta.title}
        </p>
        <div className="callout-body">{children}</div>
      </aside>
    );
  },
  table: ({ children }) => <NotesTable>{children}</NotesTable>,
};

/**
 * Renders notes written in Markdown, with extra blocks for visuals
 * (```trace, ```flow, ```loop, ```boxes, ```diagram, ```quiz, ```code tabs) and callouts.
 * Raw HTML in the notes is not rendered (react-markdown escapes it), so notes
 * can't inject scripts.
 */
export function NotesMarkdown({ source, wide = false }: { source: string; wide?: boolean }) {
  return (
    <div className={wide ? "notes-prose notes-wide" : "notes-prose"}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkCallouts]}
        components={components}
        urlTransform={safeUrl}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
