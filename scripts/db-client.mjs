// Connection settings shared by the app (src/lib/db/index.ts) and the
// scripts in this folder.
import postgres from "postgres";

export function connectionOptions(url) {
  let ssl = "require";
  try {
    const { hostname, searchParams } = new URL(url);
    if (searchParams.has("sslmode")) ssl = undefined; // let the URL decide
    else if (["localhost", "127.0.0.1", "::1"].includes(hostname)) ssl = false;
  } catch {
    // postgres() reports a malformed URL itself
  }
  return {
    ssl,
    // Supabase's transaction pooler (port 6543) does not support prepared statements.
    prepare: false,
    max: Number(process.env.DATABASE_POOL_SIZE) || 5,
    // One query at a time per connection. Supabase's pooler (Supavisor) can
    // lose the answers to pipelined queries, which left pages hanging until
    // Vercel's 300 s limit (seen 2026-12-12: connections stuck "active" on
    // ClientRead). Not in postgres.js 3's types, but the client supports it.
    // It only means one at a time with the fix in scripts/patch-postgres.mjs.
    max_pipeline: 1,
    connect_timeout: 15,
    onnotice: () => {},
    transform: postgres.camel,
    types: {
      // Timestamps come back as ISO strings, the shape the app's types use.
      isoTimestamp: {
        to: 1184,
        from: [1082, 1114, 1184],
        serialize: (value) =>
          (value instanceof Date ? value : new Date(value)).toISOString(),
        parse: (value) => new Date(value).toISOString(),
      },
      // bigint (counts, file sizes) as plain numbers.
      bigint: {
        to: 20,
        from: [20],
        serialize: (value) => String(value),
        parse: (value) => Number(value),
      },
    },
  };
}

export function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error(
      "DATABASE_URL is not set. Put your Supabase connection string in .env.local (see README).",
    );
    process.exit(1);
  }
  return postgres(url, { ...connectionOptions(url), max: 1 });
}
