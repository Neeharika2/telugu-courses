"use client";
import { useEffect, useRef, useState } from "react";
import { EditorView, keymap, lineNumbers, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, defaultHighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { Code2, Play, Square, Terminal, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { execute, type Language, type Result } from "./run";
import type { Example } from "./example";
import { starter, withExampleCall } from "./starter";
import { cn } from "@/lib/utils";

const languages = { python: "Python", cpp: "C++17", java: "Java" } satisfies Record<Language, string>;
const parsers = { python, cpp, java };
const downloads = { python: "Python (about 13 MB)", cpp: "Clang (28 MB)", java: "Java (about 8 MB)" };
export default function Editor({
  example,
  closeExample,
  closeLabel = "Back to draft",
  sample,
  problem,
}: {
  example: Example | null;
  closeExample: () => void;
  closeLabel?: string;
  sample: string;
  problem: boolean;
}) {
  const path = usePathname();
  const [chosen, choose] = useState<Language>(() => {
    try {
      const saved = sessionStorage.getItem("practice-language");
      return saved === "java" || saved === "cpp" ? saved : "python";
    } catch {
      return "python";
    }
  });
  const language = example?.language ?? chosen;
  const [input, setInput] = useState(() => starter(sample, problem).input);
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState("");
  const cancel = useRef<(() => void) | null>(null);
  const mount = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const drafts = useRef<Partial<Record<Language, string>>>({});
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const key = "courseflow:draft:" + path + ":" + language;
    let saved = drafts.current[language];
    try {
      saved ??= sessionStorage.getItem(key) ?? undefined;
    } catch {}
    const view = new EditorView({
      parent: mount.current!,
      doc: example ? withExampleCall(example, sample) : (saved ?? starter(sample, problem)[language]),
      extensions: [
        lineNumbers(),
        history(),
        closeBrackets(),
        bracketMatching(),
        highlightActiveLine(),
        indentOnInput(),
        syntaxHighlighting(defaultHighlightStyle),
        parsers[language](),
        EditorView.contentAttributes.of({ "aria-label": "Code editor", spellcheck: "false" }),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorView.updateListener.of((update) => {
          if (!update.docChanged || example) return;
          const code = update.state.doc.toString();
          drafts.current[language] = code;
          try {
            sessionStorage.setItem(key, code);
          } catch {}
        }),
        EditorView.theme({
          "&": { height: "100%", fontSize: "14px" },
          "&.cm-focused": { outline: "none" },
          ".cm-scroller": { fontFamily: "ui-monospace, monospace", lineHeight: "1.7" },
          ".cm-content": { padding: "14px 0" },
          ".cm-gutters": { background: "white", color: "#84908c", border: "none", padding: "0 10px" },
          ".cm-activeLine": { backgroundColor: "#f2f8f5" },
        }),
      ],
    });
    editor.current = view;
    return () => {
      view.destroy();
      cancel.current?.();
    };
  }, [path, language, example, sample, problem]);

  function run() {
    if (!editor.current || status) return;
    setResult(null);
    setStatus("Loading " + languages[language]);
    const progress = (stage: string) =>
      setStatus(language === "java" && stage === "Compiling" ? "Compiling and running" : stage);
    cancel.current = execute(language, editor.current.state.doc.toString(), input, progress, (value) => {
      setResult(value);
      setStatus("");
      cancel.current = null;
    });
  }
  function stop() {
    cancel.current?.();
    cancel.current = null;
    setStatus("");
    setResult({ output: "Stopped.", failed: false });
  }
  return (
    <section
      aria-label="Practice editor"
      className="min-w-0 overflow-hidden rounded-lg border border-line bg-white"
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
          event.preventDefault();
          run();
        }
      }}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 text-sm">
        <Code2 size={18} className="hidden text-ink-faint sm:block" />
        {example ? (
          <button className="flex items-center gap-1 text-sm font-semibold text-brand" onClick={closeExample}>
            <X size={15} />
            {closeLabel}
          </button>
        ) : (
          <strong className="hidden sm:block">Editor</strong>
        )}
        <select
          disabled={!!status || !!example}
          aria-label="Programming language"
          className="rounded-md border border-line bg-white px-2 py-1.5 text-sm"
          value={language}
          onChange={(e) => {
            choose(e.target.value as Language);
            try {
              sessionStorage.setItem("practice-language", e.target.value);
            } catch {}
            setResult(null);
          }}
        >
          {Object.entries(languages).map(([id, label]) => (
            <option value={id} key={id}>
              {label}
            </option>
          ))}
        </select>
        <button
          onClick={status ? stop : run}
          title={status ? "Stop" : "Run (Ctrl or ⌘ + Enter)"}
          className="ml-auto inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark"
        >
          {status ? (
            <>
              <Square size={13} fill="currentColor" />
              Stop
            </>
          ) : (
            <>
              <Play size={13} fill="currentColor" />
              Run
            </>
          )}
        </button>
      </div>
      <div ref={mount} className="h-[clamp(230px,calc(100dvh-29rem),650px)] overflow-hidden" />
      <div className={cn("grid border-t border-line", !expanded && "grid-cols-[40%_60%]")}>
        {!expanded && (
          <label className="flex min-w-0 flex-col border-r border-line p-3 text-xs font-semibold">
            Input
            <textarea
              aria-label="Program input"
              spellCheck={false}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Standard input"
              className="mt-2 h-28 w-full resize-none rounded-md bg-paper p-2 font-mono text-sm font-normal"
            />
          </label>
        )}
        <div className="min-w-0 p-3">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="flex items-center gap-2">
              <Terminal size={14} />
              Output
            </span>
            <button className="text-brand" onClick={() => setExpanded(!expanded)}>
              {expanded ? "Show input" : "Expand"}
            </button>
          </div>
          <div
            role="status"
            className={cn(
              "mt-2 overflow-auto whitespace-pre-wrap break-words text-sm",
              expanded ? "h-56" : "h-28",
              result ? "font-mono" : "text-ink-faint",
              result?.failed && "text-danger",
            )}
          >
            {status
              ? status + "…"
              : result
                ? result.output ||
                  (language === "python"
                    ? "No output. Call your function inside print() to see the result."
                    : "Finished without output.")
                : `Runs in your browser. The first run downloads ${downloads[language]}.${language === "java" ? " Use Main as your class name." : ""}`}
          </div>
        </div>
      </div>
    </section>
  );
}
