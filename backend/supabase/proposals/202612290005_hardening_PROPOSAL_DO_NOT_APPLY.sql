-- PROPOSAL ONLY. Do not place in supabase/migrations and do not apply.
-- That path auto-applies to the live project on push. Rehearse first on a
-- disposable synthetic project, pass the 35 isolation cases both directions,
-- verify backup and restore, then review again before any production use.
-- Purpose: close audit gaps from migrations 001-004 without widening access.
begin;
-- 1. Unique private storage path and traversal rejection.
-- create unique index if not exists ub_resources_storage_path_key
--   on public.ub_resources (storage_path) where storage_path is not null;
-- alter table public.ub_resources add constraint ub_resources_storage_path_safe
--   check (storage_path is null or (storage_path !~ '(^|/)\.\.(/|$)' and storage_path !~ '^/'));
-- 2. Eligibility-aware shares-university helper (replace body after review).
-- 3. Column-level update grants so tenant, author and created_at cannot move.
-- 4. Role-conditional year checks on membership requests.
-- 5. Audit coverage for resource, storage and operator actions with actor.
-- Each item stays commented until disposable rehearsal evidence exists.
rollback;
