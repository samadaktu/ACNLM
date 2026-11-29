-- ============================================================================
-- ACN LIBRARY MANAGEMENT: COMPLETE SUPABASE SETUP SCRIPT
-- Run this entire script once in Supabase Dashboard -> SQL Editor -> New Query.
-- It is safe to re-run (idempotent) and includes:
--   1. Enums, Tables, Indexes
--   2. Auth Signup Trigger (auto-creates student profile on signup)
--   3. Role Escalation Protection + Availability Alert Trigger
--   4. Atomic Admin & Resource RPC Functions
--   5. Row Level Security (RLS) on every table
--   6. Storage Buckets & 20 MB File Policies
--   7. Supabase Realtime Publication
--   8. 40 Seed Textbooks
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. ENUMS
-- ----------------------------------------------------------------------------
do $$ begin create type user_role as enum ('student', 'admin'); exception when duplicate_object then null; end $$;
do $$ begin create type book_status as enum ('available', 'issued', 'unavailable'); exception when duplicate_object then null; end $$;
do $$ begin
  create type book_request_status as enum (
    'submitted', 'under_review', 'waiting', 'approved_allotted',
    'issued', 'returned', 'rejected', 'cancelled'
  );
exception when duplicate_object then null; end $$;
do $$ begin create type resource_type as enum ('notes', 'pdf', 'pyq'); exception when duplicate_object then null; end $$;
do $$ begin
  create type resource_status as enum ('pending_review', 'approved', 'rejected', 'changes_requested');
exception when duplicate_object then null; end $$;
do $$ begin
  create type notes_request_status as enum ('submitted', 'in_progress', 'fulfilled', 'closed');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- 2. TABLES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  mobile text not null default '',
  email text not null,
  course_branch text not null default 'Computer Science & Engineering',
  year_semester text not null default 'Year 1, Sem 1',
  roll_number text,
  role user_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  author text not null,
  subject text not null,
  category text not null,
  edition_year text not null,
  isbn text,
  description text not null,
  cover_url text,
  shelf_location text not null,
  total_copies int not null check (total_copies >= 0),
  available_copies int not null check (available_copies >= 0 and available_copies <= total_copies),
  status book_status not null default 'available',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.book_requests (
  id uuid primary key default uuid_generate_v4(),
  book_id uuid not null references public.books(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  student_name text not null,
  student_mobile text not null default '',
  student_email text not null,
  course_branch text not null,
  year_semester text not null,
  roll_number text,
  message text,
  status book_request_status not null default 'submitted',
  rejection_reason text,
  admin_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  allotted_at timestamptz,
  issued_at timestamptz,
  returned_at timestamptz,
  rejected_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.availability_alerts (
  id uuid primary key default uuid_generate_v4(),
  book_id uuid not null references public.books(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  is_active boolean not null default true,
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint unique_active_alert_per_student_book unique (book_id, student_id)
);

create table if not exists public.resources (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  subject text not null,
  course_branch text not null,
  semester_year text not null,
  topic text not null,
  type resource_type not null default 'notes',
  file_path text not null,
  file_size_bytes bigint,
  mime_type text,
  uploader_id uuid not null references public.profiles(id) on delete cascade,
  uploader_role user_role not null default 'student',
  status resource_status not null default 'pending_review',
  admin_feedback text,
  download_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notes_requests (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  subject_topic text not null,
  course_branch text not null,
  semester_year text not null,
  resource_type resource_type not null default 'notes',
  details text,
  status notes_request_status not null default 'submitted',
  linked_resource_id uuid references public.resources(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'general',
  related_book_id uuid references public.books(id) on delete set null,
  related_request_id uuid references public.book_requests(id) on delete set null,
  related_resource_id uuid references public.resources(id) on delete set null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES
-- ----------------------------------------------------------------------------
create index if not exists idx_books_status on public.books(status);
create index if not exists idx_books_subject on public.books(subject);
create index if not exists idx_books_category on public.books(category);
create index if not exists idx_book_requests_student on public.book_requests(student_id);
create index if not exists idx_book_requests_book on public.book_requests(book_id);
create index if not exists idx_book_requests_status on public.book_requests(status);
create index if not exists idx_alerts_book_active on public.availability_alerts(book_id, is_active);
create index if not exists idx_resources_status on public.resources(status);
create index if not exists idx_resources_course_sem on public.resources(course_branch, semester_year);
create index if not exists idx_notifications_recipient_unread on public.notifications(recipient_id, is_read);

-- ----------------------------------------------------------------------------
-- 4. AUTH TRIGGER & SECURITY HELPERS
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create student profile row when a user signs up in Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id, full_name, mobile, email, course_branch, year_semester, roll_number, role
  )
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'mobile', ''),
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data->>'course_branch', ''), 'Computer Science & Engineering'),
    coalesce(nullif(new.raw_user_meta_data->>'year_semester', ''), 'Year 1, Sem 1'),
    nullif(new.raw_user_meta_data->>'roll_number', ''),
    'student'::user_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Prevent students from escalating their own role (SQL Editor / service_role still allowed)
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_user in ('authenticated', 'anon') and not public.is_admin() then
      new.role := old.role;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trigger_protect_profile_role on public.profiles;
create trigger trigger_protect_profile_role
before update on public.profiles
for each row execute function public.protect_profile_role();

-- Trigger: notify students with active alerts when book becomes available
create or replace function public.handle_book_availability_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  if (old.available_copies = 0 and new.available_copies > 0) or (old.status != 'available' and new.status = 'available') then
    for r in
      select id, student_id
      from public.availability_alerts
      where book_id = new.id and is_active = true
    loop
      insert into public.notifications (recipient_id, title, message, type, related_book_id)
      values (
        r.student_id,
        'Book Now Available',
        'A copy of "' || new.title || '" is back on the shelf (' || new.shelf_location || '). Active alert cleared; please submit a request to reserve.',
        'alert_available',
        new.id
      );

      update public.availability_alerts
      set is_active = false, notified_at = now()
      where id = r.id;
    end loop;
  end if;
  return new;
end;
$$;

drop trigger if exists trigger_notify_book_availability on public.books;
create trigger trigger_notify_book_availability
after update on public.books
for each row execute function public.handle_book_availability_change();

-- ----------------------------------------------------------------------------
-- 5. ATOMIC RPCS FOR ADMIN & RESOURCE ACTIONS
-- ----------------------------------------------------------------------------
create or replace function public.admin_allot_request(p_request_id uuid, p_admin_note text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then raise exception 'Unauthorized: Administrator privileges required.'; end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
  if not found then raise exception 'Request not found.'; end if;

  select * into v_book from public.books where id = v_req.book_id for update;
  if not found then raise exception 'Book not found.'; end if;
  if v_book.available_copies <= 0 then raise exception 'Cannot allot: No copies available.'; end if;

  update public.books
  set available_copies = available_copies - 1,
      status = case when (available_copies - 1) = 0 then 'issued'::book_status else 'available'::book_status end,
      updated_at = now()
  where id = v_book.id;

  update public.book_requests
  set status = 'approved_allotted',
      allotted_at = now(),
      admin_note = coalesce(p_admin_note, admin_note),
      updated_at = now()
  where id = p_request_id;

  insert into public.notifications (recipient_id, title, message, type, related_book_id, related_request_id)
  values (
    v_req.student_id,
    'Book Ready for Pickup',
    'Your request for "' || v_book.title || '" has been approved. Please collect it from the circulation desk (' || v_book.shelf_location || ').',
    'request_update',
    v_book.id,
    v_req.id
  );

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_issue_book(p_request_id uuid, p_admin_note text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then raise exception 'Unauthorized.'; end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
  if not found then raise exception 'Request not found.'; end if;
  select * into v_book from public.books where id = v_req.book_id;

  update public.book_requests
  set status = 'issued',
      issued_at = now(),
      admin_note = coalesce(p_admin_note, admin_note),
      updated_at = now()
  where id = p_request_id;

  insert into public.notifications (recipient_id, title, message, type, related_book_id, related_request_id)
  values (
    v_req.student_id,
    'Book Issued',
    'You have checked out "' || v_book.title || '". Please return it in good condition at the circulation desk.',
    'request_update',
    v_book.id,
    v_req.id
  );

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_return_book(p_request_id uuid, p_admin_note text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then raise exception 'Unauthorized.'; end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
  if not found then raise exception 'Request not found.'; end if;
  select * into v_book from public.books where id = v_req.book_id for update;

  update public.books
  set available_copies = least(total_copies, available_copies + 1),
      status = 'available'::book_status,
      updated_at = now()
  where id = v_book.id;

  update public.book_requests
  set status = 'returned',
      returned_at = now(),
      admin_note = coalesce(p_admin_note, admin_note),
      updated_at = now()
  where id = p_request_id;

  insert into public.notifications (recipient_id, title, message, type, related_book_id, related_request_id)
  values (
    v_req.student_id,
    'Book Return Recorded',
    'Return of "' || v_book.title || '" has been registered. Thank you.',
    'request_update',
    v_book.id,
    v_req.id
  );

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_reject_request(
  p_request_id uuid,
  p_rejection_reason text,
  p_admin_note text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then raise exception 'Unauthorized.'; end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
  if not found then raise exception 'Request not found.'; end if;
  select * into v_book from public.books where id = v_req.book_id;

  if v_req.status = 'approved_allotted' then
    update public.books
    set available_copies = least(total_copies, available_copies + 1),
        status = 'available'::book_status,
        updated_at = now()
    where id = v_book.id;
  end if;

  update public.book_requests
  set status = 'rejected',
      rejection_reason = p_rejection_reason,
      admin_note = coalesce(p_admin_note, admin_note),
      rejected_at = now(),
      updated_at = now()
  where id = p_request_id;

  insert into public.notifications (recipient_id, title, message, type, related_book_id, related_request_id)
  values (
    v_req.student_id,
    'Request Not Approved',
    'Your request for "' || v_book.title || '" could not be approved. Reason: ' || coalesce(p_rejection_reason, 'Copies allocated to coursework reservations.'),
    'request_update',
    v_book.id,
    v_req.id
  );

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_review_resource(
  p_resource_id uuid,
  p_status resource_status,
  p_feedback text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_res public.resources%rowtype;
  v_title text;
  v_msg text;
begin
  if not public.is_admin() then raise exception 'Unauthorized.'; end if;

  select * into v_res from public.resources where id = p_resource_id for update;
  if not found then raise exception 'Resource not found.'; end if;

  update public.resources
  set status = p_status,
      admin_feedback = coalesce(p_feedback, admin_feedback),
      updated_at = now()
  where id = p_resource_id;

  if p_status = 'approved' then
    v_title := 'Resource Approved & Published';
    v_msg := 'Your uploaded resource "' || v_res.title || '" has been approved by library staff and is now public.';
  elsif p_status = 'changes_requested' then
    v_title := 'Revision Requested on Resource';
    v_msg := 'Notes review for "' || v_res.title || '": ' || coalesce(p_feedback, 'Please update formatting.');
  else
    v_title := 'Resource Not Approved';
    v_msg := 'Your submission "' || v_res.title || '" was not accepted. ' || coalesce(p_feedback, '');
  end if;

  insert into public.notifications (recipient_id, title, message, type, related_resource_id)
  values (v_res.uploader_id, v_title, v_msg, 'resource_review', v_res.id);

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_update_notes_request(
  p_notes_request_id uuid,
  p_status notes_request_status,
  p_linked_resource_id uuid default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.notes_requests%rowtype;
begin
  if not public.is_admin() then raise exception 'Unauthorized.'; end if;

  select * into v_req from public.notes_requests where id = p_notes_request_id for update;
  if not found then raise exception 'Notes request not found.'; end if;

  update public.notes_requests
  set status = p_status,
      linked_resource_id = coalesce(p_linked_resource_id, linked_resource_id),
      updated_at = now()
  where id = p_notes_request_id;

  if p_status = 'fulfilled' then
    insert into public.notifications (recipient_id, title, message, type, related_resource_id)
    values (
      v_req.student_id,
      'Notes Request Fulfilled',
      'The material for "' || v_req.subject_topic || '" has been added to the library archive.',
      'notes_fulfilled',
      p_linked_resource_id
    );
  end if;

  return json_build_object('success', true);
end;
$$;

create or replace function public.admin_broadcast_announcement(p_title text, p_message text)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Unauthorized.'; end if;

  insert into public.notifications (recipient_id, title, message, type)
  select id, p_title, p_message, 'system'
  from public.profiles;

  return json_build_object('success', true);
end;
$$;

create or replace function public.increment_resource_download(p_resource_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.resources
  set download_count = download_count + 1
  where id = p_resource_id and status = 'approved';
$$;

grant execute on function public.increment_resource_download(uuid) to anon, authenticated;
grant execute on function public.admin_allot_request(uuid, text) to authenticated;
grant execute on function public.admin_issue_book(uuid, text) to authenticated;
grant execute on function public.admin_return_book(uuid, text) to authenticated;
grant execute on function public.admin_reject_request(uuid, text, text) to authenticated;
grant execute on function public.admin_review_resource(uuid, resource_status, text) to authenticated;
grant execute on function public.admin_update_notes_request(uuid, notes_request_status, uuid) to authenticated;
grant execute on function public.admin_broadcast_announcement(text, text) to authenticated;

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.book_requests enable row level security;
alter table public.availability_alerts enable row level security;
alter table public.resources enable row level security;
alter table public.notes_requests enable row level security;
alter table public.notifications enable row level security;

-- PROFILES
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own non-role profile fields" on public.profiles;
create policy "Users can update own non-role profile fields" on public.profiles
for update using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can insert own profile on signup" on public.profiles;
create policy "Users can insert own profile on signup" on public.profiles
for insert with check (auth.uid() = id and role = 'student');

-- BOOKS
drop policy if exists "Anyone can read books" on public.books;
create policy "Anyone can read books" on public.books for select using (true);

drop policy if exists "Admin can insert books" on public.books;
create policy "Admin can insert books" on public.books for insert with check (public.is_admin());

drop policy if exists "Admin can update books" on public.books;
create policy "Admin can update books" on public.books for update using (public.is_admin());

drop policy if exists "Admin can delete books" on public.books;
create policy "Admin can delete books" on public.books for delete using (public.is_admin());

-- BOOK REQUESTS
drop policy if exists "Students read own requests, admin reads all" on public.book_requests;
create policy "Students read own requests, admin reads all" on public.book_requests
for select using (auth.uid() = student_id or public.is_admin());

drop policy if exists "Students can submit request" on public.book_requests;
create policy "Students can submit request" on public.book_requests
for insert with check (auth.uid() = student_id and status = 'submitted');

drop policy if exists "Students can cancel, admin can update requests" on public.book_requests;
create policy "Students can cancel, admin can update requests" on public.book_requests
for update using ((auth.uid() = student_id and status = 'submitted') or public.is_admin());

-- AVAILABILITY ALERTS
drop policy if exists "Students read own alerts, admin reads all" on public.availability_alerts;
create policy "Students read own alerts, admin reads all" on public.availability_alerts
for select using (auth.uid() = student_id or public.is_admin());

drop policy if exists "Students can create alerts" on public.availability_alerts;
create policy "Students can create alerts" on public.availability_alerts
for insert with check (auth.uid() = student_id);

drop policy if exists "Students can toggle/delete own alerts" on public.availability_alerts;
create policy "Students can toggle/delete own alerts" on public.availability_alerts
for delete using (auth.uid() = student_id or public.is_admin());

drop policy if exists "Students can update own alerts" on public.availability_alerts;
create policy "Students can update own alerts" on public.availability_alerts
for update using (auth.uid() = student_id or public.is_admin());

-- RESOURCES
drop policy if exists "Anyone reads approved resources; uploader reads own" on public.resources;
create policy "Anyone reads approved resources; uploader reads own" on public.resources
for select using (status = 'approved' or auth.uid() = uploader_id or public.is_admin());

drop policy if exists "Students can upload resources" on public.resources;
create policy "Students can upload resources" on public.resources
for insert with check (
  (auth.uid() = uploader_id and status = 'pending_review') or public.is_admin()
);

drop policy if exists "Admin updates resources; student updates own pending" on public.resources;
create policy "Admin updates resources; student updates own pending" on public.resources
for update using (public.is_admin() or (auth.uid() = uploader_id and status = 'changes_requested'));

drop policy if exists "Admin can delete resources" on public.resources;
create policy "Admin can delete resources" on public.resources
for delete using (public.is_admin() or (auth.uid() = uploader_id and status = 'pending_review'));

-- NOTES REQUESTS
drop policy if exists "Students read own notes requests; admin reads all" on public.notes_requests;
create policy "Students read own notes requests; admin reads all" on public.notes_requests
for select using (auth.uid() = student_id or public.is_admin());

drop policy if exists "Students can submit notes requests" on public.notes_requests;
create policy "Students can submit notes requests" on public.notes_requests
for insert with check (auth.uid() = student_id);

drop policy if exists "Admin can update notes requests" on public.notes_requests;
create policy "Admin can update notes requests" on public.notes_requests
for update using (public.is_admin());

-- NOTIFICATIONS
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications
for select using (auth.uid() = recipient_id or public.is_admin());

drop policy if exists "Users can mark own notifications as read" on public.notifications;
create policy "Users can mark own notifications as read" on public.notifications
for update using (auth.uid() = recipient_id);

-- ----------------------------------------------------------------------------
-- 7. STORAGE BUCKETS & POLICIES (20 MB Limit, Approved Types Only)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'private-uploads',
    'private-uploads',
    false,
    20971520,
    array[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png'
    ]
  ),
  (
    'public-resources',
    'public-resources',
    true,
    20971520,
    array[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png'
    ]
  )
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  execute $sql$
    drop policy if exists "Owner and admin can read private uploads" on storage.objects;
    create policy "Owner and admin can read private uploads" on storage.objects
    for select using (
      bucket_id = 'private-uploads' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
    );

    drop policy if exists "Users can upload to private-uploads" on storage.objects;
    create policy "Users can upload to private-uploads" on storage.objects
    for insert with check (
      bucket_id = 'private-uploads' and auth.uid()::text = (storage.foldername(name))[1]
    );

    drop policy if exists "Public can read public-resources" on storage.objects;
    create policy "Public can read public-resources" on storage.objects
    for select using (bucket_id = 'public-resources');

    drop policy if exists "Admin can manage public-resources" on storage.objects;
    create policy "Admin can manage public-resources" on storage.objects
    for all using (bucket_id = 'public-resources' and public.is_admin());
  $sql$;
exception
  when insufficient_privilege then
    raise notice 'Skipped storage.objects policies due to permissions; configure via Storage UI if needed.';
end $$;

-- ----------------------------------------------------------------------------
-- 8. REALTIME PUBLICATION
-- ----------------------------------------------------------------------------
do $$ begin alter publication supabase_realtime add table public.books; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.book_requests; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.resources; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.notes_requests; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.notifications; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.availability_alerts; exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- 9. SEED 40 REALISTIC ACADEMIC BOOKS
-- ----------------------------------------------------------------------------
insert into public.books (id, title, author, subject, category, edition_year, isbn, description, shelf_location, total_copies, available_copies, status)
values
  ('10000000-0000-0000-0000-000000000001', 'Introduction to Algorithms', 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', 'Computer Science', 'Core Text', '4th Edition (2022)', '978-0262046305', 'Comprehensive textbook covering modern algorithmic paradigms, dynamic programming, graph algorithms, and NP-completeness.', 'CS-ALG-01', 8, 3, 'available'),
  ('10000000-0000-0000-0000-000000000002', 'Operating System Concepts', 'Abraham Silberschatz, Peter B. Galvin, Greg Gagne', 'Computer Science', 'Core Text', '10th Edition (2018)', '978-1119800361', 'Fundamental operating systems architecture: virtualization, storage management, concurrency, deadlocks, and distributed systems.', 'CS-SYS-03', 6, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000003', 'Database System Concepts', 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan', 'Information Technology', 'Core Text', '7th Edition (2019)', '978-0078022159', 'Relational data models, SQL-99, indexing schemes (B-Trees, hashing), query optimization, transaction recovery, and NoSQL.', 'IT-DBS-02', 7, 2, 'available'),
  ('10000000-0000-0000-0000-000000000004', 'Computer Networking: A Top-Down Approach', 'James F. Kurose, Keith W. Ross', 'Electronics & Comm', 'Core Text', '8th Edition (2021)', '978-0136681557', 'Internet protocol suite examined from application layer down to link layer, including congestion control and wireless networks.', 'EC-NET-01', 5, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000005', 'Modern Control Engineering', 'Katsuhiko Ogata', 'Electrical Engineering', 'Reference', '5th Edition (2010)', '978-0136156734', 'State-space analysis, root-locus techniques, PID controllers, transient response analysis, and MATLAB computational methods.', 'EE-CTL-04', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000006', 'Signals and Systems', 'Alan V. Oppenheim, Alan S. Willsky, S. Hamid Nawab', 'Electronics & Comm', 'Core Text', '2nd Edition (1997)', '978-0138147570', 'Continuous and discrete-time Fourier series, Laplace transforms, z-transforms, filtering, sampling theory, and modulation.', 'EC-SIG-02', 6, 2, 'available'),
  ('10000000-0000-0000-0000-000000000007', 'Microelectronic Circuits', 'Adel S. Sedra, Kenneth C. Smith, Tony Chan Carusone', 'Electronics & Comm', 'Core Text', '8th Edition (2020)', '978-0190853464', 'Bipolar and MOS transistor physics, operational amplifier circuits, frequency response, feedback configurations, and IC design.', 'EC-CKT-05', 5, 3, 'available'),
  ('10000000-0000-0000-0000-000000000008', 'Engineering Mechanics: Statics and Dynamics', 'R.C. Hibbeler', 'Mechanical Engineering', 'Core Text', '14th Edition (2016)', '978-0133918922', 'Vector equilibrium of particles and rigid bodies, structural trusses, internal shear-moment diagrams, kinematics, and kinetics.', 'ME-MEC-01', 8, 4, 'available'),
  ('10000000-0000-0000-0000-000000000009', 'Fundamentals of Thermodynamics', 'Claus Borgnakke, Richard E. Sonntag', 'Mechanical Engineering', 'Core Text', '10th Edition (2020)', '978-1119721765', 'Classical thermodynamic laws, entropy calculations, ideal vapor cycles, gas turbine propulsion, and combustion stoichiometry.', 'ME-THM-03', 4, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000010', 'Fluid Mechanics', 'Frank M. White, Henry Xue', 'Mechanical Engineering', 'Reference', '9th Edition (2021)', '978-1260575545', 'Navier-Stokes equations, boundary layer theory, pipe flow losses, dimensional similitude, and compressible nozzle flows.', 'ME-FLD-02', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000011', 'Structural Analysis', 'Aslam Kassimali', 'Civil Engineering', 'Core Text', '6th Edition (2020)', '978-1337630931', 'Statically determinate and indeterminate structures, slope-deflection methods, moment distribution, and matrix stiffness analysis.', 'CE-STR-01', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000012', 'Soil Mechanics and Foundations', 'Muni Budhu', 'Civil Engineering', 'Reference', '3rd Edition (2011)', '978-0470556849', 'Effective stress principle, consolidation settlement, Mohr-Coulomb shear strength, bearing capacity of footings, and slope stability.', 'CE-GEO-02', 3, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000013', 'Reinforced Concrete Design', 'S. Unnikrishna Pillai, Devdas Menon', 'Civil Engineering', 'Standard Code Guide', '4th Edition (2021)', '978-9354600128', 'Limit state design conforming to IS 456:2000 for flexural members, shear beams, torsion, compression columns, and foundation slabs.', 'CE-CON-04', 6, 3, 'available'),
  ('10000000-0000-0000-0000-000000000014', 'Advanced Engineering Mathematics', 'Erwin Kreyszig', 'Mathematics', 'Core Text', '10th Edition (2011)', '978-0470458365', 'Ordinary differential equations, Fourier transforms, partial differential equations, complex analysis, and vector calculus.', 'MA-ENG-01', 10, 5, 'available'),
  ('10000000-0000-0000-0000-000000000015', 'Linear Algebra and Its Applications', 'Gilbert Strang', 'Mathematics', 'Reference', '5th Edition (2016)', '978-0030105678', 'Vector spaces, orthogonal projections, Gram-Schmidt orthogonalization, eigenvalues, singular value decomposition (SVD).', 'MA-LAL-02', 6, 2, 'available'),
  ('10000000-0000-0000-0000-000000000016', 'Probability and Statistics for Engineers', 'Richard A. Johnson, Irwin Miller, John E. Freund', 'Mathematics', 'Core Text', '9th Edition (2017)', '978-0134494043', 'Discrete/continuous distributions, hypothesis testing, ANOVA, linear regression, Markov chains, and reliability assessment.', 'MA-STA-03', 5, 3, 'available'),
  ('10000000-0000-0000-0000-000000000017', 'Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', 'Computer Science', 'Core Text', '8th Edition (2019)', '978-1259676512', 'Propositional logic, set theory, induction, recurrence relations, graph connectivity, Euler/Hamiltonian paths, and boolean algebra.', 'CS-DSC-02', 7, 4, 'available'),
  ('10000000-0000-0000-0000-000000000018', 'Compilers: Principles, Techniques, and Tools', 'Alfred V. Aho, Monica S. Lam, Ravi Sethi, Jeffrey D. Ullman', 'Computer Science', 'Reference', '2nd Edition (2006)', '978-0321486813', 'Lexical parsing (LL/LR tables), syntax-directed translation, intermediate code generation, data-flow analysis, and optimization.', 'CS-CMP-05', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000019', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell, Peter Norvig', 'Computer Science', 'Core Text', '4th Edition (2020)', '978-0134610993', 'Informed search, adversarial minimax, constraint satisfaction, probabilistic reasoning, reinforcement learning, and deep models.', 'CS-ART-01', 6, 2, 'available'),
  ('10000000-0000-0000-0000-000000000020', 'Deep Learning', 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', 'Computer Science', 'Monograph', '1st Edition (2016)', '978-0262035613', 'Deep feedforward networks, regularization, convolutional architectures, sequence models, autoencoders, and generative models.', 'CS-LRN-03', 4, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000021', 'Electric Machinery Fundamentals', 'Stephen J. Chapman', 'Electrical Engineering', 'Core Text', '5th Edition (2011)', '978-0073529547', 'Transformers, AC synchronous generators, three-phase induction machines, DC motor characteristics, and power ratings.', 'EE-MCH-01', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000022', 'Power System Analysis', 'John J. Grainger, William D. Stevenson Jr.', 'Electrical Engineering', 'Core Text', '1st Edition (1994)', '978-0070612938', 'Transmission line modeling, symmetrical components, power flow algorithms (Gauss-Seidel, Newton-Raphson), and fault studies.', 'EE-PWR-02', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000023', 'Digital Signal Processing: Principles, Algorithms & Apps', 'John G. Proakis, Dimitris G. Manolakis', 'Electronics & Comm', 'Core Text', '4th Edition (2007)', '978-0131873742', 'Discrete-time system characterization, FFT algorithms, FIR/IIR filter design, adaptive filtering, and finite register length effects.', 'EC-DSP-03', 5, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000024', 'Electromagnetic Waves and Radiating Systems', 'Edward C. Jordan, Keith G. Balmain', 'Electronics & Comm', 'Classic Reference', '2nd Edition (1968)', '978-0132499958', 'Maxwell field equations, plane wave propagation, waveguides, cavity resonators, dipole antennas, and radiation patterns.', 'EC-EMW-04', 3, 1, 'available'),
  ('10000000-0000-0000-0000-000000000025', 'Heat and Mass Transfer: Fundamentals & Applications', 'Yunus A. Cengel, Afshin J. Ghajar', 'Mechanical Engineering', 'Core Text', '6th Edition (2020)', '978-0073398181', 'Steady and transient conduction, forced convection over surfaces, boiling/condensation, radiation exchange, and heat exchangers.', 'ME-HTM-04', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000026', 'Manufacturing Engineering and Technology', 'Serope Kalpakjian, Steven R. Schmid', 'Mechanical Engineering', 'Reference', '8th Edition (2020)', '978-0135228609', 'Metal casting, forming, machining, additive manufacturing, metrology, and CNC manufacturing economics.', 'ME-MFG-01', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000027', 'Environmental Engineering: Fundamentals, Sustainability & Design', 'James R. Mihelcic, Julie B. Zimmerman', 'Civil Engineering', 'Core Text', '2nd Edition (2014)', '978-1118741498', 'Water quality parameters, wastewater treatment plant sizing, air pollutant dispersion, solid waste management, and green metrics.', 'CE-ENV-03', 4, 2, 'available'),
  ('10000000-0000-0000-0000-000000000028', 'Surveying: Theory and Practice', 'James M. Anderson, Edward M. Mikhail', 'Civil Engineering', 'Standard Guide', '7th Edition (1998)', '978-0070159143', 'Leveling methods, theodolite traversing, triangulation adjustments, tachometry, photogrammetry, and GNSS satellite positioning.', 'CE-SUR-01', 4, 2, 'available'),
  ('10000000-0000-0000-0000-000000000029', 'Computer Architecture: A Quantitative Approach', 'John L. Hennessy, David A. Patterson', 'Computer Science', 'Advanced Text', '6th Edition (2017)', '978-0128119051', 'Instruction-level parallelism, dynamic scheduling, cache hierarchies, GPU computing, and domain-specific architectures.', 'CS-ARC-04', 5, 1, 'available'),
  ('10000000-0000-0000-0000-000000000030', 'Software Engineering: A Practitioner’s Approach', 'Roger S. Pressman, Bruce R. Maxim', 'Information Technology', 'Core Text', '9th Edition (2020)', '978-1260548006', 'Agile methodologies, requirements modeling, architectural design patterns, software testing paradigms, and DevOps release pipelines.', 'IT-SWE-01', 6, 3, 'available'),
  ('10000000-0000-0000-0000-000000000031', 'Cryptography and Network Security', 'William Stallings', 'Information Technology', 'Core Text', '8th Edition (2022)', '978-0137523658', 'Symmetric encryption (AES), public key cryptography (RSA, ECC), digital signatures, authentication protocols, and IPsec/TLS.', 'IT-SEC-03', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000032', 'VLSI Design Techniques for Analog and Digital Circuits', 'Randall L. Geiger, Phillip E. Allen, Noel R. Strader', 'Electronics & Comm', 'Monograph', '1st Edition (1990)', '978-0070232532', 'CMOS layout geometry, parasitic extraction, delay estimation, dynamic logic gates, clock distribution, and memory arrays.', 'EC-VLS-01', 3, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000033', 'Power Electronics: Converters, Applications and Design', 'Ned Mohan, Tore M. Undeland, William P. Robbins', 'Electrical Engineering', 'Core Text', '3rd Edition (2003)', '978-0471226932', 'Switch-mode DC-DC converters, phase-controlled rectifiers, PWM inverters, harmonic mitigation, and gate drive circuits.', 'EE-PEL-03', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000034', 'Machine Design: An Integrated Approach', 'Robert L. Norton', 'Mechanical Engineering', 'Reference', '6th Edition (2020)', '978-0135184233', 'Stress concentrations, fatigue failure criteria (Goodman, Gerber), helical gears, rolling-contact bearings, and bolted joints.', 'ME-DSN-05', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000035', 'Transportation Engineering and Planning', 'C.S. Papacostas, P.D. Prevedouros', 'Civil Engineering', 'Core Text', '3rd Edition (2001)', '978-0130814197', 'Four-step travel forecasting model, highway capacity manual standards, geometric pavement design, and signalized intersections.', 'CE-TRN-02', 3, 1, 'available'),
  ('10000000-0000-0000-0000-000000000036', 'Numerical Methods for Engineers', 'Steven C. Chapra, Raymond P. Canale', 'Mathematics', 'Core Text', '8th Edition (2021)', '978-1260571387', 'Root-finding bisection, Runge-Kutta numerical integration, finite difference methods for PDEs, and optimization.', 'MA-NUM-04', 6, 4, 'available'),
  ('10000000-0000-0000-0000-000000000037', 'Cloud Computing: Concepts, Technology & Architecture', 'Thomas Erl, Ricardo Puttini, Zaigham Mahmood', 'Information Technology', 'Specialized Text', '1st Edition (2013)', '978-0133387520', 'Multi-tenant cloud storage architectures, hypervisor pooling, SLA monitoring, and microservice container orchestration.', 'IT-CLD-04', 4, 2, 'available'),
  ('10000000-0000-0000-0000-000000000038', 'Robotics, Vision and Control', 'Peter Corke', 'Mechanical Engineering', 'Monograph', '2nd Edition (2017)', '978-3319544137', 'Forward/inverse kinematics of serial manipulators, visual servoing, spatial transforms, trajectory generation, and ROS interface.', 'ME-ROB-06', 3, 1, 'available'),
  ('10000000-0000-0000-0000-000000000039', 'Wireless Communications', 'Andrea Goldsmith', 'Electronics & Comm', 'Core Text', '1st Edition (2005)', '978-0521837163', 'Small-scale Rayleigh fading channels, path loss shadowing, capacity of wireless channels, MIMO diversity, and OFDM modulation.', 'EC-WIR-06', 4, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000040', 'Principles of Communication Systems', 'Herbert Taub, Donald L. Schilling, Goutam Saha', 'Electronics & Comm', 'Classic Text', '4th Edition (2013)', '978-1259029851', 'Amplitude modulation (DSB-SC, SSB), angle frequency modulation, superheterodyne receivers, noise figure, and PCM coding.', 'EC-COM-07', 5, 2, 'available')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 10. BACKFILL EXISTING AUTH USERS & SET ADMIN ROLE
-- ----------------------------------------------------------------------------
insert into public.profiles (id, full_name, mobile, email, course_branch, year_semester, roll_number, role)
select
  id,
  coalesce(nullif(raw_user_meta_data->>'full_name', ''), split_part(email, '@', 1)),
  coalesce(raw_user_meta_data->>'mobile', ''),
  coalesce(email, ''),
  coalesce(nullif(raw_user_meta_data->>'course_branch', ''), 'Computer Science & Engineering'),
  coalesce(nullif(raw_user_meta_data->>'year_semester', ''), 'Year 1, Sem 1'),
  nullif(raw_user_meta_data->>'roll_number', ''),
  'student'::user_role
from auth.users
on conflict (id) do nothing;

update public.profiles
set role = 'admin'
where email = 'info@abdussamad.me';

