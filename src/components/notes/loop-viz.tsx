"use client";

import { Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { PlayerControls } from "./player-controls";
import { usePlayer } from "./use-player";

/*
 * How a loop runs, round by round:
 *
 *   ```loop
 *   title: Print 1 to 3
 *   kind: for            (for | while | do-while)
 *   init: int i = 1
 *   cond: i <= 3
 *   body: cout << i << " ";
 *   update: i++
 *   var: i
 *   values: 1 2 3 4      (value of `var` at each condition check; the last fails.
 *                         do-while: the value at each run of the body, then the failing one)
 *   out: {i}_            (printed by the body; {i} is the value, _ is a space, \n a new line)
 *                        A quoted char value ('a') is printed without its quotes.
 *                        The body prints this on every round: use a trace when it only prints sometimes.
 *   ```
 */

type Stage = "init" | "cond" | "body" | "update" | "exit";

export function parseLoop(source: string) {
  const meta: Record<string, string> = {};
  for (const line of source.replace(/\r/g, "").split("\n")) {
    const m = line.match(/^(\w[\w-]*):\s?(.*)$/);
    if (m) meta[m[1]] = m[2];
  }
  const values = (meta.values ?? "").trim().split(/\s+/).filter(Boolean);
  return {
    title: meta.title ?? "",
    kind: (meta.kind ?? "for").trim() as "for" | "while" | "do-while",
    init: meta.init?.trim() ?? "",
    cond: meta.cond?.trim() ?? "",
    body: meta.body?.trim() ?? "",
    update: meta.update?.trim() ?? "",
    variable: meta.var?.trim() ?? "",
    values,
    out: meta.out ?? "",
  };
}

type Frame = { stage: Stage; value: string; result?: boolean; output: string; round: number };

function buildFrames(loop: ReturnType<typeof parseLoop>): Frame[] {
  const frames: Frame[] = [];
  const v = loop.values;
  let output = "";
  const print = (value: string) => {
    output += loop.out
      .replace(new RegExp(`\\{${loop.variable}\\}`, "g"), value.replace(/^'(.*)'$/, "$1"))
      .replace(/_/g, " ")
      .replace(/\\n/g, "\n");
  };
  if (loop.init) frames.push({ stage: "init", value: v[0] ?? "", output, round: 0 });

  if (loop.kind === "do-while") {
    // values: the variable at each run of the body, then the value that fails.
    for (let r = 0; r < v.length - 1; r++) {
      print(v[r]);
      frames.push({ stage: "body", value: v[r], output, round: r + 1 });
      if (loop.update) frames.push({ stage: "update", value: v[r + 1], output, round: r + 1 });
      const pass = r + 1 < v.length - 1;
      frames.push({ stage: "cond", value: v[r + 1], result: pass, output, round: r + 1 });
      if (!pass) break;
    }
  } else {
    for (let r = 0; r < v.length; r++) {
      const pass = r < v.length - 1;
      frames.push({ stage: "cond", value: v[r], result: pass, output, round: r + 1 });
      if (!pass) break;
      print(v[r]);
      frames.push({ stage: "body", value: v[r], output, round: r + 1 });
      if (loop.update) frames.push({ stage: "update", value: v[r + 1], output, round: r + 1 });
    }
  }
  frames.push({ stage: "exit", value: frames.at(-1)?.value ?? "", output, round: 0 });
  return frames;
}

function evalText(cond: string, variable: string, value: string) {
  return variable ? cond.replace(new RegExp(`\\b${variable}\\b`, "g"), value) : cond;
}

function Box({
  on,
  label,
  code,
  tone = "plain",
  children,
}: {
  on: boolean;
  label: string;
  code: string;
  tone?: "plain" | "cond";
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("nv-loopbox", tone === "cond" && "nv-loopbox-cond", on && "is-on")}>
      <span className="nv-loop-label">{label}</span>
      <code className="block font-mono text-[13px] text-ink">{code}</code>
      {children}
    </div>
  );
}

export function LoopViz({ source }: { source: string }) {
  const loop = parseLoop(source);
  const frames = buildFrames(loop);
  const { attach, ...player } = usePlayer(frames.length, 1150);
  const frame = frames[player.index];
  if (!frame) return null;
  const doWhile = loop.kind === "do-while";

  const condBox = (
    <Box on={frame.stage === "cond"} label={doWhile ? "check after" : "condition"} code={loop.cond} tone="cond">
      {frame.stage === "cond" ? (
        <span key={player.index} className="nv-eval nv-caption">
          {evalText(loop.cond, loop.variable, frame.value)}{" "}
          <b className={frame.result ? "text-emerald-700" : "text-danger"}>
            → {frame.result ? "true, run the body" : "false, leave the loop"}
          </b>
        </span>
      ) : null}
    </Box>
  );
  const bodyBox = <Box on={frame.stage === "body"} label="body" code={loop.body} />;
  const updateBox = loop.update ? (
    <Box on={frame.stage === "update"} label="update" code={loop.update} />
  ) : null;

  return (
    <figure ref={attach} className="nv-card not-prose">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="nv-dot" />
          {loop.title || `How a ${loop.kind} loop runs`}
        </span>
        {loop.variable ? (
          <span key={`${frame.value}-${player.index}`} className="nv-box nv-pop !min-w-0 px-2 text-xs">
            {loop.variable} = {frame.value}
          </span>
        ) : null}
      </figcaption>

      <div className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_13rem] sm:p-5">
        <div className="relative flex flex-col gap-2 pl-7">
          {/* the loop-back rail */}
          <div className={cn("nv-loop-rail", (frame.stage === "update" || (doWhile && frame.stage === "cond" && frame.result)) && "is-on")} />
          {loop.init ? <Box on={frame.stage === "init"} label="start" code={loop.init} /> : null}
          {doWhile ? (
            <>
              {bodyBox}
              {updateBox}
              {condBox}
            </>
          ) : (
            <>
              {condBox}
              {bodyBox}
              {updateBox}
            </>
          )}
          <div className={cn("nv-loopbox nv-loop-exit", frame.stage === "exit" && "is-on")}>
            <span className="nv-loop-label">after the loop</span>
            <span className="text-[13px] text-ink-soft">The program carries on below the loop.</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink-soft">
            {frame.round > 0 ? (
              <>Round <b className="text-ink">{frame.round}</b></>
            ) : frame.stage === "exit" ? (
              <>Loop finished</>
            ) : (
              <>Before the loop</>
            )}
          </div>
          {loop.out ? (
            <div className="nv-console flex-1">
              <span className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">
                <Terminal className="size-3" /> Output
              </span>
              <pre>
                {frame.output}
                <span className="nv-caret" />
              </pre>
            </div>
          ) : null}
        </div>
      </div>

      <div className="border-t border-line px-4 py-3">
        <PlayerControls
          index={player.index}
          total={frames.length}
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
