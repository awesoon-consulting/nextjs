create table team.project (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 160),  -- owners and members only
  outside_name text,                                  -- the only project name a subcontractor can see
  status text not null default 'active' check (status in ('planned', 'active', 'paused', 'done', 'archived')),
  due_on date,
  created_at timestamptz not null default now()
);
create table team.project_private (
  project_id uuid primary key references team.project (id),
  client_name text, contact_name text, contact_email text, contact_phone text,
  budget_cents bigint check (budget_cents >= 0),
  currency text not null default 'CAD' check (currency ~ '^[A-Z]{3}$'),
  notes text
);
create table team.project_member (
  project_id uuid not null references team.project (id),
  person_id uuid not null references team.person (id),
  primary key (project_id, person_id)
);
create index project_member_person_idx on team.project_member (person_id);

create table team.task (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references team.project (id),
  title text not null check (length(btrim(title)) between 1 and 200),
  body text,
  status text not null default 'todo' check (status in ('todo', 'doing', 'review', 'client', 'done', 'cancelled')),
  assignee_id uuid references team.person (id),
  contact_id uuid references team.person (id),        -- the one staff name a subcontractor sees
  due_on date,
  version integer not null default 1,
  created_by uuid not null references team.person (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, project_id)
);
create index task_assignee_idx on team.task (assignee_id, status, due_on);
create index task_contact_idx on team.task (contact_id);
create index task_project_idx on team.task (project_id, status);
create table team.task_step (                         -- the checklist
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references team.task (id),
  title text not null check (length(btrim(title)) between 1 and 200),
  note text,
  position integer not null default 0,
  done_at timestamptz, done_by uuid references team.person (id)
);
create index task_step_task_idx on team.task_step (task_id, position);

create table team.file (
  id uuid primary key default gen_random_uuid(),      -- also the storage key
  project_id uuid not null references team.project (id),
  task_id uuid,
  name text not null check (length(name) between 1 and 255),
  mime text not null,
  bytes bigint not null check (bytes between 1 and 26214400),   -- 25 MB
  sha256 text,
  status text not null default 'pending' check (status in ('pending', 'ready', 'rejected')),
  uploaded_by uuid not null references team.person (id),
  created_at timestamptz not null default now(),
  hidden_at timestamptz,
  unique (id, task_id),
  foreign key (task_id, project_id) references team.task (id, project_id)
);
create index file_project_idx on team.file (project_id, created_at desc);
create index file_task_idx on team.file (task_id);

create table team.task_message (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references team.task (id),
  author_id uuid not null references team.person (id),
  request_id uuid not null,
  body text not null check (length(btrim(body)) between 1 and 5000),
  file_id uuid,
  created_at timestamptz not null default now(),
  unique (author_id, request_id),                     -- a double tap posts once
  foreign key (file_id, task_id) references team.file (id, task_id)
);
create index task_message_task_idx on team.task_message (task_id, created_at);
create table team.task_seen (
  task_id uuid not null references team.task (id), person_id uuid not null references team.person (id),
  seen_at timestamptz not null default now(), primary key (task_id, person_id)
);

create table team.timesheet (                         -- one person, one week
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references team.person (id),
  week_start date not null check (extract(isodow from week_start) = 1),
  status text not null default 'draft' check (status in ('draft', 'submitted', 'approved', 'questioned')),
  version integer not null default 0,
  last_request_id uuid,
  submitted_at timestamptz,
  decided_by uuid references team.person (id), decided_at timestamptz,
  question text,
  unique (person_id, week_start),
  check (status not in ('approved', 'questioned') or (decided_by is not null and decided_at is not null))
);
create index timesheet_waiting_idx on team.timesheet (week_start) where status = 'submitted';
create table team.time_entry (
  id uuid primary key default gen_random_uuid(),
  timesheet_id uuid not null references team.timesheet (id),
  project_id uuid not null references team.project (id),
  task_id uuid,
  work_date date not null,
  minutes integer not null check (minutes between 1 and 1440),
  unique nulls not distinct (timesheet_id, project_id, task_id, work_date),  -- hours cannot double
  foreign key (task_id, project_id) references team.task (id, project_id)
);
create index time_entry_project_idx on team.time_entry (project_id, work_date);

create table team.lead_assignment (
  lead_id integer primary key references public.leads (id) on delete cascade,
  person_id uuid not null references team.person (id),
  assigned_at timestamptz not null default now()
);
create index lead_assignment_person_idx on team.lead_assignment (person_id);

create table team.mailbox (
  id uuid primary key default gen_random_uuid(),
  address text not null unique check (address ~ '^[a-z0-9]([a-z0-9]|[.-](?=[a-z0-9])){1,39}@awesoontechnologies\.com$'),
  kind text not null check (kind in ('personal', 'shared')),
  holder_id uuid unique references team.person (id),  -- null once handed over
  status text not null default 'reserved' check (status in ('reserved', 'active', 'paused', 'archived')),
  created_at timestamptz not null default now(),
  check (kind = 'personal' or holder_id is null)
);
create table team.mailbox_access (
  mailbox_id uuid not null references team.mailbox (id),
  person_id uuid not null references team.person (id),
  can_send boolean not null default false,
  granted_by uuid references team.person (id),
  granted_at timestamptz not null default now(),
  why text not null check (why in ('holder', 'shared', 'handover')),
  primary key (mailbox_id, person_id)
);
create index mailbox_access_person_idx on team.mailbox_access (person_id);

create table team.invite (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null unique references team.person (id),
  token_hash bytea not null unique check (length(token_hash) = 32),
  expires_at timestamptz not null default now() + interval '7 days',
  sent_count integer not null default 1,
  invited_by uuid not null references team.person (id),
  created_at timestamptz not null default now(),
  accepted_at timestamptz, cancelled_at timestamptz,
  check (accepted_at is null or cancelled_at is null)
);
