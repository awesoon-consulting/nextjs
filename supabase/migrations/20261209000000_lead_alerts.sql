begin;

alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads add constraint leads_status_check check (status in ('new', 'called', 'booked', 'not_fit'));

-- The assistant chat a visitor chose to send with the form.
alter table public.leads add column if not exists brief jsonb;

revoke all on table public.leads from public, anon, authenticated;
revoke all on sequence public.leads_id_seq from public, anon, authenticated;

create table if not exists public.lead_followup (
  lead_id integer primary key references public.leads(id) on delete cascade,
  created_at timestamptz not null default now(),
  status_changed_at timestamptz,
  alert_sent_at timestamptz,
  alert_attempts integer not null default 0,
  alert_error text,
  alert_held boolean not null default false,
  grouped_at timestamptz,
  reminder_sent_at timestamptz,
  due_today_sent_at timestamptz,
  snoozed_until timestamptz,
  snooze_count integer not null default 0,
  holding_note_sent_at timestamptz,
  tried_note_sent_at timestamptz
);
create index if not exists lead_followup_unsent_idx on public.lead_followup (lead_id) where alert_sent_at is null;

-- One row per used action link: the single-use guard and the tap log in one place.
create table if not exists public.lead_action_uses (
  nonce text primary key,
  lead_id integer references public.leads(id) on delete cascade,
  action text not null check (action in ('called', 'booked', 'not_fit', 'snooze', 'note_holding', 'note_tried', 'away_on', 'away_off')),
  used_at timestamptz not null default now()
);
create index if not exists lead_action_uses_lead_idx on public.lead_action_uses (lead_id);

-- Every email sent or refused, plus rate-limit hits and unsaved leads. No names or addresses: ids and error text only.
create table if not exists public.lead_events (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  day date not null default (now() at time zone 'America/Vancouver')::date,
  kind text not null,
  lead_id integer references public.leads(id) on delete set null,
  ref text,
  ok boolean not null,
  detail text
);
create index if not exists lead_events_day_kind_idx on public.lead_events (day, kind);
create index if not exists lead_events_created_idx on public.lead_events (created_at);

create table if not exists public.lead_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_rate_limit (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);

insert into public.lead_followup (lead_id, created_at, alert_sent_at)
select id, created_at, created_at from public.leads
on conflict (lead_id) do nothing;

alter table public.lead_followup enable row level security;
alter table public.lead_action_uses enable row level security;
alter table public.lead_events enable row level security;
alter table public.lead_settings enable row level security;
alter table public.lead_rate_limit enable row level security;

revoke all on table public.lead_followup, public.lead_action_uses, public.lead_events, public.lead_settings, public.lead_rate_limit
  from public, anon, authenticated;
revoke all on sequence public.lead_events_id_seq from public, anon, authenticated;

commit;
