"use client";

import { useDeferredValue, useRef, useState } from "react";
import { Columns2, Eye, PenLine, Upload } from "lucide-react";
import { NotesMarkdown } from "@/components/learn/notes-markdown";
import { cn } from "@/lib/utils";

type View = "write" | "split" | "preview";

/** Markdown notes: write, upload a .md file, and preview the visuals live. */
export function NotesEditor({ name, defaultValue, maxLength }: { name: string; defaultValue: string; maxLength: number }) {
  const [value, setValue] = useState(defaultValue);
  const [view, setView] = useState<View>("split");
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const preview = useDeferredValue(value);

  const load = async (file: File) => {
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      setMessage("Choose a .md file.");
      return;
    }
    if (file.size > maxLength * 4) {
      setMessage("That file is too large.");
      return;
    }
    const text = (await file.text()).replace(/\r\n/g, "\n");
    if (value.trim() && !window.confirm(`Replace the current notes with ${file.name}?`)) return;
    setValue(text.slice(0, maxLength));
    setMessage(`Loaded ${file.name}. Click Save to publish it.`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-paper-deep p-0.5">
          {([
            ["write", "Write", PenLine],
            ["split", "Split", Columns2],
            ["preview", "Preview", Eye],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition",
                view === id ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink",
                id === "split" && "hidden xl:inline-flex",
              )}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-ink-faint">
            {value.length.toLocaleString()} / {maxLength.toLocaleString()}
          </span>
          <input
            ref={fileRef}
            type="file"
            accept=".md,.markdown,.txt,text/markdown,text/plain"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void load(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-3 text-xs font-semibold text-ink hover:bg-paper"
          >
            <Upload className="size-3.5" />
            Upload .md file
          </button>
        </div>
      </div>
      {message ? <p className="text-xs font-medium text-brand">{message}</p> : null}

      <div className={cn("grid gap-4", view === "split" && "xl:grid-cols-2")}>
        <textarea
          name={name}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={maxLength}
          spellCheck={false}
          className={cn(
            "min-h-[36rem] w-full rounded-xl border border-line-strong/80 bg-white p-4 font-mono text-[13px] leading-relaxed text-ink focus:border-brand/50 focus:outline-none focus:ring-4 focus:ring-brand/10",
            view === "preview" && "hidden",
            view === "split" && "max-xl:block",
          )}
          placeholder={"## What is it?\n\nWrite notes in Markdown. Visual blocks: ```trace, ```flow, ```loop, ```boxes, ```quiz, ```code."}
        />
        {view !== "write" ? (
          <div
            className={cn(
              "max-h-[52rem] min-h-[36rem] overflow-y-auto rounded-xl border border-line bg-white px-6 py-6",
              view === "split" && "hidden xl:block",
            )}
          >
            {preview.trim() ? <NotesMarkdown source={preview} wide /> : <p className="text-sm text-ink-faint">Nothing to preview yet.</p>}
          </div>
        ) : null}
      </div>
    </div>
  );
}
