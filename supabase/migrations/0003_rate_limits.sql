-- Wrong-password attempts, used to pause sign-in for an email (or an IP
-- address) after too many failures. Rows older than a day are cleared.
create table login_failures (
  id         bigint generated always as identity primary key,
  email      text not null,
  ip         text,
  created_at timestamptz not null default now()
);
create index login_failures_email_idx on login_failures (email, created_at);
create index login_failures_ip_idx on login_failures (ip, created_at);

alter table login_failures enable row level security;

-- Where each email code was requested from, to cap codes per IP address.
alter table email_codes add column ip text;
create index email_codes_ip_idx on email_codes (ip, created_at);
