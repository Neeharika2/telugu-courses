-- Optional written notes for a lesson (Markdown), shown under the video.
alter table lessons add column notes text not null default '';

-- Optional files for a lesson (PDF notes, slides, code...), kept in the
-- private R2 bucket next to the lesson's video.
create table lesson_attachments (
  id           text primary key,
  lesson_id    text not null references lessons(id) on delete cascade,
  key          text not null unique,
  name         text not null,
  content_type text not null,
  size_bytes   bigint not null,
  position     integer not null default 0,
  created_at   timestamptz not null default now()
);
create index lesson_attachments_lesson_idx on lesson_attachments (lesson_id, position);

alter table lesson_attachments enable row level security;
