import "server-only";
import { randomBytes } from "node:crypto";
import postgres from "postgres";

/**
 * Postgres (Supabase) connection, shared by every page, server action and
 * route handler in this process. Set DATABASE_URL to the Supabase connection
 * string; the schema is in supabase/migrations (apply with `npm run db:migrate`).
 *
 * Column names are converted between snake_case (SQL) and camelCase (TS), and
 * timestamps come back as ISO strings. scripts/db-client.mjs uses the same
 * settings: keep the two in step.
 */

export type Sql = postgres.Sql;
export type Tx = postgres.TransactionSql;

const globalDb = globalThis as typeof globalThis & { __courseflowSql?: Sql };

function sslFor(url: string): "require" | false | undefined {
  try {
    const { hostname, searchParams } = new URL(url);
    if (searchParams.has("sslmode")) return undefined; // the URL decides
    if (["localhost", "127.0.0.1", "::1"].includes(hostname)) return false;
  } catch {
    // postgres() reports a malformed URL itself
  }
  return "require";
}

function createClient(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add your Supabase connection string to .env.local (see README).",
    );
  }
  const client = postgres(url, {
    ssl: sslFor(url),
    // Supabase's transaction pooler (port 6543) does not support prepared statements.
    prepare: false,
    max: Number(process.env.DATABASE_POOL_SIZE) || 5,
    // One query at a time per connection. Supabase's pooler (Supavisor) can
    // lose the answers to pipelined queries, which left pages hanging until
    // Vercel's 300 s limit (seen 2026-12-12: connections stuck "active" on
    // ClientRead). Not in postgres.js 3's types, but the client supports it.
    // It only means one at a time with the fix in scripts/patch-postgres.mjs.
    ...({ max_pipeline: 1 } as object),
    connect_timeout: 15,
    onnotice: () => {},
    transform: postgres.camel,
    types: {
      isoTimestamp: {
        to: 1184,
        from: [1082, 1114, 1184],
        serialize: (value: string | Date) =>
          (value instanceof Date ? value : new Date(value)).toISOString(),
        parse: (value: string) => new Date(value).toISOString(),
      },
      bigint: {
        to: 20,
        from: [20],
        serialize: (value: number) => String(value),
        parse: (value: string) => Number(value),
      },
    },
  });
  return client as unknown as Sql;
}

/** The shared connection pool (created on first use). */
export function db(): Sql {
  globalDb.__courseflowSql ??= createClient();
  return globalDb.__courseflowSql;
}

/** Runs `fn` in one transaction: everything commits together or not at all. */
export function transaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db().begin(fn) as Promise<T>;
}

export function newId(prefix: string) {
  return `${prefix}_${randomBytes(9).toString("base64url")}`;
}

/** True when a Postgres unique constraint rejected the write. */
export function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: string }).code === "23505"
  );
}
