"use client";

import { OpenExample } from "@/components/practice/example";
import { useContext, useState, useSyncExternalStore } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { highlight } from "./highlight";

function TryCode({ lang, code }: { lang: string; code: string }) {
  const open = useContext(OpenExample);
  if (!open || (lang !== "cpp" && lang !== "python" && lang !== "java")) return null;
  return (
    <button
      type="button"
      onClick={() => open({ language: lang, code })}
      className="ml-auto rounded px-2 py-1 text-xs font-semibold text-white hover:bg-white/10"
    >
      Open in editor
    </button>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        });
      }}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-white/60 transition hover:bg-white/10 hover:text-white"
      aria-label="Copy code"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function CodeBody({ code, lang }: { code: string; lang: string }) {
  return (
    <pre className="nv-code">
      <code>{highlight(code, lang)}</code>
    </pre>
  );
}

/** A highlighted code block with a copy button. */
export function CodeBlock({ code, lang }: { code: string; lang: string }) {
  return (
    <div className="nv-codebox not-prose">
      <div className="nv-codebar">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">{lang || "text"}</span>
        <TryCode lang={lang} code={code} />
        <CopyButton text={code} />
      </div>
      <CodeBody code={code} lang={lang} />
    </div>
  );
}

const LANG_KEY = "notes-lang";
const LANG_EVENT = "notes-lang-change";

const LABEL_LANG: Record<string, string> = {
  "c++": "cpp",
  cpp: "cpp",
  java: "java",
  python: "python",
  javascript: "js",
  js: "js",
};

/**
 * Parses a ```code block made of sections:
 *   --- C++
 *   ...
 *   --- Java
 *   ...
 */
export function parseCodeTabs(source: string) {
  const tabs: { label: string; lang: string; code: string }[] = [];
  for (const line of source.split("\n")) {
    const header = line.match(/^---\s*(.+?)\s*$/);
    if (header) {
      tabs.push({
        label: header[1],
        lang: LABEL_LANG[header[1].toLowerCase()] ?? header[1].toLowerCase(),
        code: "",
      });
    } else if (tabs.length) {
      tabs[tabs.length - 1].code += `${line}\n`;
    }
  }
  return tabs.map((tab) => ({ ...tab, code: tab.code.replace(/\s+$/, "") }));
}

/**
 * The same program in several languages. The chosen language is remembered
 * and every tab group on the page follows it.
 */
function subscribeLang(callback: () => void) {
  window.addEventListener(LANG_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(LANG_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function CodeTabs({ source }: { source: string }) {
  const tabs = parseCodeTabs(source);
  const saved = useSyncExternalStore(
    subscribeLang,
    () => window.localStorage.getItem(LANG_KEY),
    () => null,
  );
  const [picked, setPicked] = useState<string | null>(null);
  const active =
    [saved, picked].find((label) => label && tabs.some((tab) => tab.label === label)) ?? tabs[0]?.label;

  if (tabs.length === 0) return null;
  const current = tabs.find((tab) => tab.label === active) ?? tabs[0];

  return (
    <div className="nv-codebox not-prose">
      <div className="nv-codebar">
        <div className="flex gap-1" role="tablist" aria-label="Language">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={tab.label === current.label}
              onClick={() => {
                setPicked(tab.label);
                window.localStorage.setItem(LANG_KEY, tab.label);
                window.dispatchEvent(new Event(LANG_EVENT));
              }}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-semibold transition",
                tab.label === current.label
                  ? "bg-white/15 text-white"
                  : "text-white/50 hover:bg-white/5 hover:text-white/80",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <TryCode lang={current.lang} code={current.code} />
        <CopyButton text={current.code} />
      </div>
      <CodeBody code={current.code} lang={current.lang} />
    </div>
  );
}
