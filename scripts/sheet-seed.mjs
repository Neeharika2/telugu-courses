// Loads the DSA sheet from content/dsa-sheet into the database.
//
//   npm run sheet:seed                     add missing phases/topics/problems,
//                                          and fill notes that are still empty
//   npm run sheet:seed -- --overwrite      also replace titles, order, priority,
//                                          links and notes with the files' copy
//
// Safe to re-run. It never deletes anything and never touches videos or
// students' progress. Notes live in content/dsa-sheet/notes/<topic-slug>/:
// _topic.md for the topic's concept notes, <problem-slug>.md for each problem.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connect } from "./db-client.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../content/dsa-sheet");
const overwrite = process.argv.includes("--overwrite");
const data = JSON.parse(fs.readFileSync(path.join(root, "sheet.json"), "utf8"));

const newId = (prefix) => `${prefix}_${crypto.randomBytes(9).toString("base64url")}`;
const readNotes = (topicSlug, file) => {
  const full = path.join(root, "notes", topicSlug, file);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n").trim() + "\n" : "";
};

const sql = connect();
const counts = { added: 0, updated: 0, notes: 0 };

try {
  await sql.begin(async (tx) => {
    for (const [stepIndex, step] of data.steps.entries()) {
      let [stepRow] = await tx`select id from sheet_steps where slug = ${step.slug}`;
      if (!stepRow) {
        [stepRow] = await tx`
          insert into sheet_steps (id, slug, title, subtitle, position)
          values (${newId("ss")}, ${step.slug}, ${step.title}, ${step.subtitle ?? ""}, ${stepIndex + 1})
          returning id`;
        counts.added++;
      } else if (overwrite) {
        await tx`update sheet_steps set title = ${step.title}, subtitle = ${step.subtitle ?? ""},
          position = ${stepIndex + 1} where id = ${stepRow.id}`;
        counts.updated++;
      }

      for (const [topicIndex, topic] of step.topics.entries()) {
        const topicNotes = readNotes(topic.slug, "_topic.md");
        let [topicRow] = await tx`select id, notes from sheet_topics where slug = ${topic.slug}`;
        if (!topicRow) {
          [topicRow] = await tx`
            insert into sheet_topics (id, step_id, slug, title, summary, priority, position, notes, notes_updated_at)
            values (${newId("st")}, ${stepRow.id}, ${topic.slug}, ${topic.title}, ${topic.summary ?? ""},
              ${topic.priority ?? 2}, ${topicIndex + 1}, ${topicNotes}, case when ${topicNotes} <> '' then now() end)
            returning id, notes`;
          counts.added++;
          if (topicNotes) counts.notes++;
        } else {
          if (overwrite) {
            await tx`update sheet_topics set step_id = ${stepRow.id}, title = ${topic.title},
              summary = ${topic.summary ?? ""}, priority = ${topic.priority ?? 2}, position = ${topicIndex + 1}
              where id = ${topicRow.id}`;
            counts.updated++;
          }
          if (topicNotes && (overwrite || !topicRow.notes) && topicRow.notes !== topicNotes) {
            await tx`update sheet_topics set notes = ${topicNotes}, notes_updated_at = now() where id = ${topicRow.id}`;
            counts.notes++;
          }
        }

        for (const [problemIndex, problem] of topic.problems.entries()) {
          const notes = readNotes(topic.slug, `${problem.slug}.md`);
          const [row] = await tx`
            select id, notes from sheet_problems where topic_id = ${topicRow.id} and slug = ${problem.slug}`;
          if (!row) {
            await tx`
              insert into sheet_problems (id, topic_id, slug, title, practises, source, priority,
                practice_url, position, notes, notes_updated_at)
              values (${newId("sp")}, ${topicRow.id}, ${problem.slug}, ${problem.title}, ${problem.practises ?? ""},
                ${problem.source ?? ""}, ${problem.priority ?? 2}, ${problem.practiceUrl ?? ""}, ${problemIndex + 1},
                ${notes}, case when ${notes} <> '' then now() end)`;
            counts.added++;
            if (notes) counts.notes++;
            continue;
          }
          if (overwrite) {
            await tx`update sheet_problems set title = ${problem.title}, practises = ${problem.practises ?? ""},
              source = ${problem.source ?? ""}, priority = ${problem.priority ?? 2},
              practice_url = ${problem.practiceUrl ?? ""}, position = ${problemIndex + 1}
              where id = ${row.id}`;
            counts.updated++;
          }
          if (notes && (overwrite || !row.notes) && row.notes !== notes) {
            await tx`update sheet_problems set notes = ${notes}, notes_updated_at = now() where id = ${row.id}`;
            counts.notes++;
          }
        }
      }
    }
  });
  console.log(
    `DSA sheet: ${counts.added} added, ${counts.updated} updated${overwrite ? "" : " (use --overwrite to refresh existing rows)"}, ${counts.notes} notes written.`,
  );
} finally {
  await sql.end();
}
