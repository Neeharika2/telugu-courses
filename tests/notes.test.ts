import assert from "node:assert/strict";
import test from "node:test";
import { splitSections } from "../src/lib/notes-toc";
import { splitQuizzes } from "../src/lib/notes-quiz";

for (const marker of ["````", "~~~~"]) {
  test("preserve nested examples within " + marker, () => {
    const example = ["## Start", marker + "md", marker.slice(1), "## A", "## B",
      marker[0] === "~" ? "````" : "~~~~", "## C", marker + " text", "## D",
      marker + marker[0], "## End", "Done"].join("\n");
    const { notes, quizzes } = splitQuizzes(example + "\n## Quiz\n~~~quiz\nQ\n~~~");
    assert.deepEqual(quizzes, ["Q"]);
    assert.equal(notes, example);
    assert.deepEqual(splitSections(notes).map(s => s.id), ["start", "end"]);
  });
}

test("unclosed fence shields remaining headings and quiz examples", () => {
  const example = "## Start\n````md\n```quiz\n## Hidden\n```";
  assert.deepEqual(splitQuizzes(example), { notes: example, quizzes: [] });
  assert.equal(splitSections(example).length, 1);
});
