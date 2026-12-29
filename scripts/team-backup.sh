#!/usr/bin/env bash
# Nightly copy of the private team area, kept outside Supabase: its three schemas and every stored file.
#   scripts/team-backup.sh          takes a copy
#   scripts/team-backup.sh prove    restores the newest copy into a throwaway database and compares it with its own list
# It only reads. Copies hold private mail and hours, so they stay on this Mac's encrypted disk, readable by this user only.
set -euo pipefail
export PATH="/opt/homebrew/opt/libpq/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
main=$(cd "$(dirname "$0")/.." && cd "$(git rev-parse --git-common-dir)/.." && pwd)
env=${TEAM_BACKUP_ENV:-$main/.env.local}
to=${TEAM_BACKUP_DIR:-$HOME/code/_work/awesoon-team/backups/nightly}
key() { sed -n "s/^$1=//p" "$env" | tail -1 | sed "s/^[\"']//;s/[\"']$//"; }
umask 077
mkdir -p "$to/files"
counts="select table_schema||'.'||table_name||' '||(xpath('/row/n/text()', query_to_xml(format('select count(*) as n from %I.%I', table_schema, table_name), true, true, '')))[1]::text
  from information_schema.tables where table_schema in ('team','team_mail','team_private') and table_type = 'BASE TABLE' and table_name <> 'rate_limit' order by 1"

if [ "${1:-}" = prove ]; then
  dump=$(ls -t "$to"/*.dump | head -1)
  [ -n "$(find "$dump" -mmin -1560)" ] || { echo "the newest copy, $(basename "$dump"), is more than 26 hours old" >&2; exit 1; }
  c=team-backup-proof
  docker rm -f "$c" >/dev/null 2>&1 || true
  trap 'docker rm -f "$c" >/dev/null 2>&1' EXIT
  docker run -d --name "$c" --network none -e POSTGRES_PASSWORD=x postgres:17 >/dev/null
  until docker exec "$c" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; do sleep .5; done
  # The people list of the games and the leads are not in this copy, so only the links to them are missing after a restore.
  docker exec "$c" psql -U postgres -qc 'create role team_app' -c 'create role team_worker'
  docker exec -i "$c" pg_restore -U postgres -d postgres --no-owner --no-acl < "$dump" 2> "$to/prove.log" || true
  if grep 'error:' "$to/prove.log" | grep -vE 'schema "auth" does not exist|relation "(auth\.users|public\.leads)" does not exist|errors ignored'; then echo "restore had other errors, see $to/prove.log" >&2; exit 1; fi
  diff <(docker exec "$c" psql -U postgres -qAtc "$counts") "${dump%.dump}.counts" || { echo "the restored copy does not match" >&2; exit 1; }
  n=0
  while read -r path sha; do
    [ -e "$to/files/$path" ] || { echo "missing file $path" >&2; exit 1; }
    [ "$sha" = - ] || [ "$(shasum -a 256 "$to/files/$path" | cut -d' ' -f1)" = "$sha" ] || { echo "changed file $path" >&2; exit 1; }
    n=$((n + 1))
  done < "${dump%.dump}.files"
  echo "Restored $(basename "$dump"): every table has the same count, $n files present and unchanged."
  exit 0
fi

failed() { echo "$(date '+%F %T') FAILED" >&2; osascript -e 'display notification "The nightly copy of the Awesoon team area failed. Open a Claude session and ask about it." with title "Awesoon backup"' >/dev/null 2>&1 || true; }
trap failed ERR
db=$(key DATABASE_URL_SESSION)
name="$to/team-$(date +%Y%m%d-%H%M)"
pg_dump "$db" -Fc --no-owner -n team -n team_mail -n team_private -f "$name.part"
psql "$db" -X -qAtc "$counts" > "$name.counts"
psql "$db" -X -qAt -F ' ' -c "select 'team-files/' || id, coalesce(sha256, '-') from team.file where status = 'ready'
  union all select 'team-mail/' || storage_key, sha256 from team_mail.original
  union all select 'team-mail/' || html_key, '-' from team_mail.message where html_key is not null
  union all select 'team-mail/file/' || id, coalesce(sha256, '-') from team_mail.attachment where status = 'ready' and message_id is not null" > "$name.files"
# The database copy counts even when one stored file is missing.
mv "$name.part" "$name.dump"
new=0 bad=0
while read -r path sha; do
  [ -e "$to/files/$path" ] && continue
  mkdir -p "$to/files/$(dirname "$path")"
  : > "$to/files/$path.part"   # an empty file is a file too
  if printf 'header = "Authorization: Bearer %s"\nheader = "apikey: %s"\n' "$(key SUPABASE_SECRET_KEY)" "$(key SUPABASE_SECRET_KEY)" |
    curl -sf -m 300 -K - -o "$to/files/$path.part" "$(key SUPABASE_URL)/storage/v1/object/authenticated/$path" &&
    { [ "$sha" = - ] || [ "$(shasum -a 256 "$to/files/$path.part" | cut -d' ' -f1)" = "$sha" ]; }; then
    mv "$to/files/$path.part" "$to/files/$path"
    new=$((new + 1))
  else
    echo "could not copy $path" >&2
    rm -f "$to/files/$path.part"
    bad=$((bad + 1))
  fi
done < "$name.files"
# Thirty nights of the database. Files are never deleted here.
ls -t "$to"/*.dump | tail -n +31 | while read -r old; do rm -f "$old" "${old%.dump}.counts" "${old%.dump}.files"; done
echo "$(date '+%F %T') $(basename "$name.dump") $(du -h "$name.dump" | cut -f1), $(wc -l < "$name.files" | tr -d ' ') files, $new new"
[ "$bad" = 0 ]
