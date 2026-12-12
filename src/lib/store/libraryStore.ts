import {
  Book,
  Profile,
  Resource,
  BookRequest,
  BookingWindow,
  AvailabilityAlert,
  NotesRequest,
  NotificationItem,
  UserRole,
  isStaffRole,
} from '../../types';
import {
  INITIAL_BOOKS,
  INITIAL_PROFILES,
  INITIAL_RESOURCES,
  INITIAL_REQUESTS,
  INITIAL_ALERTS,
  INITIAL_NOTES_REQUESTS,
  INITIAL_NOTIFICATIONS,
} from '../mockData';
import { slugify } from '../utils';
import { supabase, isConfigured } from '../supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

const STORAGE_KEY = 'reading_room_library_v1';

interface LibraryState {
  books: Book[];
  profiles: Profile[];
  resources: Resource[];
  requests: BookRequest[];
  bookingWindows?: BookingWindow[];
  alerts: AvailabilityAlert[];
  notesRequests: NotesRequest[];
  notifications: NotificationItem[];
}

class LibraryStore extends EventTarget {
  private state: LibraryState;
  private activeUser: Profile | null = null;
  private realtimeChannel: RealtimeChannel | null = null;
  private syncInFlight: Promise<void> | null = null;

  constructor() {
    super();
    this.state = this.loadState();
    if (isConfigured && supabase) {
      // Hydrate public catalogue immediately on startup
      void this.syncWithSupabase(null);
    }
  }

  private loadState(): LibraryState {
    if (isConfigured) {
      return {
        books: INITIAL_BOOKS,
        profiles: [],
        resources: INITIAL_RESOURCES,
        requests: [],
        alerts: [],
        notesRequests: [],
        notifications: [],
      };
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // Fallback
    }
    const initial: LibraryState = {
      books: INITIAL_BOOKS,
      profiles: INITIAL_PROFILES,
      resources: INITIAL_RESOURCES,
      requests: INITIAL_REQUESTS,
      alerts: INITIAL_ALERTS,
      notesRequests: INITIAL_NOTES_REQUESTS,
      notifications: INITIAL_NOTIFICATIONS,
    };
    this.saveState(initial);
    return initial;
  }

  private saveState(newState: LibraryState) {
    this.state = newState;
    if (!isConfigured) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      } catch {
        // ignore
      }
    }
    this.dispatchEvent(new CustomEvent('change', { detail: newState }));
  }

  public async syncWithSupabase(user: Profile | null): Promise<void> {
    this.activeUser = user;
    if (!isConfigured || !supabase) return;

    if (this.syncInFlight) {
      await this.syncInFlight;
    }

    const run = async () => {
      const sb = supabase!;
      try {
        const isAdmin = isStaffRole(user?.role);

        // 1. Fetch public books catalogue
        const { data: booksData, error: booksErr } = await sb
          .from('books')
          .select('*')
          .order('title', { ascending: true });

        // 2. Fetch anonymized public booking windows (zero student PII)
        const { data: windowsData } = await sb.rpc('get_public_booking_windows');
        const nextBookingWindows: BookingWindow[] = Array.isArray(windowsData)
          ? (windowsData as BookingWindow[])
          : [];

        // 2. Fetch resources (RLS handles approved vs own pending vs admin all)
        const { data: resourcesData, error: resErr } = await sb
          .from('resources')
          .select('*, uploader:uploader_id(full_name)')
          .order('created_at', { ascending: false });

        let nextBooks = this.state.books;
        if (!booksErr && booksData && booksData.length > 0) {
          nextBooks = booksData as Book[];
        } else if (booksErr) {
          console.warn('[ACN Library] Supabase books query pending setup:', booksErr.message);
        }

        let nextResources = this.state.resources;
        if (!resErr && resourcesData) {
          nextResources = resourcesData.map((r: any) => ({
            ...r,
            uploader_name: r.uploader?.full_name || r.uploader_name,
          })) as Resource[];
        }

        if (!user) {
          this.saveState({
            books: nextBooks,
            resources: nextResources,
            profiles: [],
            requests: [],
            bookingWindows: nextBookingWindows,
            alerts: [],
            notesRequests: [],
            notifications: [],
          });
          this.setupRealtime(null);
          return;
        }

        // 3. Authenticated queries (RLS scopes student to own rows, admin to all rows)
        const [reqRes, alertRes, notesReqRes, notifRes, profilesRes] = await Promise.all([
          sb.from('book_requests').select('*').order('submitted_at', { ascending: false }),
          sb.from('availability_alerts').select('*').order('created_at', { ascending: false }),
          sb.from('notes_requests').select('*, student:student_id(full_name, email)').order('created_at', { ascending: false }),
          sb
            .from('notifications')
            .select('*')
            .eq('recipient_id', user.id)
            .order('created_at', { ascending: false }),
          isAdmin
            ? sb.from('profiles').select('*').order('created_at', { ascending: false })
            : Promise.resolve({ data: [user], error: null }),
        ]);

        const mappedNotesRequests = (!notesReqRes.error && notesReqRes.data ? notesReqRes.data : []).map((n: any) => ({
          ...n,
          student_name: n.student?.full_name || n.student_name || 'Student',
          student_email: n.student?.email || n.student_email || '',
        }));

        this.saveState({
          books: nextBooks,
          resources: nextResources,
          requests: (!reqRes.error && reqRes.data ? reqRes.data : []) as BookRequest[],
          bookingWindows: nextBookingWindows,
          alerts: (!alertRes.error && alertRes.data ? alertRes.data : []) as AvailabilityAlert[],
          notesRequests: mappedNotesRequests as NotesRequest[],
          notifications: (!notifRes.error && notifRes.data ? notifRes.data : []) as NotificationItem[],
          profiles: (!profilesRes.error && profilesRes.data ? profilesRes.data : [user]) as Profile[],
        });

        this.setupRealtime(user);
      } catch (err) {
        console.warn('[ACN Library] Supabase sync error:', err);
      }
    };

    this.syncInFlight = run().finally(() => {
      this.syncInFlight = null;
    });
    await this.syncInFlight;
  }

  private setupRealtime(user: Profile | null) {
    if (!supabase) return;

    if (this.realtimeChannel) {
      void supabase.removeChannel(this.realtimeChannel);
      this.realtimeChannel = null;
    }

    const channel = supabase.channel(`library-realtime-${user?.id || 'public'}`);
    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'books' }, () => {
        void this.syncWithSupabase(this.activeUser);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'resources' }, () => {
        void this.syncWithSupabase(this.activeUser);
      });

    if (user) {
      channel
        .on('postgres_changes', { event: '*', schema: 'public', table: 'book_requests' }, () => {
          void this.syncWithSupabase(this.activeUser);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'availability_alerts' }, () => {
          void this.syncWithSupabase(this.activeUser);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'notes_requests' }, () => {
          void this.syncWithSupabase(this.activeUser);
        })
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifications',
            filter: `recipient_id=eq.${user.id}`,
          },
          () => {
            void this.syncWithSupabase(this.activeUser);
          }
        );
    }

    channel.subscribe();
    this.realtimeChannel = channel;
  }

  public resetToDefault() {
    if (isConfigured) {
      void this.syncWithSupabase(this.activeUser);
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
    this.state = {
      books: INITIAL_BOOKS,
      profiles: INITIAL_PROFILES,
      resources: INITIAL_RESOURCES,
      requests: INITIAL_REQUESTS,
      alerts: INITIAL_ALERTS,
      notesRequests: INITIAL_NOTES_REQUESTS,
      notifications: INITIAL_NOTIFICATIONS,
    };
    this.saveState(this.state);
  }

  public getState(): LibraryState {
    return this.state;
  }

  // --------------------------------------------------------------------------
  // BOOKS
  // --------------------------------------------------------------------------
  public getBooks(): Book[] {
    return this.state.books;
  }

  public getBookById(idOrSlug: string): Book | undefined {
    return this.getBookByIdOrSlug(idOrSlug);
  }

  public getBookByIdOrSlug(idOrSlug: string): Book | undefined {
    if (!idOrSlug) return undefined;
    const clean = idOrSlug.toLowerCase().trim();

    const byId = this.state.books.find((b) => b.id.toLowerCase() === clean);
    if (byId) return byId;

    const bySlug = this.state.books.find((b) => slugify(b.title) === clean);
    if (bySlug) return bySlug;

    const byShelf = this.state.books.find((b) => b.shelf_location.toLowerCase() === clean);
    if (byShelf) return byShelf;

    const byShelfSlug = this.state.books.find((b) => {
      const combined = `${slugify(b.shelf_location)}-${slugify(b.title)}`;
      return combined === clean;
    });
    if (byShelfSlug) return byShelfSlug;

    return this.state.books.find((b) => {
      const s = slugify(b.title);
      return s.includes(clean) || clean.includes(s);
    });
  }

  public addBook(book: Omit<Book, 'id' | 'created_at' | 'updated_at' | 'status'> & { id?: string }): Book {
    const status = book.available_copies > 0 ? 'available' : 'issued';
    const newId = book.id || crypto.randomUUID();
    const newBook: Book = {
      ...book,
      id: newId,
      status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.saveState({
      ...this.state,
      books: [newBook, ...this.state.books],
    });

    if (isConfigured && supabase) {
      void supabase
        .from('books')
        .insert({
          id: newId,
          title: newBook.title,
          author: newBook.author,
          subject: newBook.subject,
          category: newBook.category,
          edition_year: newBook.edition_year,
          isbn: newBook.isbn || null,
          description: newBook.description,
          cover_url: newBook.cover_url || null,
          shelf_location: newBook.shelf_location,
          total_copies: newBook.total_copies,
          available_copies: newBook.available_copies,
          status: newBook.status,
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] addBook error:', error.message);
          else void this.syncWithSupabase(this.activeUser);
        });
    }

    return newBook;
  }

  public updateBook(id: string, updates: Partial<Book>): Book | null {
    const oldBook = this.getBookById(id);
    if (!oldBook) return null;

    let available_copies = updates.available_copies ?? oldBook.available_copies;
    const total_copies = updates.total_copies ?? oldBook.total_copies;
    if (available_copies > total_copies) available_copies = total_copies;

    const status = updates.status ?? (available_copies > 0 ? 'available' : 'issued');

    const updatedBook: Book = {
      ...oldBook,
      ...updates,
      available_copies,
      total_copies,
      status,
      updated_at: new Date().toISOString(),
    };

    const newBooks = this.state.books.map((b) => (b.id === id ? updatedBook : b));

    if (
      !isConfigured &&
      ((oldBook.available_copies === 0 && updatedBook.available_copies > 0) ||
        (oldBook.status !== 'available' && updatedBook.status === 'available'))
    ) {
      this.triggerAvailabilityAlerts(updatedBook);
    }

    this.saveState({ ...this.state, books: newBooks });

    if (isConfigured && supabase) {
      void supabase
        .from('books')
        .update({
          title: updatedBook.title,
          author: updatedBook.author,
          subject: updatedBook.subject,
          category: updatedBook.category,
          edition_year: updatedBook.edition_year,
          isbn: updatedBook.isbn || null,
          description: updatedBook.description,
          shelf_location: updatedBook.shelf_location,
          total_copies: updatedBook.total_copies,
          available_copies: updatedBook.available_copies,
          status: updatedBook.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.error('[Supabase] updateBook error:', error.message);
          else void this.syncWithSupabase(this.activeUser);
        });
    }

    return updatedBook;
  }

  public bulkImportBooks(booksList: Array<Omit<Book, 'id' | 'created_at' | 'updated_at' | 'status'>>): number {
    const newBooks: Book[] = booksList.map((b) => {
      const status = b.available_copies > 0 ? 'available' : 'issued';
      return {
        ...b,
        id: crypto.randomUUID(),
        status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    });

    this.saveState({
      ...this.state,
      books: [...newBooks, ...this.state.books],
    });

    if (isConfigured && supabase && newBooks.length > 0) {
      void supabase
        .from('books')
        .insert(
          newBooks.map((b) => ({
            id: b.id,
            title: b.title,
            author: b.author,
            subject: b.subject,
            category: b.category,
            edition_year: b.edition_year,
            description: b.description,
            shelf_location: b.shelf_location,
            total_copies: b.total_copies,
            available_copies: b.available_copies,
            status: b.status,
          }))
        )
        .then(({ error }) => {
          if (error) console.error('[Supabase] bulkImportBooks error:', error.message);
          else void this.syncWithSupabase(this.activeUser);
        });
    }

    return newBooks.length;
  }

  // --------------------------------------------------------------------------
  // AVAILABILITY ALERTS TRIGGER
  // --------------------------------------------------------------------------
  private triggerAvailabilityAlerts(book: Book) {
    const activeAlerts = this.state.alerts.filter((a) => a.book_id === book.id && a.is_active);
    if (activeAlerts.length === 0) return;

    const newNotifications: NotificationItem[] = activeAlerts.map((alert) => ({
      id: crypto.randomUUID(),
      recipient_id: alert.student_id,
      title: 'Book Now Available',
      message: `A copy of "${book.title}" is back on shelf (${book.shelf_location}). Active alert cleared; please submit a request to reserve.`,
      type: 'alert_available',
      related_book_id: book.id,
      is_read: false,
      created_at: new Date().toISOString(),
    }));

    const updatedAlerts = this.state.alerts.map((a) =>
      a.book_id === book.id && a.is_active
        ? { ...a, is_active: false, notified_at: new Date().toISOString() }
        : a
    );

    this.state = {
      ...this.state,
      alerts: updatedAlerts,
      notifications: [...newNotifications, ...this.state.notifications],
    };
  }

  public toggleAlert(bookId: string, studentId: string): boolean {
    const existing = this.state.alerts.find((a) => a.book_id === bookId && a.student_id === studentId);
    let updatedAlerts: AvailabilityAlert[];
    let isActiveResult = true;

    if (existing) {
      if (existing.is_active) {
        updatedAlerts = this.state.alerts.filter((a) => a.id !== existing.id);
        isActiveResult = false;
      } else {
        updatedAlerts = this.state.alerts.map((a) =>
          a.id === existing.id ? { ...a, is_active: true, notified_at: undefined } : a
        );
        isActiveResult = true;
      }
    } else {
      const newAlert: AvailabilityAlert = {
        id: crypto.randomUUID(),
        book_id: bookId,
        student_id: studentId,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      updatedAlerts = [newAlert, ...this.state.alerts];
      isActiveResult = true;
    }

    this.saveState({ ...this.state, alerts: updatedAlerts });

    if (isConfigured && supabase) {
      if (!isActiveResult && existing) {
        void supabase
          .from('availability_alerts')
          .delete()
          .eq('book_id', bookId)
          .eq('student_id', studentId)
          .then(({ error }) => {
            if (error) console.error('[Supabase] delete alert error:', error.message);
          });
      } else {
        void supabase
          .from('availability_alerts')
          .upsert(
            { book_id: bookId, student_id: studentId, is_active: true, notified_at: null },
            { onConflict: 'book_id,student_id' }
          )
          .then(({ error }) => {
            if (error) console.error('[Supabase] upsert alert error:', error.message);
            else void this.syncWithSupabase(this.activeUser);
          });
      }
    }

    return isActiveResult;
  }

  public getAlertsForStudent(studentId: string): (AvailabilityAlert & { book?: Book })[] {
    return this.state.alerts
      .filter((a) => a.student_id === studentId)
      .map((a) => ({
        ...a,
        book: this.getBookById(a.book_id),
      }));
  }

  // --------------------------------------------------------------------------
  // REQUESTS & CIRCULATION (ATOMIC)
  // --------------------------------------------------------------------------
  public submitRequest(
    bookId: string,
    profile: Profile,
    message?: string,
    bookingFrom?: string,
    bookingTo?: string
  ): { success: boolean; request?: BookRequest; error?: string } {
    const book = this.getBookById(bookId);
    if (!book) return { success: false, error: 'Book does not exist.' };
    if (book.status === 'unavailable') {
      return { success: false, error: 'This book is currently withdrawn / unavailable for circulation.' };
    }

    const fromDate = bookingFrom || new Date().toISOString().split('T')[0];
    const toDate =
      bookingTo || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

    if (toDate < fromDate) {
      return { success: false, error: 'Return ("To") date cannot be earlier than the "From" date.' };
    }

    const activeDuplicate = this.state.requests.find(
      (r) =>
        r.book_id === bookId &&
        r.student_id === profile.id &&
        ['submitted', 'under_review', 'waiting', 'approved_allotted', 'issued'].includes(r.status)
    );
    if (activeDuplicate) {
      return {
        success: false,
        error: 'You already have an active request or loan for this title.',
      };
    }

    const newId = crypto.randomUUID();
    const newRequest: BookRequest = {
      id: newId,
      book_id: bookId,
      student_id: profile.id,
      student_name: profile.full_name,
      student_mobile: profile.mobile,
      student_email: profile.email,
      course_branch: profile.course_branch,
      year_semester: profile.year_semester,
      roll_number: profile.roll_number,
      message,
      booking_from: fromDate,
      booking_to: toDate,
      status: 'submitted',
      submitted_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      book,
    };

    const nextWindows: BookingWindow[] = [
      ...(this.state.bookingWindows || []),
      {
        id: newId,
        book_id: bookId,
        status: 'submitted',
        booking_from: fromDate,
        booking_to: toDate,
      },
    ];

    this.saveState({
      ...this.state,
      requests: [newRequest, ...this.state.requests],
      bookingWindows: nextWindows,
    });

    if (isConfigured && supabase) {
      void supabase
        .from('book_requests')
        .insert({
          id: newId,
          book_id: bookId,
          student_id: profile.id,
          student_name: profile.full_name,
          student_mobile: profile.mobile,
          student_email: profile.email,
          course_branch: profile.course_branch,
          year_semester: profile.year_semester,
          roll_number: profile.roll_number || null,
          message: message || null,
          booking_from: fromDate,
          booking_to: toDate,
          status: 'submitted',
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] submitRequest error:', error.message);
          else void this.syncWithSupabase(this.activeUser);
        });
    }

    return { success: true, request: newRequest };
  }

  // Anonymized booking windows (never exposes student PII to other users)
  public getBookBookingWindows(bookId: string): BookingWindow[] {
    if (isConfigured && this.state.bookingWindows && this.state.bookingWindows.length > 0) {
      return this.state.bookingWindows.filter(
        (w) => w.book_id === bookId && ['submitted', 'approved_allotted', 'issued'].includes(w.status)
      );
    }

    return this.state.requests
      .filter(
        (r) =>
          r.book_id === bookId &&
          ['submitted', 'approved_allotted', 'issued'].includes(r.status)
      )
      .map((r) => ({
        id: r.id,
        book_id: r.book_id,
        status: r.status,
        booking_from: r.booking_from || r.submitted_at.split('T')[0],
        booking_to:
          r.booking_to ||
          new Date(new Date(r.submitted_at).getTime() + 7 * 86400000).toISOString().split('T')[0],
      }));
  }

  public cancelRequest(requestId: string, studentId: string): boolean {
    const req = this.state.requests.find((r) => r.id === requestId);
    if (!req || req.student_id !== studentId || req.status !== 'submitted') {
      return false;
    }

    const updatedRequests = this.state.requests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status: 'cancelled' as const,
            cancelled_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
        : r
    );

    this.saveState({ ...this.state, requests: updatedRequests });

    if (isConfigured && supabase) {
      void supabase
        .from('book_requests')
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', requestId)
        .eq('student_id', studentId)
        .then(({ error }) => {
          if (error) console.error('[Supabase] cancelRequest error:', error.message);
          else void this.syncWithSupabase(this.activeUser);
        });
    }

    return true;
  }

  // Atomic Allot (Admin)
  public allotRequest(requestId: string, adminNote?: string): { success: boolean; error?: string } {
    const req = this.state.requests.find((r) => r.id === requestId);
    if (!req) return { success: false, error: 'Request not found.' };

    const book = this.getBookById(req.book_id);
    if (!book) return { success: false, error: 'Book not found.' };

    if (book.available_copies <= 0) {
      return { success: false, error: 'Cannot allot: No copies are currently available.' };
    }

    const newAvailable = book.available_copies - 1;
    const newBookStatus = newAvailable === 0 ? 'issued' : 'available';

    const updatedBook: Book = {
      ...book,
      available_copies: newAvailable,
      status: newBookStatus,
      updated_at: new Date().toISOString(),
    };

    const updatedRequest: BookRequest = {
      ...req,
      status: 'approved_allotted',
      allotted_at: new Date().toISOString(),
      admin_note: adminNote ?? req.admin_note,
      updated_at: new Date().toISOString(),
    };

    const notif: NotificationItem = {
      id: crypto.randomUUID(),
      recipient_id: req.student_id,
      title: 'Book Ready for Pickup',
      message: `Your request for "${book.title}" has been approved. Please collect it from the circulation desk (${book.shelf_location}) within 48 hours.`,
      type: 'request_update',
      related_book_id: book.id,
      related_request_id: req.id,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    this.saveState({
      ...this.state,
      books: this.state.books.map((b) => (b.id === book.id ? updatedBook : b)),
      requests: this.state.requests.map((r) => (r.id === req.id ? updatedRequest : r)),
      notifications: [notif, ...this.state.notifications],
    });

    if (isConfigured && supabase) {
      void supabase
        .rpc('admin_allot_request', {
          p_request_id: requestId,
          p_admin_note: adminNote ?? null,
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] admin_allot_request error:', error.message);
          void this.syncWithSupabase(this.activeUser);
        });
    }

    return { success: true };
  }

  // Atomic Issue (Handed Over)
  public issueBook(requestId: string, adminNote?: string): { success: boolean; error?: string } {
    const req = this.state.requests.find((r) => r.id === requestId);
    if (!req) return { success: false, error: 'Request not found.' };
    const book = this.getBookById(req.book_id);

    const updatedRequest: BookRequest = {
      ...req,
      status: 'issued',
      issued_at: new Date().toISOString(),
      admin_note: adminNote ?? req.admin_note,
      updated_at: new Date().toISOString(),
    };

    const notif: NotificationItem = {
      id: crypto.randomUUID(),
      recipient_id: req.student_id,
      title: 'Book Issued',
      message: `You have checked out "${book?.title || 'the requested book'}". Please preserve it carefully and return before the term ends.`,
      type: 'request_update',
      related_book_id: book?.id,
      related_request_id: req.id,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    this.saveState({
      ...this.state,
      requests: this.state.requests.map((r) => (r.id === req.id ? updatedRequest : r)),
      notifications: [notif, ...this.state.notifications],
    });

    if (isConfigured && supabase) {
      void supabase
        .rpc('admin_issue_book', {
          p_request_id: requestId,
          p_admin_note: adminNote ?? null,
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] admin_issue_book error:', error.message);
          void this.syncWithSupabase(this.activeUser);
        });
    }

    return { success: true };
  }

  // Atomic Return (Book Returned to Shelf)
  public returnBook(requestId: string, adminNote?: string): { success: boolean; error?: string } {
    const req = this.state.requests.find((r) => r.id === requestId);
    if (!req) return { success: false, error: 'Request not found.' };

    const book = this.getBookById(req.book_id);
    if (!book) return { success: false, error: 'Book not found.' };

    const newAvailable = Math.min(book.total_copies, book.available_copies + 1);
    const updatedBook: Book = {
      ...book,
      available_copies: newAvailable,
      status: 'available',
      updated_at: new Date().toISOString(),
    };

    const updatedRequest: BookRequest = {
      ...req,
      status: 'returned',
      returned_at: new Date().toISOString(),
      admin_note: adminNote ?? req.admin_note,
      updated_at: new Date().toISOString(),
    };

    const notif: NotificationItem = {
      id: crypto.randomUUID(),
      recipient_id: req.student_id,
      title: 'Book Return Recorded',
      message: `Return of "${book.title}" has been registered at the counter. Thank you.`,
      type: 'request_update',
      related_book_id: book.id,
      related_request_id: req.id,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    if (!isConfigured && book.available_copies === 0 && newAvailable > 0) {
      this.triggerAvailabilityAlerts(updatedBook);
    }

    this.saveState({
      ...this.state,
      books: this.state.books.map((b) => (b.id === book.id ? updatedBook : b)),
      requests: this.state.requests.map((r) => (r.id === req.id ? updatedRequest : r)),
      notifications: [notif, ...this.state.notifications],
    });

    if (isConfigured && supabase) {
      void supabase
        .rpc('admin_return_book', {
          p_request_id: requestId,
          p_admin_note: adminNote ?? null,
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] admin_return_book error:', error.message);
          void this.syncWithSupabase(this.activeUser);
        });
    }

    return { success: true };
  }

  // Atomic Reject
  public rejectRequest(requestId: string, reason: string, adminNote?: string): { success: boolean; error?: string } {
    const req = this.state.requests.find((r) => r.id === requestId);
    if (!req) return { success: false, error: 'Request not found.' };
    const book = this.getBookById(req.book_id);

    let updatedBooks = this.state.books;
    if (req.status === 'approved_allotted' && book) {
      const restoredBook: Book = {
        ...book,
        available_copies: Math.min(book.total_copies, book.available_copies + 1),
        status: 'available',
        updated_at: new Date().toISOString(),
      };
      updatedBooks = updatedBooks.map((b) => (b.id === book.id ? restoredBook : b));
    }

    const updatedRequest: BookRequest = {
      ...req,
      status: 'rejected',
      rejection_reason: reason,
      admin_note: adminNote ?? req.admin_note,
      rejected_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const notif: NotificationItem = {
      id: crypto.randomUUID(),
      recipient_id: req.student_id,
      title: 'Request Not Approved',
      message: `Your request for "${book?.title || 'the requested book'}" could not be approved. Reason: ${reason || 'Capacity restrictions'}.`,
      type: 'request_update',
      related_book_id: book?.id,
      related_request_id: req.id,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    this.saveState({
      ...this.state,
      books: updatedBooks,
      requests: this.state.requests.map((r) => (r.id === req.id ? updatedRequest : r)),
      notifications: [notif, ...this.state.notifications],
    });

    if (isConfigured && supabase) {
      void supabase
        .rpc('admin_reject_request', {
          p_request_id: requestId,
          p_rejection_reason: reason,
          p_admin_note: adminNote ?? null,
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] admin_reject_request error:', error.message);
          void this.syncWithSupabase(this.activeUser);
        });
    }

    return { success: true };
  }

  public updateRequestStatus(
    requestId: string,
    status: 'under_review' | 'waiting',
    adminNote?: string
  ): boolean {
    const req = this.state.requests.find((r) => r.id === requestId);
    if (!req) return false;

    const updatedRequests = this.state.requests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status,
            reviewed_at: r.reviewed_at || new Date().toISOString(),
            admin_note: adminNote ?? r.admin_note,
            updated_at: new Date().toISOString(),
          }
        : r
    );

    this.saveState({ ...this.state, requests: updatedRequests });

    if (isConfigured && supabase) {
      void supabase
        .from('book_requests')
        .update({
          status,
          reviewed_at: req.reviewed_at || new Date().toISOString(),
          admin_note: adminNote ?? req.admin_note ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', requestId)
        .then(({ error }) => {
          if (error) console.error('[Supabase] updateRequestStatus error:', error.message);
          else void this.syncWithSupabase(this.activeUser);
        });
    }

    return true;
  }

  public getRequestsForStudent(studentId: string): BookRequest[] {
    return this.state.requests
      .filter((r) => r.student_id === studentId)
      .map((r) => ({ ...r, book: this.getBookById(r.book_id) }));
  }

  public getAllRequests(): BookRequest[] {
    return this.state.requests.map((r) => ({ ...r, book: this.getBookById(r.book_id) }));
  }

  // --------------------------------------------------------------------------
  // RESOURCES (NOTES & PYQS)
  // --------------------------------------------------------------------------
  public getResources(includePendingForUserId?: string, isAdmin?: boolean): Resource[] {
    if (isAdmin) return this.state.resources;
    return this.state.resources.filter(
      (r) => r.status === 'approved' || (includePendingForUserId && r.uploader_id === includePendingForUserId)
    );
  }

  public getResourceById(id: string): Resource | undefined {
    return this.state.resources.find((r) => r.id === id);
  }

  public uploadResource(
    resourceData: Omit<Resource, 'id' | 'status' | 'download_count' | 'created_at' | 'updated_at'>,
    isAdminUpload?: boolean,
    fileObj?: File | null
  ): Resource {
    const newId = crypto.randomUUID();
    const initialStatus = isAdminUpload ? 'approved' : 'pending_review';

    const newResource: Resource = {
      ...resourceData,
      id: newId,
      status: initialStatus,
      download_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.saveState({
      ...this.state,
      resources: [newResource, ...this.state.resources],
    });

    if (isConfigured && supabase) {
      const persistToSupabase = async () => {
        const sb = supabase!;
        let storagePath = resourceData.file_path;

        if (fileObj) {
          const bucket = isAdminUpload ? 'public-resources' : 'private-uploads';
          const safeName = fileObj.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const objectPath = `${resourceData.uploader_id}/${newId}_${safeName}`;
          const { error: uploadErr } = await sb.storage
            .from(bucket)
            .upload(objectPath, fileObj, { upsert: true });

          if (!uploadErr) {
            storagePath = `${bucket}/${objectPath}`;
          } else {
            console.warn('[Supabase Storage] Upload fallback to metadata only:', uploadErr.message);
          }
        }

        const { error } = await sb.from('resources').insert({
          id: newId,
          title: resourceData.title,
          subject: resourceData.subject,
          course_branch: resourceData.course_branch,
          semester_year: resourceData.semester_year,
          topic: resourceData.topic,
          type: resourceData.type,
          file_path: storagePath,
          file_size_bytes: resourceData.file_size_bytes || null,
          mime_type: resourceData.mime_type || null,
          uploader_id: resourceData.uploader_id,
          uploader_role: resourceData.uploader_role,
          status: initialStatus,
        });

        if (error) console.error('[Supabase] uploadResource insert error:', error.message);
        else void this.syncWithSupabase(this.activeUser);
      };

      void persistToSupabase();
    }

    return newResource;
  }

  public adminReviewResource(
    resourceId: string,
    status: 'approved' | 'rejected' | 'changes_requested',
    feedback?: string
  ): boolean {
    const res = this.getResourceById(resourceId);
    if (!res) return false;

    const updated: Resource = {
      ...res,
      status,
      admin_feedback: feedback ?? res.admin_feedback,
      updated_at: new Date().toISOString(),
    };

    const notifTitle =
      status === 'approved'
        ? 'Resource Approved & Published'
        : status === 'changes_requested'
        ? 'Revision Requested on Resource'
        : 'Resource Not Approved';

    const notifMsg =
      status === 'approved'
        ? `Your uploaded resource "${res.title}" has been reviewed by the library staff and is now public.`
        : status === 'changes_requested'
        ? `Notes review for "${res.title}": ${feedback || 'Please update formatting.'}`
        : `Your submission "${res.title}" was not accepted. ${feedback || ''}`;

    const notif: NotificationItem = {
      id: crypto.randomUUID(),
      recipient_id: res.uploader_id,
      title: notifTitle,
      message: notifMsg,
      type: 'resource_review',
      related_resource_id: res.id,
      is_read: false,
      created_at: new Date().toISOString(),
    };

    this.saveState({
      ...this.state,
      resources: this.state.resources.map((r) => (r.id === resourceId ? updated : r)),
      notifications: [notif, ...this.state.notifications],
    });

    if (isConfigured && supabase) {
      const reviewInSupabase = async () => {
        const sb = supabase!;
        // If approved and stored in private-uploads, copy object to public-resources
        let finalFilePath = res.file_path;
        if (status === 'approved' && res.file_path.startsWith('private-uploads/')) {
          const privKey = res.file_path.replace(/^private-uploads\//, '');
          const { data: blob } = await sb.storage.from('private-uploads').download(privKey);
          if (blob) {
            const { error: pubErr } = await sb.storage
              .from('public-resources')
              .upload(privKey, blob, { upsert: true });
            if (!pubErr) {
              finalFilePath = `public-resources/${privKey}`;
              await sb.from('resources').update({ file_path: finalFilePath }).eq('id', resourceId);
            }
          }
        }

        const { error } = await sb.rpc('admin_review_resource', {
          p_resource_id: resourceId,
          p_status: status,
          p_feedback: feedback ?? null,
        });
        if (error) console.error('[Supabase] admin_review_resource error:', error.message);
        void this.syncWithSupabase(this.activeUser);
      };

      void reviewInSupabase();
    }

    return true;
  }

  public incrementResourceDownload(resourceId: string) {
    const res = this.getResourceById(resourceId);
    if (!res) return;
    const updated = { ...res, download_count: res.download_count + 1 };
    this.saveState({
      ...this.state,
      resources: this.state.resources.map((r) => (r.id === resourceId ? updated : r)),
    });

    if (isConfigured && supabase) {
      void supabase.rpc('increment_resource_download', { p_resource_id: resourceId }).then(({ error }) => {
        if (error) console.warn('[Supabase] increment_resource_download warning:', error.message);
      });

      if (res.file_path.startsWith('public-resources/')) {
        const key = res.file_path.replace(/^public-resources\//, '');
        const { data } = supabase.storage.from('public-resources').getPublicUrl(key);
        if (data?.publicUrl) {
          window.open(data.publicUrl, '_blank', 'noopener,noreferrer');
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // NOTES REQUESTS
  // --------------------------------------------------------------------------
  public submitNotesRequest(data: Omit<NotesRequest, 'id' | 'status' | 'created_at' | 'updated_at'>): NotesRequest {
    const newId = crypto.randomUUID();
    const newReq: NotesRequest = {
      ...data,
      id: newId,
      status: 'submitted',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.saveState({
      ...this.state,
      notesRequests: [newReq, ...this.state.notesRequests],
    });

    if (isConfigured && supabase) {
      void supabase
        .from('notes_requests')
        .insert({
          id: newId,
          student_id: data.student_id,
          subject_topic: data.subject_topic,
          course_branch: data.course_branch,
          semester_year: data.semester_year,
          resource_type: data.resource_type,
          details: data.details || null,
          status: 'submitted',
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] submitNotesRequest error:', error.message);
          else void this.syncWithSupabase(this.activeUser);
        });
    }

    return newReq;
  }

  public updateNotesRequest(
    id: string,
    status: NotesRequest['status'],
    linkedResourceId?: string
  ): boolean {
    const req = this.state.notesRequests.find((n) => n.id === id);
    if (!req) return false;

    const updated: NotesRequest = {
      ...req,
      status,
      linked_resource_id: linkedResourceId ?? req.linked_resource_id,
      updated_at: new Date().toISOString(),
    };

    let newNotifs = this.state.notifications;
    if (status === 'fulfilled') {
      const notif: NotificationItem = {
        id: crypto.randomUUID(),
        recipient_id: req.student_id,
        title: 'Notes Request Fulfilled',
        message: `The material for "${req.subject_topic}" has been added to the library archive.`,
        type: 'notes_fulfilled',
        related_resource_id: linkedResourceId,
        is_read: false,
        created_at: new Date().toISOString(),
      };
      newNotifs = [notif, ...newNotifs];
    }

    this.saveState({
      ...this.state,
      notesRequests: this.state.notesRequests.map((n) => (n.id === id ? updated : n)),
      notifications: newNotifs,
    });

    if (isConfigured && supabase) {
      void supabase
        .rpc('admin_update_notes_request', {
          p_notes_request_id: id,
          p_status: status,
          p_linked_resource_id: linkedResourceId ?? null,
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] admin_update_notes_request error:', error.message);
          void this.syncWithSupabase(this.activeUser);
        });
    }

    return true;
  }

  public getNotesRequestsForStudent(studentId: string): NotesRequest[] {
    return this.state.notesRequests.filter((n) => n.student_id === studentId);
  }

  public getAllNotesRequests(): NotesRequest[] {
    return this.state.notesRequests;
  }

  // --------------------------------------------------------------------------
  // NOTIFICATIONS
  // --------------------------------------------------------------------------
  public getNotificationsForUser(userId: string): NotificationItem[] {
    return this.state.notifications.filter((n) => n.recipient_id === userId);
  }

  public markNotificationAsRead(id: string) {
    const updated = this.state.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    this.saveState({ ...this.state, notifications: updated });

    if (isConfigured && supabase) {
      void supabase.from('notifications').update({ is_read: true }).eq('id', id);
    }
  }

  public markAllNotificationsAsRead(userId: string) {
    const updated = this.state.notifications.map((n) =>
      n.recipient_id === userId ? { ...n, is_read: true } : n
    );
    this.saveState({ ...this.state, notifications: updated });

    if (isConfigured && supabase) {
      void supabase.from('notifications').update({ is_read: true }).eq('recipient_id', userId).eq('is_read', false);
    }
  }

  public sendAnnouncement(title: string, message: string, recipientId?: string) {
    const targets = recipientId ? [recipientId] : this.state.profiles.map((p) => p.id);
    const notifs: NotificationItem[] = targets.map((id) => ({
      id: crypto.randomUUID(),
      recipient_id: id,
      title,
      message,
      type: 'system',
      is_read: false,
      created_at: new Date().toISOString(),
    }));
    this.saveState({
      ...this.state,
      notifications: [...notifs, ...this.state.notifications],
    });

    if (isConfigured && supabase) {
      void supabase
        .rpc('admin_broadcast_announcement', {
          p_title: title,
          p_message: message,
        })
        .then(({ error }) => {
          if (error) console.error('[Supabase] admin_broadcast_announcement error:', error.message);
          void this.syncWithSupabase(this.activeUser);
        });
    }
  }

  // --------------------------------------------------------------------------
  // PROFILES / USERS
  // --------------------------------------------------------------------------
  public getProfiles(): Profile[] {
    return this.state.profiles;
  }

  public getProfileById(id: string): Profile | undefined {
    return this.state.profiles.find((p) => p.id === id);
  }

  public saveProfile(profile: Profile) {
    const exists = this.state.profiles.some((p) => p.id === profile.id);
    const updatedProfiles = exists
      ? this.state.profiles.map((p) => (p.id === profile.id ? profile : p))
      : [profile, ...this.state.profiles];
    this.saveState({ ...this.state, profiles: updatedProfiles });
  }

  public async updateUserRole(
    targetUserId: string,
    newRole: UserRole,
    actor: Profile
  ): Promise<{ success: boolean; error?: string }> {
    if (actor.role !== 'super_admin') {
      return { success: false, error: 'Only a Super Admin can assign or change user roles.' };
    }
    if (targetUserId === actor.id) {
      return { success: false, error: 'You cannot change your own Super Admin role.' };
    }

    const updatedProfiles = this.state.profiles.map((p) =>
      p.id === targetUserId ? { ...p, role: newRole, updated_at: new Date().toISOString() } : p
    );
    this.saveState({ ...this.state, profiles: updatedProfiles });

    if (isConfigured && supabase) {
      const { error } = await supabase.rpc('super_admin_set_user_role', {
        p_target_user_id: targetUserId,
        p_new_role: newRole,
      });
      if (error) {
        return { success: false, error: error.message };
      }
      await this.syncWithSupabase(this.activeUser);
    }

    return { success: true };
  }

  public async removeUser(
    targetUserId: string,
    actor: Profile
  ): Promise<{ success: boolean; error?: string }> {
    if (actor.role !== 'super_admin') {
      return { success: false, error: 'Only a Super Admin can remove users.' };
    }
    if (targetUserId === actor.id) {
      return { success: false, error: 'You cannot remove your own active Super Admin account.' };
    }

    const updatedProfiles = this.state.profiles.filter((p) => p.id !== targetUserId);
    this.saveState({ ...this.state, profiles: updatedProfiles });

    if (isConfigured && supabase) {
      const { error } = await supabase.rpc('super_admin_remove_user', {
        p_target_user_id: targetUserId,
      });
      if (error) {
        return { success: false, error: error.message };
      }
      await this.syncWithSupabase(this.activeUser);
    }

    return { success: true };
  }
}

export const libraryStore = new LibraryStore();
