/**
 * Notes pages show quizzes in their own tab. This pulls every ```quiz block
 * out of the Markdown and returns the notes without them. A heading whose
 * section held nothing but quizzes ("## Check yourself") is dropped too, so
 * the notes and the table of contents don't end with an empty section.
 */
export function splitQuizzes(markdown: string): { notes: string; quizzes: string[] } {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const kept: string[] = [];
  const quizzes: string[] = [];
  let fence: { marker: string; quiz: boolean; body: string[] } | null = null;

  for (const line of lines) {
    if (fence) {
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === fence.marker[0] && close[1].length >= fence.marker.length) {
        if (fence.quiz) quizzes.push(fence.body.join("\n"));
        else kept.push(line);
        fence = null;
        continue;
      }
      if (fence.quiz) fence.body.push(line);
      else kept.push(line);
      continue;
    }
    const open = line.match(/^\s*(`{3,}|~{3,})\s*([\w-]*)/);
    if (open) {
      const quiz = open[2].toLowerCase() === "quiz";
      fence = { marker: open[1], quiz, body: [] };
      if (!quiz) kept.push(line);
      continue;
    }
    kept.push(line);
  }
  // An unclosed quiz fence runs to the end of the document, as in Markdown.
  if (fence?.quiz) quizzes.push(fence.body.join("\n"));

  // Repeat so a parent heading left empty by a dropped child goes too.
  let notes = kept;
  for (let before = -1; before !== notes.length; ) {
    before = notes.length;
    notes = dropEmptySections(notes);
  }
  return { notes: notes.join("\n").trim(), quizzes };
}

/** Removes `##`–`####` headings followed only by blank lines before the next heading of the same or higher level. */
function dropEmptySections(lines: string[]) {
  const level = (line: string) => line.match(/^(#{2,4})\s+\S/)?.[1].length ?? 0;
  const inFence: boolean[] = [];
  let open = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence.push(true);
      open = !open;
      continue;
    }
    inFence.push(open);
  }

  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const depth = inFence[i] ? 0 : level(lines[i]);
    if (depth) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      const nextDepth = j < lines.length && !inFence[j] ? level(lines[j]) : 0;
      const empty = j === lines.length || (nextDepth > 0 && nextDepth <= depth);
      if (empty) continue;
    }
    out.push(lines[i]);
  }
  return out;
}
