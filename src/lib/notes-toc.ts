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
export function extractToc(markdown: string) {
  const toc: { id: string; text: string }[] = [];
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (m) {
      const text = m[1].replace(/[`*_~]/g, "");
      toc.push({ id: headingId(text), text });
    }
  }
  return toc;
}
