"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { inlineText } from "./highlight";
import { PlayerControls } from "./player-controls";
import { usePlayer } from "./use-player";

/*
 * An if / else-if / else ladder, animated for a few inputs:
 *
 *   ```flow
 *   title: Grade from marks
 *   if: marks >= 90 => Grade A
 *   if: marks >= 80 => Grade B
 *   else: Grade C
 *   run: marks = 95 => 1
 *   run: marks = 85 => 2
 *   run: marks = 40 => else
 *   ```
 *
 * A run names the inputs and which branch is taken (1-based, or "else").
 * Conditions are shown with the input values filled in.
 */

type Branch = { cond: string; result: string };
type Run = { label: string; values: Record<string, string>; hit: number | "else" };

export function parseFlow(source: string) {
  let title = "";
  const branches: Branch[] = [];
  let elseResult: string | null = null;
  const runs: Run[] = [];
  for (const line of source.replace(/\r/g, "").split("\n")) {
    const m = line.match(/^(\w+):\s*(.*)$/);
    if (!m) continue;
    const [, key, rest] = m;
    if (key === "title") title = rest.trim();
    else if (key === "if") {
      const [cond, result = ""] = rest.split("=>");
      branches.push({ cond: cond.trim(), result: result.trim() });
    } else if (key === "else") elseResult = rest.trim();
    else if (key === "run") {
      const [inputs, hitText = "else"] = rest.split("=>");
      const values: Record<string, string> = {};
      for (const part of inputs.split(",")) {
        const [name, value] = part.split("=").map((s) => s.trim());
        if (name && value !== undefined) values[name] = value;
      }
      const hitRaw = hitText.trim();
      runs.push({
        label: inputs.trim(),
        values,
        hit: hitRaw === "else" ? "else" : Math.max(1, Number(hitRaw) || 1),
      });
    }
  }
  return { title, branches, elseResult, runs };
}

function substitute(cond: string, values: Record<string, string>) {
  let out = cond;
  for (const [name, value] of Object.entries(values)) {
    out = out.replace(new RegExp(`\\b${name}\\b`, "g"), value);
  }
  return out;
}

/** How many conditions are checked in a run (the taken one included). */
function checksFor(run: Run, branchCount: number) {
  return run.hit === "else" ? branchCount : Math.min(run.hit, branchCount);
}

export function FlowViz({ source }: { source: string }) {
  const flow = parseFlow(source);
  const [runIndex, setRunIndex] = useState(0);
  const run = flow.runs[runIndex] ?? { label: "", values: {}, hit: "else" as const };
  // Frames: 0 = input, 1..checks = checking each condition, last = result.
  const checks = checksFor(run, flow.branches.length);
  const total = checks + 2;
  const { attach, ...player } = usePlayer(total, 1300);
  const step = player.index;
  const takenIndex = run.hit === "else" ? -1 : checks - 1;
  const checking = step >= 1 && step <= checks ? step - 1 : -1;
  const done = step === total - 1;

  const selectRun = (index: number) => {
    setRunIndex(index);
    player.restart();
  };

  return (
    <figure ref={attach} className="nv-card not-prose">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="nv-dot" />
          {flow.title || "How the program decides"}
        </span>
        <div className="flex flex-wrap gap-1">
          {flow.runs.map((r, index) => (
            <button
              key={r.label}
              type="button"
              onClick={() => selectRun(index)}
              className={cn(
                "rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition",
                index === runIndex ? "bg-brand text-white" : "bg-paper-deep text-ink-soft hover:text-ink",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </figcaption>

      <div className="flex flex-col items-start gap-0 p-4 sm:p-5">
        <div className={cn("nv-flow-input", step === 0 && "is-on")}>
          Input · <span className="font-mono">{run.label}</span>
        </div>

        {flow.branches.map((branch, index) => {
          const reached = index < checks && step >= index + 1;
          const isTrue = index === takenIndex;
          const evaluated = reached;
          const resultOn = isTrue && step >= index + 2;
          return (
            <div key={index} className="w-full">
              <div className={cn("nv-flow-arrow", reached && "is-on")}>
                {index > 0 ? <span className="nv-flow-tag">no</span> : null}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <div
                  className={cn(
                    "nv-diamond",
                    checking === index && "is-checking",
                    evaluated && (isTrue ? "is-true" : "is-false"),
                  )}
                >
                  <span className="font-mono text-[13px]">{index === 0 ? "if" : "else if"} ({branch.cond})</span>
                  {reached ? (
                    <span className="nv-eval">
                      {substitute(branch.cond, run.values)}
                      {evaluated ? (
                        isTrue ? (
                          <span className="text-emerald-700"> → true <Check className="inline size-3" /></span>
                        ) : (
                          <span className="text-danger"> → false <X className="inline size-3" /></span>
                        )
                      ) : null}
                    </span>
                  ) : null}
                </div>
                <div className={cn("nv-flow-yes", resultOn && "is-on")}>
                  <span className="nv-flow-tag">yes</span>
                  <span className={cn("nv-result", resultOn && "is-on")}>
                    {inlineText(branch.result)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {flow.elseResult !== null ? (
          <div className="w-full">
            <div className={cn("nv-flow-arrow", run.hit === "else" && done && "is-on")}>
              <span className="nv-flow-tag">no</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[13px] text-ink-faint">else</span>
              <span className={cn("nv-result", run.hit === "else" && done && "is-on")}>
                {inlineText(flow.elseResult)}
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="border-t border-line px-4 py-3">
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
    </figure>
  );
}
