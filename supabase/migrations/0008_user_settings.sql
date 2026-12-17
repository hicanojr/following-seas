-- Fair Winds: per-user display settings.
--
-- One row per user. Only the link accent color for now. The value is checked in
-- the database so a bad value can never be stored, and the app only maps it to a
-- fixed set of CSS values; it never writes the stored text into a style rule.
--
-- Same rules as 0001: user_id defaults to auth.uid(), Row Level Security limits
-- every operation to the owner's row. No delete policy: a row is reset, not removed.

create table public.user_settings (
  user_id     uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  accent      text not null default 'teal' check (accent in ('teal', 'blue', 'plum')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.user_settings is 'Per-user display settings. One row per user.';
comment on column public.user_settings.accent is 'Link accent color. One of teal, blue, plum.';

create trigger user_settings_set_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

alter table public.user_settings enable row level security;

create policy user_settings_select_own on public.user_settings
  for select to authenticated using (user_id = (select auth.uid()));
create policy user_settings_insert_own on public.user_settings
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_settings_update_own on public.user_settings
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
