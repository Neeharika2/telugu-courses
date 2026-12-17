export function openingFence(line: string) {
  const match = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
  if (!match || (match[1][0] === "`" && match[2].includes("`"))) return null;
  return { marker: match[1], language: match[2].trim().split(/\s+/)[0].toLowerCase() };
}

export function closesFence(line: string, marker: string) {
  const close = line.match(/^\s*(`{3,}|~{3,})\s*$/)?.[1];
  return !!close && close[0] === marker[0] && close.length >= marker.length;
}

/** Includes the opening and closing lines so neither can be a heading. */
export function fencedLines(lines: string[]) {
  let marker = "";
  return lines.map((line) => {
    if (!marker) {
      marker = openingFence(line)?.marker ?? "";
      return !!marker;
    }
    if (closesFence(line, marker)) marker = "";
    return true;
  });
}
