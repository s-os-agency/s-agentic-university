-- Private, one-row-per-user Material Studio workspaces.
-- Apply only after the S/Agency Supabase project is active and this SQL is approved.

create table public.university_material_studio_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  workspace jsonb not null,
  revision bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint university_material_studio_workspaces_revision_positive check (revision > 0),
  constraint university_material_studio_workspaces_workspace_object check (jsonb_typeof(workspace) = 'object')
);

alter table public.university_material_studio_workspaces enable row level security;

revoke all on table public.university_material_studio_workspaces from anon, authenticated;
grant select, insert, update, delete on table public.university_material_studio_workspaces to authenticated;

create policy "material_studio_workspace_select_own"
  on public.university_material_studio_workspaces
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "material_studio_workspace_insert_own"
  on public.university_material_studio_workspaces
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "material_studio_workspace_update_own"
  on public.university_material_studio_workspaces
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "material_studio_workspace_delete_own"
  on public.university_material_studio_workspaces
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

comment on table public.university_material_studio_workspaces is
  'Account-private Material Studio JSON workspaces with client-managed revision numbers.';
