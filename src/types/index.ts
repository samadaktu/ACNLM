export type UserRole = 'student' | 'librarian' | 'super_admin';

export function isStaffRole(role?: string | null): boolean {
  return role === 'librarian' || role === 'super_admin';
}

export interface Profile {
  id: string;
  full_name: string;
  mobile: string;
  email: string;
  course_branch: string;
  year_semester: string;
  roll_number?: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export type BookStatus = 'available' | 'issued' | 'unavailable';

export interface Book {
  id: string;
  title: string;
  author: string;
  subject: string;
  category: string;
  edition_year: string;
  isbn?: string;
  description: string;
  cover_url?: string;
  shelf_location: string;
  total_copies: number;
  available_copies: number;
  status: BookStatus;
  created_at: string;
  updated_at: string;
}

export type BookRequestStatus =
  | 'submitted'
  | 'under_review'
  | 'waiting'
  | 'approved_allotted'
  | 'issued'
  | 'returned'
  | 'rejected'
  | 'cancelled';

export interface BookRequest {
  id: string;
  book_id: string;
  student_id: string;
  student_name: string;
  student_mobile: string;
  student_email: string;
  course_branch: string;
  year_semester: string;
  roll_number?: string;
  message?: string;
  booking_from?: string;
  booking_to?: string;
  status: BookRequestStatus;
  rejection_reason?: string;
  admin_note?: string;
  submitted_at: string;
  reviewed_at?: string;
  allotted_at?: string;
  issued_at?: string;
  returned_at?: string;
  rejected_at?: string;
  cancelled_at?: string;
  created_at: string;
  updated_at: string;
  // Joined relation for UI display
  book?: Book;
}

export interface BookingWindow {
  id: string;
  book_id: string;
  status: BookRequestStatus;
  booking_from: string;
  booking_to: string;
}

export interface AvailabilityAlert {
  id: string;
  book_id: string;
  student_id: string;
  is_active: boolean;
  notified_at?: string;
  created_at: string;
  book?: Book;
}

export type ResourceType = 'notes' | 'pdf' | 'pyq';
export type ResourceStatus = 'pending_review' | 'approved' | 'rejected' | 'changes_requested';

export interface Resource {
  id: string;
  title: string;
  subject: string;
  course_branch: string;
  semester_year: string;
  topic: string;
  type: ResourceType;
  file_path: string;
  file_size_bytes?: number;
  mime_type?: string;
  uploader_id: string;
  uploader_name?: string;
  uploader_role: UserRole;
  status: ResourceStatus;
  admin_feedback?: string;
  download_count: number;
  created_at: string;
  updated_at: string;
}

export type NotesRequestStatus = 'submitted' | 'in_progress' | 'fulfilled' | 'closed';

export interface NotesRequest {
  id: string;
  student_id: string;
  student_name?: string;
  student_email?: string;
  subject_topic: string;
  course_branch: string;
  semester_year: string;
  resource_type: ResourceType;
  details?: string;
  status: NotesRequestStatus;
  linked_resource_id?: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: 'alert_available' | 'request_update' | 'notes_fulfilled' | 'resource_review' | 'system' | 'general';
  related_book_id?: string;
  related_request_id?: string;
  related_resource_id?: string;
  is_read: boolean;
  created_at: string;
}
