-- TeluguCourses schema (Supabase Postgres).
--
-- Apply with `npm run db:migrate`, or paste into the Supabase SQL editor.
--
-- The app connects to Postgres directly from the server with DATABASE_URL.
-- It does not use Supabase's REST API or client keys, so row-level security
-- is switched on for every table with no policies: the public anon and
-- authenticated API roles can read and write nothing.

create table users (
  id            text primary key,
  name          text not null,
  email         text not null,
  password_hash text not null,
  role          text not null default 'student' check (role in ('student', 'admin')),
  created_at    timestamptz not null default now()
);
create unique index users_email_key on users (lower(email));
create index users_role_idx on users (role);

create table sessions (
  id         text primary key,
  user_id    text not null references users (id) on delete cascade,
  expires_at timestamptz not null
);
create index sessions_user_idx on sessions (user_id);
create index sessions_expires_idx on sessions (expires_at);

create table courses (
  id              text primary key,
  slug            text not null unique,
  title           text not null,
  subtitle        text not null default '',
  description     text not null default '',
  category        text not null default 'General',
  level           text not null default 'Beginner'
                    check (level in ('Beginner', 'Intermediate', 'Advanced')),
  language        text not null default 'Telugu',
  -- Kept for paid checkout later. Enrolment is free while BILLING_ENABLED is off.
  price_inr       integer not null default 0 check (price_inr >= 0),
  status          text not null default 'draft'
                    check (status in ('draft', 'published', 'archived')),
  instructor_name text not null default '',
  instructor_bio  text not null default '',
  outcomes        text[] not null default '{}',
  requirements    text[] not null default '{}',
  accent          text not null default 'teal',
  created_by      text references users (id) on delete set null,
  created_at      timestamptz not null default now(),
  published_at    timestamptz
);
create index courses_status_idx on courses (status);

-- Modules of a course.
create table sections (
  id        text primary key,
  course_id text not null references courses (id) on delete cascade,
  title     text not null,
  position  integer not null default 0
);
create index sections_course_idx on sections (course_id, position);

create table lessons (
  id                text primary key,
  course_id         text not null references courses (id) on delete cascade,
  section_id        text not null references sections (id) on delete cascade,
  title             text not null,
  description       text not null default '',
  duration_sec      integer not null default 0,
  position          integer not null default 0,
  is_preview        boolean not null default false,
  -- Uploaded video, stored privately (see src/lib/storage.ts). Null until uploaded.
  video_key         text unique,
  video_name        text,
  video_type        text,
  video_size        bigint,
  video_uploaded_at timestamptz
);
create index lessons_course_idx on lessons (course_id);
create index lessons_section_idx on lessons (section_id, position);

create table enrollments (
  id         text primary key,
  user_id    text not null references users (id) on delete cascade,
  course_id  text not null references courses (id) on delete cascade,
  -- 'free' for now; 'razorpay' etc. once paid checkout exists.
  source     text not null default 'free',
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create index enrollments_course_idx on enrollments (course_id);

create table progress (
  id           text primary key,
  user_id      text not null references users (id) on delete cascade,
  course_id    text not null references courses (id) on delete cascade,
  lesson_id    text not null references lessons (id) on delete cascade,
  position_sec integer not null default 0,
  completed    boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index progress_user_course_idx on progress (user_id, course_id);
create index progress_lesson_idx on progress (lesson_id);

create table leads (
  id              text primary key,
  name            text not null,
  email           text not null default '',
  phone           text not null default '',
  source          text not null default 'Website',
  stage           text not null default 'new'
                    check (stage in ('new', 'contacted', 'interested', 'payment_pending', 'converted')),
  course_interest text not null default '',
  note            text not null default '',
  next_follow_up  timestamptz,
  created_at      timestamptz not null default now()
);

alter table users       enable row level security;
alter table sessions    enable row level security;
alter table courses     enable row level security;
alter table sections    enable row level security;
alter table lessons     enable row level security;
alter table enrollments enable row level security;
alter table progress    enable row level security;
alter table leads       enable row level security;
