"use client";

import { cn } from "@/lib/utils";
import { inlineText } from "./highlight";

/*
 * Variables drawn as labelled boxes in memory:
 *
 *   ```boxes
 *   title: Five variables in memory
 *   age = 21 : int : 4 bytes
 *   grade = 'A' : char : 1 byte
 *   ```
 *
 * Each line: `name = value : type : note` (type and note optional).
 */

export function parseBoxes(source: string) {
  let title = "";
  const boxes: { name: string; value: string; type: string; note: string }[] = [];
  for (const line of source.replace(/\r/g, "").split("\n")) {
    if (line.startsWith("title:")) {
      title = line.slice(6).trim();
      continue;
    }
    const m = line.match(/^\s*([^=]+?)\s*=\s*(.+)$/);
    if (!m) continue;
    const [value, type = "", note = ""] = m[2].split(" : ").map((s) => s.trim());
    boxes.push({ name: m[1], value, type, note });
  }
  return { title, boxes };
}

const TYPE_TONE: Record<string, string> = {
  int: "nv-t-int",
  long: "nv-t-int",
  float: "nv-t-float",
  double: "nv-t-float",
  char: "nv-t-char",
  bool: "nv-t-bool",
  boolean: "nv-t-bool",
  string: "nv-t-str",
  String: "nv-t-str",
  str: "nv-t-str",
};

export function BoxesViz({ source }: { source: string }) {
  const { title, boxes } = parseBoxes(source);
  return (
    <figure className="nv-card not-prose">
      {title ? (
        <figcaption className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-sm font-semibold text-ink">
          <span className="nv-dot" />
          {title}
        </figcaption>
      ) : null}
      <div className="flex flex-wrap gap-x-5 gap-y-4 p-5">
        {boxes.map((box, index) => (
          <div
            key={box.name}
            className="nv-rise flex flex-col items-center gap-1.5"
            style={{ animationDelay: `${index * 140}ms` }}
          >
            {box.type ? (
              <span className={cn("nv-type", TYPE_TONE[box.type] ?? "nv-t-other")}>{box.type}</span>
            ) : null}
            <span className="nv-box nv-box-lg">{box.value}</span>
            <span className="nv-varname">{box.name}</span>
            {box.note ? (
              <span className="max-w-32 text-center text-[11px] leading-snug text-ink-faint">
                {inlineText(box.note)}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </figure>
  );
}
