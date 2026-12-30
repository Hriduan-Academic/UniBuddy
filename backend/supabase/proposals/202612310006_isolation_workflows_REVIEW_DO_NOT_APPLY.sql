-- UniBuddy migration 006 REVIEW PROPOSAL (uni135, Block 6 increment 1)
-- DO NOT APPLY to any hosted project. Review pack only.
-- Rehearsed locally on disposable PostgreSQL with synthetic data:
-- 35/35 isolation cases PASS locally, hosted rerun still required.
-- Apply only to a founder-approved disposable QA project first, rerun all
-- 35 cases both directions with independent checker repeat, then decide.
-- Backend flags stay off. Status stays NO-GO.
-- UniBuddy migration 006 STAGED — isolation workflows and security hardening.
-- Status: rehearsed only on disposable local PostgreSQL with synthetic data
-- (30 Dec 2026). Do NOT apply to the hosted project until rerun on a
-- disposable hosted Supabase project with checker repeat. Backend website
-- flags stay OFF. Requires migrations 001-004.
-- Scope: membership/alumni review, account deletion, admin MFA step-up,
-- tenant-scoped private search/Buddy retrieval (flag-gated, default off),
-- upload quarantine with scan-gated promotion, client trust-field removal.
begin;

-- ---------- Feature flags (server-side, default off) ----------
create table if not exists public.ub_feature_flags (
  key text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.ub_feature_flags enable row level security;
revoke all on public.ub_feature_flags from public, anon, authenticated;
insert into public.ub_feature_flags(key, enabled) values
  ('ai_search', false), ('community', false), ('messaging', false)
on conflict (key) do nothing;

-- ---------- Membership access basis + revocation version ----------
alter table public.ub_memberships
  add column if not exists access_basis text not null default 'edu_email'
    check (access_basis in ('edu_email','manual_alumni')),
  add column if not exists access_version integer not null default 1,
  add column if not exists approved_by uuid;

-- Manual-alumni memberships are the only exception to edu-mail eligibility,
-- and only ever for the alumni role, set solely by the review RPC below.
create or replace function public.ub_is_member(p_university_id uuid)
returns boolean language sql stable security definer set search_path = pg_catalog, public, auth as $$
  select exists (
    select 1 from public.ub_memberships m
    where m.university_id = p_university_id and m.user_id = auth.uid() and m.status = 'active'
      and (public.ub_eligible_university(p_university_id)
           or (m.access_basis = 'manual_alumni' and m.role = 'alumni'
               and exists (select 1 from public.ub_universities u
                           where u.id = p_university_id and u.status = 'verified')))
  )
$$;

create or replace function public.ub_bump_access_version()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, auth as $$
begin
  if new.status is distinct from old.status or new.role is distinct from old.role
     or new.access_basis is distinct from old.access_basis then
    new.access_version := old.access_version + 1;
  end if;
  return new;
end $$;
revoke all on function public.ub_bump_access_version() from public, anon, authenticated;
drop trigger if exists ub_membership_access_version on public.ub_memberships;
create trigger ub_membership_access_version before update on public.ub_memberships
  for each row execute function public.ub_bump_access_version();

-- ---------- Authority scopes ----------
create table if not exists public.ub_authority_scopes (
  university_id uuid not null references public.ub_universities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  department_id uuid,
  scope text not null check (scope in ('membership_review','faculty_review','alumni_review','resource_review')),
  granted_by uuid,
  created_at timestamptz not null default now(),
  foreign key (university_id, department_id) references public.ub_departments(university_id, id)
);
create unique index if not exists ub_authority_scopes_key on public.ub_authority_scopes
  (university_id, user_id, scope, coalesce(department_id, '00000000-0000-0000-0000-000000000000'::uuid));
alter table public.ub_authority_scopes enable row level security;
revoke all on public.ub_authority_scopes from public, anon, authenticated;

create or replace function public.ub_has_authority(p_university_id uuid, p_scope text, p_department_id uuid default null)
returns boolean language sql stable security definer set search_path = pg_catalog, public, auth as $$
  select public.ub_is_member(p_university_id) and exists (
    select 1 from public.ub_authority_scopes s
    where s.university_id = p_university_id and s.user_id = auth.uid() and s.scope = p_scope
      and (s.department_id is null
           or (p_department_id is not null and s.department_id = p_department_id))
  )
$$;
revoke all on function public.ub_has_authority(uuid,text,uuid) from public, anon, authenticated;

create or replace function public.ub_audit(p_university_id uuid, p_subject uuid, p_event text)
returns void language sql security definer set search_path = pg_catalog, public, auth as $$
  insert into public.ub_security_audit(university_id, actor_id, subject_id, event_type)
  values (p_university_id, auth.uid(), p_subject, p_event)
$$;
revoke all on function public.ub_audit(uuid,uuid,text) from public, anon, authenticated;

-- ---------- Membership review (ROLE-03, ALUM-01) ----------
create or replace function public.ub_review_membership_request(p_request_id uuid, p_decision text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare r public.ub_membership_requests%rowtype; v_scope text;
begin
  if p_decision not in ('approved','rejected') then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_decision');
  end if;
  select * into r from public.ub_membership_requests where id = p_request_id for update;
  if not found then return jsonb_build_object('allowed', false, 'reason', 'not_found'); end if;
  if r.status <> 'pending' then return jsonb_build_object('allowed', false, 'reason', 'not_pending'); end if;
  if r.user_id = auth.uid() then
    perform public.ub_audit(r.university_id, r.user_id, 'membership_review:self_denied');
    return jsonb_build_object('allowed', false, 'reason', 'self_review_denied');
  end if;
  v_scope := case r.requested_role when 'faculty' then 'faculty_review'
                                  when 'alumni' then 'alumni_review'
                                  else 'membership_review' end;
  if not public.ub_has_authority(r.university_id, v_scope, r.department_id) then
    perform public.ub_audit(r.university_id, r.user_id, 'membership_review:unauthorized_denied');
    return jsonb_build_object('allowed', false, 'reason', 'authority_required');
  end if;
  update public.ub_membership_requests set status = p_decision where id = r.id;
  if p_decision = 'approved' then
    insert into public.ub_memberships(university_id, user_id, role, status, access_basis, approved_by)
    values (r.university_id, r.user_id, r.requested_role, 'active', 'edu_email', auth.uid())
    on conflict (university_id, user_id) do update
      set role = excluded.role, status = 'active', approved_by = excluded.approved_by;
  end if;
  perform public.ub_audit(r.university_id, r.user_id, 'membership_review:' || p_decision);
  return jsonb_build_object('allowed', true, 'decision', p_decision, 'role', r.requested_role);
end $$;
revoke all on function public.ub_review_membership_request(uuid,text) from public, anon;
grant execute on function public.ub_review_membership_request(uuid,text) to authenticated;

-- ---------- Manual alumni verification (ALUM-02) ----------
create table if not exists public.ub_alumni_verification_requests (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.ub_universities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  evidence_path text not null check (evidence_path like university_id::text || '/' || user_id::text || '/%'),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (university_id, user_id)
);
alter table public.ub_alumni_verification_requests enable row level security;
revoke all on public.ub_alumni_verification_requests from public, anon, authenticated;

create or replace function public.ub_submit_alumni_verification(p_university_id uuid, p_evidence_path text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare v_id uuid;
begin
  if auth.uid() is null then return jsonb_build_object('allowed', false, 'reason', 'auth_required'); end if;
  if not exists (select 1 from public.ub_universities u where u.id = p_university_id and u.status = 'verified') then
    return jsonb_build_object('allowed', false, 'reason', 'university_not_verified');
  end if;
  if exists (select 1 from public.ub_memberships m where m.user_id = auth.uid() and m.status = 'active'
             and m.university_id <> p_university_id) then
    return jsonb_build_object('allowed', false, 'reason', 'active_member_elsewhere');
  end if;
  if p_evidence_path !~ ('^' || p_university_id::text || '/' || auth.uid()::text || '/[A-Za-z0-9._-]+$')
     or p_evidence_path like '%..%' then
    return jsonb_build_object('allowed', false, 'reason', 'evidence_path_invalid');
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'ub-quarantine'
                 and o.name = p_evidence_path and o.owner = auth.uid()) then
    return jsonb_build_object('allowed', false, 'reason', 'evidence_object_missing');
  end if;
  if exists (select 1 from public.ub_alumni_verification_requests x
             where x.university_id = p_university_id and x.user_id = auth.uid() and x.status = 'approved') then
    return jsonb_build_object('allowed', false, 'reason', 'already_approved');
  end if;
  insert into public.ub_alumni_verification_requests(university_id, user_id, evidence_path)
  values (p_university_id, auth.uid(), p_evidence_path)
  on conflict (university_id, user_id) do update
    set evidence_path = excluded.evidence_path, status = 'pending'
  returning id into v_id;
  perform public.ub_audit(p_university_id, auth.uid(), 'alumni_manual:submitted');
  return jsonb_build_object('allowed', true, 'request_id', v_id, 'status', 'pending');
end $$;
revoke all on function public.ub_submit_alumni_verification(uuid,text) from public, anon;
grant execute on function public.ub_submit_alumni_verification(uuid,text) to authenticated;

-- Evidence path is visible only to an alumni reviewer of the same tenant.
create or replace function public.ub_alumni_evidence_path(p_request_id uuid)
returns text language plpgsql stable security definer set search_path = pg_catalog, public, auth as $$
declare r public.ub_alumni_verification_requests%rowtype;
begin
  select * into r from public.ub_alumni_verification_requests where id = p_request_id;
  if not found then return null; end if;
  if r.user_id = auth.uid() then return r.evidence_path; end if;
  if public.ub_has_authority(r.university_id, 'alumni_review', null) then return r.evidence_path; end if;
  return null;
end $$;
revoke all on function public.ub_alumni_evidence_path(uuid) from public, anon;
grant execute on function public.ub_alumni_evidence_path(uuid) to authenticated;

create or replace function public.ub_review_alumni_verification(p_request_id uuid, p_decision text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare r public.ub_alumni_verification_requests%rowtype;
begin
  if p_decision not in ('approved','rejected') then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_decision');
  end if;
  select * into r from public.ub_alumni_verification_requests where id = p_request_id for update;
  if not found then return jsonb_build_object('allowed', false, 'reason', 'not_found'); end if;
  if r.status <> 'pending' then return jsonb_build_object('allowed', false, 'reason', 'not_pending'); end if;
  if r.user_id = auth.uid() or not public.ub_has_authority(r.university_id, 'alumni_review', null) then
    perform public.ub_audit(r.university_id, r.user_id, 'alumni_manual:unauthorized_denied');
    return jsonb_build_object('allowed', false, 'reason', 'authority_required');
  end if;
  if p_decision = 'approved' and exists (select 1 from public.ub_memberships m
      where m.university_id = r.university_id and m.user_id = r.user_id and m.role <> 'alumni') then
    return jsonb_build_object('allowed', false, 'reason', 'existing_non_alumni_membership');
  end if;
  update public.ub_alumni_verification_requests set status = p_decision where id = r.id and status = 'pending';
  if p_decision = 'approved' then
    insert into public.ub_memberships(university_id, user_id, role, status, access_basis, approved_by)
    values (r.university_id, r.user_id, 'alumni', 'active', 'manual_alumni', auth.uid())
    on conflict (university_id, user_id) do update
      set role = 'alumni', status = 'active', access_basis = 'manual_alumni', approved_by = excluded.approved_by;
  end if;
  perform public.ub_audit(r.university_id, r.user_id, 'alumni_manual:' || p_decision);
  return jsonb_build_object('allowed', true, 'decision', p_decision);
end $$;
revoke all on function public.ub_review_alumni_verification(uuid,text) from public, anon;
grant execute on function public.ub_review_alumni_verification(uuid,text) to authenticated;

-- Hosted Supabase access tokens carry aal + amr[{method,timestamp}], not
-- auth_time (ID-token only). Freshness reads the latest amr timestamp,
-- falling back to auth_time for other issuers.
create or replace function public.ub_auth_freshness_seconds()
returns bigint language sql stable security definer set search_path = pg_catalog, public, auth as $$
  select coalesce(
    (select max((e ->> 'timestamp')::bigint)
       from jsonb_array_elements(coalesce(
         nullif(current_setting('request.jwt.claims', true), '')::jsonb -> 'amr', '[]'::jsonb)) e),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'auth_time')::bigint,
    0)
$$;
revoke all on function public.ub_auth_freshness_seconds() from public, anon, authenticated;

-- ---------- Admin MFA step-up (MFA-01, MFA-02) ----------
-- Requires AAL2 claim and authentication within 10 minutes, checked
-- server-side from JWT claims, never from client-supplied role fields.
create or replace function public.ub_admin_action(p_university_id uuid, p_action text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare v_claims jsonb := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb);
        v_auth_time bigint := public.ub_auth_freshness_seconds();
begin
  if p_action not in ('test_action','suspend_member','restore_member','review_resource','manage_authority') then
    return jsonb_build_object('allowed', false, 'reason', 'action_not_allowlisted');
  end if;
  if not exists (select 1 from public.ub_universities u where u.id = p_university_id) then
    return jsonb_build_object('allowed', false, 'reason', 'university_not_found');
  end if;
  if not public.ub_has_role(p_university_id, array['university_admin','moderator']) then
    perform public.ub_audit(p_university_id, auth.uid(), 'admin_action:role_denied');
    return jsonb_build_object('allowed', false, 'reason', 'admin_role_required');
  end if;
  if coalesce(v_claims ->> 'aal', 'aal1') <> 'aal2' then
    perform public.ub_audit(p_university_id, auth.uid(), 'admin_action:mfa_denied');
    return jsonb_build_object('allowed', false, 'reason', 'mfa_required');
  end if;
  if extract(epoch from now())::bigint - v_auth_time > 600 then
    perform public.ub_audit(p_university_id, auth.uid(), 'admin_action:step_up_denied');
    return jsonb_build_object('allowed', false, 'reason', 'recent_reauthentication_required');
  end if;
  perform public.ub_audit(p_university_id, auth.uid(), 'admin_action:allowed:' || p_action);
  return jsonb_build_object('allowed', true, 'action', p_action);
end $$;
revoke all on function public.ub_admin_action(uuid,text) from public, anon;
grant execute on function public.ub_admin_action(uuid,text) to authenticated;

-- ---------- Account deletion (DEL-01, DEL-02) ----------
create table if not exists public.ub_deletion_requests (
  user_id uuid primary key references auth.users(id) on delete cascade,
  requested_at timestamptz not null default now(),
  reauth_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','completed'))
);
alter table public.ub_deletion_requests enable row level security;
revoke all on public.ub_deletion_requests from public, anon, authenticated;

create table if not exists public.ub_deletion_retention_log (
  id bigint generated always as identity primary key,
  subject_hash text not null,
  subject_salt text not null,
  removed jsonb not null,
  retained jsonb not null,
  completed_at timestamptz not null default now()
);
alter table public.ub_deletion_retention_log enable row level security;
revoke all on public.ub_deletion_retention_log from public, anon, authenticated;

create or replace function public.ub_request_account_deletion()
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare v_claims jsonb := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb);
        v_auth_time bigint := public.ub_auth_freshness_seconds();
begin
  if auth.uid() is null then return jsonb_build_object('allowed', false, 'reason', 'auth_required'); end if;
  if extract(epoch from now())::bigint - v_auth_time > 300 then
    return jsonb_build_object('allowed', false, 'reason', 'reauthentication_required');
  end if;
  insert into public.ub_deletion_requests(user_id, reauth_at) values (auth.uid(), to_timestamp(v_auth_time))
  on conflict (user_id) do update set requested_at = now(), reauth_at = excluded.reauth_at, status = 'pending';
  return jsonb_build_object('allowed', true, 'status', 'pending');
end $$;
revoke all on function public.ub_request_account_deletion() from public, anon;
grant execute on function public.ub_request_account_deletion() to authenticated;

create or replace function public.ub_cancel_account_deletion()
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth as $$
begin
  delete from public.ub_deletion_requests where user_id = auth.uid() and status = 'pending';
  return jsonb_build_object('allowed', true, 'status', 'cancelled');
end $$;
revoke all on function public.ub_cancel_account_deletion() from public, anon;
grant execute on function public.ub_cancel_account_deletion() to authenticated;

-- Trusted-server only: no grant to authenticated. Processes tenant rows and
-- objects, anonymises audit, records retained items explicitly.
create or replace function public.ub_execute_account_deletion(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth, storage as $$
declare v_removed jsonb; v_retained jsonb; v_audit_anonymised integer; v_storage_actions jsonb; v_salt text := encode(extensions.gen_random_bytes(16), 'hex');
begin
  if not exists (select 1 from public.ub_deletion_requests d where d.user_id = p_user_id and d.status = 'pending'
                 and d.requested_at > now() - interval '7 days') then
    return jsonb_build_object('allowed', false, 'reason', 'no_pending_request_or_expired');
  end if;
  perform 1 from public.ub_deletion_requests d where d.user_id = p_user_id for update;
  select jsonb_build_object(
    'storage_objects', (select count(*) from storage.objects o where o.owner = p_user_id),
    'resources', (select count(*) from public.ub_resources r where r.owner_id = p_user_id),
    'posts', (select count(*) from public.ub_posts p where p.author_id = p_user_id),
    'profiles', (select count(*) from public.ub_profiles p where p.user_id = p_user_id),
    'memberships', (select count(*) from public.ub_memberships m where m.user_id = p_user_id)
  ) into v_removed;
  delete from public.ub_reports rp where rp.reporter_id = p_user_id
     or rp.profile_target = p_user_id
     or rp.post_target in (select id from public.ub_posts where author_id = p_user_id)
     or rp.comment_target in (select id from public.ub_comments where author_id = p_user_id)
     or rp.message_target in (select id from public.ub_messages where sender_id = p_user_id)
     or rp.event_target in (select id from public.ub_events where creator_id = p_user_id)
     or rp.resource_target in (select id from public.ub_resources where owner_id = p_user_id);
  -- Storage bytes must be erased through the Storage API by a trusted
  -- server; SQL metadata deletion alone orphans hosted files. The caller
  -- receives the exact object list and must confirm erasure.
  select coalesce(jsonb_agg(jsonb_build_object('bucket', bucket_id, 'path', name)), '[]'::jsonb)
    into v_storage_actions from storage.objects where owner = p_user_id;
  delete from storage.objects where owner = p_user_id;
  delete from public.ub_comments where author_id = p_user_id;
  delete from public.ub_messages where sender_id = p_user_id;
  delete from public.ub_reactions where user_id = p_user_id;
  delete from public.ub_event_rsvps where user_id = p_user_id;
  delete from public.ub_events where creator_id = p_user_id;
  delete from public.ub_conversation_members where user_id = p_user_id;
  delete from public.ub_conversations where created_by = p_user_id;
  delete from public.ub_resources where owner_id = p_user_id;
  delete from public.ub_posts where author_id = p_user_id;
  delete from public.ub_alumni_verification_requests where user_id = p_user_id;
  delete from public.ub_membership_requests where user_id = p_user_id;
  delete from public.ub_profiles where user_id = p_user_id;
  delete from public.ub_authority_scopes where user_id = p_user_id;
  delete from public.ub_memberships where user_id = p_user_id;
  update public.ub_security_audit set actor_id = null where actor_id = p_user_id;
  get diagnostics v_audit_anonymised = row_count;
  update public.ub_security_audit set subject_id = null where subject_id = p_user_id;
  v_retained := jsonb_build_object(
    'security_audit_rows_anonymised', v_audit_anonymised,
    'retention_reason', 'security audit retained without identifiers under documented retention policy');
  insert into public.ub_deletion_retention_log(subject_hash, subject_salt, removed, retained)
  values (encode(extensions.digest(v_salt || ':' || p_user_id::text, 'sha256'), 'hex'), v_salt, v_removed, v_retained);
  delete from public.ub_deletion_requests where user_id = p_user_id;
  delete from auth.users where id = p_user_id;
  return jsonb_build_object('allowed', true, 'removed', v_removed, 'retained', v_retained,
    'storage_objects_to_erase_via_api', v_storage_actions, 'revoke_sessions', true);
end $$;
revoke all on function public.ub_execute_account_deletion(uuid) from public, anon, authenticated;

-- ---------- Private search / Buddy retrieval (FEATURE-02) ----------
create table if not exists public.ub_resource_chunks (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null,
  resource_id uuid not null,
  chunk_text text not null check (char_length(chunk_text) between 1 and 4000),
  created_at timestamptz not null default now(),
  foreign key (university_id, resource_id) references public.ub_resources(university_id, id) on delete cascade
);
alter table public.ub_resource_chunks enable row level security;
revoke all on public.ub_resource_chunks from public, anon, authenticated;

create or replace function public.ub_search_private(p_university_id uuid, p_query text)
returns table(resource_id uuid, title text, citation text)
language plpgsql stable security definer set search_path = pg_catalog, public, auth as $$
begin
  if not exists (select 1 from public.ub_feature_flags f where f.key = 'ai_search' and f.enabled) then
    raise exception 'Private search unavailable';
  end if;
  if not public.ub_is_member(p_university_id) then
    raise exception 'University membership required';
  end if;
  if char_length(trim(p_query)) < 3 then raise exception 'Query too short'; end if;
  p_query := replace(replace(replace(p_query, '\', '\\'), '%', '\%'), '_', '\_');
  return query
    select r.id, r.title, r.title || ' (' || r.assessment || ' ' || r.resource_type || ')'
    from public.ub_resources r
    where r.university_id = p_university_id and r.status = 'approved'
      and (r.title ilike '%' || p_query || '%' or r.topic ilike '%' || p_query || '%'
           or exists (select 1 from public.ub_resource_chunks c
                      where c.university_id = r.university_id and c.resource_id = r.id
                        and c.chunk_text ilike '%' || p_query || '%'))
    order by r.created_at desc limit 20;
end $$;
revoke all on function public.ub_search_private(uuid,text) from public, anon;
grant execute on function public.ub_search_private(uuid,text) to authenticated;

-- ---------- Upload quarantine + trust fields ----------
alter table public.ub_resources
  add column if not exists scan_status text not null default 'pending'
    check (scan_status in ('pending','clean','infected','failed')),
  add column if not exists quarantine_path text;
alter table public.ub_resources drop constraint if exists ub_resources_status_check;
alter table public.ub_resources add constraint ub_resources_status_check
  check (status in ('quarantined','pending','approved','rejected','withdrawn','takedown'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ub-quarantine','ub-quarantine',false,52428800,
  array['application/pdf','image/jpeg','image/png','image/webp','text/plain','application/zip','application/x-zip-compressed','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

-- Client can no longer even name trust columns on insert; the guard trigger
-- also forces them server-side (defence in depth).
revoke insert (status, rights_lane) on public.ub_resources from authenticated;
grant insert (quarantine_path) on public.ub_resources to authenticated;

create or replace function public.ub_guard_resource_insert()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, auth
as $$
declare v_role text; v_limit integer; v_count integer;
begin
  if auth.uid() is null then raise exception 'Authenticated upload required'; end if;
  if not public.ub_is_member(new.university_id) then raise exception 'University membership required'; end if;
  select m.role into v_role from public.ub_memberships m
    where m.university_id = new.university_id and m.user_id = auth.uid() and m.status = 'active';
  if v_role is null or v_role not in ('student','faculty') then raise exception 'Only active students or faculty may upload'; end if;
  v_limit := case when v_role = 'faculty' then 100 else 20 end;
  perform pg_advisory_xact_lock(hashtextextended(new.university_id::text || ':' || auth.uid()::text || ':' || new.upload_batch_id::text, 0));
  select count(*) into v_count from public.ub_resources r
    where r.university_id = new.university_id and r.owner_id = auth.uid()
      and r.created_at > now() - interval '1 hour';
  if v_count >= v_limit then raise exception 'Upload batch limit exceeded'; end if;
  new.owner_id := auth.uid();
  new.status := case when new.rights_choice = 'link_only' then 'pending' else 'quarantined' end;
  new.scan_status := 'pending';
  new.official := false;
  new.rights_lane := case when new.rights_choice in ('own','permission','open_license') then 'green' else 'amber' end;
  if new.rights_choice <> 'link_only' then
    new.quarantine_path := new.university_id::text || '/' || auth.uid()::text || '/' || new.id::text || '/quarantine';
    new.storage_path := new.university_id::text || '/' || auth.uid()::text || '/' || new.id::text || '/file';
  end if;
  return new;
end $$;
revoke all on function public.ub_guard_resource_insert() from public, anon, authenticated;

drop policy if exists ub_resources_withdraw_own on public.ub_resources;
create policy ub_resources_withdraw_own on public.ub_resources for update to authenticated
using (owner_id = auth.uid() and public.ub_is_member(university_id) and status in ('quarantined','pending','approved'))
with check (owner_id = auth.uid() and status = 'withdrawn' and public.ub_is_member(university_id));

-- Resource read policy: approved for members, own quarantined/pending for owner.
drop policy if exists ub_resources_read_allowed on public.ub_resources;
create policy ub_resources_read_allowed on public.ub_resources for select to authenticated
using (public.ub_is_member(university_id)
  and (status = 'approved' or (owner_id = auth.uid() and status in ('quarantined','pending'))));
drop policy if exists ub_resources_insert_pending on public.ub_resources;
create policy ub_resources_insert_pending on public.ub_resources for insert to authenticated with check (
  owner_id = auth.uid() and public.ub_is_member(university_id)
  and public.ub_has_role(university_id, array['student','faculty'])
);

-- Direct writes into the private bucket are removed. Uploads land only in
-- quarantine; promotion is a reviewed, scan-gated server action.
drop policy if exists ub_private_resource_insert on storage.objects;
drop policy if exists ub_private_resource_update_own on storage.objects;
drop policy if exists ub_private_resource_delete_own on storage.objects;
drop policy if exists ub_quarantine_insert_own on storage.objects;
create policy ub_quarantine_insert_own on storage.objects for insert to authenticated with check (
  bucket_id = 'ub-quarantine' and exists (
    select 1 from public.ub_resources r
    where r.quarantine_path = storage.objects.name
      and r.owner_id = auth.uid() and r.status = 'quarantined'
      and r.rights_choice in ('own','permission','open_license')
      and public.ub_is_member(r.university_id)
  )
);

-- Scanner attestation: only a trusted scanner service may insert (no grant
-- to authenticated). Promotion reads the attestation, never a caller claim.
create table if not exists public.ub_scan_attestations (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null unique references public.ub_resources(id) on delete cascade,
  scanner text not null,
  result text not null check (result in ('clean','infected','failed')),
  mimetype text,
  size_bytes bigint,
  archive_entries integer,
  archive_uncompressed_bytes bigint,
  attested_at timestamptz not null default now()
);
alter table public.ub_scan_attestations enable row level security;
revoke all on public.ub_scan_attestations from public, anon, authenticated;

create or replace function public.ub_promote_resource(p_resource_id uuid)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, auth, storage as $$
declare r public.ub_resources%rowtype; o storage.objects%rowtype;
        a public.ub_scan_attestations%rowtype; v_department uuid;
begin
  select * into r from public.ub_resources where id = p_resource_id for update;
  if not found then return jsonb_build_object('allowed', false, 'reason', 'not_found'); end if;
  if r.status <> 'quarantined' then return jsonb_build_object('allowed', false, 'reason', 'not_quarantined'); end if;
  select p.department_id into v_department
    from public.ub_courses c
    join public.ub_semesters sem on sem.university_id = c.university_id and sem.id = c.semester_id
    join public.ub_programs p on p.university_id = sem.university_id and p.id = sem.program_id
    where c.university_id = r.university_id and c.id = r.course_id;
  if r.owner_id = auth.uid() or not public.ub_has_authority(r.university_id, 'resource_review', v_department) then
    perform public.ub_audit(r.university_id, r.owner_id, 'resource_promote:unauthorized_denied');
    return jsonb_build_object('allowed', false, 'reason', 'resource_reviewer_required');
  end if;
  if r.rights_lane = 'red' then
    return jsonb_build_object('allowed', false, 'reason', 'rights_lane_red');
  end if;
  select * into a from public.ub_scan_attestations where resource_id = r.id;
  if not found then return jsonb_build_object('allowed', false, 'reason', 'scan_attestation_missing'); end if;
  if a.result <> 'clean' then
    update public.ub_resources set status = 'rejected', scan_status = 'infected'
      where id = r.id and status = 'quarantined';
    perform public.ub_audit(r.university_id, r.owner_id, 'resource_promote:scan_rejected');
    return jsonb_build_object('allowed', false, 'reason', 'scan_not_clean',
      'storage_objects_to_erase_via_api',
      jsonb_build_array(jsonb_build_object('bucket','ub-quarantine','path',r.quarantine_path)));
  end if;
  select * into o from storage.objects where bucket_id = 'ub-quarantine' and name = r.quarantine_path;
  if not found then return jsonb_build_object('allowed', false, 'reason', 'quarantine_object_missing'); end if;
  if a.mimetype is null or not exists (select 1 from storage.buckets b where b.id = 'ub-quarantine'
        and a.mimetype = any(b.allowed_mime_types)) then
    return jsonb_build_object('allowed', false, 'reason', 'mime_not_allowed');
  end if;
  if coalesce(a.size_bytes,0) <= 0 or a.size_bytes > 52428800
     or coalesce(a.archive_entries,0) > 1000
     or coalesce(a.archive_uncompressed_bytes,0) > 209715200 then
    return jsonb_build_object('allowed', false, 'reason', 'size_or_archive_limit');
  end if;
  -- Metadata move only. The trusted server must move the bytes through the
  -- Storage API (copy quarantine -> private, verify, delete quarantine);
  -- SQL alone does not move hosted file bytes.
  update storage.objects set bucket_id = 'ub-private', name = r.storage_path where id = o.id;
  update public.ub_resources set status = 'approved', scan_status = 'clean'
    where id = r.id and status = 'quarantined';
  perform public.ub_audit(r.university_id, r.owner_id, 'resource_promote:approved');
  return jsonb_build_object('allowed', true, 'status', 'approved',
    'storage_move_via_api', jsonb_build_object(
      'from_bucket','ub-quarantine','from_path',r.quarantine_path,
      'to_bucket','ub-private','to_path',r.storage_path));
end $$;
revoke all on function public.ub_promote_resource(uuid) from public, anon;
grant execute on function public.ub_promote_resource(uuid) to authenticated;

-- Trust-field guards for community tables, effective whenever they unfreeze.
create or replace function public.ub_guard_trust_fields()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, auth as $$
begin
  if tg_table_name = 'ub_posts' then new.status := 'active'; end if;
  if tg_table_name = 'ub_comments' then new.status := 'active'; end if;
  if tg_table_name = 'ub_events' then new.status := 'draft'; end if;
  if tg_table_name = 'ub_reports' then new.status := 'open'; end if;
  return new;
end $$;
revoke all on function public.ub_guard_trust_fields() from public, anon, authenticated;
drop trigger if exists ub_posts_trust_guard on public.ub_posts;
create trigger ub_posts_trust_guard before insert on public.ub_posts
  for each row execute function public.ub_guard_trust_fields();
drop trigger if exists ub_comments_trust_guard on public.ub_comments;
create trigger ub_comments_trust_guard before insert on public.ub_comments
  for each row execute function public.ub_guard_trust_fields();
drop trigger if exists ub_events_trust_guard on public.ub_events;
create trigger ub_events_trust_guard before insert on public.ub_events
  for each row execute function public.ub_guard_trust_fields();
drop trigger if exists ub_reports_trust_guard on public.ub_reports;
create trigger ub_reports_trust_guard before insert on public.ub_reports
  for each row execute function public.ub_guard_trust_fields();

notify pgrst, 'reload schema';
commit;
