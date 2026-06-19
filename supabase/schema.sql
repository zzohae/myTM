-- 뭐해야됨 — Supabase 초기 스키마 (신규 프로젝트용)
-- Supabase Dashboard → SQL Editor에서 한 번 실행
--
-- 사전 준비:
--   1. Authentication → Providers → Email 활성화
--   2. Authentication → Settings → Minimum password length: 6 (PIN 6자리)
--   3. Storage → New bucket: memo-images (public)

-- ── Tables ────────────────────────────────────────────────────────────────

create table if not exists public.groups (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  main_category text not null,
  sub_category text not null,
  color_code text not null default '#a1a1aa',
  symbol text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.schedules (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  group_id bigint references public.groups (id) on delete set null,
  title text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists public.tasks (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  group_id bigint references public.groups (id) on delete set null,
  title text not null,
  description text,
  deadline timestamptz not null,
  is_completed boolean not null default false,
  completed_at timestamptz,
  is_recurring boolean not null default false,
  recurrence_type text check (
    recurrence_type is null
    or recurrence_type in ('daily', 'weekly', 'monthly')
  ),
  recurrence_days integer[],
  recurrence_date integer check (
    recurrence_date is null
    or (recurrence_date >= 1 and recurrence_date <= 31)
  ),
  created_at timestamptz not null default now()
);

create table if not exists public.memos (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  type text not null check (type in ('text', 'image')),
  body text,
  image_path text,
  created_at timestamptz not null default now()
);

create index if not exists groups_user_id_idx on public.groups (user_id);
create index if not exists schedules_user_id_idx on public.schedules (user_id);
create index if not exists schedules_start_time_idx on public.schedules (start_time);
create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists tasks_deadline_idx on public.tasks (deadline);
create index if not exists memos_user_id_idx on public.memos (user_id);

-- ── user_id auto-fill ───────────────────────────────────────────────────────

create or replace function public.set_row_user_id()
returns trigger
language plpgsql
as $$
begin
  if new.user_id is null then
    if auth.uid() is null then
      raise exception 'Not authenticated';
    end if;
    new.user_id := auth.uid();
  elsif auth.uid() is not null and new.user_id is distinct from auth.uid() then
    raise exception 'user_id mismatch';
  end if;

  return new;
end;
$$;

drop trigger if exists set_groups_user_id on public.groups;
create trigger set_groups_user_id
  before insert on public.groups
  for each row execute function public.set_row_user_id();

drop trigger if exists set_tasks_user_id on public.tasks;
create trigger set_tasks_user_id
  before insert on public.tasks
  for each row execute function public.set_row_user_id();

drop trigger if exists set_schedules_user_id on public.schedules;
create trigger set_schedules_user_id
  before insert on public.schedules
  for each row execute function public.set_row_user_id();

drop trigger if exists set_memos_user_id on public.memos;
create trigger set_memos_user_id
  before insert on public.memos
  for each row execute function public.set_row_user_id();

-- ── RLS ─────────────────────────────────────────────────────────────────────

alter table public.groups enable row level security;
alter table public.tasks enable row level security;
alter table public.schedules enable row level security;
alter table public.memos enable row level security;

drop policy if exists "groups_select_own" on public.groups;
drop policy if exists "groups_insert_own" on public.groups;
drop policy if exists "groups_update_own" on public.groups;
drop policy if exists "groups_delete_own" on public.groups;
drop policy if exists "tasks_select_own" on public.tasks;
drop policy if exists "tasks_insert_own" on public.tasks;
drop policy if exists "tasks_update_own" on public.tasks;
drop policy if exists "tasks_delete_own" on public.tasks;
drop policy if exists "schedules_select_own" on public.schedules;
drop policy if exists "schedules_insert_own" on public.schedules;
drop policy if exists "schedules_update_own" on public.schedules;
drop policy if exists "schedules_delete_own" on public.schedules;
drop policy if exists "memos_select_own" on public.memos;
drop policy if exists "memos_insert_own" on public.memos;
drop policy if exists "memos_update_own" on public.memos;
drop policy if exists "memos_delete_own" on public.memos;

create policy "groups_select_own" on public.groups
  for select to authenticated using (auth.uid() = user_id);
create policy "groups_insert_own" on public.groups
  for insert to authenticated with check (auth.uid() = user_id);
create policy "groups_update_own" on public.groups
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "groups_delete_own" on public.groups
  for delete to authenticated using (auth.uid() = user_id);

create policy "tasks_select_own" on public.tasks
  for select to authenticated using (auth.uid() = user_id);
create policy "tasks_insert_own" on public.tasks
  for insert to authenticated with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.groups g
      where g.id = group_id and g.user_id = auth.uid()
    )
  );
create policy "tasks_update_own" on public.tasks
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_delete_own" on public.tasks
  for delete to authenticated using (auth.uid() = user_id);

create policy "schedules_select_own" on public.schedules
  for select to authenticated using (auth.uid() = user_id);
create policy "schedules_insert_own" on public.schedules
  for insert to authenticated with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.groups g
      where g.id = group_id and g.user_id = auth.uid()
    )
  );
create policy "schedules_update_own" on public.schedules
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "schedules_delete_own" on public.schedules
  for delete to authenticated using (auth.uid() = user_id);

create policy "memos_select_own" on public.memos
  for select to authenticated using (auth.uid() = user_id);
create policy "memos_insert_own" on public.memos
  for insert to authenticated with check (auth.uid() = user_id);
create policy "memos_update_own" on public.memos
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "memos_delete_own" on public.memos
  for delete to authenticated using (auth.uid() = user_id);

-- ── Storage (memo-images) ───────────────────────────────────────────────────
-- Object path: {user_id}/{filename}

drop policy if exists "memo_images_select_own" on storage.objects;
drop policy if exists "memo_images_insert_own" on storage.objects;
drop policy if exists "memo_images_delete_own" on storage.objects;

create policy "memo_images_select_own" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'memo-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "memo_images_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'memo-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "memo_images_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'memo-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
