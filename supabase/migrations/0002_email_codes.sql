-- One-time codes sent by email: confirming a new account's email address
-- ('signup') and resetting a forgotten password ('reset').
--
-- Only a hash of the code is stored. A 'signup' row carries the pending
-- account (name and password hash) in payload; the account is created only
-- once the code is confirmed.
create table email_codes (
  id         text primary key,
  email      text not null,
  purpose    text not null check (purpose in ('signup', 'reset')),
  code_hash  text not null,
  payload    jsonb,
  attempts   integer not null default 0,
  sends      integer not null default 1,
  sent_at    timestamptz not null default now(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index email_codes_email_idx on email_codes (lower(email), purpose, created_at);

alter table email_codes enable row level security;
