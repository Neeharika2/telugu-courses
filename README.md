# TeluguCourses app

Next.js application for [TeluguCourses](https://telugucourses.in). Project
overview, architecture and integration steps live in the repository root
[`README.md`](../README.md) and [`PLAN.md`](../PLAN.md).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm start
```

Demo accounts: `admin@telugucourses.in` / `admin123` and
`student@telugucourses.in` / `student123`.

The app runs on a seeded local store at `.data/db.json` until Supabase is
connected. Copy `.env.example` to `.env.local` when you start wiring the real
services.
