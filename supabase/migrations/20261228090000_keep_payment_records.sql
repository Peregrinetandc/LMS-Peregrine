-- Lets a learner delete their account while payment rows stay for tax records.
-- Before this, deleting a learner also deletes their payment rows (ON DELETE CASCADE).
-- Take a fresh backup first and check the live constraint names. Safe to run twice.
begin;
alter table public.course_payments alter column user_id drop not null;
alter table public.course_payments drop constraint if exists course_payments_user_id_fkey;
alter table public.course_payments add constraint course_payments_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;
alter table public.bundle_orders alter column user_id drop not null;
alter table public.bundle_orders drop constraint if exists bundle_orders_user_id_fkey;
alter table public.bundle_orders add constraint bundle_orders_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;
commit;
