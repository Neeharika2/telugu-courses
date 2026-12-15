// Loads the DSA sheet from content/dsa-sheet into the database.
//
//   npm run sheet:seed                     add missing phases/topics/problems,
//                                          and fill notes that are still empty
//   npm run sheet:seed -- --overwrite      also replace titles, priority,
//                                          difficulty, links and notes with the files' copy
//   npm run sheet:seed -- --prune          also delete phases, topics and problems
//                                          that are no longer in sheet.json
//
// The structure always follows sheet.json: which phase a topic sits in, and
// the order of phases, topics and problems. Safe to re-run. Without --prune it never deletes anything, and it never
// touches videos or students' progress. --prune refuses (and changes nothing)
// if a row it would delete has a video or any student progress. Notes live in content/dsa-sheet/notes/<topic-slug>/:
// _topic.md for the topic's concept notes, <problem-slug>.md for each problem.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connect } from "./db-client.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../content/dsa-sheet");
const overwrite = process.argv.includes("--overwrite");
const prune = process.argv.includes("--prune");
const data = JSON.parse(fs.readFileSync(path.join(root, "sheet.json"), "utf8"));

const newId = (prefix) => `${prefix}_${crypto.randomBytes(9).toString("base64url")}`;
const readNotes = (topicSlug, file) => {
  const full = path.join(root, "notes", topicSlug, file);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n").trim() + "\n" : "";
};

// Deletes rows that sheet.json no longer lists. Steps and topics take their
// children with them (on delete cascade). Throws, rolling everything back, if
// any of those rows holds a video or a student's progress.
async function pruneMissing(tx) {
  const stepSlugs = data.steps.map((s) => s.slug);
  const topicSlugs = data.steps.flatMap((s) => s.topics.map((t) => t.slug));
  const keepProblems = data.steps.flatMap((s) => s.topics.flatMap((t) => t.problems.map((p) => `${t.slug}/${p.slug}`)));
  const doomed = await tx`
    select p.id, t.slug || '/' || p.slug as path, p.video_key is not null as has_video,
      exists (select 1 from sheet_progress sp where sp.problem_id = p.id and (sp.done or sp.revise)) as has_progress
    from sheet_problems p
    join sheet_topics t on t.id = p.topic_id
    join sheet_steps s on s.id = t.step_id
    where not (s.slug = any(${stepSlugs}) and t.slug = any(${topicSlugs}) and (t.slug || '/' || p.slug) = any(${keepProblems}))`;
  const doomedTopics = await tx`
    select t.slug, t.video_key is not null as has_video from sheet_topics t join sheet_steps s on s.id = t.step_id
    where not (s.slug = any(${stepSlugs}) and t.slug = any(${topicSlugs}))`;
  const blocked = [
    ...doomed.filter((r) => r.hasVideo || r.hasProgress).map((r) => `${r.path} (${r.hasVideo ? "video" : "student progress"})`),
    ...doomedTopics.filter((r) => r.hasVideo).map((r) => `${r.slug} (topic video)`),
  ];
  if (blocked.length) {
    throw new Error(`--prune would remove items that hold data; nothing was changed:\n  ${blocked.join("\n  ")}`);
  }
  if (doomed.length) await tx`delete from sheet_problems where id = any(${doomed.map((r) => r.id)})`;
  const topics = await tx`delete from sheet_topics where not (slug = any(${topicSlugs})) returning slug`;
  const steps = await tx`delete from sheet_steps where not (slug = any(${stepSlugs})) returning slug`;
  counts.deleted = doomed.length + topics.length + steps.length;
  for (const r of doomed) console.log(`  removed problem ${r.path}`);
  for (const r of topics) console.log(`  removed topic ${r.slug}`);
  for (const r of steps) console.log(`  removed phase ${r.slug}`);
}

const sql = connect();
const counts = { added: 0, updated: 0, notes: 0, deleted: 0 };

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
      } else {
        await tx`update sheet_steps set position = ${stepIndex + 1} where id = ${stepRow.id}`;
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
          } else {
            await tx`update sheet_topics set step_id = ${stepRow.id}, position = ${topicIndex + 1}
              where id = ${topicRow.id}`;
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
                difficulty, practice_url, position, notes, notes_updated_at)
              values (${newId("sp")}, ${topicRow.id}, ${problem.slug}, ${problem.title}, ${problem.practises ?? ""},
                ${problem.source ?? ""}, ${problem.priority ?? 2}, ${problem.difficulty ?? ""},
                ${problem.practiceUrl ?? ""}, ${problemIndex + 1},
                ${notes}, case when ${notes} <> '' then now() end)`;
            counts.added++;
            if (notes) counts.notes++;
            continue;
          }
          if (overwrite) {
            await tx`update sheet_problems set title = ${problem.title}, practises = ${problem.practises ?? ""},
              source = ${problem.source ?? ""}, priority = ${problem.priority ?? 2},
              difficulty = ${problem.difficulty ?? ""}, practice_url = ${problem.practiceUrl ?? ""}, position = ${problemIndex + 1}
              where id = ${row.id}`;
            counts.updated++;
          } else {
            await tx`update sheet_problems set position = ${problemIndex + 1} where id = ${row.id}`;
          }
          if (notes && (overwrite || !row.notes) && row.notes !== notes) {
            await tx`update sheet_problems set notes = ${notes}, notes_updated_at = now() where id = ${row.id}`;
            counts.notes++;
          }
        }
      }
    }

    if (prune) await pruneMissing(tx);
  });
  console.log(
    `DSA sheet: ${counts.added} added, ${counts.updated} updated${overwrite ? "" : " (use --overwrite to refresh existing rows)"}, ${counts.notes} notes written${prune ? `, ${counts.deleted} removed` : ""}.`,
  );
} finally {
  await sql.end();
}
