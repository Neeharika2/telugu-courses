import { fencedLines } from "./notes-fences";

/** Heading anchors shared by the notes renderer and the table of contents. */

export function headingId(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[`*_~]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) || "section"
  );
}

/** The `## ` headings of a Markdown document, ignoring code blocks. */
export function splitSections(markdown: string) {
  const toc: { id: string; text: string; start: number }[] = [];
  const lines = markdown.split("\n");
  const inFence = fencedLines(lines);
  for (const [start, line] of lines.entries()) {
    if (inFence[start]) continue;
    const m = line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (m) {
      const text = m[1].replace(/[`*_~]/g, "");
      const base = headingId(text);
      let id = base;
      for (let suffix = 2; toc.some((item) => item.id === id); suffix++) id = base + "-" + suffix;
      toc.push({ id, text, start });
    }
  }
  if (!toc.length || toc[0].start > 0) toc.unshift({ id: "intro", text: "Overview", start: 0 });
  return toc.map(({ id, text, start }, index) => ({
    id,
    text,
    source: lines.slice(start, toc[index + 1]?.start).join("\n"),
  }));
}

export function sampleInput(notes: string) {
  return notes.match(/^> \*\*Input:\*\* *(.+)$/m)?.[1]?.replaceAll("`", "").trim() ?? "";
}
