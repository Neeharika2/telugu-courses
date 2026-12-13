-- Streaks and badges for the DSA sheet.
--
-- study_activity: one row per learner per day they studied (a problem marked
-- done). The streak is derived from these days, so it survives un-ticking a
-- problem. Days are stored in the site's time zone (Asia/Kolkata, see
-- src/lib/streak.ts) so "today" is the same for everyone.
--
-- user_badges: badges a learner has earned. The catalogue lives in
-- src/lib/badges.ts; once a badge is earned it is never taken away.

create table study_activity (
  user_id text not null references users (id) on delete cascade,
  day     date not null,
  -- Problems marked done that day. Kept for analytics; the streak only needs
  -- the day itself.
  solved  integer not null default 0,
  primary key (user_id, day)
);
create index study_activity_user_day_idx on study_activity (user_id, day desc);

create table user_badges (
  user_id   text not null references users (id) on delete cascade,
  badge_id  text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);
create index user_badges_user_idx on user_badges (user_id, earned_at desc);

-- Existing ticks become activity on the day they were ticked, so current
-- learners keep their history when the feature ships.
insert into study_activity (user_id, day, solved)
select user_id, (updated_at at time zone 'Asia/Kolkata')::date, count(*)
from sheet_progress
where done
group by 1, 2
on conflict (user_id, day) do nothing;

alter table study_activity enable row level security;
alter table user_badges enable row level security;
