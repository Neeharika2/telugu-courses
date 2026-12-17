import { cn } from "@/lib/utils";
import { inlineText } from "./highlight";

/*
 * A still picture of data: arrays with pointers, linked lists, sets, maps, hash
 * buckets.
 * Stack several lines to show a state before and after a change.
 *
 *   ```diagram
 *   title: Before and after adding 3
 *   step: Before
 *   vars: i = 2, x = 3
 *   array nums: 1, 2, 3, 1 | at: i=2 | on: 2 | off: 0, 1
 *   set seen: 1, 2
 *   arrow: 3 is not in the set, so add it
 *   set seen: 1, 2, 3 | on: 2
 *   text: A sentence under the picture.
 *   ```
 *
 * Rows:
 *   array name: values   cells with their indexes below
 *   set name: values     loose values between braces (no order, no indexes)
 *   map name: k > v, …   key → value pairs
 *   buckets name: 0 > 12 7, 1 >, …   a hash table, one line per bucket
 *   vars: a = 1, b = 2   variables as labelled boxes
 *   stack name: a, b, c  a pile, bottom first; the last value is the top. Stack
 *                        rows that follow each other stand side by side,
 *                        and so does a vars row after them.
 *   queue name: a, b, c  a line, front first; the last value is the back. Stands
 *                        beside trees and stacks, like a vars row.
 *   bars name: 2, 1, 5   a bar chart, one bar per value; a stack or vars row after
 *                        it stands beside it. rect: 2-4x3 draws a rectangle over
 *                        bars 2 to 4 with height 3.
 *   tree name: 3, 9, 20, null, null, 15, 7
 *                        a binary tree, level by level from left to right; null
 *                        means "no child here" (and a null has no children of its
 *                        own), nil is the same but draws the word null. Positions
 *                        count every value in the line, null included. Trees that
 *                        follow each other, and stacks and vars after them, stand
 *                        side by side. Options: path: 0-2, 2-5 colours the edges,
 *                        note: 1=depth 1, 2=depth 2 writes text under a node.
 *   graph name: A 0 0, B 1 0, C 0.5 1 | edges: 0-1, 1>2, 0-2=5
 *                        a graph: every node is a label, a column and a row (halves
 *                        are fine). edges: 0-1 is a line, 1>2 an arrow, =5 writes a
 *                        weight on it. Takes the same options as a tree, and things
 *                        stand beside it in the same way.
 *   list name: null <- [1] .. [2] -> [3] -> null
 *                        linked-list nodes, drawn as value | next, with arrows.
 *                        Arrows: -> and <- ; => and <= were just changed;
 *                        <-> and <=> go both ways (a doubly linked list);
 *                        x is a link that was cut; .. is a gap (no link).
 *                        [2:null] or [2:3008] writes text in the next part.
 *                        Options count nodes from 0, null excluded; a pointer can
 *                        also be at=null (the first null) or at=end (the last).
 * Options after `|` (positions count from 0):
 *   at: i=2 j=3   pointers under cells      on: 1, 2   highlighted
 *   hit: 3        a match (green)           off: 0     faded, already done
 *   under: a, b   your own labels instead of indexes (memory addresses)
 *   jump: 4>2     list only: an arrow above the nodes, from node 4 to node 2
 *                 (a cycle); 4>>2 was just changed
 *   random: 0>2   the same with a dashed arrow, for a node's second link
 */

type Tone = "on" | "hit" | "off";
type Jump = { from: number; to: number; hot: boolean; dashed: boolean };
type Rect = { from: number; to: number; height: number };
type Edge = { from: number; to: number; directed: boolean; weight: string };
type Row =
  | { kind: "step" | "arrow" | "text"; text: string }
  | {
      kind: "array" | "set" | "map" | "buckets" | "vars" | "stack" | "queue" | "bars" | "tree" | "graph";
      name: string;
      items: string[];
      tones: Map<number, Tone>;
      pointers: { name: string; index: number }[];
      under: string[] | null;
      rects: Rect[];
      path: string[];
      edges: Edge[];
      notes: Map<number, string>;
    }
  | {
      kind: "list";
      name: string;
      tokens: string[];
      tones: Map<number, Tone>;
      pointers: { name: string; at: string }[];
      under: string[] | null;
      jumps: Jump[];
    };

const list = (text: string) =>
  text.trim() ? text.split(",").map((item) => item.trim()) : [];

export function parseDiagram(source: string) {
  let title = "";
  const rows: Row[] = [];
  for (const line of source.replace(/\r/g, "").split("\n")) {
    const m = line.match(/^\s*(title|step|arrow|text|array|set|map|buckets|vars|stack|queue|bars|tree|graph|list)\b\s*([^:]*):\s*(.*)$/);
    if (!m) continue;
    const [, kind, name, rest] = m;
    if (kind === "title") title = rest.trim();
    else if (kind === "step" || kind === "arrow" || kind === "text") {
      rows.push({ kind, text: rest.trim() });
    } else {
      const [values, ...options] = rest.split("|");
      const tones = new Map<number, Tone>();
      const pointers: { name: string; at: string }[] = [];
      let under: string[] | null = null;
      const jumps: Jump[] = [];
      const rects: Rect[] = [];
      let path: string[] = [];
      const edges: Edge[] = [];
      const notes = new Map<number, string>();
      for (const option of options) {
        const o = option.match(/^\s*(at|on|hit|off|under|jump|random|rect|path|edges|note):\s*(.*?)\s*$/);
        if (!o) continue;
        if (o[1] === "at") {
          for (const pair of o[2].split(/\s+/)) {
            const [pointer, at] = pair.split("=");
            pointers.push({ name: pointer, at });
          }
        } else if (o[1] === "under") under = list(o[2]);
        else if (o[1] === "path") path = list(o[2]);
        else if (o[1] === "edges") {
          for (const edge of list(o[2])) {
            const [, from, sign, to, weight] = edge.match(/^(\d+)\s*([->])\s*(\d+)(?:=(.*))?$/) ?? [];
            if (sign) edges.push({ from: Number(from), to: Number(to), directed: sign === ">", weight: weight ?? "" });
          }
        }
        else if (o[1] === "note") {
          for (const note of list(o[2])) {
            const [index, ...text] = note.split("=");
            notes.set(Number(index), text.join("="));
          }
        } else if (o[1] === "rect") {
          for (const rect of list(o[2])) {
            const [from, to, height] = rect.split(/[-x]/).map(Number);
            rects.push({ from, to, height });
          }
        } else if (o[1] === "jump" || o[1] === "random") {
          for (const jump of list(o[2])) {
            const [from, to] = jump.split(/>+/).map(Number);
            jumps.push({ from, to, hot: jump.includes(">>"), dashed: o[1] === "random" });
          }
        }
        else for (const index of list(o[2])) tones.set(Number(index), o[1] as Tone);
      }
      if (kind === "list") {
        const tokens = values.match(/\[[^\]]*\]|\S+/g) ?? [];
        rows.push({ kind, name: name.trim(), tokens, tones, pointers, under, jumps });
        continue;
      }
      rows.push({
        kind: kind as "array" | "set" | "map" | "buckets" | "vars" | "stack" | "queue" | "bars" | "tree" | "graph",
        name: name.trim(),
        items: list(values),
        tones,
        pointers: pointers.map((p) => ({ name: p.name, index: Number(p.at) })),
        under,
        rects,
        path,
        edges,
        notes,
      });
    }
  }
  return { title, rows };
}

const toneClass = (tone?: Tone) =>
  tone === "on" ? "nv-cell-on" : tone === "hit" ? "nv-cell-hit" : tone === "off" ? "nv-cell-off" : "";

const splitPair = (item: string) => {
  const [key, ...value] = item.split(">");
  return [key.trim(), value.join(">").trim()];
};

const ARROWS: Record<string, { back: boolean; both?: boolean; hot: boolean; label: string }> = {
  "<->": { back: false, both: true, hot: false, label: "is linked both ways with" },
  "<=>": { back: false, both: true, hot: true, label: "is now linked both ways with" },
  "->": { back: false, hot: false, label: "points to" },
  "=>": { back: false, hot: true, label: "now points to" },
  "<-": { back: true, hot: false, label: "is pointed to by" },
  "<=": { back: true, hot: true, label: "is now pointed to by" },
};

function Arrow({ token }: { token: string }) {
  if (token === "x") {
    return (
      <span className="nv-dg-link text-danger">
        <span className="sr-only">link cut</span>
        <svg aria-hidden viewBox="0 0 28 12" className="w-7">
          <path d="M1 6h7M20 6h7M11 3l6 6M17 3l-6 6" />
        </svg>
      </span>
    );
  }
  const arrow = ARROWS[token];
  if (!arrow) {
    return (
      <span className="nv-dg-link">
        <span className="sr-only">no link</span>
        <span aria-hidden className="w-7" />
      </span>
    );
  }
  return (
    <span className={cn("nv-dg-link", arrow.hot ? "nv-dg-link-hot" : "text-brand")}>
      <span className="sr-only">{arrow.label}</span>
      <svg aria-hidden viewBox="0 0 28 12" className={cn("w-7", arrow.back && "rotate-180")}>
        <path d={arrow.both ? "M2.5 6h23M20 1.5 25.5 6 20 10.5M8 1.5 2.5 6 8 10.5" : "M1 6h24M20 1.5 25.5 6 20 10.5"} />
      </svg>
    </span>
  );
}

/** Arrows above the nodes. Each has its own level, the first one on top. */
function Jumps({ jumps, tokens }: { jumps: Jump[]; tokens: string[] }) {
  // Grid column of each node: the tokens take one column each.
  const columns = tokens.flatMap((token, index) => (token.startsWith("[") ? [index + 1] : []));
  return jumps.map(({ from, to, hot, dashed }, level) => {
    const back = to <= from;
    return (
      <span
        key={level}
        className={cn(
          "nv-dg-jump",
          back ? "nv-dg-jump-back" : "nv-dg-jump-on",
          hot && "nv-dg-link-hot",
          dashed && "nv-dg-jump-dashed",
        )}
        style={{
          gridColumn: `${columns[Math.min(from, to)]} / ${columns[Math.max(from, to)] + 1}`,
          gridRow: `${level + 1} / ${jumps.length + 1}`,
        }}
      >
        <span className="sr-only">
          node {from + 1} {hot ? "now points to" : "points to"} node {to + 1}
        </span>
      </span>
    );
  });
}

/** Nodes are drawn with the `next` part on the side their own link leaves from. */
function ListRow({ row }: { row: Extract<Row, { kind: "list" }> }) {
  const { tokens, tones, pointers, under, jumps } = row;
  const nulls = tokens.flatMap((token, index) => (token === "null" ? [index] : []));
  return (
    // With arrows above, the nodes must stay on one line: scroll instead of wrapping.
    <div
      className={jumps.length ? "nv-dg-jumps" : "flex flex-wrap items-start gap-y-3"}
      style={
        jumps.length
          ? { gridTemplateRows: `repeat(${jumps.length}, 1.1rem) auto`, gridTemplateColumns: `repeat(${tokens.length}, max-content)` }
          : undefined
      }
    >
      <Jumps jumps={jumps} tokens={tokens} />
      {tokens.map((token, index) => {
        const isNode = token.startsWith("[");
        if (!isNode && token !== "null") return <Arrow key={index} token={token} />;

        // Position among the nodes, counted from 0.
        const position = tokens.slice(0, index).filter((t) => t.startsWith("[")).length;
        const here = pointers.filter((p) =>
          isNode
            ? p.at === String(position)
            : (p.at === "null" && index === nulls[0]) || (p.at === "end" && index === nulls.at(-1)),
        );
        const colon = token.lastIndexOf(":");
        const value = isNode ? token.slice(1, colon > 0 ? colon : -1) : "null";
        const link = isNode && colon > 0 ? token.slice(colon + 1, -1) : "";
        const before = ARROWS[tokens[index - 1]];
        const leavesLeft = !link && Boolean(before?.back);
        // In a doubly linked list a node has a link part on each side that has a neighbour.
        const prevToo = Boolean(before?.both);
        const doubly = prevToo || Boolean(ARROWS[tokens[index + 1]]?.both);
        const showLeft = leavesLeft || prevToo;
        const showRight = doubly ? Boolean(ARROWS[tokens[index + 1]]?.both) : !leavesLeft;
        const linkPart = (side: "left" | "right") => (
          <span className={cn("nv-dg-next", side === "left" ? "border-r-[1.5px]" : "border-l-[1.5px]")}>
            {link || <span aria-hidden className="size-1.5 rounded-full bg-current" />}
          </span>
        );
        return (
          <span key={index} className="flex flex-col items-center">
            {isNode ? (
              <span className={cn("nv-dg-node", toneClass(tones.get(position)))}>
                {showLeft ? linkPart("left") : null}
                <span className="px-2.5">{value}</span>
                {showRight ? linkPart("right") : null}
              </span>
            ) : (
              <span className="nv-dg-null grid h-9 place-items-center px-1 font-mono text-[12.5px] font-semibold text-ink-faint">
                null
              </span>
            )}
            {isNode && under ? (
              <span className="mt-1 font-mono text-[10.5px] text-ink-faint">{under[position]}</span>
            ) : null}
            {here.length ? (
              // No width of its own, so a long name doesn't push the arrows apart.
              <span className="nv-pointer mt-0.5 flex w-0 justify-center whitespace-nowrap leading-tight">
                <span aria-hidden>↑&nbsp;</span>
                {here.map((p) => p.name).join(", ")}
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

function RowView({ row }: { row: Row }) {
  if ("text" in row) {
    if (row.kind === "step") return <p className="nv-dg-step">{inlineText(row.text)}</p>;
    if (row.kind === "text") {
      return <p className="text-[13px] leading-relaxed text-ink-soft">{inlineText(row.text)}</p>;
    }
    return (
      <p className="flex items-start gap-2 text-[13px] font-semibold leading-relaxed text-marigold-ink">
        <span aria-hidden>↓</span>
        <span>{inlineText(row.text)}</span>
      </p>
    );
  }
  if (row.kind === "list") {
    return (
      <div className="flex flex-col gap-1.5">
        {row.name ? <span className="nv-varname">{row.name}</span> : null}
        <ListRow row={row} />
      </div>
    );
  }
  const { kind, name, items, tones, pointers, under } = row;

  if (kind === "vars") {
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-3">
        {items.map((item, index) => {
          const [label, value] = item.split(/\s*=\s*/);
          return (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className={cn("nv-box", toneClass(tones.get(index)))}>{value}</span>
              <span className="nv-varname">{label}</span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {name ? <span className="nv-varname">{name}</span> : null}

      {kind === "array" ? (
        <div className="flex flex-wrap gap-y-2 pl-[1.5px]">
          {items.map((item, index) => {
            const here = pointers.filter((p) => p.index === index);
            return (
              <div key={index} className="flex flex-col items-center">
                <span className={cn("nv-cell nv-dg-cell self-stretch", toneClass(tones.get(index)))}>{item}</span>
                <span className="mt-1 px-1 font-mono text-[10.5px] text-ink-faint">
                  {under ? under[index] : index}
                </span>
                {here.length ? (
                  <span className="nv-pointer text-center leading-tight">
                    <span aria-hidden>↑</span> {here.map((p) => p.name).join(", ")}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {kind === "set" || kind === "map" ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span aria-hidden className="font-mono text-lg text-ink-faint">{"{"}</span>
          {items.length === 0 ? <span className="text-xs text-ink-faint">empty</span> : null}
          {items.map((item, index) => {
            const [key, value] = splitPair(item);
            return (
              <span key={index} className={cn("nv-cell nv-dg-chip", toneClass(tones.get(index)))}>
                {kind === "map" ? `${key} → ${value}` : item}
              </span>
            );
          })}
          <span aria-hidden className="font-mono text-lg text-ink-faint">{"}"}</span>
        </div>
      ) : null}

      {kind === "buckets" ? (
        <div className="flex flex-col gap-1.5">
          {items.map((item, index) => {
            const [bucket, held] = splitPair(item);
            const values = held ? held.split(/\s+/) : [];
            return (
              <div key={bucket} className="flex flex-wrap items-center gap-1.5">
                <span className="w-16 font-mono text-[11px] text-ink-faint">bucket {bucket}</span>
                <span aria-hidden className="text-ink-faint">→</span>
                {values.length === 0 ? <span className="text-xs text-ink-faint">empty</span> : null}
                {values.map((value, i) => (
                  <span key={i} className={cn("nv-cell nv-dg-chip", toneClass(tones.get(index)))}>
                    {value}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

type StackRow = Extract<Row, { items: string[] }>;

const BAR_WIDTH = 2.25; // rem

/** One unit of height is the same everywhere, unless the bars would get too tall. */
function Bars({ row }: { row: StackRow }) {
  const { name, items, tones, pointers, under, rects } = row;
  const values = items.map(Number);
  const unit = Math.min(1.35, 9 / Math.max(1, ...values));
  return (
    <div className="flex flex-col gap-1.5">
      {name ? <span className="nv-varname">{name}</span> : null}
      <div className="relative flex items-end border-b-2 border-brand">
        {values.map((value, index) => (
          <span
            key={index}
            className={cn("nv-dg-bar", value > 0 ? toneClass(tones.get(index)) : "nv-dg-bar-flat")}
            style={{ width: `${BAR_WIDTH}rem`, height: value > 0 ? `${value * unit}rem` : undefined }}
          >
            {value}
          </span>
        ))}
        {rects.map(({ from, to, height }, index) => (
          <span
            key={index}
            className="nv-dg-rect"
            style={{
              left: `${from * BAR_WIDTH}rem`,
              width: `${(to - from + 1) * BAR_WIDTH}rem`,
              height: `${height * unit}rem`,
            }}
          >
            <span className="sr-only">
              rectangle from bar {from} to bar {to}, height {height}
            </span>
          </span>
        ))}
      </div>
      <div className="-mt-1 flex">
        {/* A pointer may also stand one place after the last bar. */}
        {[...items, ""].map((_, index) => {
          const here = pointers.filter((p) => p.index === index);
          if (index === items.length && here.length === 0) return null;
          return (
            <span key={index} className="flex flex-col items-center" style={{ width: `${BAR_WIDTH}rem` }}>
              <span className="font-mono text-[10.5px] text-ink-faint">{under ? under[index] : index}</span>
              {here.length ? (
                <span className="nv-pointer whitespace-nowrap leading-tight">
                  <span aria-hidden>↑</span> {here.map((p) => p.name).join(", ")}
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}

type TreeSpot = { index: number; parent: number; side: "left" | "right"; level: number; x: number };

/** Level-order values → a place for every node. Columns follow the in-order walk, so nothing overlaps. */
function treeSpots(items: string[]) {
  const children = new Map<number, { left?: number; right?: number }>();
  const parents = new Map<number, { parent: number; side: "left" | "right" }>();
  const queue = items.length && items[0] !== "null" ? [0] : [];
  let next = 1;
  for (let at = 0; at < queue.length; at++) {
    const parent = queue[at];
    if (items[parent] === "nil") continue;
    for (const side of ["left", "right"] as const) {
      const index = next++;
      if (index >= items.length || items[index] === "null") continue;
      children.set(parent, { ...children.get(parent), [side]: index });
      parents.set(index, { parent, side });
      queue.push(index);
    }
  }
  const spots: TreeSpot[] = [];
  let edge = 0;
  const walk = (index: number | undefined, level: number) => {
    if (index === undefined) return;
    const { left, right } = children.get(index) ?? {};
    walk(left, level + 1);
    const width = items[index] === "nil" ? 22 : Math.max(34, items[index].length * 8 + 14);
    spots.push({ index, level, x: edge + width / 2, ...(parents.get(index) ?? { parent: -1, side: "left" }) });
    edge += width;
    walk(right, level + 1);
  };
  if (queue.length) walk(0, 0);
  return { spots, width: edge };
}

function Tree({ row }: { row: StackRow }) {
  const { name, items, tones, pointers, path, notes } = row;
  const { spots, width } = treeSpots(items);
  if (spots.length === 0) {
    return (
      <div className="flex flex-col gap-1.5">
        {name ? <span className="nv-varname">{name}</span> : null}
        <span className="font-mono text-[12.5px] font-semibold text-ink-faint">null (an empty tree)</span>
      </div>
    );
  }
  const side = 30; // room for labels at the edges
  const gap = 56;
  const levels = Math.max(...spots.map((spot) => spot.level));
  const deepNote = spots.some((spot) => spot.level === levels && notes.has(spot.index));
  const boxWidth = width + side * 2;
  const boxHeight = 46 + levels * gap + (deepNote ? 18 : 4);
  const y = (level: number) => 28 + level * gap;
  const at = new Map(spots.map((spot) => [spot.index, spot]));
  const label = spots
    .map(({ index, parent, side: which }) =>
      parent < 0 ? `root ${items[index]}` : `${items[index] === "nil" ? "null" : items[index]} is the ${which} child of ${items[parent]}`,
    )
    .join(", ");
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      {name ? <span className="nv-varname">{name}</span> : null}
      <svg
        role="img"
        aria-label={`Tree: ${label}`}
        viewBox={`0 0 ${boxWidth} ${boxHeight}`}
        width={boxWidth}
        className="nv-dg-tree h-auto max-w-full"
      >
        {spots.map(({ index, parent, x, level }) => {
          const up = at.get(parent);
          if (!up) return null;
          const hot = path.includes(`${parent}-${index}`);
          return (
            <line
              key={`edge-${index}`}
              x1={up.x + side}
              y1={y(up.level)}
              x2={x + side}
              y2={y(level) - (items[index] === "nil" ? 8 : 0)}
              className={cn(hot && "nv-dg-edge-hot", items[index] === "nil" && "nv-dg-edge-nil")}
            />
          );
        })}
        {spots.map(({ index, x, level, side: which, parent }) => {
          const here = pointers.filter((p) => p.index === index).map((p) => p.name).join(", ");
          const tone = tones.get(index);
          const text = items[index];
          const half = Math.max(16, text.length * 4 + 7);
          // Above the node, on the side where no edge comes in.
          const anchor = parent < 0 ? "middle" : which === "left" ? "end" : "start";
          const shift = parent < 0 ? 0 : which === "left" ? 2 : -2;
          return (
            <g key={index} className={tone ? `nv-dg-tree-${tone}` : undefined}>
              {text === "nil" ? (
                <text x={x + side} y={y(level) + 3} className="nv-dg-tree-nil">
                  null
                </text>
              ) : (
                <>
                  <rect x={x + side - half} y={y(level) - 16} width={half * 2} height={32} rx={16} />
                  <text x={x + side} y={y(level) + 4.5}>
                    {text}
                  </text>
                </>
              )}
              {here ? (
                <text x={x + side + shift} y={y(level) - 19} textAnchor={anchor} className="nv-dg-tree-ptr">
                  {here} ↓
                </text>
              ) : null}
              {notes.has(index) ? (
                <text x={x + side} y={y(level) + (text === "nil" ? 15 : 28)} className="nv-dg-tree-note">
                  {notes.get(index)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** A graph: the note says where every node stands, so loops and crossings stay readable. */
function Graph({ row }: { row: StackRow }) {
  const { name, items, tones, pointers, path, edges, notes } = row;
  const spots = items.map((item) => {
    const words = item.split(/\s+/);
    const [column, line] = words.slice(-2).map(Number);
    const text = words.slice(0, -2).join(" ");
    return { text, half: Math.max(16, text.length * 4 + 7), x: column * 68, y: 30 + line * 60 };
  });
  // Wide names need more room on the left.
  const left = Math.max(32, ...spots.map((spot) => spot.half + 2 - spot.x));
  for (const spot of spots) spot.x += left;
  const boxWidth = Math.max(0, ...spots.map((spot) => spot.x + spot.half)) + 16;
  const boxHeight = Math.max(0, ...spots.map((spot, index) => spot.y + (notes.has(index) ? 34 : 20)));
  const label = edges
    .map(({ from, to, directed, weight }) =>
      `${spots[from]?.text} ${directed ? "points to" : "is connected with"} ${spots[to]?.text}${weight ? ` (${weight})` : ""}`,
    )
    .join(", ");
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      {name ? <span className="nv-varname">{name}</span> : null}
      <svg
        role="img"
        aria-label={`Graph with the nodes ${spots.map((spot) => spot.text).join(", ")}${label ? `: ${label}` : ", without edges"}`}
        viewBox={`0 0 ${boxWidth} ${boxHeight}`}
        width={boxWidth}
        className="nv-dg-tree h-auto max-w-full"
      >
        {edges.map(({ from, to, directed, weight }, index) => {
          const [a, b] = [spots[from], spots[to]];
          if (!a || !b) return null;
          const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const [dx, dy] = [(b.x - a.x) / length, (b.y - a.y) / length];
          const hot = [`${from}-${to}`, `${from}>${to}`, ...(directed ? [] : [`${to}-${from}`])].some((edge) => path.includes(edge));
          const tone = hot ? "nv-dg-edge-hot" : undefined;
          // An arrow ends at the border of its node, not in the middle.
          const reach = b.half > 16 ? Math.min(b.half / Math.abs(dx || 1e-9), 16 / Math.abs(dy || 1e-9)) : 16;
          const tip = { x: b.x - dx * (reach + 2), y: b.y - dy * (reach + 2) };
          const end = directed ? tip : b;
          return (
            <g key={index}>
              <line x1={a.x} y1={a.y} x2={end.x} y2={end.y} className={tone} />
              {directed
                ? [1, -1].map((side) => (
                    <line
                      key={side}
                      x1={tip.x}
                      y1={tip.y}
                      x2={tip.x - dx * 8 + dy * 5 * side}
                      y2={tip.y - dy * 8 - dx * 5 * side}
                      className={tone}
                    />
                  ))
                : null}
              {weight ? (
                <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 4} className="nv-dg-tree-note">
                  {weight}
                </text>
              ) : null}
            </g>
          );
        })}
        {spots.map(({ text, half, x, y }, index) => {
          const here = pointers.filter((p) => p.index === index).map((p) => p.name).join(", ");
          const tone = tones.get(index);
          return (
            <g key={index} className={tone ? `nv-dg-tree-${tone}` : undefined}>
              <rect x={x - half} y={y - 16} width={half * 2} height={32} rx={16} />
              <text x={x} y={y + 4.5}>
                {text}
              </text>
              {here ? (
                <text x={x} y={y - 19} className="nv-dg-tree-ptr">
                  {here} ↓
                </text>
              ) : null}
              {notes.has(index) ? (
                <text x={x} y={y + 28} className="nv-dg-tree-note">
                  {notes.get(index)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** A line of values: they leave on the left and join on the right. */
function Queue({ row }: { row: StackRow }) {
  const { name, items, tones } = row;
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      {name ? <span className="nv-varname">{name}</span> : null}
      <div className="nv-dg-queue">
        {items.length === 0 ? <span className="m-auto text-xs text-ink-faint">empty</span> : null}
        {items.map((item, index) => (
          <span key={index} className={cn("nv-dg-plate", toneClass(tones.get(index)))}>
            {item}
          </span>
        ))}
      </div>
      <span className="nv-pointer flex justify-between gap-3 whitespace-nowrap leading-tight">
        <span>↑ front</span>
        <span>back ↑</span>
      </span>
    </div>
  );
}

/** Piles next to each other, all standing on the same floor. */
function Stacks({ rows }: { rows: StackRow[] }) {
  return (
    <div
      className={cn(
        "flex flex-wrap gap-x-5 gap-y-4",
        // Trees hang from the top, everything else stands on the floor.
        rows.every((row) => row.kind === "tree" || row.kind === "graph") ? "items-start" : "items-end",
      )}
    >
      {rows.map((row, pile) => {
        if (row.kind === "vars") return <RowView key={pile} row={row} />;
        if (row.kind === "bars") return <Bars key={pile} row={row} />;
        if (row.kind === "tree") return <Tree key={pile} row={row} />;
        if (row.kind === "graph") return <Graph key={pile} row={row} />;
        if (row.kind === "queue") return <Queue key={pile} row={row} />;
        const { name, items, tones } = row;
        return (
          <div key={pile} className="flex flex-col items-center gap-1.5">
            <span className="nv-pointer leading-tight">{items.length ? "top ↓" : null}</span>
            <div className="nv-dg-stack">
              {items.length === 0 ? <span className="m-auto text-xs text-ink-faint">empty</span> : null}
              {/* Read from the top down, like the picture. */}
              {items.map((_, i) => {
                const index = items.length - 1 - i;
                return (
                  <span key={index} className={cn("nv-dg-plate", toneClass(tones.get(index)))}>
                    {items[index]}
                  </span>
                );
              })}
            </div>
            <span className="nv-varname max-w-24 text-center">{name}</span>
          </div>
        );
      })}
    </div>
  );
}

export function DiagramViz({ source }: { source: string }) {
  const { title, rows } = parseDiagram(source);
  const groups: (Row | StackRow[])[] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    // Stacks, queues and variables written right after a stack, a bar chart or a tree stand beside
    // it, and so does a second tree.
    if (
      Array.isArray(last) &&
      (row.kind === "stack" || row.kind === "queue" || row.kind === "vars" || ((row.kind === "tree" || row.kind === "graph") && last[0].kind === row.kind))
    ) {
      last.push(row);
    } else groups.push(row.kind === "stack" || row.kind === "queue" || row.kind === "bars" || row.kind === "tree" || row.kind === "graph" ? [row] : row);
  }
  return (
    <figure className="nv-card not-prose">
      {title ? (
        <figcaption className="border-b border-line px-4 py-2.5 text-sm font-semibold text-ink">
          {title}
        </figcaption>
      ) : null}
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        {groups.map((group, index) =>
          Array.isArray(group) ? <Stacks key={index} rows={group} /> : <RowView key={index} row={group} />,
        )}
      </div>
    </figure>
  );
}
