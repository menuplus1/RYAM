-- Al Riam Group platform schema
-- PostgreSQL 17 / Supabase. This migration is intentionally self-contained so
-- staging and production can be provisioned from the same reviewed artifact.

begin;

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

-- Supabase projects created after May 2026 do not expose new Data API objects
-- automatically. Keep that secure default explicit and grant only at the end.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke usage, select on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges for role postgres in schema private revoke all on tables from public, anon, authenticated;
alter default privileges for role postgres in schema private revoke usage, select on sequences from public, anon, authenticated;
alter default privileges for role postgres in schema private revoke execute on functions from public, anon, authenticated;

create type public.locale_code as enum ('ar', 'en');
create type public.member_role as enum ('group_owner', 'group_admin', 'company_manager', 'content_editor', 'crm_agent');
create type public.member_status as enum ('invited', 'active', 'suspended');
create type public.company_status as enum ('active', 'archived');
create type public.workflow_status as enum ('draft', 'in_review', 'approved', 'published', 'archived');
create type public.media_status as enum ('draft', 'published', 'archived', 'retention_pending');
create type public.lead_status as enum ('new', 'assigned', 'contacted', 'qualified', 'converted', 'unqualified', 'lost');
create type public.quote_status as enum ('not_requested', 'requested', 'preparing', 'sent', 'accepted', 'rejected', 'expired');
create type public.project_status as enum ('planned', 'active', 'on_hold', 'completed', 'cancelled');
create type public.task_status as enum ('todo', 'in_progress', 'blocked', 'done', 'cancelled');
create type public.priority_level as enum ('low', 'normal', 'high', 'urgent');
create type public.activity_type as enum ('note', 'call', 'whatsapp', 'email', 'meeting', 'status_change', 'assignment', 'system');
create type public.activity_target as enum ('contact', 'lead', 'project', 'task');
create type public.notification_status as enum ('unread', 'read', 'archived');
create type public.outbox_status as enum ('pending', 'processing', 'sent', 'failed', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  preferred_locale public.locale_code not null default 'ar',
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (full_name is null or char_length(full_name) between 2 and 120)
);

create table public.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.member_role not null,
  status public.member_status not null default 'invited',
  display_name text not null,
  invited_by uuid references auth.users(id) on delete set null,
  activated_at timestamptz,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint members_display_name_length check (char_length(display_name) between 2 and 120)
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null default 0,
  name_ar text not null,
  name_en text not null,
  legal_name_ar text not null,
  legal_name_en text not null,
  descriptor_ar text not null,
  descriptor_en text not null,
  summary_ar text not null,
  summary_en text not null,
  stage_ar text not null,
  stage_en text not null,
  image_alt_ar text not null,
  image_alt_en text not null,
  logo_path text not null,
  cover_path text not null,
  source_url text,
  accent_color text not null default '#8EA5AF',
  logo_tone text not null default 'dark',
  seo_title_ar text,
  seo_title_en text,
  seo_description_ar text,
  seo_description_en text,
  status public.company_status not null default 'active',
  workflow_status public.workflow_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  constraint companies_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint companies_logo_tone check (logo_tone in ('light', 'dark')),
  constraint companies_accent_color check (accent_color ~ '^#[0-9A-Fa-f]{6}$')
);

create unique index companies_active_sort_order_idx on public.companies(sort_order) where status = 'active';
create index companies_workflow_status_idx on public.companies(workflow_status, status);

create table public.member_company_scopes (
  member_id uuid not null references public.members(user_id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (member_id, company_id)
);

create index member_company_scopes_company_idx on public.member_company_scopes(company_id, member_id);

create table public.member_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role public.member_role not null,
  company_ids uuid[] not null default '{}',
  invited_by uuid references auth.users(id) on delete set null,
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint member_invites_email_normalized check (email = lower(btrim(email)) and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  constraint member_invites_scopes_required check (
    role in ('group_owner', 'group_admin') or cardinality(company_ids) > 0
  )
);

create unique index member_invites_pending_email_idx on public.member_invites(email)
  where accepted_at is null and revoked_at is null;

create table public.company_services (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name_ar text not null,
  name_en text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, sort_order)
);

create index company_services_company_idx on public.company_services(company_id, is_active, sort_order);

create table public.company_social_links (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  platform text not null,
  url text not null,
  sort_order integer not null default 0,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint company_social_links_platform check (platform in ('instagram', 'facebook', 'tiktok', 'youtube', 'linkedin', 'x')),
  constraint company_social_links_https check (url ~ '^https://')
);

create unique index company_social_links_platform_idx on public.company_social_links(company_id, platform, url);

create table public.journey_steps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null unique,
  title_ar text not null,
  title_en text not null,
  detail_ar text not null,
  detail_en text not null,
  workflow_status public.workflow_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint journey_steps_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.journey_step_companies (
  journey_step_id uuid not null references public.journey_steps(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (journey_step_id, company_id)
);

create index journey_step_companies_company_idx on public.journey_step_companies(company_id);

create table public.request_needs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label_ar text not null,
  label_en text not null,
  suggested_company_id uuid references public.companies(id) on delete set null,
  sort_order integer not null unique,
  is_active boolean not null default true,
  workflow_status public.workflow_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint request_needs_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  content_key text not null unique,
  content_type text not null,
  company_id uuid references public.companies(id) on delete cascade,
  draft_payload jsonb not null default '{}'::jsonb,
  workflow_status public.workflow_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  approved_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_items_key_format check (content_key ~ '^[a-z0-9]+(?:[._-][a-z0-9]+)*$'),
  constraint content_items_payload_object check (jsonb_typeof(draft_payload) = 'object')
);

create index content_items_company_idx on public.content_items(company_id, workflow_status);

create table public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_key text not null,
  version integer not null,
  payload jsonb not null,
  workflow_status public.workflow_status not null,
  change_note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (entity_type, entity_key, version),
  constraint content_revisions_version_positive check (version > 0),
  constraint content_revisions_payload_object check (jsonb_typeof(payload) = 'object')
);

create index content_revisions_entity_idx on public.content_revisions(entity_type, entity_key, version desc);

create table public.site_releases (
  id uuid primary key default gen_random_uuid(),
  release_number bigint generated by default as identity unique,
  snapshot jsonb not null,
  notes text,
  published_by uuid references auth.users(id) on delete set null,
  source_release_id uuid references public.site_releases(id) on delete set null,
  published_at timestamptz not null default now(),
  constraint site_releases_snapshot_object check (jsonb_typeof(snapshot) = 'object')
);

create table public.published_site (
  singleton boolean primary key default true,
  release_id uuid not null references public.site_releases(id) on delete restrict,
  payload jsonb not null,
  published_at timestamptz not null,
  updated_at timestamptz not null default now(),
  constraint published_site_singleton check (singleton),
  constraint published_site_payload_object check (jsonb_typeof(payload) = 'object')
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete set null,
  backend text not null default 'supabase',
  bucket_id text,
  object_path text not null,
  public_url text,
  kind text not null,
  mime_type text,
  byte_size bigint,
  width integer,
  height integer,
  alt_ar text,
  alt_en text,
  status public.media_status not null default 'draft',
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  retention_delete_requested_at timestamptz,
  deleted_at timestamptz,
  unique (backend, object_path),
  constraint media_assets_backend check (backend in ('local', 'supabase')),
  constraint media_assets_kind check (kind in ('logo', 'cover', 'gallery', 'document', 'attachment', 'avatar')),
  constraint media_assets_size_nonnegative check (byte_size is null or byte_size >= 0),
  constraint media_assets_dimensions_positive check ((width is null or width > 0) and (height is null or height > 0)),
  constraint media_assets_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create index media_assets_company_idx on public.media_assets(company_id, status, created_at desc);
create index media_assets_retention_idx on public.media_assets(retention_delete_requested_at) where retention_delete_requested_at is not null and deleted_at is null;

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  email text,
  city text,
  preferred_locale public.locale_code not null default 'ar',
  notes text,
  anonymized_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contacts_name_length check (char_length(full_name) between 2 and 120),
  constraint contacts_phone_length check (phone is null or char_length(phone) <= 40),
  constraint contacts_email_length check (email is null or char_length(email) <= 254)
);

create index contacts_created_at_idx on public.contacts(created_at desc);
create index contacts_phone_idx on public.contacts(phone) where phone is not null and anonymized_at is null;
create index contacts_email_idx on public.contacts(lower(email)) where email is not null and anonymized_at is null;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  contact_id uuid not null references public.contacts(id) on delete restrict,
  company_id uuid references public.companies(id) on delete set null,
  request_need_id uuid references public.request_needs(id) on delete set null,
  service_name text,
  details text not null,
  preferred_contact_time text,
  locale public.locale_code not null default 'ar',
  status public.lead_status not null default 'new',
  quote_status public.quote_status not null default 'not_requested',
  priority public.priority_level not null default 'normal',
  assigned_member_id uuid references public.members(user_id) on delete set null,
  consent_at timestamptz not null,
  privacy_version text not null,
  source text not null default 'website',
  source_url text,
  opened_whatsapp_at timestamptz,
  first_contacted_at timestamptz,
  qualified_at timestamptz,
  closed_at timestamptz,
  lost_reason text,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_reference_format check (reference ~ '^RYM-[0-9]{4}-[0-9]{6}$'),
  constraint leads_details_length check (char_length(details) between 10 and 2000),
  constraint leads_service_length check (service_name is null or char_length(service_name) <= 160),
  constraint leads_privacy_version_length check (char_length(privacy_version) between 1 and 32),
  constraint leads_closed_consistency check (
    (status in ('converted', 'unqualified', 'lost') and closed_at is not null)
    or (status not in ('converted', 'unqualified', 'lost') and closed_at is null)
  )
);

create index leads_company_status_idx on public.leads(company_id, status, created_at desc);
create index leads_assignee_status_idx on public.leads(assigned_member_id, status, created_at desc);
create index leads_contact_idx on public.leads(contact_id, created_at desc);
create index leads_retention_idx on public.leads(closed_at) where closed_at is not null;

create table public.lead_status_history (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  from_status public.lead_status,
  to_status public.lead_status not null,
  note text,
  changed_by uuid references auth.users(id) on delete set null,
  changed_at timestamptz not null default now()
);

create index lead_status_history_lead_idx on public.lead_status_history(lead_id, changed_at desc);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  lead_id uuid unique references public.leads(id) on delete set null,
  contact_id uuid not null references public.contacts(id) on delete restrict,
  company_id uuid not null references public.companies(id) on delete restrict,
  title text not null,
  description text,
  status public.project_status not null default 'planned',
  priority public.priority_level not null default 'normal',
  manager_member_id uuid references public.members(user_id) on delete set null,
  planned_start_date date,
  planned_end_date date,
  actual_start_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_reference_format check (reference ~ '^PRJ-[0-9]{4}-[0-9]{6}$'),
  constraint projects_title_length check (char_length(title) between 2 and 180),
  constraint projects_date_order check (planned_end_date is null or planned_start_date is null or planned_end_date >= planned_start_date),
  constraint projects_completion_consistency check ((status = 'completed') = (completed_at is not null)),
  constraint projects_cancellation_consistency check ((status = 'cancelled') = (cancelled_at is not null))
);

create index projects_company_status_idx on public.projects(company_id, status, created_at desc);
create index projects_manager_status_idx on public.projects(manager_member_id, status, created_at desc);
create index projects_contact_idx on public.projects(contact_id, created_at desc);
create index projects_retention_idx on public.projects(completed_at, cancelled_at) where completed_at is not null or cancelled_at is not null;

create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  member_id uuid not null references public.members(user_id) on delete cascade,
  project_role text not null default 'member',
  added_by uuid references auth.users(id) on delete set null,
  added_at timestamptz not null default now(),
  primary key (project_id, member_id),
  constraint project_members_role_length check (char_length(project_role) between 2 and 80)
);

create index project_members_member_idx on public.project_members(member_id, project_id);

create table public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  status public.task_status not null default 'todo',
  priority public.priority_level not null default 'normal',
  assigned_member_id uuid references public.members(user_id) on delete set null,
  due_at timestamptz,
  completed_at timestamptz,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_tasks_title_length check (char_length(title) between 2 and 180),
  constraint project_tasks_completion_consistency check ((status = 'done') = (completed_at is not null))
);

create index project_tasks_project_idx on public.project_tasks(project_id, status, sort_order);
create index project_tasks_assignee_idx on public.project_tasks(assigned_member_id, status, due_at);

create table public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  target_type public.activity_target not null,
  target_id uuid not null,
  company_id uuid references public.companies(id) on delete set null,
  activity_type public.activity_type not null,
  body text,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint crm_activities_body_length check (body is null or char_length(body) <= 5000),
  constraint crm_activities_metadata_object check (jsonb_typeof(metadata) = 'object')
);

create index crm_activities_target_idx on public.crm_activities(target_type, target_id, occurred_at desc);
create index crm_activities_company_idx on public.crm_activities(company_id, occurred_at desc);

alter table public.media_assets
  add column contact_id uuid references public.contacts(id) on delete set null,
  add column lead_id uuid references public.leads(id) on delete set null,
  add column project_id uuid references public.projects(id) on delete set null;

create index media_assets_contact_idx on public.media_assets(contact_id) where contact_id is not null;
create index media_assets_lead_idx on public.media_assets(lead_id) where lead_id is not null;
create index media_assets_project_idx on public.media_assets(project_id) where project_id is not null;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title_ar text not null,
  title_en text not null,
  body_ar text,
  body_en text,
  action_path text,
  status public.notification_status not null default 'unread',
  read_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  constraint notifications_action_path check (action_path is null or (action_path like '/admin%' and action_path not like '//%'))
);

create index notifications_recipient_idx on public.notifications(recipient_user_id, status, created_at desc);

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  recipient_email text not null,
  template_key text not null,
  locale public.locale_code not null default 'ar',
  payload jsonb not null default '{}'::jsonb,
  status public.outbox_status not null default 'pending',
  attempt_count integer not null default 0,
  available_at timestamptz not null default now(),
  locked_at timestamptz,
  sent_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint email_outbox_attempts_nonnegative check (attempt_count >= 0),
  constraint email_outbox_payload_object check (jsonb_typeof(payload) = 'object')
);

create index email_outbox_delivery_idx on public.email_outbox(status, available_at) where status in ('pending', 'failed');
create index email_outbox_retention_idx on public.email_outbox(created_at);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  record_id text,
  company_id uuid references public.companies(id) on delete set null,
  changed_fields text[] not null default '{}',
  context jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  constraint audit_log_context_object check (jsonb_typeof(context) = 'object')
);

create index audit_log_entity_idx on public.audit_log(entity_type, record_id, occurred_at desc);
create index audit_log_actor_idx on public.audit_log(actor_user_id, occurred_at desc);
create index audit_log_company_idx on public.audit_log(company_id, occurred_at desc) where company_id is not null;

create table private.business_reference_counters (
  counter_key text primary key,
  last_value bigint not null default 0,
  updated_at timestamptz not null default now(),
  constraint business_reference_counters_nonnegative check (last_value >= 0)
);

create table private.lead_submission_windows (
  fingerprint_hash text not null,
  window_started_at timestamptz not null,
  submission_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (fingerprint_hash, window_started_at),
  constraint lead_submission_windows_hash check (fingerprint_hash ~ '^[0-9a-f]{64}$'),
  constraint lead_submission_windows_count_nonnegative check (submission_count >= 0)
);

create index lead_submission_windows_cleanup_idx on private.lead_submission_windows(window_started_at);

alter table private.business_reference_counters enable row level security;
alter table private.lead_submission_windows enable row level security;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.build_published_snapshot()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'schemaVersion', 1,
    'group', jsonb_build_object(
      'name', jsonb_build_object('ar', 'مجموعة الريام', 'en', 'Al Riam Group'),
      'promise', jsonb_build_object('ar', 'من الأساس إلى التفاصيل', 'en', 'From foundations to every detail'),
      'whatsappNumber', '9647700067663'
    ),
    'content', coalesce((
      select jsonb_object_agg(item.content_key, item.draft_payload order by item.content_key)
      from public.content_items item
      where item.workflow_status in ('approved', 'published')
    ), '{}'::jsonb),
    'companies', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', company.id,
          'slug', company.slug,
          'index', lpad(company.sort_order::text, 2, '0'),
          'name', jsonb_build_object('ar', company.name_ar, 'en', company.name_en),
          'legalName', jsonb_build_object('ar', company.legal_name_ar, 'en', company.legal_name_en),
          'descriptor', jsonb_build_object('ar', company.descriptor_ar, 'en', company.descriptor_en),
          'summary', jsonb_build_object('ar', company.summary_ar, 'en', company.summary_en),
          'stage', jsonb_build_object('ar', company.stage_ar, 'en', company.stage_en),
          'imageAlt', jsonb_build_object('ar', company.image_alt_ar, 'en', company.image_alt_en),
          'logo', company.logo_path,
          'cover', company.cover_path,
          'source', company.source_url,
          'accent', company.accent_color,
          'logoTone', company.logo_tone,
          'seo', jsonb_build_object(
            'title', jsonb_build_object('ar', company.seo_title_ar, 'en', company.seo_title_en),
            'description', jsonb_build_object('ar', company.seo_description_ar, 'en', company.seo_description_en)
          ),
          'services', coalesce((
            select jsonb_agg(
              jsonb_build_object('id', service.id, 'ar', service.name_ar, 'en', service.name_en)
              order by service.sort_order
            )
            from public.company_services service
            where service.company_id = company.id and service.is_active
          ), '[]'::jsonb),
          'socials', coalesce((
            select jsonb_agg(
              jsonb_build_object('platform', social.platform, 'url', social.url)
              order by social.sort_order
            )
            from public.company_social_links social
            where social.company_id = company.id and social.is_verified
          ), '[]'::jsonb)
        ) order by company.sort_order
      )
      from public.companies company
      where company.status = 'active'
        and company.workflow_status in ('approved', 'published')
    ), '[]'::jsonb),
    'journey', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', step.id,
          'slug', step.slug,
          'number', lpad(step.sort_order::text, 2, '0'),
          'title', jsonb_build_object('ar', step.title_ar, 'en', step.title_en),
          'detail', jsonb_build_object('ar', step.detail_ar, 'en', step.detail_en),
          'companyIds', coalesce((
            select jsonb_agg(link.company_id order by link.sort_order)
            from public.journey_step_companies link
            join public.companies linked_company on linked_company.id = link.company_id
            where link.journey_step_id = step.id and linked_company.status = 'active'
          ), '[]'::jsonb)
        ) order by step.sort_order
      )
      from public.journey_steps step
      where step.workflow_status in ('approved', 'published')
    ), '[]'::jsonb),
    'requestNeeds', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', need.id,
          'slug', need.slug,
          'label', jsonb_build_object('ar', need.label_ar, 'en', need.label_en),
          'suggestedCompanyId', need.suggested_company_id
        ) order by need.sort_order
      )
      from public.request_needs need
      where need.is_active and need.workflow_status in ('approved', 'published')
    ), '[]'::jsonb)
  )
$$;

create or replace function public.create_public_lead(p_payload jsonb, p_fingerprint_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz := date_bin(interval '15 minutes', now(), timestamptz '2000-01-01 00:00:00+00');
  v_count integer;
  v_locale public.locale_code;
  v_need public.request_needs%rowtype;
  v_company public.companies%rowtype;
  v_contact public.contacts%rowtype;
  v_lead public.leads%rowtype;
  v_name text := btrim(coalesce(p_payload ->> 'name', ''));
  v_city text := btrim(coalesce(p_payload ->> 'city', ''));
  v_details text := btrim(coalesce(p_payload ->> 'details', ''));
  v_service text := nullif(btrim(coalesce(p_payload ->> 'service', '')), '');
  v_contact_time text := nullif(btrim(coalesce(p_payload ->> 'contact_time', '')), '');
  v_privacy_version text := btrim(coalesce(p_payload ->> 'privacy_version', ''));
begin
  if jsonb_typeof(p_payload) <> 'object'
    or p_payload ->> 'locale' not in ('ar', 'en')
    or coalesce((p_payload ->> 'consent')::boolean, false) is not true
    or char_length(v_name) not between 2 and 100
    or char_length(v_city) not between 2 and 120
    or char_length(v_details) not between 10 and 2000
    or char_length(v_privacy_version) not between 1 and 32
    or (v_service is not null and char_length(v_service) > 160)
    or (v_contact_time is not null and char_length(v_contact_time) > 120)
    or p_fingerprint_hash !~ '^[0-9a-f]{64}$'
  then
    raise exception using errcode = 'P0001', message = 'INVALID_LEAD';
  end if;

  v_locale := (p_payload ->> 'locale')::public.locale_code;

  select need.* into v_need
  from public.request_needs need
  where need.slug = p_payload ->> 'need_slug'
    and need.is_active
    and need.workflow_status in ('approved', 'published');
  if not found then raise exception using errcode = 'P0001', message = 'INVALID_LEAD_NEED'; end if;

  if nullif(p_payload ->> 'company_slug', '') is not null then
    select company.* into v_company
    from public.companies company
    where company.slug = p_payload ->> 'company_slug'
      and company.status = 'active'
      and company.workflow_status in ('approved', 'published');
    if not found then raise exception using errcode = 'P0001', message = 'INVALID_LEAD_COMPANY'; end if;
  elsif v_need.suggested_company_id is not null then
    select company.* into v_company from public.companies company where company.id = v_need.suggested_company_id;
  end if;

  insert into private.lead_submission_windows(fingerprint_hash, window_started_at, submission_count, updated_at)
  values (p_fingerprint_hash, v_window, 1, now())
  on conflict (fingerprint_hash, window_started_at) do update
    set submission_count = private.lead_submission_windows.submission_count + 1,
        updated_at = now()
  returning submission_count into v_count;
  if v_count > 5 then raise exception using errcode = 'P0001', message = 'RATE_LIMITED'; end if;

  insert into public.contacts(full_name, city, preferred_locale)
  values (v_name, v_city, v_locale)
  returning * into v_contact;

  insert into public.leads(
    contact_id, company_id, request_need_id, service_name, details, preferred_contact_time,
    locale, consent_at, privacy_version, source, source_url
  ) values (
    v_contact.id, v_company.id, v_need.id, v_service, v_details, v_contact_time,
    v_locale, now(), v_privacy_version, 'website', nullif(left(p_payload ->> 'source_url', 500), '')
  ) returning * into v_lead;

  insert into public.lead_status_history(lead_id, to_status, note)
  values (v_lead.id, 'new', 'Created from the public website');

  insert into public.crm_activities(target_type, target_id, company_id, activity_type, body, metadata)
  values ('lead', v_lead.id, v_lead.company_id, 'system', null, jsonb_build_object('event', 'public_lead_created'));

  return jsonb_build_object(
    'id', v_lead.id,
    'reference', v_lead.reference,
    'company_name_ar', v_company.legal_name_ar,
    'company_name_en', v_company.legal_name_en,
    'need_label_ar', v_need.label_ar,
    'need_label_en', v_need.label_en
  );
exception
  when invalid_text_representation then
    raise exception using errcode = 'P0001', message = 'INVALID_LEAD';
end;
$$;

create or replace function public.assign_lead(p_lead_id uuid, p_member_id uuid)
returns public.leads
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lead public.leads%rowtype;
  v_assignee public.members%rowtype;
  v_old_status public.lead_status;
begin
  select * into v_lead from public.leads where id = p_lead_id for update;
  if not found or not private.can_access_crm(v_lead.company_id, v_lead.assigned_member_id) then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;
  if private.current_member_role() not in ('group_owner', 'group_admin', 'company_manager') then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;

  select * into v_assignee from public.members where user_id = p_member_id and status = 'active';
  if not found or v_assignee.role not in ('group_owner', 'group_admin', 'company_manager', 'crm_agent') then
    raise exception using errcode = 'P0001', message = 'INVALID_ASSIGNEE';
  end if;
  if v_assignee.role not in ('group_owner', 'group_admin') and not exists (
    select 1 from public.member_company_scopes scope
    where scope.member_id = p_member_id and scope.company_id = v_lead.company_id
  ) then
    raise exception using errcode = 'P0001', message = 'ASSIGNEE_OUT_OF_SCOPE';
  end if;

  v_old_status := v_lead.status;
  perform set_config('app.al_riam_workflow', 'assign_lead', true);
  update public.leads
  set assigned_member_id = p_member_id,
      status = case when status = 'new' then 'assigned' else status end,
      updated_by = (select auth.uid())
  where id = p_lead_id
  returning * into v_lead;

  if v_old_status is distinct from v_lead.status then
    insert into public.lead_status_history(lead_id, from_status, to_status, changed_by)
    values (v_lead.id, v_old_status, v_lead.status, (select auth.uid()));
  end if;
  insert into public.crm_activities(target_type, target_id, company_id, activity_type, metadata, created_by)
  values ('lead', v_lead.id, v_lead.company_id, 'assignment', jsonb_build_object('assigned_member_id', p_member_id), (select auth.uid()));
  insert into public.notifications(recipient_user_id, type, title_ar, title_en, action_path)
  values (p_member_id, 'lead_assigned', 'تم إسناد طلب جديد إليك', 'A lead was assigned to you', '/admin/leads/' || v_lead.id);
  return v_lead;
end;
$$;

create or replace function public.transition_lead(p_lead_id uuid, p_to_status public.lead_status, p_note text default null)
returns public.leads
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lead public.leads%rowtype;
  v_allowed boolean := false;
  v_old_status public.lead_status;
begin
  select * into v_lead from public.leads where id = p_lead_id for update;
  if not found or not private.can_access_crm(v_lead.company_id, v_lead.assigned_member_id) then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;
  if p_to_status = 'converted' then
    raise exception using errcode = 'P0001', message = 'USE_CONVERT_LEAD';
  end if;

  v_allowed := case v_lead.status
    when 'new' then p_to_status in ('assigned', 'unqualified', 'lost')
    when 'assigned' then p_to_status in ('contacted', 'unqualified', 'lost')
    when 'contacted' then p_to_status in ('qualified', 'unqualified', 'lost')
    when 'qualified' then p_to_status in ('contacted', 'lost')
    else false
  end;
  if not v_allowed then raise exception using errcode = 'P0001', message = 'INVALID_LEAD_TRANSITION'; end if;

  v_old_status := v_lead.status;
  perform set_config('app.al_riam_workflow', 'transition_lead', true);

  update public.leads
  set status = p_to_status,
      first_contacted_at = case when p_to_status = 'contacted' then coalesce(first_contacted_at, now()) else first_contacted_at end,
      qualified_at = case when p_to_status = 'qualified' then coalesce(qualified_at, now()) else qualified_at end,
      closed_at = case when p_to_status in ('unqualified', 'lost') then now() else null end,
      updated_by = (select auth.uid())
  where id = p_lead_id
  returning * into v_lead;

  insert into public.lead_status_history(lead_id, from_status, to_status, note, changed_by)
  values (v_lead.id, v_old_status, p_to_status, nullif(btrim(p_note), ''), (select auth.uid()));

  insert into public.crm_activities(target_type, target_id, company_id, activity_type, body, metadata, created_by)
  values ('lead', v_lead.id, v_lead.company_id, 'status_change', nullif(btrim(p_note), ''), jsonb_build_object('to', p_to_status), (select auth.uid()));
  return v_lead;
end;
$$;

create or replace function private.set_business_reference()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_prefix text := tg_argv[0];
  v_year text := to_char(current_date, 'YYYY');
  v_counter bigint;
begin
  if new.reference is not null and new.reference <> '' then
    return new;
  end if;

  insert into private.business_reference_counters(counter_key, last_value, updated_at)
  values (v_prefix || '-' || v_year, 1, now())
  on conflict (counter_key) do update
    set last_value = private.business_reference_counters.last_value + 1,
        updated_at = now()
  returning last_value into v_counter;

  new.reference := format('%s-%s-%s', v_prefix, v_year, lpad(v_counter::text, 6, '0'));
  return new;
end;
$$;

create or replace function private.current_member_role()
returns public.member_role
language sql
stable
security definer
set search_path = ''
as $$
  select m.role
  from public.members m
  where m.user_id = (select auth.uid())
    and m.status = 'active'
  limit 1
$$;

create or replace function private.session_meets_mfa_requirement()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select case
        when m.role in ('group_owner', 'group_admin')
          then coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
        else true
      end
      from public.members m
      where m.user_id = (select auth.uid())
        and m.status = 'active'
      limit 1
    ),
    false
  )
$$;

create or replace function private.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.members m
    where m.user_id = (select auth.uid())
      and m.status = 'active'
  ) and private.session_meets_mfa_requirement()
$$;

create or replace function private.is_group_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_active_member()
    and private.current_member_role() in ('group_owner', 'group_admin')
$$;

create or replace function private.is_group_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_active_member()
    and private.current_member_role() = 'group_owner'
$$;

create or replace function private.has_company_scope(p_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_group_admin()
    or (
      private.is_active_member()
      and p_company_id is not null
      and exists (
        select 1
        from public.member_company_scopes scope
        where scope.member_id = (select auth.uid())
          and scope.company_id = p_company_id
      )
    )
$$;

create or replace function private.can_manage_content(p_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_group_admin()
    or (
      private.current_member_role() in ('company_manager', 'content_editor')
      and private.has_company_scope(p_company_id)
    )
$$;

create or replace function private.can_access_crm(p_company_id uuid, p_assigned_member_id uuid default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_group_admin()
    or (
      private.current_member_role() = 'company_manager'
      and private.has_company_scope(p_company_id)
    )
    or (
      private.current_member_role() = 'crm_agent'
      and private.has_company_scope(p_company_id)
      and p_assigned_member_id = (select auth.uid())
    )
$$;

create or replace function private.can_access_project(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.projects p
    where p.id = p_project_id
      and (
        private.is_group_admin()
        or (
          private.current_member_role() = 'company_manager'
          and private.has_company_scope(p.company_id)
        )
        or (
          private.current_member_role() = 'crm_agent'
          and private.has_company_scope(p.company_id)
          and (
            p.manager_member_id = (select auth.uid())
            or exists (
              select 1 from public.project_members pm
              where pm.project_id = p.id and pm.member_id = (select auth.uid())
            )
          )
        )
      )
  )
$$;

create or replace function private.can_access_contact(p_contact_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_group_admin()
    or exists (
      select 1 from public.leads l
      where l.contact_id = p_contact_id
        and private.can_access_crm(l.company_id, l.assigned_member_id)
    )
    or exists (
      select 1 from public.projects p
      where p.contact_id = p_contact_id
        and private.can_access_project(p.id)
    )
$$;

create or replace function private.can_manage_media_path(p_bucket_id text, p_object_path text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_company_id uuid;
begin
  if private.is_group_admin() then return true; end if;
  if not private.is_active_member() then return false; end if;

  begin
    v_company_id := split_part(p_object_path, '/', 1)::uuid;
  exception when invalid_text_representation then
    return false;
  end;

  if p_bucket_id in ('published-media', 'draft-media') then
    return private.can_manage_content(v_company_id);
  end if;
  if p_bucket_id = 'private-crm' then
    if private.current_member_role() = 'company_manager' and private.has_company_scope(v_company_id) then
      return true;
    end if;
    begin
      return private.current_member_role() = 'crm_agent'
        and private.has_company_scope(v_company_id)
        and private.can_access_project(split_part(p_object_path, '/', 2)::uuid);
    exception when invalid_text_representation then
      return false;
    end;
  end if;
  return false;
end;
$$;

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.member_invites%rowtype;
  v_display_name text;
begin
  v_display_name := coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));

  insert into public.profiles(id, full_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;

  select * into v_invite
  from public.member_invites invite
  where invite.email = lower(new.email)
    and invite.accepted_at is null
    and invite.revoked_at is null
    and invite.expires_at > now()
  order by invite.created_at desc
  limit 1
  for update;

  if found then
    insert into public.members(user_id, role, status, display_name, invited_by, activated_at)
    values (new.id, v_invite.role, 'active', v_display_name, v_invite.invited_by, now())
    on conflict (user_id) do update
      set role = excluded.role,
          status = 'active',
          display_name = excluded.display_name,
          activated_at = now(),
          updated_at = now();

    insert into public.member_company_scopes(member_id, company_id, created_by)
    select new.id, company.id, v_invite.invited_by
    from unnest(v_invite.company_ids) company_id
    join public.companies company on company.id = company_id
    on conflict do nothing;

    update public.member_invites set accepted_at = now() where id = v_invite.id;
  end if;

  return new;
end;
$$;

create or replace function private.capture_content_revision()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payload jsonb := to_jsonb(new) - array['created_at', 'updated_at'];
  v_entity_key text := coalesce(v_payload ->> 'content_key', v_payload ->> 'slug', v_payload ->> 'id');
  v_version integer;
  v_status public.workflow_status;
begin
  select coalesce(max(revision.version), 0) + 1 into v_version
  from public.content_revisions revision
  where revision.entity_type = tg_table_name and revision.entity_key = v_entity_key;

  begin
    v_status := coalesce(v_payload ->> 'workflow_status', 'draft')::public.workflow_status;
  exception when invalid_text_representation then
    v_status := 'draft';
  end;

  insert into public.content_revisions(entity_type, entity_key, version, payload, workflow_status, created_by)
  values (tg_table_name, v_entity_key, v_version, v_payload, v_status, (select auth.uid()));
  return new;
end;
$$;

create or replace function private.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else '{}'::jsonb end;
  v_after jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else '{}'::jsonb end;
  v_row jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  v_changed text[];
  v_company_id uuid;
begin
  select coalesce(array_agg(keys.key order by keys.key), '{}') into v_changed
  from (
    select jsonb_object_keys(v_before || v_after) as key
  ) keys
  where v_before -> keys.key is distinct from v_after -> keys.key;

  begin
    v_company_id := nullif(v_row ->> 'company_id', '')::uuid;
  exception when invalid_text_representation then
    v_company_id := null;
  end;

  insert into public.audit_log(actor_user_id, action, entity_type, record_id, company_id, changed_fields, context)
  values (
    (select auth.uid()),
    lower(tg_op),
    tg_table_name,
    coalesce(v_row ->> 'id', v_row ->> 'user_id', v_row ->> 'content_key'),
    v_company_id,
    v_changed,
    jsonb_build_object('source', 'database_trigger')
  );

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create or replace function private.guard_workflow_status_change()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_workflow text := current_setting('app.al_riam_workflow', true);
begin
  if tg_table_name = 'leads' and old.status is distinct from new.status
    and v_workflow not in ('assign_lead', 'transition_lead', 'convert_lead')
  then
    raise exception using errcode = 'P0001', message = 'USE_LEAD_WORKFLOW_RPC';
  end if;
  if tg_table_name = 'projects' and old.status is distinct from new.status
    and v_workflow <> 'transition_project'
  then
    raise exception using errcode = 'P0001', message = 'USE_PROJECT_WORKFLOW_RPC';
  end if;
  return new;
end;
$$;

create trigger auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

create trigger leads_set_reference before insert on public.leads
  for each row execute function private.set_business_reference('RYM');
create trigger projects_set_reference before insert on public.projects
  for each row execute function private.set_business_reference('PRJ');
create trigger leads_guard_status before update of status on public.leads
  for each row execute function private.guard_workflow_status_change();
create trigger projects_guard_status before update of status on public.projects
  for each row execute function private.guard_workflow_status_change();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles', 'members', 'companies', 'company_services', 'company_social_links',
    'journey_steps', 'request_needs', 'content_items', 'published_site', 'media_assets',
    'contacts', 'leads', 'projects', 'project_tasks', 'email_outbox'
  ] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function private.set_updated_at()',
      table_name || '_set_updated_at', table_name
    );
  end loop;
end;
$$;

create or replace function public.convert_lead_to_project(
  p_lead_id uuid,
  p_title text default null,
  p_manager_member_id uuid default null
)
returns public.projects
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lead public.leads%rowtype;
  v_contact public.contacts%rowtype;
  v_project public.projects%rowtype;
  v_manager_id uuid;
  v_title text;
begin
  select * into v_lead from public.leads where id = p_lead_id for update;
  if not found or not private.can_access_crm(v_lead.company_id, v_lead.assigned_member_id) then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;
  if v_lead.status <> 'qualified' or v_lead.company_id is null then
    raise exception using errcode = 'P0001', message = 'LEAD_NOT_READY_FOR_CONVERSION';
  end if;

  select * into v_contact from public.contacts where id = v_lead.contact_id;
  v_manager_id := coalesce(p_manager_member_id, v_lead.assigned_member_id, (select auth.uid()));
  if not exists (
    select 1 from public.members member
    where member.user_id = v_manager_id
      and member.status = 'active'
      and (
        member.role in ('group_owner', 'group_admin')
        or exists (
          select 1 from public.member_company_scopes scope
          where scope.member_id = member.user_id and scope.company_id = v_lead.company_id
        )
      )
  ) then
    raise exception using errcode = 'P0001', message = 'INVALID_PROJECT_MANAGER';
  end if;

  v_title := nullif(btrim(p_title), '');
  if v_title is null then v_title := v_contact.full_name || ' — ' || v_lead.reference; end if;
  if char_length(v_title) not between 2 and 180 then
    raise exception using errcode = 'P0001', message = 'INVALID_PROJECT_TITLE';
  end if;

  insert into public.projects(
    lead_id, contact_id, company_id, title, description, manager_member_id, created_by, updated_by
  ) values (
    v_lead.id, v_lead.contact_id, v_lead.company_id, v_title, v_lead.details,
    v_manager_id, (select auth.uid()), (select auth.uid())
  ) returning * into v_project;

  insert into public.project_members(project_id, member_id, project_role, added_by)
  values (v_project.id, v_manager_id, 'manager', (select auth.uid()))
  on conflict do nothing;

  perform set_config('app.al_riam_workflow', 'convert_lead', true);
  update public.leads
  set status = 'converted', closed_at = now(), updated_by = (select auth.uid())
  where id = v_lead.id;

  insert into public.lead_status_history(lead_id, from_status, to_status, note, changed_by)
  values (v_lead.id, v_lead.status, 'converted', 'Converted to ' || v_project.reference, (select auth.uid()));
  insert into public.crm_activities(target_type, target_id, company_id, activity_type, metadata, created_by)
  values
    ('lead', v_lead.id, v_lead.company_id, 'system', jsonb_build_object('event', 'converted', 'project_id', v_project.id), (select auth.uid())),
    ('project', v_project.id, v_project.company_id, 'system', jsonb_build_object('event', 'created_from_lead', 'lead_id', v_lead.id), (select auth.uid()));
  insert into public.notifications(recipient_user_id, type, title_ar, title_en, action_path)
  values (v_manager_id, 'project_assigned', 'تم إنشاء مشروع وإسناده إليك', 'A project was created and assigned to you', '/admin/projects/' || v_project.id);

  return v_project;
end;
$$;

create or replace function public.transition_project(
  p_project_id uuid,
  p_to_status public.project_status,
  p_note text default null
)
returns public.projects
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project public.projects%rowtype;
  v_old_status public.project_status;
  v_allowed boolean := false;
begin
  select * into v_project from public.projects where id = p_project_id for update;
  if not found or not private.can_access_project(p_project_id) then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;

  v_old_status := v_project.status;
  v_allowed := case v_old_status
    when 'planned' then p_to_status in ('active', 'cancelled')
    when 'active' then p_to_status in ('on_hold', 'completed', 'cancelled')
    when 'on_hold' then p_to_status in ('active', 'cancelled')
    else false
  end;
  if not v_allowed then raise exception using errcode = 'P0001', message = 'INVALID_PROJECT_TRANSITION'; end if;

  perform set_config('app.al_riam_workflow', 'transition_project', true);
  update public.projects
  set status = p_to_status,
      actual_start_at = case when p_to_status = 'active' then coalesce(actual_start_at, now()) else actual_start_at end,
      completed_at = case when p_to_status = 'completed' then now() else null end,
      cancelled_at = case when p_to_status = 'cancelled' then now() else null end,
      updated_by = (select auth.uid())
  where id = p_project_id
  returning * into v_project;

  insert into public.crm_activities(target_type, target_id, company_id, activity_type, body, metadata, created_by)
  values (
    'project', v_project.id, v_project.company_id, 'status_change', nullif(btrim(p_note), ''),
    jsonb_build_object('from', v_old_status, 'to', p_to_status), (select auth.uid())
  );
  return v_project;
end;
$$;

create or replace function public.publish_site(p_notes text default null)
returns public.site_releases
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_snapshot jsonb;
  v_release public.site_releases%rowtype;
begin
  if not private.is_group_admin() then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;
  if exists (
    select 1 from public.companies
    where status = 'active' and workflow_status not in ('approved', 'published')
  ) or exists (
    select 1 from public.journey_steps where workflow_status not in ('approved', 'published')
  ) or exists (
    select 1 from public.request_needs where is_active and workflow_status not in ('approved', 'published')
  ) or exists (
    select 1 from public.content_items where workflow_status not in ('approved', 'published')
  ) then
    raise exception using errcode = 'P0001', message = 'UNAPPROVED_CONTENT';
  end if;

  v_snapshot := private.build_published_snapshot();
  insert into public.site_releases(snapshot, notes, published_by)
  values (v_snapshot, nullif(btrim(p_notes), ''), (select auth.uid()))
  returning * into v_release;

  insert into public.published_site(singleton, release_id, payload, published_at)
  values (true, v_release.id, v_snapshot, v_release.published_at)
  on conflict (singleton) do update
    set release_id = excluded.release_id,
        payload = excluded.payload,
        published_at = excluded.published_at,
        updated_at = now();

  update public.companies set workflow_status = 'published' where status = 'active' and workflow_status = 'approved';
  update public.journey_steps set workflow_status = 'published' where workflow_status = 'approved';
  update public.request_needs set workflow_status = 'published' where is_active and workflow_status = 'approved';
  update public.content_items set workflow_status = 'published' where workflow_status = 'approved';
  update public.media_assets set status = 'published' where status = 'draft' and backend in ('local', 'supabase');

  insert into public.audit_log(actor_user_id, action, entity_type, record_id, context)
  values ((select auth.uid()), 'publish', 'site_release', v_release.id::text, jsonb_build_object('release_number', v_release.release_number));
  return v_release;
end;
$$;

create or replace function public.rollback_site(p_source_release_id uuid, p_notes text default null)
returns public.site_releases
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_source public.site_releases%rowtype;
  v_release public.site_releases%rowtype;
begin
  if not private.is_group_admin() then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;
  select * into v_source from public.site_releases where id = p_source_release_id;
  if not found then raise exception using errcode = 'P0001', message = 'RELEASE_NOT_FOUND'; end if;

  insert into public.site_releases(snapshot, notes, published_by, source_release_id)
  values (
    v_source.snapshot,
    coalesce(nullif(btrim(p_notes), ''), 'Rollback to release ' || v_source.release_number),
    (select auth.uid()),
    v_source.id
  ) returning * into v_release;

  insert into public.published_site(singleton, release_id, payload, published_at)
  values (true, v_release.id, v_release.snapshot, v_release.published_at)
  on conflict (singleton) do update
    set release_id = excluded.release_id,
        payload = excluded.payload,
        published_at = excluded.published_at,
        updated_at = now();

  insert into public.audit_log(actor_user_id, action, entity_type, record_id, context)
  values (
    (select auth.uid()), 'rollback', 'site_release', v_release.id::text,
    jsonb_build_object('source_release_id', v_source.id, 'source_release_number', v_source.release_number)
  );
  return v_release;
end;
$$;

create or replace function public.run_retention(p_as_of timestamptz default now())
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cutoff timestamptz := p_as_of - interval '24 months';
  v_contact_ids uuid[] := '{}';
  v_contacts_count integer := 0;
  v_media_count integer := 0;
  v_outbox_count integer := 0;
  v_paths jsonb := '[]'::jsonb;
  v_is_service boolean := coalesce((select auth.jwt()) ->> 'role', '') = 'service_role';
begin
  if not v_is_service and not private.is_group_admin() then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;

  select coalesce(array_agg(contact.id), '{}') into v_contact_ids
  from public.contacts contact
  where contact.anonymized_at is null
    and (
      exists (select 1 from public.leads lead where lead.contact_id = contact.id and lead.closed_at < v_cutoff)
      or exists (
        select 1 from public.projects project
        where project.contact_id = contact.id and coalesce(project.completed_at, project.cancelled_at) < v_cutoff
      )
    )
    and not exists (
      select 1 from public.leads lead
      where lead.contact_id = contact.id and (lead.closed_at is null or lead.closed_at >= v_cutoff)
    )
    and not exists (
      select 1 from public.projects project
      where project.contact_id = contact.id
        and (coalesce(project.completed_at, project.cancelled_at) is null or coalesce(project.completed_at, project.cancelled_at) >= v_cutoff)
    );

  if cardinality(v_contact_ids) > 0 then
    update public.contacts
    set full_name = 'عميل محذوف', phone = null, email = null, city = null, notes = null,
        anonymized_at = p_as_of, updated_by = null
    where id = any(v_contact_ids);
    get diagnostics v_contacts_count = row_count;

    update public.leads
    set details = '[anonymized]', preferred_contact_time = null, source_url = null, lost_reason = null, updated_by = null
    where contact_id = any(v_contact_ids);
    update public.projects set description = null, updated_by = null where contact_id = any(v_contact_ids);
    update public.crm_activities
    set body = null,
        metadata = metadata - array['phone', 'email', 'name', 'details']
    where target_id in (
      select lead.id from public.leads lead where lead.contact_id = any(v_contact_ids)
      union
      select project.id from public.projects project where project.contact_id = any(v_contact_ids)
      union
      select unnest(v_contact_ids)
    );

    select coalesce(jsonb_agg(jsonb_build_object('bucket', asset.bucket_id, 'path', asset.object_path)), '[]'::jsonb)
    into v_paths
    from public.media_assets asset
    where asset.deleted_at is null
      and (
        asset.contact_id = any(v_contact_ids)
        or asset.lead_id in (select lead.id from public.leads lead where lead.contact_id = any(v_contact_ids))
        or asset.project_id in (select project.id from public.projects project where project.contact_id = any(v_contact_ids))
      );

    update public.media_assets asset
    set status = 'retention_pending', retention_delete_requested_at = p_as_of
    where asset.deleted_at is null
      and (
        asset.contact_id = any(v_contact_ids)
        or asset.lead_id in (select lead.id from public.leads lead where lead.contact_id = any(v_contact_ids))
        or asset.project_id in (select project.id from public.projects project where project.contact_id = any(v_contact_ids))
      );
    get diagnostics v_media_count = row_count;
  end if;

  delete from public.email_outbox where created_at < p_as_of - interval '90 days';
  get diagnostics v_outbox_count = row_count;
  delete from private.lead_submission_windows where window_started_at < p_as_of - interval '24 hours';
  delete from public.notifications
  where (expires_at is not null and expires_at < p_as_of)
    or (status <> 'unread' and created_at < p_as_of - interval '90 days');

  insert into public.audit_log(actor_user_id, action, entity_type, context)
  values (
    (select auth.uid()), 'retention', 'system',
    jsonb_build_object('contacts_anonymized', v_contacts_count, 'media_pending', v_media_count, 'outbox_deleted', v_outbox_count)
  );

  return jsonb_build_object(
    'contactsAnonymized', v_contacts_count,
    'mediaMarkedForDeletion', v_media_count,
    'emailOutboxDeleted', v_outbox_count,
    'storageObjects', v_paths
  );
end;
$$;

-- Every table in the exposed public schema is protected, including tables that
-- currently have no direct client grants. This keeps future grants fail-safe.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles', 'members', 'companies', 'member_company_scopes', 'member_invites',
    'company_services', 'company_social_links', 'journey_steps', 'journey_step_companies',
    'request_needs', 'content_items', 'content_revisions', 'site_releases', 'published_site',
    'media_assets', 'contacts', 'leads', 'lead_status_history', 'projects', 'project_members',
    'project_tasks', 'crm_activities', 'notifications', 'email_outbox', 'audit_log'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end;
$$;

create policy published_site_public_read on public.published_site
  for select to anon, authenticated using (true);

create policy profiles_read on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or private.is_group_admin());
create policy profiles_update_self on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id and private.is_active_member())
  with check ((select auth.uid()) = id and private.is_active_member());

create policy members_read on public.members
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or private.is_group_admin()
    or exists (
      select 1 from public.member_company_scopes scope
      where scope.member_id = members.user_id and private.has_company_scope(scope.company_id)
    )
  );
create policy members_insert on public.members
  for insert to authenticated
  with check (
    private.is_group_owner()
    or (private.is_group_admin() and role <> 'group_owner')
  );
create policy members_update on public.members
  for update to authenticated
  using (private.is_group_owner() or (private.is_group_admin() and role <> 'group_owner'))
  with check (private.is_group_owner() or (private.is_group_admin() and role <> 'group_owner'));

create policy member_scopes_read on public.member_company_scopes
  for select to authenticated
  using (member_id = (select auth.uid()) or private.is_group_admin() or private.has_company_scope(company_id));
create policy member_scopes_insert on public.member_company_scopes
  for insert to authenticated with check (private.is_group_admin());
create policy member_scopes_delete on public.member_company_scopes
  for delete to authenticated using (private.is_group_admin());

create policy member_invites_read on public.member_invites
  for select to authenticated using (private.is_group_admin());
create policy member_invites_insert on public.member_invites
  for insert to authenticated
  with check (private.is_group_owner() or (private.is_group_admin() and role <> 'group_owner'));
create policy member_invites_update on public.member_invites
  for update to authenticated
  using (private.is_group_owner() or (private.is_group_admin() and role <> 'group_owner'))
  with check (private.is_group_owner() or (private.is_group_admin() and role <> 'group_owner'));

create policy companies_read on public.companies
  for select to authenticated using (private.is_group_admin() or private.has_company_scope(id));
create policy companies_insert on public.companies
  for insert to authenticated with check (private.is_group_admin());
create policy companies_update on public.companies
  for update to authenticated
  using (private.can_manage_content(id))
  with check (private.can_manage_content(id));

create policy company_services_read on public.company_services
  for select to authenticated using (private.has_company_scope(company_id));
create policy company_services_insert on public.company_services
  for insert to authenticated with check (private.can_manage_content(company_id));
create policy company_services_update on public.company_services
  for update to authenticated using (private.can_manage_content(company_id)) with check (private.can_manage_content(company_id));
create policy company_services_delete on public.company_services
  for delete to authenticated using (private.can_manage_content(company_id));

create policy company_socials_read on public.company_social_links
  for select to authenticated using (private.has_company_scope(company_id));
create policy company_socials_insert on public.company_social_links
  for insert to authenticated with check (private.can_manage_content(company_id));
create policy company_socials_update on public.company_social_links
  for update to authenticated using (private.can_manage_content(company_id)) with check (private.can_manage_content(company_id));
create policy company_socials_delete on public.company_social_links
  for delete to authenticated using (private.can_manage_content(company_id));

create policy journey_steps_read on public.journey_steps
  for select to authenticated using (private.is_active_member());
create policy journey_steps_insert on public.journey_steps
  for insert to authenticated with check (private.is_group_admin());
create policy journey_steps_update on public.journey_steps
  for update to authenticated using (private.is_group_admin()) with check (private.is_group_admin());
create policy journey_steps_delete on public.journey_steps
  for delete to authenticated using (private.is_group_admin());

create policy journey_links_read on public.journey_step_companies
  for select to authenticated using (private.is_active_member());
create policy journey_links_insert on public.journey_step_companies
  for insert to authenticated with check (private.is_group_admin());
create policy journey_links_update on public.journey_step_companies
  for update to authenticated using (private.is_group_admin()) with check (private.is_group_admin());
create policy journey_links_delete on public.journey_step_companies
  for delete to authenticated using (private.is_group_admin());

create policy request_needs_read on public.request_needs
  for select to authenticated using (private.is_active_member());
create policy request_needs_insert on public.request_needs
  for insert to authenticated with check (private.is_group_admin());
create policy request_needs_update on public.request_needs
  for update to authenticated using (private.is_group_admin()) with check (private.is_group_admin());
create policy request_needs_delete on public.request_needs
  for delete to authenticated using (private.is_group_admin());

create policy content_items_read on public.content_items
  for select to authenticated
  using (private.is_group_admin() or (company_id is null and private.is_active_member()) or private.has_company_scope(company_id));
create policy content_items_insert on public.content_items
  for insert to authenticated
  with check ((company_id is null and private.is_group_admin()) or private.can_manage_content(company_id));
create policy content_items_update on public.content_items
  for update to authenticated
  using ((company_id is null and private.is_group_admin()) or private.can_manage_content(company_id))
  with check ((company_id is null and private.is_group_admin()) or private.can_manage_content(company_id));

create policy content_revisions_read on public.content_revisions
  for select to authenticated using (private.is_active_member());
create policy site_releases_read on public.site_releases
  for select to authenticated using (private.is_group_admin());

create policy media_assets_read on public.media_assets
  for select to authenticated
  using (
    private.is_group_admin()
    or (company_id is not null and private.has_company_scope(company_id))
    or (contact_id is not null and private.can_access_contact(contact_id))
    or (project_id is not null and private.can_access_project(project_id))
  );
create policy media_assets_insert on public.media_assets
  for insert to authenticated
  with check (
    private.is_group_admin()
    or (company_id is not null and private.can_manage_content(company_id))
    or (project_id is not null and private.can_access_project(project_id))
  );
create policy media_assets_update on public.media_assets
  for update to authenticated
  using (
    private.is_group_admin()
    or (company_id is not null and private.can_manage_content(company_id))
    or (project_id is not null and private.can_access_project(project_id))
  )
  with check (
    private.is_group_admin()
    or (company_id is not null and private.can_manage_content(company_id))
    or (project_id is not null and private.can_access_project(project_id))
  );

create policy contacts_read on public.contacts
  for select to authenticated using (private.can_access_contact(id));
create policy contacts_insert on public.contacts
  for insert to authenticated
  with check (private.is_active_member() and private.current_member_role() in ('group_owner', 'group_admin', 'company_manager', 'crm_agent'));
create policy contacts_update on public.contacts
  for update to authenticated using (private.can_access_contact(id)) with check (private.can_access_contact(id));

create policy leads_read on public.leads
  for select to authenticated using (private.can_access_crm(company_id, assigned_member_id));
create policy leads_insert on public.leads
  for insert to authenticated with check (private.can_access_crm(company_id, coalesce(assigned_member_id, (select auth.uid()))));
create policy leads_update on public.leads
  for update to authenticated
  using (private.can_access_crm(company_id, assigned_member_id))
  with check (private.can_access_crm(company_id, assigned_member_id));

create policy lead_history_read on public.lead_status_history
  for select to authenticated using (
    exists (
      select 1 from public.leads lead
      where lead.id = lead_status_history.lead_id
        and private.can_access_crm(lead.company_id, lead.assigned_member_id)
    )
  );

create policy projects_read on public.projects
  for select to authenticated using (private.can_access_project(id));
create policy projects_insert on public.projects
  for insert to authenticated with check (private.can_access_crm(company_id, manager_member_id));
create policy projects_update on public.projects
  for update to authenticated
  using (private.can_access_project(id))
  with check (private.can_access_crm(company_id, manager_member_id));

create policy project_members_read on public.project_members
  for select to authenticated using (member_id = (select auth.uid()) or private.can_access_project(project_id));
create policy project_members_insert on public.project_members
  for insert to authenticated with check (private.can_access_project(project_id));
create policy project_members_update on public.project_members
  for update to authenticated using (private.can_access_project(project_id)) with check (private.can_access_project(project_id));
create policy project_members_delete on public.project_members
  for delete to authenticated using (private.can_access_project(project_id));

create policy project_tasks_read on public.project_tasks
  for select to authenticated using (private.can_access_project(project_id));
create policy project_tasks_insert on public.project_tasks
  for insert to authenticated with check (private.can_access_project(project_id));
create policy project_tasks_update on public.project_tasks
  for update to authenticated using (private.can_access_project(project_id)) with check (private.can_access_project(project_id));
create policy project_tasks_delete on public.project_tasks
  for delete to authenticated using (private.can_access_project(project_id));

create policy crm_activities_read on public.crm_activities
  for select to authenticated using (
    private.is_group_admin()
    or (target_type = 'project' and private.can_access_project(target_id))
    or (target_type = 'lead' and exists (
      select 1 from public.leads lead where lead.id = target_id and private.can_access_crm(lead.company_id, lead.assigned_member_id)
    ))
    or (target_type = 'contact' and private.can_access_contact(target_id))
    or (target_type = 'task' and exists (
      select 1 from public.project_tasks task where task.id = target_id and private.can_access_project(task.project_id)
    ))
  );
create policy crm_activities_insert on public.crm_activities
  for insert to authenticated with check (
    private.is_group_admin()
    or (target_type = 'project' and private.can_access_project(target_id))
    or (target_type = 'lead' and exists (
      select 1 from public.leads lead where lead.id = target_id and private.can_access_crm(lead.company_id, lead.assigned_member_id)
    ))
  );

create policy notifications_read on public.notifications
  for select to authenticated using (recipient_user_id = (select auth.uid()));
create policy notifications_update on public.notifications
  for update to authenticated
  using (recipient_user_id = (select auth.uid()))
  with check (recipient_user_id = (select auth.uid()));

create policy email_outbox_read on public.email_outbox
  for select to authenticated using (private.is_group_admin());
create policy audit_log_read on public.audit_log
  for select to authenticated
  using (private.is_group_admin() or (private.current_member_role() = 'company_manager' and private.has_company_scope(company_id)));

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values
  ('published-media', 'published-media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('draft-media', 'draft-media', false, 26214400, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf']),
  ('private-crm', 'private-crm', false, 26214400, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy al_riam_storage_read on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'published-media'
    or (bucket_id in ('draft-media', 'private-crm') and private.can_manage_media_path(bucket_id, name))
  );
create policy al_riam_storage_insert on storage.objects
  for insert to authenticated
  with check (bucket_id in ('published-media', 'draft-media', 'private-crm') and private.can_manage_media_path(bucket_id, name));
create policy al_riam_storage_update on storage.objects
  for update to authenticated
  using (bucket_id in ('published-media', 'draft-media', 'private-crm') and private.can_manage_media_path(bucket_id, name))
  with check (bucket_id in ('published-media', 'draft-media', 'private-crm') and private.can_manage_media_path(bucket_id, name));
create policy al_riam_storage_delete on storage.objects
  for delete to authenticated
  using (bucket_id in ('published-media', 'draft-media', 'private-crm') and private.can_manage_media_path(bucket_id, name));

revoke all privileges on table
  public.profiles, public.members, public.companies, public.member_company_scopes,
  public.member_invites, public.company_services, public.company_social_links,
  public.journey_steps, public.journey_step_companies, public.request_needs,
  public.content_items, public.content_revisions, public.site_releases,
  public.published_site, public.media_assets, public.contacts, public.leads,
  public.lead_status_history, public.projects, public.project_members,
  public.project_tasks, public.crm_activities, public.notifications,
  public.email_outbox, public.audit_log
from anon, authenticated;

grant select on public.published_site to anon;

grant select, update on public.profiles to authenticated;
grant select, insert, update on public.members to authenticated;
grant select, insert, delete on public.member_company_scopes to authenticated;
grant select, insert, update on public.member_invites to authenticated;
grant select, insert, update on public.companies to authenticated;
grant select, insert, update, delete on public.company_services, public.company_social_links to authenticated;
grant select, insert, update, delete on public.journey_steps, public.journey_step_companies, public.request_needs to authenticated;
grant select, insert, update on public.content_items to authenticated;
grant select on public.content_revisions, public.site_releases, public.published_site to authenticated;
grant select, insert, update on public.media_assets, public.contacts, public.leads, public.projects to authenticated;
grant select on public.lead_status_history to authenticated;
grant select, insert, update, delete on public.project_members, public.project_tasks to authenticated;
grant select, insert on public.crm_activities to authenticated;
grant select, update on public.notifications to authenticated;
grant select on public.email_outbox, public.audit_log to authenticated;

grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant select, insert, update, delete on all tables in schema private to service_role;

revoke execute on all functions in schema private from public, anon, authenticated, service_role;
grant execute on function
  private.current_member_role(),
  private.session_meets_mfa_requirement(),
  private.is_active_member(),
  private.is_group_admin(),
  private.is_group_owner(),
  private.has_company_scope(uuid),
  private.can_manage_content(uuid),
  private.can_access_crm(uuid, uuid),
  private.can_access_project(uuid),
  private.can_access_contact(uuid),
  private.can_manage_media_path(text, text)
to authenticated;

revoke execute on function public.create_public_lead(jsonb, text) from public, anon, authenticated;
revoke execute on function public.assign_lead(uuid, uuid) from public, anon;
revoke execute on function public.transition_lead(uuid, public.lead_status, text) from public, anon;
revoke execute on function public.convert_lead_to_project(uuid, text, uuid) from public, anon;
revoke execute on function public.transition_project(uuid, public.project_status, text) from public, anon;
revoke execute on function public.publish_site(text) from public, anon;
revoke execute on function public.rollback_site(uuid, text) from public, anon;
revoke execute on function public.run_retention(timestamptz) from public, anon, authenticated;

grant execute on function public.create_public_lead(jsonb, text) to service_role;
grant execute on function
  public.assign_lead(uuid, uuid),
  public.transition_lead(uuid, public.lead_status, text),
  public.convert_lead_to_project(uuid, text, uuid),
  public.transition_project(uuid, public.project_status, text),
  public.publish_site(text),
  public.rollback_site(uuid, text)
to authenticated, service_role;
grant execute on function public.run_retention(timestamptz) to service_role;

-- Canonical company IDs are stable across staging and production, so company
-- scopes and imported content can be moved without remapping identifiers.
insert into public.companies(
  id, slug, sort_order, name_ar, name_en, legal_name_ar, legal_name_en,
  descriptor_ar, descriptor_en, summary_ar, summary_en, stage_ar, stage_en,
  image_alt_ar, image_alt_en, logo_path, cover_path, source_url, accent_color,
  logo_tone, seo_title_ar, seo_title_en, seo_description_ar, seo_description_en,
  status, workflow_status
) values
(
  '11111111-1111-4111-8111-111111111111', 'sama', 1,
  'سما الريام', 'Sama Al Riam', 'شركة سما الريام', 'Sama Al Riam Company',
  'مقاولات وبنية تحتية', 'Contracting & infrastructure',
  'خبرات متكاملة في الأعمال المدنية والكهربائية والميكانيكية، من التصميم وإدارة المشروع إلى التنفيذ والتسليم.',
  'Integrated civil, electrical and mechanical expertise—from project design and management through execution and delivery.',
  'نبني الأساس', 'We build the foundation',
  'أعمال إنشائية من مشاريع سما الريام', 'Construction work by Sama Al Riam',
  '/companies/sama-logo.png', '/companies/sama-cover.webp', 'https://ar.samaalriam.com/home', '#C7A46B', 'dark',
  'سما الريام | المقاولات والبنية التحتية', 'Sama Al Riam | Contracting & Infrastructure',
  'أعمال مدنية وكهربائية وميكانيكية وبنية تحتية وإدارة مشاريع ضمن مجموعة الريام.',
  'Civil, electrical, mechanical and infrastructure project delivery within Al Riam Group.',
  'active', 'approved'
),
(
  '22222222-2222-4222-8222-222222222222', 'lanz', 2,
  'لانز', 'Lanz', 'لانز للبناء والتصاميم الهندسية', 'Lanz Construction & Engineering Designs',
  'بناء وتصاميم هندسية', 'Construction & engineering design',
  'حلول هندسية تجمع التخطيط والتصميم والبناء والترميم والإشراف، لتتحول الفكرة إلى مساحة دقيقة قابلة للحياة.',
  'Engineering solutions spanning planning, design, construction, restoration and supervision—turning an idea into a precise, livable space.',
  'نصمم وننفّذ', 'We design and deliver',
  'تصميم معماري من أعمال لانز', 'Architectural design by Lanz',
  '/companies/lanz-logo.png', '/companies/lanz-cover.webp', 'https://lanz-construction.com/', '#AA7656', 'dark',
  'لانز للبناء والتصاميم الهندسية', 'Lanz Construction & Engineering Designs',
  'البناء والتنفيذ والتصميم والترميم والاستشارات والإشراف الهندسي ضمن مجموعة الريام.',
  'Construction, design, restoration, consultancy and supervision within Al Riam Group.',
  'active', 'approved'
),
(
  '33333333-3333-4333-8333-333333333333', 'hood', 3,
  'هود', 'Hood', 'هود للمطابخ والديكورات', 'Hood Kitchens & Decorations',
  'مطابخ وأثاث وديكور', 'Kitchens, furniture & interiors',
  'تصميم وتصنيع أثاث داخلي وديكورات مخصصة تجمع العملية بجودة المواد وأناقة التفاصيل للمنازل والأعمال.',
  'Custom interior furniture and décor combining function, quality materials and refined detail for homes and businesses.',
  'نصوغ الداخل', 'We shape the interior',
  'مطبخ حديث من تصميم هود', 'Modern kitchen designed by Hood',
  '/companies/hood-logo.png', '/companies/hood-cover.webp', 'https://hood-iq.com/', '#E76D2F', 'light',
  'هود للمطابخ والديكورات', 'Hood Kitchens & Decorations',
  'مطابخ وغرف نوم وأثاث مخصص وديكورات للمنازل والأعمال ضمن مجموعة الريام.',
  'Kitchens, bedrooms, custom furniture and interiors within Al Riam Group.',
  'active', 'approved'
),
(
  '44444444-4444-4444-8444-444444444444', 'abraj', 4,
  'أبراج الماس', 'Abraj Almas', 'شركة أبراج الماس', 'Abraj Almas',
  'شبكات وتقنية وأنظمة حماية', 'Networks, technology & security',
  'بنية رقمية متكاملة تشمل الشبكات والمراقبة والجهد المنخفض والبرمجيات والدعم، من الاستشارة حتى التشغيل.',
  'End-to-end digital infrastructure across networks, surveillance, low-voltage systems, software and support—from consulting to operation.',
  'نربط ونؤمّن', 'We connect and secure',
  'حلول الشبكات والبنية الرقمية من أبراج الماس', 'Network and digital infrastructure solutions by Abraj Almas',
  '/companies/abraj-logo.webp', '/companies/abraj-cover.webp', 'https://abrajalmas.com/', '#2A80B9', 'dark',
  'أبراج الماس | الشبكات والأنظمة الذكية', 'Abraj Almas | Networks & Smart Systems',
  'شبكات وألياف ومراقبة وجهد منخفض وبرمجيات مؤسسية ضمن مجموعة الريام.',
  'Networks, fiber, surveillance, low-voltage and enterprise software within Al Riam Group.',
  'active', 'approved'
),
(
  '55555555-5555-4555-8555-555555555555', 'broom', 5,
  'برووم', 'Broom', 'برووم لخدمات التنظيف', 'Broom Cleaning Services',
  'تنظيف احترافي عميق', 'Professional deep cleaning',
  'تنظيف متخصص يعيد المكان إلى جاهزيته بعد البناء والتشطيب، مع حلول للمكاتب والأثاث والواجهات في بغداد.',
  'Specialist cleaning that restores spaces after construction and finishing, with office, furniture and façade services across Baghdad.',
  'نُجهّز للتسليم', 'We prepare for handover',
  'خدمة تنظيف عميق من برووم', 'Deep cleaning service by Broom',
  '/companies/broom-logo.png', '/companies/broom-cover.webp', 'https://broom-iq.com/', '#36A7A1', 'light',
  'برووم لخدمات التنظيف في بغداد', 'Broom Cleaning Services in Baghdad',
  'تنظيف ما بعد البناء والمكاتب والأثاث والواجهات داخل بغداد ضمن مجموعة الريام.',
  'Post-construction, office, furniture and façade cleaning in Baghdad within Al Riam Group.',
  'active', 'approved'
),
(
  '66666666-6666-4666-8666-666666666666', 'leaf', 6,
  'ليف', 'Leaf', 'ليف', 'Leaf',
  'تنسيق ومساحات خضراء', 'Green styling & spaces',
  'نباتات اصطناعية ومحنطة، مع حلول لتأثيث وتنسيق المساحات الخضراء بلمسة طبيعية تدوم.',
  'Artificial and preserved plants, with furnishing and styling solutions that bring a lasting natural touch to green spaces.',
  'نضيف الحياة', 'We bring life in',
  'نباتات وتنسيق مساحة خضراء من ليف', 'Plants and green-space styling by Leaf',
  '/companies/leaf-logo.jpg', '/companies/leaf-cover.webp', 'https://www.instagram.com/leaf.iraq/', '#6B9A5A', 'light',
  'ليف | النباتات وتنسيق المساحات الخضراء', 'Leaf | Plants & Green Styling',
  'نباتات اصطناعية ومحنطة وتأثيث وتنسيق المساحات الخضراء ضمن مجموعة الريام.',
  'Artificial and preserved plants with green-space furnishing and styling within Al Riam Group.',
  'active', 'approved'
);

insert into public.company_services(company_id, name_ar, name_en, sort_order) values
('11111111-1111-4111-8111-111111111111', 'الأعمال المدنية والإنشائية', 'Civil & construction works', 1),
('11111111-1111-4111-8111-111111111111', 'الأعمال الكهربائية', 'Electrical works', 2),
('11111111-1111-4111-8111-111111111111', 'المشاريع الميكانيكية', 'Mechanical projects', 3),
('11111111-1111-4111-8111-111111111111', 'البنية التحتية', 'Infrastructure', 4),
('11111111-1111-4111-8111-111111111111', 'إدارة وتنفيذ المشاريع', 'Project management & delivery', 5),
('22222222-2222-4222-8222-222222222222', 'البناء والتنفيذ', 'Construction & execution', 1),
('22222222-2222-4222-8222-222222222222', 'التصميم الداخلي والخارجي', 'Interior & exterior design', 2),
('22222222-2222-4222-8222-222222222222', 'إعادة التأهيل والترميم', 'Rehabilitation & restoration', 3),
('22222222-2222-4222-8222-222222222222', 'الاستشارات الهندسية', 'Engineering consultancy', 4),
('22222222-2222-4222-8222-222222222222', 'الإشراف ودراسات الجدوى', 'Supervision & feasibility studies', 5),
('33333333-3333-4333-8333-333333333333', 'تصميم المطابخ الحديثة', 'Modern kitchen design', 1),
('33333333-3333-4333-8333-333333333333', 'غرف النوم والملابس', 'Bedrooms & wardrobes', 2),
('33333333-3333-4333-8333-333333333333', 'الأثاث المخصص', 'Custom furniture', 3),
('33333333-3333-4333-8333-333333333333', 'ديكور المنازل', 'Home interiors', 4),
('33333333-3333-4333-8333-333333333333', 'ديكور المحلات والمساحات التجارية', 'Retail & commercial interiors', 5),
('44444444-4444-4444-8444-444444444444', 'الشبكات والألياف الضوئية', 'Networks & fiber optics', 1),
('44444444-4444-4444-8444-444444444444', 'المراقبة وأنظمة الحماية', 'Surveillance & security', 2),
('44444444-4444-4444-8444-444444444444', 'أنظمة الجهد المنخفض', 'Low-voltage systems', 3),
('44444444-4444-4444-8444-444444444444', 'برامج إدارة المؤسسات', 'Enterprise software', 4),
('44444444-4444-4444-8444-444444444444', 'الدعم والبيئات الذكية', 'Support & smart environments', 5),
('55555555-5555-4555-8555-555555555555', 'تنظيف ما بعد البناء', 'Post-construction cleaning', 1),
('55555555-5555-4555-8555-555555555555', 'الشركات والمكاتب', 'Companies & offices', 2),
('55555555-5555-4555-8555-555555555555', 'الأثاث والسجاد', 'Furniture & carpets', 3),
('55555555-5555-4555-8555-555555555555', 'الواجهات والزجاج', 'Façades & glass', 4),
('66666666-6666-4666-8666-666666666666', 'نباتات اصطناعية', 'Artificial plants', 1),
('66666666-6666-4666-8666-666666666666', 'نباتات محنطة', 'Preserved plants', 2),
('66666666-6666-4666-8666-666666666666', 'تأثيث المساحات الخضراء', 'Green-space furnishing', 3),
('66666666-6666-4666-8666-666666666666', 'تنسيق Landscape', 'Landscape styling', 4);

insert into public.company_social_links(company_id, platform, url, sort_order, is_verified) values
('22222222-2222-4222-8222-222222222222', 'facebook', 'https://www.facebook.com/Lanz4Construction', 1, true),
('22222222-2222-4222-8222-222222222222', 'instagram', 'https://www.instagram.com/lanz4construction/', 2, true),
('22222222-2222-4222-8222-222222222222', 'tiktok', 'https://www.tiktok.com/@lanz.modern.house', 3, true),
('33333333-3333-4333-8333-333333333333', 'facebook', 'https://www.facebook.com/hoodforkitchens.iq', 1, true),
('33333333-3333-4333-8333-333333333333', 'instagram', 'https://www.instagram.com/hoodforkitchens.iq/', 2, true),
('33333333-3333-4333-8333-333333333333', 'tiktok', 'https://www.tiktok.com/@hood.kitchens', 3, true),
('33333333-3333-4333-8333-333333333333', 'youtube', 'https://www.youtube.com/@%D9%87%D9%88%D8%AF%D9%84%D9%84%D9%85%D8%B7%D8%A7%D8%A8%D8%AE%D9%88%D8%A7%D9%84%D8%AF%D9%8A%D9%83%D9%88%D8%B1%D8%A7%D8%AA', 4, true),
('66666666-6666-4666-8666-666666666666', 'instagram', 'https://www.instagram.com/leaf.iraq/', 1, true),
('66666666-6666-4666-8666-666666666666', 'facebook', 'https://www.facebook.com/leaf.iraq', 2, true),
('66666666-6666-4666-8666-666666666666', 'tiktok', 'https://www.tiktok.com/@leaf.iraq25', 3, true);

insert into public.journey_steps(id, slug, sort_order, title_ar, title_en, detail_ar, detail_en, workflow_status) values
('a1000000-0000-4000-8000-000000000001', 'build', 1, 'نؤسّس ونبني', 'Build the foundation', 'المشاريع والبنية التحتية', 'Projects & infrastructure', 'approved'),
('a1000000-0000-4000-8000-000000000002', 'design', 2, 'نخطط ونصمم', 'Plan & design', 'الهندسة والتصميم الداخلي', 'Engineering & interiors', 'approved'),
('a1000000-0000-4000-8000-000000000003', 'connect', 3, 'نربط ونؤمّن', 'Connect & secure', 'التقنية والبنية الرقمية', 'Technology & digital infrastructure', 'approved'),
('a1000000-0000-4000-8000-000000000004', 'prepare', 4, 'ننظف ونجهّز', 'Clean & prepare', 'الجاهزية قبل التسليم', 'Readiness before handover', 'approved'),
('a1000000-0000-4000-8000-000000000005', 'life', 5, 'نضيف الحياة', 'Bring spaces to life', 'المساحات الخضراء واللمسة الأخيرة', 'Greenery & final touches', 'approved');

insert into public.journey_step_companies(journey_step_id, company_id, sort_order) values
('a1000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 1),
('a1000000-0000-4000-8000-000000000002', '22222222-2222-4222-8222-222222222222', 1),
('a1000000-0000-4000-8000-000000000002', '33333333-3333-4333-8333-333333333333', 2),
('a1000000-0000-4000-8000-000000000003', '44444444-4444-4444-8444-444444444444', 1),
('a1000000-0000-4000-8000-000000000004', '55555555-5555-4555-8555-555555555555', 1),
('a1000000-0000-4000-8000-000000000005', '66666666-6666-4666-8666-666666666666', 1);

insert into public.request_needs(id, slug, label_ar, label_en, suggested_company_id, sort_order, workflow_status) values
('b1000000-0000-4000-8000-000000000001', 'major-projects', 'مشروع كبير أو بنية تحتية', 'Major project or infrastructure', '11111111-1111-4111-8111-111111111111', 1, 'approved'),
('b1000000-0000-4000-8000-000000000002', 'build-design', 'بناء أو تصميم أو ترميم', 'Construction, design or restoration', '22222222-2222-4222-8222-222222222222', 2, 'approved'),
('b1000000-0000-4000-8000-000000000003', 'interiors', 'مطبخ أو أثاث أو ديكور', 'Kitchen, furniture or interiors', '33333333-3333-4333-8333-333333333333', 3, 'approved'),
('b1000000-0000-4000-8000-000000000004', 'technology', 'شبكات أو كاميرات أو تقنية', 'Networks, cameras or technology', '44444444-4444-4444-8444-444444444444', 4, 'approved'),
('b1000000-0000-4000-8000-000000000005', 'cleaning', 'تنظيف عميق أو بعد البناء', 'Deep or post-construction cleaning', '55555555-5555-4555-8555-555555555555', 5, 'approved'),
('b1000000-0000-4000-8000-000000000006', 'greenery', 'نباتات أو تنسيق أخضر', 'Plants or green styling', '66666666-6666-4666-8666-666666666666', 6, 'approved'),
('b1000000-0000-4000-8000-000000000007', 'unsure', 'غير متأكد — وجّهوني', 'Not sure — guide me', null, 7, 'approved');

insert into public.content_items(content_key, content_type, draft_payload, workflow_status) values
(
  'site.metadata', 'site_settings',
  jsonb_build_object(
    'name', jsonb_build_object('ar', 'مجموعة الريام', 'en', 'Al Riam Group'),
    'promise', jsonb_build_object('ar', 'من الأساس إلى التفاصيل', 'en', 'From foundations to every detail'),
    'description', jsonb_build_object(
      'ar', 'مجموعة أعمال عراقية تجمع الإنشاء والهندسة والتصميم والتقنية والتنظيف وتنسيق المساحات الخضراء ضمن مسار واحد.',
      'en', 'An Iraqi business group connecting construction, engineering, interiors, technology, cleaning and green-space styling in one journey.'
    ),
    'defaultLocale', 'ar',
    'whatsappNumber', '9647700067663',
    'privacyVersion', '2026-08-19'
  ),
  'approved'
),
(
  'home.hero', 'page_section',
  jsonb_build_object(
    'eyebrow', jsonb_build_object('ar', 'مجموعة الريام · ست شركات متخصصة', 'en', 'Al Riam Group · Six specialist companies'),
    'title', jsonb_build_object('ar', 'خبرات تتكامل. مكان يكتمل.', 'en', 'Expertise, connected. Spaces, complete.'),
    'body', jsonb_build_object(
      'ar', 'من البنية التحتية والإنشاء إلى التصميم الداخلي والتقنية والتنظيف والتنسيق الأخضر، تجمع مجموعة الريام شركات متخصصة ضمن مسار واحد واضح.',
      'en', 'From infrastructure and construction to interiors, technology, cleaning and green styling, Al Riam Group brings specialist companies together within one clear journey.'
    ),
    'primaryCta', jsonb_build_object('ar', 'ابدأ طلبك', 'en', 'Start your request'),
    'secondaryCta', jsonb_build_object('ar', 'استكشف خبراتنا', 'en', 'Explore our expertise')
  ),
  'approved'
),
(
  'home.journey', 'page_section',
  jsonb_build_object(
    'eyebrow', jsonb_build_object('ar', 'رحلة المكان', 'en', 'The journey'),
    'title', jsonb_build_object('ar', 'الخبرة المناسبة، في المرحلة المناسبة.', 'en', 'The right expertise, at the right stage.'),
    'body', jsonb_build_object(
      'ar', 'تتوزع خبرات شركاتنا على خمس مراحل مترابطة؛ من البنية التحتية والإنشاء إلى الجاهزية واللمسة الأخيرة.',
      'en', 'Our companies’ expertise spans five connected stages—from infrastructure and construction to readiness and the final touch.'
    )
  ),
  'approved'
),
(
  'home.companies', 'page_section',
  jsonb_build_object(
    'eyebrow', jsonb_build_object('ar', 'شركات المجموعة', 'en', 'Our companies'),
    'title', jsonb_build_object('ar', 'ست شركات. معيار واحد.', 'en', 'Six companies. One shared standard.'),
    'body', jsonb_build_object(
      'ar', 'لكل شركة هويتها وتخصصها؛ وتجمعها رؤية مشتركة للجودة ووضوح التنفيذ.',
      'en', 'Each company brings a distinct identity and specialism, united by a shared approach to quality, clarity and organised delivery.'
    )
  ),
  'approved'
),
(
  'home.about', 'page_section',
  jsonb_build_object(
    'eyebrow', jsonb_build_object('ar', 'عن مجموعة الريام', 'en', 'About Al Riam Group'),
    'title', jsonb_build_object('ar', 'ننظر إلى المكان كوحدة متكاملة.', 'en', 'We see every space as one connected whole.'),
    'body', jsonb_build_object(
      'ar', 'مجموعة أعمال عراقية متعددة التخصصات تجمع الإنشاء والهندسة والتصميم والتقنية والخدمات، لتمنح العميل نقطة بداية واحدة ومسارًا أوضح حتى اكتمال التفاصيل.',
      'en', 'An Iraqi multidisciplinary business group bringing construction, engineering, interiors, technology and specialist services together—giving clients one clear starting point and a more coherent path to completion.'
    ),
    'values', jsonb_build_array(
      jsonb_build_object('title', jsonb_build_object('ar', 'تخصص في مكانه', 'en', 'Specialism, well placed'), 'body', jsonb_build_object('ar', 'نوجّه كل احتياج إلى الشركة الأقرب لطبيعته.', 'en', 'Each need is directed to the company best matched to it.')),
      jsonb_build_object('title', jsonb_build_object('ar', 'نقطة بداية واحدة', 'en', 'One clear starting point'), 'body', jsonb_build_object('ar', 'طلب منظم عبر واتساب المجموعة يصل إلى الجهة المناسبة.', 'en', 'A structured request through the group’s central WhatsApp.')),
      jsonb_build_object('title', jsonb_build_object('ar', 'وضوح موثوق', 'en', 'Clarity you can trust'), 'body', jsonb_build_object('ar', 'خدمات وحسابات رسمية معروضة بوضوح، من دون ادعاءات غير موثقة.', 'en', 'Verified services and official accounts, presented without unsupported claims.'))
    )
  ),
  'approved'
),
(
  'request.form', 'request_settings',
  jsonb_build_object(
    'eyebrow', jsonb_build_object('ar', 'طلب خدمة', 'en', 'Request a service'),
    'title', jsonb_build_object('ar', 'ابدأ باحتياجك. نوجّه طلبك إلى التخصص المناسب.', 'en', 'Start with your need. We’ll guide it to the right team.'),
    'body', jsonb_build_object(
      'ar', 'اختر نوع الخدمة وأضف التفاصيل الأساسية. سيُحفظ طلبك برقم مرجعي ثم تُجهّز رسالة واتساب لإرسالها إلى فريق المجموعة.',
      'en', 'Choose the service type and add the essentials. Your request is saved with a reference before a WhatsApp message is prepared for the group team.'
    ),
    'consent', jsonb_build_object(
      'ar', 'أوافق على حفظ بيانات الطلب لغرض التواصل وإدارته، وفق سياسة الخصوصية ولمدة الاحتفاظ المعلنة.',
      'en', 'I consent to storing this request for contact and management under the privacy policy and stated retention period.'
    ),
    'privacy', jsonb_build_object(
      'ar', 'تُحفظ بيانات الطلب لغرض التواصل وإدارة الخدمة، وتُجهّل بعد 24 شهرًا من إغلاق الطلب أو المشروع.',
      'en', 'Request data is stored to manage contact and service, then anonymised 24 months after the request or project is closed.'
    )
  ),
  'approved'
),
(
  'site.footer', 'page_section',
  jsonb_build_object(
    'line', jsonb_build_object('ar', 'خبرات متخصصة تحت رؤية واحدة.', 'en', 'Specialist expertise under one vision.'),
    'rights', jsonb_build_object('ar', 'جميع الحقوق محفوظة لمجموعة الريام', 'en', 'All rights reserved to Al Riam Group'),
    'whatsappLabel', jsonb_build_object('ar', 'واتساب المجموعة', 'en', 'Group WhatsApp')
  ),
  'approved'
);

insert into public.media_assets(
  id, company_id, backend, object_path, public_url, kind, mime_type, status, alt_ar, alt_en
) values
('c1111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'local', 'companies/sama-logo.png', '/companies/sama-logo.png', 'logo', 'image/png', 'published', 'شعار سما الريام', 'Sama Al Riam logo'),
('d1111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'local', 'companies/sama-cover.webp', '/companies/sama-cover.webp', 'cover', 'image/webp', 'published', 'أعمال سما الريام', 'Sama Al Riam work'),
('c2222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'local', 'companies/lanz-logo.png', '/companies/lanz-logo.png', 'logo', 'image/png', 'published', 'شعار لانز', 'Lanz logo'),
('d2222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'local', 'companies/lanz-cover.webp', '/companies/lanz-cover.webp', 'cover', 'image/webp', 'published', 'أعمال لانز', 'Lanz work'),
('c3333333-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'local', 'companies/hood-logo.png', '/companies/hood-logo.png', 'logo', 'image/png', 'published', 'شعار هود', 'Hood logo'),
('d3333333-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'local', 'companies/hood-cover.webp', '/companies/hood-cover.webp', 'cover', 'image/webp', 'published', 'أعمال هود', 'Hood work'),
('c4444444-4444-4444-8444-444444444444', '44444444-4444-4444-8444-444444444444', 'local', 'companies/abraj-logo.webp', '/companies/abraj-logo.webp', 'logo', 'image/webp', 'published', 'شعار أبراج الماس', 'Abraj Almas logo'),
('d4444444-4444-4444-8444-444444444444', '44444444-4444-4444-8444-444444444444', 'local', 'companies/abraj-cover.webp', '/companies/abraj-cover.webp', 'cover', 'image/webp', 'published', 'أعمال أبراج الماس', 'Abraj Almas work'),
('c5555555-5555-4555-8555-555555555555', '55555555-5555-4555-8555-555555555555', 'local', 'companies/broom-logo.png', '/companies/broom-logo.png', 'logo', 'image/png', 'published', 'شعار برووم', 'Broom logo'),
('d5555555-5555-4555-8555-555555555555', '55555555-5555-4555-8555-555555555555', 'local', 'companies/broom-cover.webp', '/companies/broom-cover.webp', 'cover', 'image/webp', 'published', 'أعمال برووم', 'Broom work'),
('c6666666-6666-4666-8666-666666666666', '66666666-6666-4666-8666-666666666666', 'local', 'companies/leaf-logo.jpg', '/companies/leaf-logo.jpg', 'logo', 'image/jpeg', 'published', 'شعار ليف', 'Leaf logo'),
('d6666666-6666-4666-8666-666666666666', '66666666-6666-4666-8666-666666666666', 'local', 'companies/leaf-cover.webp', '/companies/leaf-cover.webp', 'cover', 'image/webp', 'published', 'أعمال ليف', 'Leaf work');

do $$
declare
  v_snapshot jsonb;
  v_release public.site_releases%rowtype;
begin
  v_snapshot := private.build_published_snapshot();
  insert into public.site_releases(snapshot, notes)
  values (v_snapshot, 'Initial verified content seed')
  returning * into v_release;

  insert into public.published_site(singleton, release_id, payload, published_at)
  values (true, v_release.id, v_snapshot, v_release.published_at);

  update public.companies set workflow_status = 'published' where workflow_status = 'approved';
  update public.journey_steps set workflow_status = 'published' where workflow_status = 'approved';
  update public.request_needs set workflow_status = 'published' where workflow_status = 'approved';
  update public.content_items set workflow_status = 'published' where workflow_status = 'approved';
end;
$$;

commit;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'companies', 'company_services', 'company_social_links', 'journey_steps', 'request_needs', 'content_items'
  ] loop
    execute format(
      'create trigger %I after insert or update on public.%I for each row execute function private.capture_content_revision()',
      table_name || '_capture_revision', table_name
    );
  end loop;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'members', 'member_company_scopes', 'member_invites', 'companies', 'company_services',
    'company_social_links', 'journey_steps', 'journey_step_companies', 'request_needs',
    'content_items', 'media_assets', 'contacts', 'leads', 'projects', 'project_members',
    'project_tasks', 'crm_activities'
  ] loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I for each row execute function private.audit_row_change()',
      table_name || '_audit', table_name
    );
  end loop;
end;
$$;
