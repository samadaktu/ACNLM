-- ============================================================================
-- ACN LIBRARY MANAGEMENT: 3-TIER ROLES, BOOKING DATES, PRIVACY & ACN SECURITY
-- ============================================================================

-- 1. Extend user_role enum to support 'librarian' and 'super_admin'
-- Note: PostgreSQL requires committing new enum values before using them in queries.
-- If running in Supabase SQL Editor, run these two statements first if needed:
alter type public.user_role add value if not exists 'librarian';
alter type public.user_role add value if not exists 'super_admin';

-- 2. Add booking date window columns to book_requests
alter table public.book_requests
  add column if not exists booking_from date,
  add column if not exists booking_to date;

alter table public.book_requests
  drop constraint if exists check_booking_date_range;

alter table public.book_requests
  add constraint check_booking_date_range
  check (booking_to is null or booking_from is null or booking_to >= booking_from);

-- 3. Role Helper Functions (SECURITY DEFINER to avoid RLS recursion)
create or replace function public.is_super_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role::text = 'super_admin'
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role::text in ('admin', 'librarian', 'super_admin')
  );
$$;

-- 4. Protect profile role from self-escalation; only Super Admin can change roles
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    -- Force all self-signups to student role
    if not public.is_super_admin() then
      new.role := 'student';
    end if;
    return new;
  end if;

  if new.role is distinct from old.role then
    -- Allow Supabase SQL Editor / service_role (auth.uid() is null) or an authenticated Super Admin
    if auth.uid() is not null and not public.is_super_admin() then
      raise exception 'Only a Super Admin can assign or modify user roles.';
    end if;
  end if;

  return new;
end;
$$;

-- 5. Enforce ACN-only email domain at the database layer on signup
create or replace function public.enforce_acn_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(trim(new.email)) !~ '@(acn\.edu|acn\.edu\.in)$' then
    raise exception 'Registration is restricted to ACN college email addresses (@acn.edu or @acn.edu.in).';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_acn_email on public.profiles;
create trigger trg_enforce_acn_email
  before insert on public.profiles
  for each row execute function public.enforce_acn_email();

-- 6. Privacy-Safe Public Booking Windows RPC
-- Returns ONLY book_id, status, booking_from, booking_to. Zero student PII exposed.
create or replace function public.get_public_booking_windows()
returns table (
  id uuid,
  book_id uuid,
  status public.book_request_status,
  booking_from date,
  booking_to date
)
language sql
security definer
stable
set search_path = public
as $$
  select
    r.id,
    r.book_id,
    r.status,
    coalesce(r.booking_from, r.submitted_at::date) as booking_from,
    coalesce(r.booking_to, (r.submitted_at::date + interval '7 days')::date) as booking_to
  from public.book_requests r
  where r.status in ('submitted', 'approved_allotted', 'issued');
$$;

grant execute on function public.get_public_booking_windows() to anon, authenticated;

-- 7. Super Admin Role Management RPCs
create or replace function public.super_admin_set_user_role(
  p_target_user_id uuid,
  p_new_role public.user_role
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required.';
  end if;

  if p_target_user_id = auth.uid() then
    raise exception 'You cannot modify your own Super Admin role.';
  end if;

  update public.profiles
  set role = p_new_role, updated_at = now()
  where id = p_target_user_id;

  if not found then
    raise exception 'Target user profile not found.';
  end if;
end;
$$;

create or replace function public.super_admin_remove_user(
  p_target_user_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required.';
  end if;

  if p_target_user_id = auth.uid() then
    raise exception 'You cannot remove your own active Super Admin account.';
  end if;

  delete from public.profiles where id = p_target_user_id;
end;
$$;

grant execute on function public.super_admin_set_user_role(uuid, public.user_role) to authenticated;
grant execute on function public.super_admin_remove_user(uuid) to authenticated;

-- 8. Staff Profile Visibility Policy (Librarians & Super Admins can view profiles; students only their own)
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users read own profile; staff read all profiles"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());
