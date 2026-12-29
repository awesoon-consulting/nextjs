#!/bin/bash
# Applies every migration in one transaction and records it. All or nothing; a second run stops at once.
# DATABASE_URL_SESSION=... ./apply.sh    (the session connection, not the transaction pooler)
# Never use "supabase db push": that ledger belongs to the games.
set -euo pipefail; cd "$(dirname "$0")/../migrations"
args=()
for f in *_team_*.sql; do args+=(-f "$f" -c "insert into team_private.migration (version, sha256) values ('${f%%_*}', '$(shasum -a 256 "$f" | cut -d' ' -f1)')"); done
psql "${DATABASE_URL_SESSION:?}" -X -q -v ON_ERROR_STOP=1 --single-transaction -c "set local lock_timeout = '3s'" "${args[@]}"
psql "$DATABASE_URL_SESSION" -X -At -c "select count(*) || ' migrations recorded' from team_private.migration"
