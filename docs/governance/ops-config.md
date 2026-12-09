> **Retired 2026-12-09.** The autonomous agent pipeline that used this file no longer runs: nothing schedules it, and no agent should read it as instructions or follow it. Kept for history only.

# Ops Config — Awesoon

> Single source of truth for all agent behaviour. Edit one line here to
> change throughput system-wide.

## Operating mode
Mode: Normal

## Throughput
Max tasks per run: 4
Executor slots: 12
Reports per day: 3 (morning, midday, evening)

## Schedule
Management: PM 8:55am | VP Marketing 9am | VP Engineering 9am Mondays
Executors: 8am 10am 11am 12pm 2pm 3pm 4pm 6pm 7pm 8pm 10pm 11pm
Reports: Morning 7am | Midday 1pm | Evening 9pm
Optimiser: 6:30am daily
CEO Intelligence: 6am daily
PR Reviewer: 10:30am 2:30pm 6:30pm 10:30pm
Brand Enforcer: 5pm daily
HR: Fridays 6am
CPO: Saturdays 6:30am

## PR merge policy
Auto-merge: Off — PRs require one APPROVE verdict from pr-reviewer before merging

## Scaling table
| Stage      | Max tasks/run | Executor slots |
|------------|---------------|----------------|
| MVP        | 2             | 6              |
| Growth     | 4             | 12             |
| Scale      | 6             | 18             |
