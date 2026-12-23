-- A missing entitlement means Free. The browser has read-only access to its own row.
-- No customer email, exercise data or payment details are duplicated in this table.
create table public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  premium_active boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.entitlements enable row level security;
revoke all on table public.entitlements from public, anon, authenticated;
grant select on table public.entitlements to authenticated;
grant select, insert, update, delete on table public.entitlements to service_role;

create policy entitlement_read_own
  on public.entitlements
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

comment on table public.entitlements is
  'Server-managed Premium entitlements. Missing row means Free. Never use client-side state as proof of purchase.';
