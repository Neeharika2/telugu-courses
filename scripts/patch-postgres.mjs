// Makes `max_pipeline: 1` in postgres.js mean one query at a time.
//
// postgres.js compares the number of *waiting* queries with max_pipeline and
// doesn't count the one that is running, so with max_pipeline 1 a busy
// connection still gets a second query. Supabase's pooler (Supavisor) can lose
// the answer to that second query, and the page then hangs. max_pipeline 0
// isn't a way out: it breaks transactions (`sql.begin`).
//
// Runs after `npm install` and before `npm run build`. Safe to run again. If
// postgres.js changes this code, it stops with an error, so a deployment can't
// silently lose the fix: check whether the new version still needs it.
import { readFileSync, writeFileSync } from "node:fs";

const FILES = ["src/connection.js", "cjs/src/connection.js"];
const BEFORE = `      && sent.length < max_pipeline
      && (!q.options.onexecute || q.options.onexecute(connection))`;
const AFTER = `      && sent.length < max_pipeline
      && (q.options.onexecute ? q.options.onexecute(connection) : sent.length + 1 < max_pipeline)`;

for (const file of FILES) {
  const url = new URL(`../node_modules/postgres/${file}`, import.meta.url);
  const code = readFileSync(url, "utf8");
  if (code.includes(AFTER)) continue;
  if (code.split(BEFORE).length !== 2) {
    console.error(
      `patch-postgres: postgres/${file} has changed, so the one-query-at-a-time fix can't be applied. See scripts/patch-postgres.mjs.`,
    );
    process.exit(1);
  }
  writeFileSync(url, code.replace(BEFORE, () => AFTER));
  console.log(`patch-postgres: fixed postgres/${file}`);
}
