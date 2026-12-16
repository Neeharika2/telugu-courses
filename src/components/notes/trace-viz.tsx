"use client";

import { useEffect, useRef } from "react";
import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { highlight, inlineText } from "./highlight";
import { PlayerControls } from "./player-controls";
import { usePlayer } from "./use-player";

/*
 * A dry run of a short program, written in notes as:
 *
 *   ```trace
 *   title: Swap with a third variable
 *   lang: cpp
 *   int a = 5, b = 9;
 *   int temp = a;
 *   ===
 *   1 | a=5 b=9 | Two boxes are made.
 *   2 | temp=5  | temp keeps a copy of a.
 *   ```
 *
 * Step: `line | changes | caption`. Changes, separated by spaces:
 *   name=value       set a variable (5, 2.5, "text", 'c', true, [1,2,3], &a)
 *   name=value@arr   an index into array `arr`, drawn as a pointer under it
 *   -name            remove a variable
 *   out:"text"       print (use \n for a new line)
 *   call:"f(x)"      enter a function (a new frame); `ret` leaves it
 *   arr[2]=7         change one array cell (in whichever frame holds `arr`)
 *   ^name=value      change `name` in the nearest frame that has it, even a caller's
 *                    frame: a write through a reference or pointer
 */

type Value = { text: string; kind: "num" | "str" | "char" | "bool" | "ref" | "arr" | "raw"; items?: Value[] };
type Var = { name: string; value: Value; ptr?: string };
type Frame = { label: string; vars: Var[] };
type Snapshot = {
  line: number;
  caption: string;
  frames: Frame[];
  output: string;
  changed: Set<string>;
  printed: boolean;
};

function tokenize(ops: string) {
  const tokens: string[] = [];
  let current = "";
  let quote: string | null = null;
  let depth = 0;
  for (const ch of ops) {
    if (quote) {
      current += ch;
      if (ch === quote && current[current.length - 2] !== "\\") quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === "[") {
      depth++;
      current += ch;
    } else if (ch === "]") {
      depth--;
      current += ch;
    } else if (/\s/.test(ch) && depth === 0) {
      if (current) tokens.push(current);
      current = "";
    } else current += ch;
  }
  if (current) tokens.push(current);
  return tokens;
}

function splitItems(inner: string) {
  const items: string[] = [];
  let current = "";
  let quote: string | null = null;
  let depth = 0;
  for (const ch of inner) {
    if (quote) {
      current += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === "[" || ch === "]") {
      // Nested arrays, like the intervals [[1,3],[2,6]], stay one item each.
      depth += ch === "[" ? 1 : -1;
      current += ch;
    } else if (ch === "," && depth === 0) {
      items.push(current.trim());
      current = "";
    } else current += ch;
  }
  if (current.trim()) items.push(current.trim());
  return items;
}

function parseValue(raw: string): Value {
  const text = raw.trim();
  if (text.startsWith("[") && text.endsWith("]")) {
    const items = splitItems(text.slice(1, -1)).map(parseValue);
    return { text, kind: "arr", items };
  }
  if (/^-?\d+(\.\d+)?$/.test(text)) return { text, kind: "num" };
  if (text.startsWith('"')) return { text: text.slice(1, -1), kind: "str" };
  if (text.startsWith("'")) return { text: text.slice(1, -1), kind: "char" };
  if (text === "true" || text === "false" || text === "True" || text === "False") {
    return { text, kind: "bool" };
  }
  if (text.startsWith("&")) return { text: text.slice(1), kind: "ref" };
  return { text: text.replace(/_/g, " "), kind: "raw" };
}

function unquote(text: string) {
  const t = text.trim();
  return t.startsWith('"') && t.endsWith('"') ? t.slice(1, -1) : t;
}

export function parseTrace(source: string) {
  const lines = source.replace(/\r/g, "").split("\n");
  const meta: Record<string, string> = {};
  let i = 0;
  while (i < lines.length && /^(title|lang|frame):\s?/.test(lines[i])) {
    const [, key, value] = lines[i].match(/^(\w+):\s?(.*)$/)!;
    meta[key] = value.trim();
    i++;
  }
  const code: string[] = [];
  while (i < lines.length && lines[i].trim() !== "===") code.push(lines[i++]);
  i++; // skip ===
  while (code.length && !code[code.length - 1].trim()) code.pop();

  const frames: Frame[] = [{ label: meta.frame || "main", vars: [] }];
  let output = "";
  const snapshots: Snapshot[] = [];

  for (; i < lines.length; i++) {
    const row = lines[i];
    if (!row.trim()) continue;
    const [lineText, opsText = "", ...rest] = row.split("|");
    const caption = rest.join("|").trim();
    const changed = new Set<string>();
    let printed = false;
    const top = () => frames[frames.length - 1];

    for (const token of tokenize(opsText.trim())) {
      if (token === "ret") {
        if (frames.length > 1) frames.pop();
        continue;
      }
      if (token.startsWith("call:")) {
        frames.push({ label: unquote(token.slice(5)), vars: [] });
        continue;
      }
      if (token.startsWith("out:")) {
        output += unquote(token.slice(4)).replace(/\\n/g, "\n");
        printed = true;
        continue;
      }
      if (token.startsWith("-")) {
        const name = token.slice(1);
        top().vars = top().vars.filter((v) => v.name !== name);
        continue;
      }
      const cell = token.match(/^(\w+)\[(\d+)\]=(.+)$/);
      if (cell) {
        const [, name, idx, raw] = cell;
        for (let f = frames.length - 1; f >= 0; f--) {
          const target = frames[f].vars.find((v) => v.name === name);
          if (target?.value.items) {
            const items = [...target.value.items];
            items[Number(idx)] = parseValue(raw);
            target.value = { ...target.value, items };
            changed.add(`${name}[${idx}]`);
            break;
          }
        }
        continue;
      }
      const outer = token.startsWith("^");
      const body = outer ? token.slice(1) : token;
      const eq = body.indexOf("=");
      if (eq <= 0) continue;
      const name = body.slice(0, eq);
      let raw = body.slice(eq + 1);
      let ptr: string | undefined;
      const at = raw.lastIndexOf("@");
      if (at > 0 && !raw.startsWith('"')) {
        ptr = raw.slice(at + 1);
        raw = raw.slice(0, at);
      }
      const value = parseValue(raw);
      if (outer) {
        const f = frames.findLastIndex((fr) => fr.vars.some((v) => v.name === name));
        if (f >= 0 && f < frames.length - 1) {
          const target = frames[f].vars.find((v) => v.name === name)!;
          target.value = value;
          target.ptr = ptr;
          changed.add(`${f}:${name}`);
          continue;
        }
      }
      const vars = top().vars;
      const existing = vars.find((v) => v.name === name);
      if (existing) {
        existing.value = value;
        existing.ptr = ptr;
      } else vars.push({ name, value, ptr });
      changed.add(name);
    }

    snapshots.push({
      line: Number(lineText.trim()) || 0,
      caption,
      frames: frames.map((frame) => ({
        label: frame.label,
        vars: frame.vars.map((v) => ({ ...v })),
      })),
      output,
      changed,
      printed,
    });
  }

  return { title: meta.title ?? "", lang: meta.lang ?? "cpp", code, snapshots };
}

function ValueBox({ value, changed }: { value: Value; changed: boolean }) {
  const shown =
    value.kind === "str" ? `"${value.text}"` : value.kind === "char" ? `'${value.text}'` : value.text;
  return (
    <span
      className={cn(
        "nv-box",
        value.kind === "ref" && "nv-box-ref",
        value.kind === "bool" && "nv-box-bool",
        changed && "nv-pop",
      )}
    >
      {value.kind === "ref" ? <>→ {value.text}</> : shown}
    </span>
  );
}

function ArrayView({
  name,
  value,
  pointers,
  changedCells,
  changed,
}: {
  name: string;
  value: Value;
  pointers: { name: string; index: number }[];
  changedCells: Set<string>;
  changed: boolean;
}) {
  const items = value.items ?? [];
  // The cell to keep in view when the array is wider than the panel: the one
  // just written, else the rightmost pointer, else the end of a growing array.
  const written = items.findLastIndex((_, index) => changedCells.has(`${name}[${index}]`));
  const pointed = pointers.reduce((most, p) => Math.max(most, p.index), -1);
  const focus = written >= 0 ? written : pointed >= 0 ? pointed : changed ? items.length - 1 : -1;
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = rowRef.current;
    const cell = focus >= 0 ? (row?.children[focus] as HTMLElement | undefined) : undefined;
    if (!row || !cell || row.scrollWidth <= row.clientWidth) return;
    const left = cell.offsetLeft; // the row is the cells' offsetParent, so scroll and scale don't matter
    if (left < row.scrollLeft) row.scrollLeft = left;
    else if (left + cell.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = left + cell.offsetWidth - row.clientWidth;
    }
  }, [focus, items.length]);
  return (
    <div className="flex flex-col gap-1">
      <span className="nv-varname">{name}</span>
      {/* Long arrays scroll sideways instead of spilling out of the memory panel. */}
      <div ref={rowRef} className={cn("relative flex max-w-full overflow-x-auto pl-[1.5px]", changed && "nv-pop")}>
        {items.map((item, index) => {
          const here = pointers.filter((p) => p.index === index);
          return (
            <div key={index} className="flex flex-col items-center">
              <span
                className={cn(
                  "nv-cell",
                  changedCells.has(`${name}[${index}]`) && "nv-flash",
                  here.length > 0 && "nv-cell-on",
                )}
              >
                {item.kind === "str" ? `"${item.text}"` : item.kind === "char" ? `'${item.text}'` : item.text}
              </span>
              <span className="mt-0.5 text-[10px] tabular-nums text-ink-faint">{index}</span>
              <span className="flex min-h-6 flex-col items-center">
                {here.map((p) => (
                  <span key={p.name} className="nv-pointer">
                    ↑ {p.name}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TraceViz({ source }: { source: string }) {
  const trace = parseTrace(source);
  const total = Math.max(1, trace.snapshots.length);
  const { attach, ...player } = usePlayer(total, 1900);
  const snap = trace.snapshots[Math.min(player.index, trace.snapshots.length - 1)];
  if (!snap) return null;

  const pointers = snap.frames.flatMap((frame) =>
    frame.vars
      .filter((v) => v.ptr && v.value.kind === "num")
      .map((v) => ({ array: v.ptr!, name: v.name, index: Number(v.value.text) })),
  );

  return (
    <figure ref={attach} className="nv-card not-prose">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="nv-dot" />
          {trace.title || "Dry run"}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
          Dry run
        </span>
      </figcaption>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Code with the current line marked */}
        <div className="nv-trace-code">
          {trace.code.map((line, index) => {
            // Long lines wrap, and the wrapped part lines up 2 characters past the line's own indent.
            const hang = line.length - line.trimStart().length + 2;
            return (
              <div key={index} className={cn("nv-trace-line", snap.line === index + 1 && "is-active")}>
                <span className="nv-ln">{index + 1}</span>
                <code style={{ marginLeft: `${hang}ch`, textIndent: `-${hang}ch` }}>
                  {line ? highlight(line, trace.lang) : " "}
                </code>
              </div>
            );
          })}
        </div>

        {/* Memory */}
        <div className="flex flex-col gap-3 border-t border-line bg-paper/60 p-4 md:border-l md:border-t-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
            Memory
          </span>
          {snap.frames.map((frame, f) => {
            const isTop = f === snap.frames.length - 1;
            const scalars = frame.vars.filter((v) => v.value.kind !== "arr");
            const arrays = frame.vars.filter((v) => v.value.kind === "arr");
            return (
              <div
                key={`${frame.label}-${f}`}
                className={cn("nv-frame", isTop ? "is-top" : "opacity-60", f > 0 && "nv-enter")}
              >
                <span className="nv-frame-label">{frame.label}</span>
                {frame.vars.length === 0 ? (
                  <span className="text-xs text-ink-faint">(empty)</span>
                ) : (
                  <>
                    {scalars.length > 0 ? (
                      <div className="flex flex-wrap gap-x-3 gap-y-2">
                        {scalars.map((v) => (
                          <div key={v.name} className="flex flex-col items-center gap-1">
                            <ValueBox value={v.value} changed={(isTop && snap.changed.has(v.name)) || snap.changed.has(`${f}:${v.name}`)} key={`${v.name}-${player.index}`} />
                            <span className="nv-varname">{v.name}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {arrays.map((v) => (
                      <ArrayView
                        key={v.name}
                        name={v.name}
                        value={v.value}
                        pointers={pointers.filter((p) => p.array === v.name)}
                        changedCells={snap.changed}
                        changed={snap.changed.has(v.name)}
                      />
                    ))}
                  </>
                )}
              </div>
            );
          })}

          {trace.snapshots.some((s) => s.output) ? (
            <div className="nv-console">
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">
                <Terminal className="size-3" /> Output
              </span>
              <pre className={cn(snap.printed && "nv-flash-text")}>
                {snap.output}
                <span className="nv-caret" />
              </pre>
            </div>
          ) : null}
        </div>
      </div>

      <div className="border-t border-line px-4 py-3">
        <p key={player.index} className="nv-caption min-h-[2.75rem] text-sm leading-relaxed text-ink">
          {inlineText(snap.caption)}
        </p>
        <div className="mt-2.5">
          <PlayerControls
            index={player.index}
            total={total}
            playing={player.playing}
            atEnd={player.atEnd}
            onToggle={player.toggle}
            onPrev={player.prev}
            onNext={player.next}
            onSeek={player.seek}
          />
        </div>
      </div>
    </figure>
  );
}
