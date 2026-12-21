-- Run once in the Supabase SQL editor if your project was set up with the
-- older, public version of schema.sql. Safe to run again.
-- It does not delete any photos or history.

begin;

-- 1. Stop public links from working.
update storage.buckets set public = false where id = 'conversions';

-- 2. Stop anyone but the owner from listing or opening files.
drop policy if exists "Public can view conversion images" on storage.objects;

-- 3. The app no longer stores public links with each conversion.
alter table public.conversions alter column original_url drop not null;
alter table public.conversions alter column processed_url drop not null;

commit;

-- Check the result: bucket_is_public must be false, and every policy listed for
-- the conversions bucket should mention auth.uid().
select
  (select public from storage.buckets where id = 'conversions') as bucket_is_public,
  policyname,
  cmd,
  coalesce(qual, with_check) as rule
from pg_policies
where schemaname = 'storage' and tablename = 'objects';
