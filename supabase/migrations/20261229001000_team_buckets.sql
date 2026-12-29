-- Two private buckets and no storage policies, so only the server's secret key can touch a file.
insert into storage.buckets (id, name, public, file_size_limit) values
  ('team-files', 'team-files', false, 26214400),   -- 25 MB
  ('team-mail', 'team-mail', false, 52428800);     -- originals, up to Resend's 40 MB
