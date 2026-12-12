-- DSA sheet: phases (steps) -> topics -> problems.
-- Topics and problems each have optional notes (Markdown with visual blocks,
-- shown on their own page) and an optional video kept in the private R2
-- bucket under sheet/<item id>/.

create table sheet_steps (
  id        text primary key,
  slug      text not null unique,
  title     text not null,
  subtitle  text not null default '',
  position  integer not null default 0
);

create table sheet_topics (
  id                 text primary key,
  step_id            text not null references sheet_steps (id) on delete cascade,
  slug               text not null unique,
  title              text not null,
  -- One line on what the topic teaches; shown on the sheet.
  summary            text not null default '',
  -- 3 = must know, 2 = important, 1 = good to know.
  priority           smallint not null default 2 check (priority between 1 and 3),
  position           integer not null default 0,
  notes              text not null default '',
  notes_updated_at   timestamptz,
  video_key          text unique,
  video_name         text,
  video_type         text,
  video_size         bigint,
  video_duration_sec integer not null default 0,
  video_uploaded_at  timestamptz
);
create index sheet_topics_step_idx on sheet_topics (step_id, position);

create table sheet_problems (
  id                 text primary key,
  topic_id           text not null references sheet_topics (id) on delete cascade,
  slug               text not null,
  title              text not null,
  -- What the problem practises, e.g. "accumulator pattern".
  practises          text not null default '',
  -- Where it comes from: "LC 412", "GFG", "Classic", "Quiz"...
  source             text not null default '',
  priority           smallint not null default 2 check (priority between 1 and 3),
  practice_url       text not null default '',
  position           integer not null default 0,
  notes              text not null default '',
  notes_updated_at   timestamptz,
  video_key          text unique,
  video_name         text,
  video_type         text,
  video_size         bigint,
  video_duration_sec integer not null default 0,
  video_uploaded_at  timestamptz,
  unique (topic_id, slug)
);
create index sheet_problems_topic_idx on sheet_problems (topic_id, position);

-- A learner's ticks on the sheet.
create table sheet_progress (
  user_id    text not null references users (id) on delete cascade,
  problem_id text not null references sheet_problems (id) on delete cascade,
  done       boolean not null default false,
  revise     boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);
create index sheet_progress_problem_idx on sheet_progress (problem_id);

alter table sheet_steps    enable row level security;
alter table sheet_topics   enable row level security;
alter table sheet_problems enable row level security;
alter table sheet_progress enable row level security;
