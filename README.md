# TeluguCourses app

Next.js application for [TeluguCourses](https://telugucourses.in): admins
create courses and upload lesson videos, students sign up, enrol for free and
watch. Product plan and later-phase notes live in [`../PLAN.md`](../PLAN.md).

## Set up the database (Supabase)

1. Create a project at [supabase.com](https://supabase.com) (the free plan is
   fine to start). Pick the Mumbai region (`ap-south-1`) and note the database
   password.
2. In the project, click **Connect** and copy the **Session pooler**
   connection string (URI). It looks like
   `postgresql://postgres.<ref>:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres`.
3. Create `.env.local` in this folder with that string, password filled in:

   ```bash
   DATABASE_URL=postgresql://postgres.<ref>:<password>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
   ```

4. Create the tables, then start the app:

   ```bash
   npm install
   npm run db:migrate   # applies supabase/migrations/*.sql; safe to re-run
   npm run dev          # http://localhost:3000
   ```

To copy data from the old local file store (`.data/db.json`) into an empty
Supabase database, run `npm run db:import` once after `db:migrate`.

The app talks to Postgres directly from the server. It does not use the
Supabase REST API, Supabase Auth or any browser keys, so you don't need the
anon or service-role keys. Row-level security is on for every table with no
policies, which blocks the public API.

Production: `npm run build && npm start`, with `DATABASE_URL` set in the
server's environment.

## First run

There are no demo accounts or sample courses. On a fresh install every page
that needs an account sends you to **`/setup`**, where you create the first
admin. `/setup` closes as soon as an admin exists.

After that:

| Role    | How they get it                                   | What they can do |
| ------- | ------------------------------------------------- | ---------------- |
| Admin   | `/setup` (first one), or promoted in Admin → Users | Create/edit/publish courses, modules and lessons; upload videos; see users and enrollments; manage leads |
| Student | Sign up at `/signup`                              | Enrol for free in published courses, watch lessons, track progress |

## Publishing a course

1. **Admin → Courses → New course**: title, description and so on. New
   courses start as drafts.
2. Add **modules**, then **lessons** inside each module.
3. Click **Upload video** on each lesson. MP4 (H.264/AAC) or WebM, up to
   `MAX_VIDEO_MB` (4 GB by default). The browser reads the duration and shows
   upload progress.
4. Tick **Free preview** on any lesson that anyone may watch without enrolling.
5. **Publish course**. It appears in the catalog; students click **Enrol for
   free** and can watch every lesson.

## How videos are protected

Videos are stored outside `public/` (in `.data/videos` by default) under random
file names. The only way to read one is `GET /api/videos/<lessonId>`, which
streams it (with HTTP Range support for seeking) only to:

- admins (any lesson, including drafts),
- anyone, for free-preview lessons of published courses,
- students enrolled in the published course.

Everyone else gets a 404. Uploads go to `PUT /api/admin/lessons/<id>/video`,
which is admin-only and streams the file to disk instead of holding it in
memory. Note that anyone who can watch a video can still record or save it;
this protects against unauthorised access, not against copying by enrolled
students.

## Storage

- **Database**: Supabase Postgres. Users (scrypt password hashes), sessions,
  courses, modules, lessons, enrollments, progress and leads. Schema:
  `supabase/migrations/`. Supabase backs it up daily on paid plans; on the
  free plan, export regularly (Database → Backups, or `pg_dump`).
- **Videos**: files in `.data/videos/` on the app server (`VIDEO_DIR`). Back
  this folder up yourself. Because videos are on the server's disk, run the
  app on a server with a persistent disk (a VPS, not a serverless host such
  as Vercel) until video storage moves to Cloudflare R2.

To change the schema, add a new numbered file in `supabase/migrations/`
(e.g. `0002_add_x.sql`) and run `npm run db:migrate`. Don't edit a migration
that has already been applied.

## Payments (later)

Enrolment is free. Each course keeps a price field, and `BILLING_ENABLED`
exists, but checkout is not built. To add Razorpay, put checkout in front of
`enrollAction` (`src/lib/actions/enrollment.ts`) for paid courses and create
the enrollment from the verified payment webhook.

## Code map

```
src/app/                 routes: public site, /setup, /dashboard, /learn, /admin, /api
src/app/api/videos/      access-checked video streaming
src/app/api/admin/...    admin video upload
src/lib/db/              Postgres connection and types
supabase/migrations/     database schema (npm run db:migrate)
scripts/                 migrate and one-time JSON import
src/lib/storage.ts       video files on disk (swap for R2 here later)
src/lib/data.ts          read queries used by pages
src/lib/actions/         server actions (auth, courses, enrollment, progress…)
```
