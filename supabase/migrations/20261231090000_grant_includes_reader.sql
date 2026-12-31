-- PREPARED, NOT APPLIED. Records whether a storefront order also included the Reader, so the learner home can show
-- "Continue Reading" to Package buyers only. Display only. Existing rows stay NULL (not known); no access changes.
begin;
set local lock_timeout = '5s';
alter table public.storefront_course_access_grants add column if not exists includes_reader boolean;
commit;
notify pgrst, 'reload schema';
-- Rollback: alter table public.storefront_course_access_grants drop column if exists includes_reader;
