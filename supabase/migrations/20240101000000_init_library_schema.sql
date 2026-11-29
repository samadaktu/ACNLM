-- ============================================================================
-- CENTRAL LIBRARY: THE READING ROOM
-- Initial Schema, RLS Policies, RPC Functions & Triggers
-- ============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. ENUMS & DOMAINS
-- ----------------------------------------------------------------------------
create type user_role as enum ('student', 'admin');
create type book_status as enum ('available', 'issued', 'unavailable');
create type book_request_status as enum (
  'submitted',
  'under_review',
  'waiting',
  'approved_allotted',
  'issued',
  'returned',
  'rejected',
  'cancelled'
);
create type resource_type as enum ('notes', 'pdf', 'pyq');
create type resource_status as enum (
  'pending_review',
  'approved',
  'rejected',
  'changes_requested'
);
create type notes_request_status as enum (
  'submitted',
  'in_progress',
  'fulfilled',
  'closed'
);

-- ----------------------------------------------------------------------------
-- 2. TABLES
-- ----------------------------------------------------------------------------

-- PROFILES (Linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  mobile text not null,
  email text not null,
  course_branch text not null,
  year_semester text not null,
  roll_number text,
  role user_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- BOOKS CATALOGUE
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

-- BOOK REQUESTS & CIRCULATION
create table if not exists public.book_requests (
  id uuid primary key default uuid_generate_v4(),
  book_id uuid not null references public.books(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  -- Snapshot of student details at submission time
  student_name text not null,
  student_mobile text not null,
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

-- AVAILABILITY ALERTS ("Notify Me")
create table if not exists public.availability_alerts (
  id uuid primary key default uuid_generate_v4(),
  book_id uuid not null references public.books(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  is_active boolean not null default true,
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint unique_active_alert_per_student_book unique (book_id, student_id)
);

-- RESOURCES (Notes, PDFs, PYQs)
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

-- NOTES REQUESTS ("Request Missing Notes / PYQs")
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

-- NOTIFICATIONS (In-site Realtime delivery)
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'general', -- 'alert_available', 'request_update', 'notes_fulfilled', 'resource_review', 'system'
  related_book_id uuid references public.books(id) on delete set null,
  related_request_id uuid references public.book_requests(id) on delete set null,
  related_resource_id uuid references public.resources(id) on delete set null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES FOR PERFORMANCE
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
-- 4. HELPER FUNCTIONS & ATOMIC RPCS (SECURITY DEFINER)
-- ----------------------------------------------------------------------------

-- Check if current authenticated user is an administrator
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ATOMIC RPC: Admin approves request and allots book
create or replace function public.admin_allot_request(
  p_request_id uuid,
  p_admin_note text default null
)
returns json
language plpgsql
security definer
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Administrator privileges required.';
  end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
  if not found then
    raise exception 'Request not found.';
  end if;

  select * into v_book from public.books where id = v_req.book_id for update;
  if not found then
    raise exception 'Book not found.';
  end if;

  if v_book.available_copies <= 0 then
    raise exception 'Cannot allot: No copies are currently available.';
  end if;

  -- Decrement copy count
  update public.books
  set available_copies = available_copies - 1,
      status = case when (available_copies - 1) = 0 then 'issued'::book_status else 'available'::book_status end,
      updated_at = now()
  where id = v_book.id;

  -- Update request to approved_allotted
  update public.book_requests
  set status = 'approved_allotted',
      allotted_at = now(),
      admin_note = coalesce(p_admin_note, admin_note),
      updated_at = now()
  where id = p_request_id;

  -- Notify student
  insert into public.notifications (recipient_id, title, message, type, related_book_id, related_request_id)
  values (
    v_req.student_id,
    'Book Ready for Pickup',
    'Your request for "' || v_book.title || '" has been approved. Please collect it from the circulation desk (' || v_book.shelf_location || ').',
    'request_update',
    v_book.id,
    v_req.id
  );

  return json_build_object('success', true, 'message', 'Book allotted successfully.');
end;
$$;

-- ATOMIC RPC: Admin marks book issued (physically handed over)
create or replace function public.admin_issue_book(
  p_request_id uuid,
  p_admin_note text default null
)
returns json
language plpgsql
security definer
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized.';
  end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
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

-- ATOMIC RPC: Admin marks book returned
create or replace function public.admin_return_book(
  p_request_id uuid,
  p_admin_note text default null
)
returns json
language plpgsql
security definer
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized.';
  end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
  select * into v_book from public.books where id = v_req.book_id for update;

  -- Increment copy count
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

-- ATOMIC RPC: Admin rejects book request
create or replace function public.admin_reject_request(
  p_request_id uuid,
  p_rejection_reason text,
  p_admin_note text default null
)
returns json
language plpgsql
security definer
as $$
declare
  v_req public.book_requests%rowtype;
  v_book public.books%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized.';
  end if;

  select * into v_req from public.book_requests where id = p_request_id for update;
  select * into v_book from public.books where id = v_req.book_id;

  -- If it was allotted before, restore copy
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

-- ----------------------------------------------------------------------------
-- 5. TRIGGERS: AVAILABILITY ALERTS & ROLE PROTECTION
-- ----------------------------------------------------------------------------

-- Trigger: When book available_copies becomes > 0, notify students with active alerts
create or replace function public.handle_book_availability_change()
returns trigger
language plpgsql
security definer
as $$
declare
  r record;
begin
  -- If copies went from 0 to > 0 or status changed to available
  if (old.available_copies = 0 and new.available_copies > 0) or (old.status != 'available' and new.status = 'available') then
    for r in
      select id, student_id
      from public.availability_alerts
      where book_id = new.id and is_active = true
    loop
      -- Send in-site notification
      insert into public.notifications (recipient_id, title, message, type, related_book_id)
      values (
        r.student_id,
        'Book Now Available',
        'A copy of "' || new.title || '" is back on the shelf (' || new.shelf_location || '). Active alert cleared; please submit a request to reserve.',
        'alert_available',
        new.id
      );

      -- Mark alert notified and inactive
      update public.availability_alerts
      set is_active = false,
          notified_at = now()
      where id = r.id;
    end loop;
  end if;

  return new;
end;
$$;

drop trigger if exists trigger_notify_book_availability on public.books;
create trigger trigger_notify_book_availability
after update on public.books
for each row
execute function public.handle_book_availability_change();

-- Trigger: Protect role escalation (students cannot elevate their own role)
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    if not public.is_admin() then
      new.role := old.role; -- Silently revert or raise exception
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trigger_protect_profile_role on public.profiles;
create trigger trigger_protect_profile_role
before update on public.profiles
for each row
execute function public.protect_profile_role();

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

-- PROFILES POLICIES
-- Students see their own profile; admins can see all profiles
create policy "Users can read own profile"
on public.profiles for select
using (auth.uid() = id or public.is_admin());

create policy "Users can update own non-role profile fields"
on public.profiles for update
using (auth.uid() = id or public.is_admin());

create policy "Users can insert own profile on signup"
on public.profiles for insert
with check (auth.uid() = id);

-- BOOKS POLICIES
-- Anyone (public visitor or student) can read books
create policy "Anyone can read books"
on public.books for select
using (true);

-- Only admin can insert, update, delete books
create policy "Admin can insert books"
on public.books for insert
with check (public.is_admin());

create policy "Admin can update books"
on public.books for update
using (public.is_admin());

create policy "Admin can delete books"
on public.books for delete
using (public.is_admin());

-- BOOK REQUESTS POLICIES
-- Students can read their own requests; admins can read all
create policy "Students read own requests, admin reads all"
on public.book_requests for select
using (auth.uid() = student_id or public.is_admin());

-- Students can insert their own request
create policy "Students can submit request"
on public.book_requests for insert
with check (auth.uid() = student_id);

-- Students can cancel their own submitted request; admin can update any request
create policy "Students can cancel, admin can update requests"
on public.book_requests for update
using (
  (auth.uid() = student_id and status = 'submitted') or public.is_admin()
);

-- AVAILABILITY ALERTS POLICIES
create policy "Students read own alerts, admin reads all"
on public.availability_alerts for select
using (auth.uid() = student_id or public.is_admin());

create policy "Students can create alerts"
on public.availability_alerts for insert
with check (auth.uid() = student_id);

create policy "Students can toggle/delete own alerts"
on public.availability_alerts for delete
using (auth.uid() = student_id or public.is_admin());

create policy "Students can update own alerts"
on public.availability_alerts for update
using (auth.uid() = student_id or public.is_admin());

-- RESOURCES POLICIES
-- Approved resources are visible to everyone; pending/rejected visible only to uploader & admin
create policy "Anyone reads approved resources; uploader reads own"
on public.resources for select
using (status = 'approved' or auth.uid() = uploader_id or public.is_admin());

-- Students can insert resources in pending_review
create policy "Students can upload resources"
on public.resources for insert
with check (auth.uid() = uploader_id and status = 'pending_review');

-- Only admins can update status/feedback; students can edit their draft before review
create policy "Admin updates resources; student updates own pending"
on public.resources for update
using (
  public.is_admin() or (auth.uid() = uploader_id and status = 'changes_requested')
);

create policy "Admin can delete resources"
on public.resources for delete
using (public.is_admin() or (auth.uid() = uploader_id and status = 'pending_review'));

-- NOTES REQUESTS POLICIES
create policy "Students read own notes requests; admin reads all"
on public.notes_requests for select
using (auth.uid() = student_id or public.is_admin());

create policy "Students can submit notes requests"
on public.notes_requests for insert
with check (auth.uid() = student_id);

create policy "Admin can update notes requests"
on public.notes_requests for update
using (public.is_admin());

-- NOTIFICATIONS POLICIES
create policy "Users read own notifications"
on public.notifications for select
using (auth.uid() = recipient_id or public.is_admin());

create policy "Users can mark own notifications as read"
on public.notifications for update
using (auth.uid() = recipient_id);

-- Storage buckets setup (executed in Supabase Storage SQL)
insert into storage.buckets (id, name, public)
values
  ('private-uploads', 'private-uploads', false),
  ('public-resources', 'public-resources', true)
on conflict (id) do nothing;

create policy "Owner and admin can read private uploads"
on storage.objects for select
using (
  bucket_id = 'private-uploads' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
);

create policy "Users can upload to private-uploads"
on storage.objects for insert
with check (
  bucket_id = 'private-uploads' and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Public can read public-resources"
on storage.objects for select
using (bucket_id = 'public-resources');

create policy "Admin can manage public-resources"
on storage.objects for all
using (bucket_id = 'public-resources' and public.is_admin());
