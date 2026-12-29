create table team_mail.event (                        -- everything Resend tells us, once
  id uuid primary key default gen_random_uuid(),
  key text not null unique,                           -- 'received:<email id>' or 'svix:<id>'
  kind text not null,
  provider_id text not null,
  payload jsonb not null default '{}',
  state text not null default 'waiting' check (state in ('waiting', 'working', 'done')),
  attempts integer not null default 0,
  next_try_at timestamptz not null default now(),
  last_error text,
  created_at timestamptz not null default now(), done_at timestamptz
);
create index event_due_idx on team_mail.event (next_try_at) where state <> 'done';
create table team_mail.original (                     -- the untouched .eml; everything else can be rebuilt from it
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references team_mail.event (id),
  storage_key text not null unique, sha256 text not null, bytes bigint not null check (bytes > 0)
);
create table team_mail.message (                      -- content, once, however many inboxes got it
  id uuid primary key default gen_random_uuid(),
  direction text not null check (direction in ('in', 'out')),
  original_id uuid unique references team_mail.original (id),
  rfc_message_id text, in_reply_to text, reference_ids text[] not null default '{}',
  from_address text not null, from_name text,
  to_addresses text[] not null default '{}', cc_addresses text[] not null default '{}', bcc_addresses text[] not null default '{}',
  subject text not null default '', body_text text not null default '',
  sender_check jsonb not null default '{}',           -- SPF, DKIM and DMARC results
  reply_to text[] not null default '{}',
  html_key text unique,                               -- the designed version, uncleaned, in the team-mail bucket; it is cleaned each time it is shown
  created_at timestamptz not null default now(),
  search tsvector generated always as (to_tsvector('simple', left(subject, 1000) || ' ' || left(body_text, 60000))) stored,
  check (direction = 'out' or original_id is not null)
);
create index message_rfc_idx on team_mail.message (rfc_message_id);
create index message_search_idx on team_mail.message using gin (search);
create table team_mail.thread (
  id uuid primary key default gen_random_uuid(),
  mailbox_id uuid not null references team.mailbox (id),
  subject text not null default '',
  continued_from uuid references team_mail.thread (id),  -- the old inbox's conversation, after a handover
  last_message_at timestamptz not null default now(),
  unique (id, mailbox_id)
);
create index thread_list_idx on team_mail.thread (mailbox_id, last_message_at desc);
create table team_mail.delivery (                     -- one message in one place. No mailbox means Unclaimed.
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references team_mail.message (id),
  address text not null,
  mailbox_id uuid, thread_id uuid,
  folder text not null default 'inbox' check (folder in ('inbox', 'archive', 'spam', 'sent')),
  created_at timestamptz not null default now(),
  unique (message_id, address),
  foreign key (thread_id, mailbox_id) references team_mail.thread (id, mailbox_id),
  check ((mailbox_id is null) = (thread_id is null))
);
create index delivery_thread_idx on team_mail.delivery (thread_id);
create index delivery_mailbox_idx on team_mail.delivery (mailbox_id, folder, created_at desc);
create index delivery_unclaimed_idx on team_mail.delivery (created_at) where mailbox_id is null;
create table team_mail.seen (
  message_id uuid not null references team_mail.message (id), person_id uuid not null references team.person (id),
  seen_at timestamptz not null default now(), primary key (message_id, person_id)
);
create table team_mail.blocked_sender (
  mailbox_id uuid not null references team.mailbox (id), address text not null check (address = lower(address)),
  blocked_by uuid not null references team.person (id), created_at timestamptz not null default now(),
  primary key (mailbox_id, address)
);
create table team_mail.draft (
  id uuid primary key default gen_random_uuid(),
  mailbox_id uuid not null references team.mailbox (id),   -- the address it will go out from
  author_id uuid not null references team.person (id),
  reply_to_id uuid references team_mail.message (id),
  to_addresses text[] not null default '{}', cc_addresses text[] not null default '{}', bcc_addresses text[] not null default '{}',
  subject text not null default '', body_text text not null default '',
  version integer not null default 1,
  last_save uuid,                                     -- so a save whose answer got lost can be repeated
  updated_at timestamptz not null default now()
);
create index draft_author_idx on team_mail.draft (author_id, updated_at desc);
create table team_mail.attachment (
  id uuid primary key default gen_random_uuid(),      -- also the storage key
  message_id uuid references team_mail.message (id),
  draft_id uuid references team_mail.draft (id) on delete cascade,
  name text not null, mime text not null, bytes bigint not null check (bytes >= 0), sha256 text,
  inline boolean not null default false,              -- a picture placed inside the design
  status text not null default 'pending' check (status in ('pending', 'ready', 'rejected')),
  check (num_nonnulls(message_id, draft_id) = 1)
);
create index attachment_message_idx on team_mail.attachment (message_id);
create index attachment_draft_idx on team_mail.attachment (draft_id);
create table team_mail.outbox (
  message_id uuid primary key references team_mail.message (id),
  mailbox_id uuid not null references team.mailbox (id),
  sent_by uuid not null references team.person (id),
  request_id uuid not null unique,                    -- also Resend's idempotency key
  recipients integer not null check (recipients > 0),
  state text not null default 'queued' check (state in
    ('queued', 'sending', 'sent', 'delivered', 'bounced', 'complained', 'failed', 'unknown', 'cancelled')),
  attempts integer not null default 0,
  first_try_at timestamptz, next_try_at timestamptz not null default now(),
  provider_id text unique, last_error text,
  created_at timestamptz not null default now()
);
create index outbox_due_idx on team_mail.outbox (next_try_at) where state in ('queued', 'sending');
create index outbox_count_idx on team_mail.outbox (created_at, sent_by);

create table team.notice_setting (                    -- what each person wants by email; class S ignores this
  person_id uuid primary key references team.person (id),
  new_mail text not null default 'now' check (new_mail in ('now', 'daily', 'never')),
  tasks boolean not null default true,                -- tasks and leads
  hours boolean not null default true,
  owner_morning boolean not null default true
);
create table team.notice (                            -- the notification outbox. The kinds are listed in notifications.md.
  id uuid primary key default gen_random_uuid(),      -- also Resend's idempotency key
  person_id uuid not null references team.person (id),
  kind text not null,
  class text not null check (class in ('S', 'W', 'O')),
  dedupe_key text not null unique,
  items text[] not null default '{}',                 -- ids only. A sign-in code is never stored.
  state text not null default 'queued' check (state in ('queued', 'sending', 'sent', 'bounced', 'failed', 'unknown', 'cancelled')),
  attempts integer not null default 0,
  send_after timestamptz not null default now(),
  first_try_at timestamptz, used_at timestamptz,
  provider_id text unique, last_error text,
  created_at timestamptz not null default now()
);
create index notice_due_idx on team.notice (class, send_after) where state in ('queued', 'sending');
create index notice_person_idx on team.notice (person_id, kind, created_at desc);
