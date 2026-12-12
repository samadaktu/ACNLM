import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ShieldAlert,
  BookOpen,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  Plus,
  Upload,
  Search,
  Filter,
  Check,
  RotateCcw,
  UserCheck,
  Keyboard,
  ArrowRight,
  Eye,
  FileCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLibraryData } from '../../hooks/useLibraryData';
import { useSEO } from '../../hooks/useSEO';
import { useToast } from '../../components/ui/Toast';
import { Skeleton } from '../../components/ui/Skeleton';
import { Tabs, TabItem } from '../../components/ui/Tabs';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDate, formatTime, formatBytes, formatRoleLabel } from '../../lib/utils';
import { Book, BookRequest, Profile, Resource, ResourceType, UserRole } from '../../types';

export const AdminDeskPage: React.FC = () => {
  const { user, isAdmin, isSuperAdmin, isLoadingAuth, isSupabaseAuth, switchDemoUser, availableDemoUsers } = useAuth();
  const {
    books,
    getAllRequests,
    getResources,
    getAllNotesRequests,
    state,
    store,
  } = useLibraryData();
  const { success, error, info } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  useSEO({
    title: 'Admin Circulation Desk | ACN Library Management',
    description: 'Manage book allotments, issues, returns, stock inventory, student uploads, and broadcasts.',
  });

  const currentTab = searchParams.get('tab') || 'overview';

  // Keyboard shortcut state
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);

  // Reject Request Modal state
  const [rejectingRequest, setRejectingRequest] = useState<BookRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('All copies allocated to course coursework reserves.');

  // Note dialog state
  const [internalNoteReq, setInternalNoteReq] = useState<BookRequest | null>(null);
  const [internalNoteText, setInternalNoteText] = useState('');

  // Add Book Modal state
  const [addBookModalOpen, setAddBookModalOpen] = useState(false);
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    subject: 'Computer Science',
    category: 'Core Text',
    edition_year: '1st Edition (2024)',
    shelf_location: 'CS-NEW-01',
    total_copies: 5,
    available_copies: 5,
    description: '',
  });

  // CSV Bulk Import Modal state
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState(
    'title,author,subject,category,edition_year,shelf_location,total_copies,available_copies,description\nQuantum Computing Primer,David Deutsch,Computer Science,Reference,1st Edition (2023),CS-QNT-01,4,4,Introductory quantum circuits and qubit states.\nKinematics of Machinery,Joseph E. Shigley,Mechanical Engineering,Core Text,5th Edition (2021),ME-KIN-02,6,6,Gear trains and linkage synthesis.'
  );

  // Upload Review Modal state
  const [reviewingResource, setReviewingResource] = useState<Resource | null>(null);
  const [reviewFeedback, setReviewFeedback] = useState('');

  // Broadcast Announcement state
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMsg, setAnnouncementMsg] = useState('');

  // Search in Manage Books & Requests
  const [bookTableSearch, setBookTableSearch] = useState('');
  const [requestFilterStatus, setRequestFilterStatus] = useState<string>('all');
  const [requestSearch, setRequestSearch] = useState('');

  // Super Admin User & Role Management state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | UserRole>('all');
  const [removingUser, setRemovingUser] = useState<Profile | null>(null);

  // Official Admin Resource Upload Modal state
  const [adminUploadModalOpen, setAdminUploadModalOpen] = useState(false);
  const [adminUploadForm, setAdminUploadForm] = useState({
    title: '',
    subject: '',
    course_branch: 'Computer Science',
    semester_year: 'Year 2 / Sem 4',
    topic: '',
    type: 'notes' as ResourceType,
  });
  const [adminUploadFile, setAdminUploadFile] = useState<File | null>(null);

  // Keyboard navigation listener (g then r, ?, /)
  useEffect(() => {
    let lastKey = '';
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen(true);
      } else if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.getElementById('admin-search-input');
        if (searchInput) searchInput.focus();
      } else if (lastKey === 'g' && e.key === 'r') {
        setSearchParams({ tab: 'requests' });
      }
      lastKey = e.key;
      setTimeout(() => {
        if (lastKey === e.key) lastKey = '';
      }, 600);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchParams]);

  // Check loading & admin authorization
  if (isLoadingAuth) {
    return (
      <div className="space-y-6 max-w-4xl py-8">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-4">
        <ShieldAlert className="w-12 h-12 text-brick mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-ink">
          Librarian Authentication Required
        </h2>
        <p className="font-sans text-xs text-ink-soft leading-relaxed">
          The circulation desk controls and student records are restricted to authorised library personnel.
        </p>
        <div className="p-4 bg-paper-raised border border-rule rounded-sm text-xs font-mono space-y-2">
          {isSupabaseAuth ? (
            <>
              <span className="text-ink-faint uppercase block text-[10px]">
                Authorized Personnel Only
              </span>
              <Link to="/auth/login">
                <Button variant="primary" size="sm" className="mt-1">
                  Sign In with Librarian Account →
                </Button>
              </Link>
            </>
          ) : (
            <>
              <span className="text-ink-faint uppercase block text-[10px]">
                Switch to Demo Librarian Account:
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const librarian = availableDemoUsers.find(
                    (u) => u.role === 'librarian' || u.role === 'super_admin'
                  );
                  if (librarian) switchDemoUser(librarian.id);
                }}
              >
                Sign In as Prof. Eleanor Vance (Chief Librarian)
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  const allRequests = getAllRequests();
  const allResources = getResources(undefined, true);
  const pendingResources = allResources.filter((r) => r.status === 'pending_review');
  const allNotesRequests = getAllNotesRequests();
  const pendingNotesReqs = allNotesRequests.filter((n) => n.status === 'submitted');

  // Pending counts for overview worklist (keeps submitted, under_review, and waiting visible until resolved)
  const pendingRequests = allRequests.filter((r) =>
    ['submitted', 'under_review', 'waiting'].includes(r.status)
  );
  const allottedRequests = allRequests.filter((r) => r.status === 'approved_allotted');
  const activeIssuedRequests = allRequests.filter((r) => r.status === 'issued');

  // Filtered requests queue
  const filteredRequests = allRequests.filter((r) => {
    if (requestFilterStatus !== 'all' && r.status !== requestFilterStatus) return false;
    const q = requestSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      r.id.toLowerCase().includes(q) ||
      r.student_name.toLowerCase().includes(q) ||
      (r.roll_number || '').toLowerCase().includes(q) ||
      (r.book?.title || '').toLowerCase().includes(q) ||
      (r.book?.shelf_location || '').toLowerCase().includes(q)
    );
  });

  // Filtered books for table
  const filteredBooksTable = books.filter((b) => {
    if (!bookTableSearch.trim()) return true;
    const q = bookTableSearch.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.shelf_location.toLowerCase().includes(q) ||
      b.subject.toLowerCase().includes(q)
    );
  });

  // Atomic Action Handlers
  const handleAllot = (req: BookRequest) => {
    const res = store.allotRequest(req.id);
    if (res.success) {
      success('Book Allotted', `"${req.book?.title}" allotted to ${req.student_name}.`);
    } else {
      error('Cannot Allot', res.error);
    }
  };

  const handleIssue = (req: BookRequest) => {
    const res = store.issueBook(req.id);
    if (res.success) {
      success('Book Handed Over', `Loan confirmed. Student ${req.student_name} received copy.`);
    } else {
      error('Failed to issue', res.error);
    }
  };

  const handleReturn = (req: BookRequest) => {
    const res = store.returnBook(req.id);
    if (res.success) {
      success('Book Returned', `Copy returned to shelf. Active alerts notified.`);
    } else {
      error('Failed to record return', res.error);
    }
  };

  const handleRejectConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingRequest) return;
    const res = store.rejectRequest(rejectingRequest.id, rejectionReason);
    if (res.success) {
      success('Request Rejected', 'Student notification registered.');
      setRejectingRequest(null);
    } else {
      error('Action failed', res.error);
    }
  };

  const handleAddBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author || !newBook.shelf_location) {
      error('Missing fields', 'Title, author, and shelf location are required.');
      return;
    }
    store.addBook(newBook);
    success('Book Added', `"${newBook.title}" accessioned into ${newBook.shelf_location}.`);
    setAddBookModalOpen(false);
  };

  const handleCsvImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const lines = csvText.trim().split('\n');
      if (lines.length < 2) throw new Error('CSV must have header and at least one row.');
      const parsed: any[] = [];
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',');
        if (parts.length >= 6) {
          parsed.push({
            title: parts[0]?.trim(),
            author: parts[1]?.trim(),
            subject: parts[2]?.trim(),
            category: parts[3]?.trim(),
            edition_year: parts[4]?.trim(),
            shelf_location: parts[5]?.trim(),
            total_copies: parseInt(parts[6]?.trim() || '4', 10),
            available_copies: parseInt(parts[7]?.trim() || '4', 10),
            description: parts.slice(8).join(',').trim() || 'College reference title.',
          });
        }
      }
      const count = store.bulkImportBooks(parsed);
      success('Bulk Import Complete', `${count} books successfully added to catalogue.`);
      setCsvModalOpen(false);
    } catch (err: any) {
      error('CSV Parsing Error', err.message || 'Please check CSV columns formatting.');
    }
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle || !announcementMsg) {
      error('Missing fields', 'Enter announcement title and message.');
      return;
    }
    store.sendAnnouncement(announcementTitle, announcementMsg);
    success('In-Site Announcement Broadcasted', 'Live notification delivered to student desks.');
    setAnnouncementTitle('');
    setAnnouncementMsg('');
  };

  const handleAdminResourceUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!adminUploadForm.title || !adminUploadForm.subject || !adminUploadForm.topic) {
      error('Missing fields', 'Please fill title, subject, and topic.');
      return;
    }
    if (isSupabaseAuth && !adminUploadFile) {
      error('File required', 'Please select a PDF, DOCX, PPTX, JPG, or PNG file.');
      return;
    }
    store.uploadResource(
      {
        ...adminUploadForm,
        file_path: `/resources/${adminUploadFile ? adminUploadFile.name : 'official_archive.pdf'}`,
        file_size_bytes: adminUploadFile ? adminUploadFile.size : 1850000,
        mime_type: adminUploadFile ? adminUploadFile.type : 'application/pdf',
        uploader_id: user.id,
        uploader_name: user.full_name,
        uploader_role: user.role,
        admin_feedback: 'Published directly by ACN Library Staff.',
      },
      true,
      adminUploadFile
    );
    success('Official Material Published', `"${adminUploadForm.title}" is now live in Notes & PYQs.`);
    setAdminUploadModalOpen(false);
    setAdminUploadForm({
      title: '',
      subject: '',
      course_branch: 'Computer Science',
      semester_year: 'Year 2 / Sem 4',
      topic: '',
      type: 'notes',
    });
    setAdminUploadFile(null);
  };

  const tabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Worklist',
      count: pendingRequests.length + pendingResources.length,
      content: (
        <div className="space-y-6">
          {/* Quick Metrics Bar (Minimalist Typography) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
              <span className="text-ink-faint uppercase text-[10px] block">Pending Slips</span>
              <span className="font-serif text-2xl font-bold text-accent">
                {pendingRequests.length}
              </span>
            </div>
            <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
              <span className="text-ink-faint uppercase text-[10px] block">Allotted for Pickup</span>
              <span className="font-serif text-2xl font-bold text-tealStatus">
                {allottedRequests.length}
              </span>
            </div>
            <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
              <span className="text-ink-faint uppercase text-[10px] block">Active Issued Loans</span>
              <span className="font-serif text-2xl font-bold text-slateStatus">
                {activeIssuedRequests.length}
              </span>
            </div>
            <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
              <span className="text-ink-faint uppercase text-[10px] block">Notes Under Review</span>
              <span className="font-serif text-2xl font-bold text-plum">
                {pendingResources.length}
              </span>
            </div>
          </div>

          {/* Oldest Pending Worklist First (Non-negotiable PRD rule) */}
          <div className="space-y-3">
            <div className="flex justify-between items-baseline border-b border-rule pb-2">
              <h3 className="font-serif text-lg font-bold text-ink">
                Priority Action Queue (Oldest Pending Slips First)
              </h3>
              <span className="text-xs font-mono text-ink-faint">
                {pendingRequests.length} requests awaiting librarian review
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <EmptyState
                type="stamp"
                title="All Circulation Slips Cleared"
                description="No student book requests are currently pending review."
              />
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 bg-paper-raised border border-rule rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-paper"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-ink-faint uppercase">
                          Filed {formatDate(req.submitted_at)} ({formatTime(req.submitted_at)})
                        </span>
                        <Badge status={req.status} />
                      </div>
                      <h4 className="font-serif text-base font-bold text-ink mt-0.5">
                        {req.book?.title}
                      </h4>
                      <p className="font-sans text-xs text-ink-soft mt-0.5">
                        Student: <span className="font-medium text-ink">{req.student_name}</span> ({req.roll_number || 'No Roll'}) • Shelf: {req.book?.shelf_location} • Available Copies: {req.book?.available_copies}
                      </p>
                      {req.message && (
                        <p className="font-sans text-xs text-ink-faint italic mt-1 bg-paper-sunk/60 p-1.5 rounded-xs">
                          "{req.message}"
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {req.status !== 'under_review' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => store.updateRequestStatus(req.id, 'under_review')}
                        >
                          Under Review
                        </Button>
                      )}
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!req.book || req.book.available_copies <= 0}
                        onClick={() => handleAllot(req)}
                      >
                        <Check className="w-3.5 h-3.5 mr-1" />
                        Approve & Allot
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setRejectingRequest(req)}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'requests',
      label: 'Book Requests',
      count: allRequests.length,
      content: (
        <div className="space-y-4">
          {/* Search & Status Filter Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-rule">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-ink-faint absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={requestSearch}
                onChange={(e) => setRequestSearch(e.target.value)}
                placeholder="Search book, student, roll no, slip..."
                className="w-full lg:w-72 pl-8 pr-3 py-1.5 text-xs font-mono bg-paper border border-rule rounded-xs text-ink placeholder:text-ink-faint focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              <span className="text-ink-faint mr-1 uppercase text-[10px]">Status:</span>
              {[
                { label: 'All', value: 'all' },
                { label: 'Submitted', value: 'submitted' },
                { label: 'Under Review', value: 'under_review' },
                { label: 'Allotted', value: 'approved_allotted' },
                { label: 'Issued', value: 'issued' },
                { label: 'Returned', value: 'returned' },
                { label: 'Rejected', value: 'rejected' },
              ].map((f) => (
                <button
                  key={f.value}
                  onClick={() => setRequestFilterStatus(f.value)}
                  className={`px-2.5 py-1 rounded-xs border transition-colors ${
                    requestFilterStatus === f.value
                      ? 'bg-accent text-paper border-accent font-semibold'
                      : 'bg-paper-raised text-ink-soft border-rule hover:border-ink-soft'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Card View for Book Requests (< md) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 bg-paper-raised border border-rule rounded-sm shadow-paper space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-serif font-bold text-ink block truncate">
                      {req.book?.title}
                    </span>
                    <span className="font-mono text-[10px] text-ink-faint">
                      {req.book?.shelf_location} • Slip {req.id.slice(0, 8)}
                    </span>
                  </div>
                  <Badge status={req.status} withDot />
                </div>

                <div className="text-xs font-mono text-ink-soft border-t border-rule-subtle pt-2 space-y-1">
                  <div>
                    <span className="text-ink font-medium">{req.student_name}</span>{' '}
                    <span className="text-ink-faint">({req.roll_number || req.course_branch})</span>
                  </div>
                  <div className="text-[11px] text-ink-faint">
                    Dates:{' '}
                    {req.booking_from && req.booking_to
                      ? `${formatDate(req.booking_from)} → ${formatDate(req.booking_to)}`
                      : 'Standard 7d'}
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-rule-subtle">
                  {['submitted', 'under_review', 'waiting'].includes(req.status) && (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!req.book || req.book.available_copies <= 0}
                      onClick={() => handleAllot(req)}
                    >
                      Allot
                    </Button>
                  )}
                  {req.status === 'approved_allotted' && (
                    <Button variant="primary" size="sm" onClick={() => handleIssue(req)}>
                      Hand Over (Issue)
                    </Button>
                  )}
                  {req.status === 'issued' && (
                    <Button variant="secondary" size="sm" onClick={() => handleReturn(req)}>
                      Record Return
                    </Button>
                  )}
                  {['submitted', 'under_review', 'waiting', 'approved_allotted'].includes(req.status) && (
                    <Button variant="danger" size="sm" onClick={() => setRejectingRequest(req)}>
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block">
            <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Slip ID</TableHead>
                <TableHead>Title & Shelf</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Booking Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Desk Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell className="font-mono text-xs">{req.id.slice(0, 8)}</TableCell>
                  <TableCell>
                    <span className="font-serif font-bold text-ink block">{req.book?.title}</span>
                    <span className="font-mono text-[10px] text-ink-faint">
                      {req.book?.shelf_location} • {req.book?.available_copies} avail
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-ink font-medium block">{req.student_name}</span>
                    <span className="font-mono text-[10px] text-ink-faint">
                      {req.roll_number || req.course_branch}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-ink-soft whitespace-nowrap">
                    {req.booking_from && req.booking_to
                      ? `${formatDate(req.booking_from)} → ${formatDate(req.booking_to)}`
                      : 'Standard 7d'}
                  </TableCell>
                  <TableCell>
                    <Badge status={req.status} withDot />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-ink-faint">
                    {formatDate(req.submitted_at)}
                  </TableCell>
                  <TableCell className="text-right space-x-1 whitespace-nowrap">
                    {['submitted', 'under_review', 'waiting'].includes(req.status) && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!req.book || req.book.available_copies <= 0}
                        onClick={() => handleAllot(req)}
                      >
                        Allot
                      </Button>
                    )}
                    {req.status === 'approved_allotted' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleIssue(req)}
                        title="Mark handed over to student"
                      >
                        Hand Over (Issue)
                      </Button>
                    )}
                    {req.status === 'issued' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleReturn(req)}
                        title="Register physical return"
                      >
                        Record Return
                      </Button>
                    )}
                    {['submitted', 'under_review'].includes(req.status) && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setRejectingRequest(req)}
                      >
                        Reject
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </div>
      ),
    },
    {
      id: 'manage-books',
      label: 'Manage Books',
      count: books.length,
      content: (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <input
                id="admin-search-input"
                type="text"
                placeholder="Search catalogue table (press /)..."
                value={bookTableSearch}
                onChange={(e) => setBookTableSearch(e.target.value)}
                className="w-full bg-paper-sunk text-ink text-xs px-3 py-2 pl-8 border border-rule rounded-xs focus:outline-none focus:border-accent"
              />
              <Search className="w-3.5 h-3.5 text-ink-faint absolute left-2.5 top-2.5" />
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setCsvModalOpen(true)}>
                <Upload className="w-3.5 h-3.5 mr-1" />
                Bulk Import (CSV)
              </Button>
              <Button variant="primary" size="sm" onClick={() => setAddBookModalOpen(true)}>
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Book Title
              </Button>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Shelf Call</TableHead>
                <TableHead>Title & Author</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Copies (Avail / Total)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Inline Stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBooksTable.map((book) => (
                <TableRow key={book.id}>
                  <TableCell className="font-mono text-xs font-semibold">{book.shelf_location}</TableCell>
                  <TableCell>
                    <span className="font-serif font-bold text-ink block">{book.title}</span>
                    <span className="font-sans text-xs text-ink-soft italic">{book.author}</span>
                  </TableCell>
                  <TableCell className="text-xs font-sans text-ink-soft">{book.subject}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {book.available_copies} / {book.total_copies}
                  </TableCell>
                  <TableCell>
                    <Badge status={book.status} withDot />
                  </TableCell>
                  <TableCell className="text-right space-x-1.5 whitespace-nowrap">
                    {/* Inline copy adjustment triggers availability alert if goes 0 -> 1 */}
                    <button
                      onClick={() =>
                        store.updateBook(book.id, {
                          available_copies: Math.max(0, book.available_copies - 1),
                        })
                      }
                      className="px-2 py-0.5 rounded-xs border border-rule hover:bg-paper-sunk font-mono text-xs"
                      title="Decrement available copy"
                    >
                      -1
                    </button>
                    <button
                      onClick={() =>
                        store.updateBook(book.id, {
                          available_copies: Math.min(book.total_copies, book.available_copies + 1),
                        })
                      }
                      className="px-2 py-0.5 rounded-xs border border-rule hover:bg-paper-sunk font-mono text-xs font-bold text-moss"
                      title="Increment available copy (notifies watch alerts if was 0)"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => {
                        const isWithdrawn = book.status === 'unavailable';
                        store.updateBook(book.id, {
                          status: isWithdrawn
                            ? book.available_copies > 0
                              ? 'available'
                              : 'issued'
                            : 'unavailable',
                        });
                        info(
                          isWithdrawn ? 'Book Restored' : 'Book Marked Unavailable',
                          `"${book.title}" status updated.`
                        );
                      }}
                      className="px-2 py-0.5 rounded-xs border border-rule hover:bg-paper-sunk font-mono text-[11px] text-ink-soft"
                      title={book.status === 'unavailable' ? 'Restore to circulation' : 'Withdraw / mark unavailable'}
                    >
                      {book.status === 'unavailable' ? 'Restore' : 'Withdraw'}
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ),
    },
    {
      id: 'upload-review',
      label: 'Upload Reviews',
      count: pendingResources.length,
      content: (
        <div className="space-y-4">
          <div className="border-b border-rule pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-lg font-bold text-ink">
                Student Contribution Review Desk
              </h3>
              <p className="font-sans text-xs text-ink-soft mt-0.5">
                Review formatting, accuracy, and syllabus alignment before publishing to the public repository.
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={() => setAdminUploadModalOpen(true)}>
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              Publish Official Material
            </Button>
          </div>

          {pendingResources.length === 0 ? (
            <EmptyState
              type="stamp"
              title="No Pending Document Uploads"
              description="All student-contributed lecture notes and question papers have been reviewed."
            />
          ) : (
            <div className="space-y-4">
              {pendingResources.map((res) => (
                <div
                  key={res.id}
                  className="p-5 bg-paper-raised border border-rule rounded-sm shadow-paper flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-bold text-accent">[{res.type.toUpperCase()}]</span>
                      <span className="text-ink-faint">• {res.course_branch} ({res.semester_year})</span>
                    </div>
                    <h4 className="font-serif text-base font-bold text-ink">{res.title}</h4>
                    <p className="font-sans text-xs text-ink-soft">
                      Subject: {res.subject} • Topic: {res.topic}
                    </p>
                    <p className="font-mono text-[11px] text-ink-faint">
                      Uploader: {res.uploader_name} • Size: {formatBytes(res.file_size_bytes)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        store.adminReviewResource(res.id, 'approved', 'Verified and published.');
                        success('Document Approved', `"${res.title}" is now publicly visible.`);
                      }}
                    >
                      Approve & Publish
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setReviewingResource(res);
                        setReviewFeedback('Please verify cited formulas in Unit 2 before approval.');
                      }}
                    >
                      Request Changes
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        store.adminReviewResource(res.id, 'rejected', 'Material does not meet syllabus guidelines.');
                        info('Upload Rejected', `Student was notified.`);
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'notes-requests',
      label: 'Notes Requests',
      count: pendingNotesReqs.length,
      content: (
        <div className="space-y-4">
          <div className="border-b border-rule pb-2">
            <h3 className="font-serif text-lg font-bold text-ink">
              Student Syllabus & Notes Inquiries
            </h3>
          </div>

          {allNotesRequests.length === 0 ? (
            <EmptyState
              type="bookmark"
              title="No Inquiries Logged"
              description="No students have filed requests for missing study material."
            />
          ) : (
            <div className="space-y-3">
              {allNotesRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 bg-paper-raised border border-rule rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-paper"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-tealStatus uppercase">
                        [{req.resource_type.toUpperCase()}]
                      </span>
                      <Badge status={req.status} />
                    </div>
                    <h4 className="font-serif text-sm font-bold text-ink mt-1">
                      {req.subject_topic}
                    </h4>
                    <p className="font-sans text-xs text-ink-soft">
                      {req.course_branch} • {req.semester_year} • Requester: {req.student_name}
                    </p>
                    {req.details && (
                      <p className="font-sans text-xs text-ink-faint italic mt-1 bg-paper-sunk/60 p-1.5 rounded-xs">
                        "{req.details}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {req.status === 'submitted' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => store.updateNotesRequest(req.id, 'in_progress')}
                      >
                        Mark In Progress
                      </Button>
                    )}
                    {req.status !== 'fulfilled' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          store.updateNotesRequest(req.id, 'fulfilled');
                          success('Request Marked Fulfilled', 'Student received live notification.');
                        }}
                      >
                        Mark Fulfilled
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'broadcast',
      label: 'Broadcast',
      content: (
        <div className="max-w-xl bg-paper-raised border border-rule rounded-sm p-6 shadow-paper space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-ink">
              Send Live In-Site Library Notice
            </h3>
            <p className="font-sans text-xs text-ink-soft mt-1">
              Dispatches a live notification banner to student desks and headers in real time.
            </p>
          </div>

          <form onSubmit={handleBroadcastSubmit} className="space-y-3 font-sans text-sm">
            <Input
              label="Notice Subject / Headline"
              placeholder="e.g. End-Semester Extended Reading Room Timings"
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              required
            />
            <Textarea
              label="Notice Content"
              placeholder="e.g. Counter 2 will remain open until 21:00 this week for book return clearances."
              value={announcementMsg}
              onChange={(e) => setAnnouncementMsg(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" size="md" className="w-full">
              <Send className="w-3.5 h-3.5 mr-1.5" />
              Dispatch Live Broadcast
            </Button>
          </form>
        </div>
      ),
    },
    ...(isSuperAdmin
      ? [
          {
            id: 'users-roles',
            label: 'Users & Roles',
            count: state.profiles.length,
            content: (() => {
              const filteredProfiles = state.profiles.filter((p) => {
                const matchesRole = userRoleFilter === 'all' || p.role === userRoleFilter;
                const q = userSearch.trim().toLowerCase();
                const matchesSearch =
                  !q ||
                  p.full_name.toLowerCase().includes(q) ||
                  p.email.toLowerCase().includes(q) ||
                  (p.roll_number || '').toLowerCase().includes(q) ||
                  p.course_branch.toLowerCase().includes(q);
                return matchesRole && matchesSearch;
              });

              const superAdminCount = state.profiles.filter((p) => p.role === 'super_admin').length;
              const librarianCount = state.profiles.filter((p) => p.role === 'librarian').length;
              const studentCount = state.profiles.filter((p) => p.role === 'student').length;

              return (
                <div className="space-y-5">
                  {/* Summary Stat Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                    <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
                      <span className="text-ink-faint uppercase text-[10px] block">Total Accounts</span>
                      <span className="font-serif text-2xl font-bold text-ink">{state.profiles.length}</span>
                    </div>
                    <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
                      <span className="text-ink-faint uppercase text-[10px] block">Super Admins</span>
                      <span className="font-serif text-2xl font-bold text-ochre">{superAdminCount}</span>
                    </div>
                    <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
                      <span className="text-ink-faint uppercase text-[10px] block">Librarians</span>
                      <span className="font-serif text-2xl font-bold text-tealStatus">{librarianCount}</span>
                    </div>
                    <div className="p-3 bg-paper-raised border border-rule rounded-sm shadow-paper">
                      <span className="text-ink-faint uppercase text-[10px] block">Students</span>
                      <span className="font-serif text-2xl font-bold text-accent">{studentCount}</span>
                    </div>
                  </div>

                  {/* Header + Search & Role Filter Toolbar */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-rule">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-ink">
                        User &amp; Role Management
                      </h3>
                      <p className="font-sans text-xs text-ink-soft">
                        Assign Librarian permissions to authorized ACN staff, promote Super Admins, or remove accounts.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-ink-faint absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          placeholder="Search name, email, branch..."
                          className="w-full sm:w-56 pl-8 pr-3 py-1.5 text-xs font-mono bg-paper border border-rule rounded-xs text-ink placeholder:text-ink-faint focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1 font-mono text-[11px]">
                        {(
                          [
                            { value: 'all', label: 'All' },
                            { value: 'super_admin', label: 'Super Admin' },
                            { value: 'librarian', label: 'Librarian' },
                            { value: 'student', label: 'Student' },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.value}
                            type="button"
                            onClick={() => setUserRoleFilter(f.value)}
                            className={`px-2.5 py-1 rounded-xs border transition-colors ${
                              userRoleFilter === f.value
                                ? 'bg-accent text-paper border-accent font-semibold'
                                : 'bg-paper-raised text-ink-soft border-rule hover:border-ink-soft'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {filteredProfiles.length === 0 ? (
                    <EmptyState
                      type="stamp"
                      title="No Matching Accounts"
                      description="Try clearing the search query or switching the role filter."
                    />
                  ) : (
                    <>
                      {/* Mobile Responsive Card View (< md) */}
                      <div className="grid grid-cols-1 gap-3 md:hidden">
                        {filteredProfiles.map((profile) => {
                          const isSelf = profile.id === user?.id;
                          return (
                            <div
                              key={profile.id}
                              className="p-4 bg-paper-raised border border-rule rounded-sm shadow-paper space-y-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="font-serif font-bold text-ink block truncate">
                                    {profile.full_name} {isSelf && <span className="text-accent font-mono text-xs">(You)</span>}
                                  </span>
                                  <span className="font-mono text-[11px] text-ink-faint block truncate">
                                    {profile.email}
                                  </span>
                                </div>
                                <Badge status={profile.role}>{formatRoleLabel(profile.role)}</Badge>
                              </div>

                              <div className="text-xs font-mono text-ink-soft border-t border-rule-subtle pt-2 flex flex-wrap gap-x-3 gap-y-1">
                                <span>ID: {profile.roll_number || '—'}</span>
                                <span>• {profile.course_branch}</span>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-rule-subtle">
                                <select
                                  aria-label={`Role for ${profile.full_name}`}
                                  value={profile.role}
                                  disabled={isSelf}
                                  onChange={async (e) => {
                                    if (!user) return;
                                    const nextRole = e.target.value as UserRole;
                                    const res = await store.updateUserRole(profile.id, nextRole, user);
                                    if (res.success) {
                                      success(
                                        'Role Updated',
                                        `${profile.full_name} is now ${formatRoleLabel(nextRole)}.`
                                      );
                                    } else {
                                      error('Role Update Failed', res.error);
                                    }
                                  }}
                                  className="flex-1 px-2.5 py-1.5 text-xs font-mono bg-paper border border-rule rounded-xs text-ink focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent disabled:opacity-50"
                                >
                                  <option value="student">Student</option>
                                  <option value="librarian">Librarian</option>
                                  <option value="super_admin">Super Admin</option>
                                </select>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  disabled={isSelf}
                                  onClick={() => setRemovingUser(profile)}
                                >
                                  Remove
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Desktop Table View (>= md) */}
                      <div className="hidden md:block">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name &amp; Email</TableHead>
                              <TableHead>ID / Branch</TableHead>
                              <TableHead>Current Role</TableHead>
                              <TableHead>Assign Role</TableHead>
                              <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredProfiles.map((profile) => {
                              const isSelf = profile.id === user?.id;
                              return (
                                <TableRow key={profile.id}>
                                  <TableCell>
                                    <span className="font-serif font-bold text-ink block">
                                      {profile.full_name}{' '}
                                      {isSelf && (
                                        <span className="font-mono text-[10px] text-accent ml-1">(You)</span>
                                      )}
                                    </span>
                                    <span className="font-mono text-[11px] text-ink-faint">{profile.email}</span>
                                  </TableCell>
                                  <TableCell className="font-mono text-xs text-ink-soft">
                                    <div>{profile.roll_number || '—'}</div>
                                    <div className="text-[10px] text-ink-faint">{profile.course_branch}</div>
                                  </TableCell>
                                  <TableCell>
                                    <Badge status={profile.role}>{formatRoleLabel(profile.role)}</Badge>
                                  </TableCell>
                                  <TableCell>
                                    <select
                                      aria-label={`Role for ${profile.full_name}`}
                                      value={profile.role}
                                      disabled={isSelf}
                                      onChange={async (e) => {
                                        if (!user) return;
                                        const nextRole = e.target.value as UserRole;
                                        const res = await store.updateUserRole(profile.id, nextRole, user);
                                        if (res.success) {
                                          success(
                                            'Role Updated',
                                            `${profile.full_name} is now ${formatRoleLabel(nextRole)}.`
                                          );
                                        } else {
                                          error('Role Update Failed', res.error);
                                        }
                                      }}
                                      className="px-2.5 py-1.5 text-xs font-mono bg-paper border border-rule rounded-xs text-ink focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent disabled:opacity-50"
                                    >
                                      <option value="student">Student</option>
                                      <option value="librarian">Librarian</option>
                                      <option value="super_admin">Super Admin</option>
                                    </select>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <Button
                                      variant="danger"
                                      size="sm"
                                      disabled={isSelf}
                                      onClick={() => setRemovingUser(profile)}
                                    >
                                      Remove
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </>
                  )}

                  {/* Confirm Remove User Modal */}
                  <Modal
                    isOpen={Boolean(removingUser)}
                    onClose={() => setRemovingUser(null)}
                    title="Confirm Account Removal"
                    description="This will remove the user's profile and library access."
                  >
                    {removingUser && (
                      <div className="space-y-4 font-sans text-sm">
                        <div className="p-3 bg-paper-sunk border border-rule rounded-xs">
                          <p className="font-serif font-bold text-ink">{removingUser.full_name}</p>
                          <p className="font-mono text-xs text-ink-faint">{removingUser.email}</p>
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-rule">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setRemovingUser(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={async () => {
                              if (!user) return;
                              const target = removingUser;
                              setRemovingUser(null);
                              const res = await store.removeUser(target.id, user);
                              if (res.success) {
                                success('User Removed', `${target.full_name} has been removed.`);
                              } else {
                                error('Removal Failed', res.error);
                              }
                            }}
                          >
                            Confirm Remove
                          </Button>
                        </div>
                      </div>
                    )}
                  </Modal>
                </div>
              );
            })(),
          },
        ]
      : []),
  ];

  const totalAvailableCopies = books.reduce((sum, b) => sum + b.available_copies, 0);
  const totalCopiesCount = books.reduce((sum, b) => sum + b.total_copies, 0);

  return (
    <div className="space-y-6">
      {/* Executive Admin Desk Header Card */}
      <div className="bg-paper-raised border border-rule rounded-sm p-5 sm:p-6 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge status={user?.role}>{formatRoleLabel(user?.role)}</Badge>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-moss font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-moss animate-pulse" />
                Authorized Session
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              {isSuperAdmin ? 'Super Admin Control Desk' : 'Librarian Circulation Desk'}
            </h1>
            <p className="font-sans text-xs sm:text-sm text-ink-soft">
              Signed in as <span className="font-medium text-ink">{user?.full_name}</span>{' '}
              <span className="font-mono text-xs text-ink-faint">({user?.email})</span> — Manage circulation, book allotments, resources, and access.
            </p>
          </div>

          {/* Quick Desk Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setAddBookModalOpen(true)}
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Book
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAdminUploadModalOpen(true)}
            >
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              Publish Notes
            </Button>
            <button
              onClick={() => setShortcutsModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] text-ink-soft hover:text-ink px-2.5 py-1.5 rounded-xs border border-rule bg-paper hover:bg-paper-sunk transition-colors"
              title="Keyboard Shortcuts (?)"
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Shortcuts</span>
            </button>
          </div>
        </div>

        {/* Always-Visible KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-5 border-t border-rule-subtle font-mono text-xs">
          <div className="p-3 bg-paper border border-rule rounded-xs border-l-2 border-l-accent flex items-center justify-between">
            <div>
              <span className="text-ink-faint uppercase text-[10px] block">Pending Slips</span>
              <span className="font-serif text-2xl font-bold text-accent">{pendingRequests.length}</span>
            </div>
            <Clock className="w-5 h-5 text-accent/60" />
          </div>
          <div className="p-3 bg-paper border border-rule rounded-xs border-l-2 border-l-tealStatus flex items-center justify-between">
            <div>
              <span className="text-ink-faint uppercase text-[10px] block">Ready for Pickup</span>
              <span className="font-serif text-2xl font-bold text-tealStatus">{allottedRequests.length}</span>
            </div>
            <CheckCircle2 className="w-5 h-5 text-tealStatus/60" />
          </div>
          <div className="p-3 bg-paper border border-rule rounded-xs border-l-2 border-l-slateStatus flex items-center justify-between">
            <div>
              <span className="text-ink-faint uppercase text-[10px] block">Active Issued</span>
              <span className="font-serif text-2xl font-bold text-slateStatus">{activeIssuedRequests.length}</span>
            </div>
            <BookOpen className="w-5 h-5 text-slateStatus/60" />
          </div>
          <div className="p-3 bg-paper border border-rule rounded-xs border-l-2 border-l-moss flex items-center justify-between">
            <div>
              <span className="text-ink-faint uppercase text-[10px] block">Catalogue Stock</span>
              <span className="font-serif text-2xl font-bold text-ink">
                {totalAvailableCopies}
                <span className="text-xs font-mono font-normal text-ink-faint">/{totalCopiesCount}</span>
              </span>
            </div>
            <FileCheck className="w-5 h-5 text-moss/60" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={tabs}
        defaultTab={currentTab}
        onTabChange={(tabId) => setSearchParams({ tab: tabId })}
      />

      {/* Reject Request Slip Modal */}
      {rejectingRequest && (
        <Modal
          isOpen={Boolean(rejectingRequest)}
          onClose={() => setRejectingRequest(null)}
          title="Reject Circulation Request"
          description={`Provide clear academic reason for rejecting slip for "${rejectingRequest.book?.title}".`}
        >
          <form onSubmit={handleRejectConfirm} className="space-y-4 font-sans text-sm">
            <Textarea
              label="Rejection Reason (Dispatched to Student)"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              required
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-rule">
              <Button type="button" variant="secondary" size="sm" onClick={() => setRejectingRequest(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" size="sm">
                Confirm Rejection
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add Book Modal */}
      {addBookModalOpen && (
        <Modal
          isOpen={addBookModalOpen}
          onClose={() => setAddBookModalOpen(false)}
          title="Accession New Book Title"
          description="Enter title, author, and shelf call number for the college catalogue."
        >
          <form onSubmit={handleAddBookSubmit} className="space-y-3 font-sans text-sm">
            <Input
              label="Book Title"
              placeholder="e.g. Design of Reinforced Concrete"
              value={newBook.title}
              onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
              required
            />
            <Input
              label="Author(s)"
              placeholder="e.g. Jack C. McCormac, Russell H. Brown"
              value={newBook.author}
              onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Academic Subject"
                options={[
                  { label: 'Computer Science', value: 'Computer Science' },
                  { label: 'Electronics & Comm', value: 'Electronics & Comm' },
                  { label: 'Mechanical Engineering', value: 'Mechanical Engineering' },
                  { label: 'Civil Engineering', value: 'Civil Engineering' },
                  { label: 'Mathematics', value: 'Mathematics' },
                  { label: 'Information Technology', value: 'Information Technology' },
                ]}
                value={newBook.subject}
                onChange={(e) => setNewBook({ ...newBook, subject: e.target.value })}
              />
              <Input
                label="Shelf Call Location"
                placeholder="e.g. CE-CON-05"
                value={newBook.shelf_location}
                onChange={(e) => setNewBook({ ...newBook, shelf_location: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Total Copies"
                type="number"
                min="1"
                value={newBook.total_copies}
                onChange={(e) =>
                  setNewBook({
                    ...newBook,
                    total_copies: parseInt(e.target.value || '1', 10),
                    available_copies: parseInt(e.target.value || '1', 10),
                  })
                }
              />
              <Input
                label="Edition / Year"
                value={newBook.edition_year}
                onChange={(e) => setNewBook({ ...newBook, edition_year: e.target.value })}
              />
            </div>
            <Textarea
              label="Coursework Description"
              placeholder="Summary of syllabus coverage..."
              value={newBook.description}
              onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-rule">
              <Button type="button" variant="secondary" size="sm" onClick={() => setAddBookModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Accession Title
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* CSV Bulk Import Modal */}
      {csvModalOpen && (
        <Modal
          isOpen={csvModalOpen}
          onClose={() => setCsvModalOpen(false)}
          title="Bulk Accession Books (CSV)"
          description="Paste CSV lines with title, author, subject, category, edition, shelf, total_copies, available_copies."
        >
          <form onSubmit={handleCsvImportSubmit} className="space-y-3 font-sans text-sm">
            <Textarea
              label="CSV Content"
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="font-mono text-xs"
              required
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-rule">
              <Button type="button" variant="secondary" size="sm" onClick={() => setCsvModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Parse & Import CSV
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Request Changes Modal */}
      {reviewingResource && (
        <Modal
          isOpen={Boolean(reviewingResource)}
          onClose={() => setReviewingResource(null)}
          title="Request Revisions on Resource"
          description={`Submit feedback to ${reviewingResource.uploader_name} on what must be revised.`}
        >
          <div className="space-y-3 font-sans text-sm">
            <Textarea
              label="Feedback for Student"
              value={reviewFeedback}
              onChange={(e) => setReviewFeedback(e.target.value)}
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-rule">
              <Button type="button" variant="secondary" size="sm" onClick={() => setReviewingResource(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  store.adminReviewResource(reviewingResource.id, 'changes_requested', reviewFeedback);
                  success('Changes Requested', 'Student will see review notes on their desk.');
                  setReviewingResource(null);
                }}
              >
                Send Revision Notice
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Keyboard Shortcuts Dialog */}
      <Modal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
        title="Admin Desk Keyboard Shortcuts"
        description="Quick navigation shortcuts for fast circulation counter operations."
      >
        <div className="space-y-2 font-mono text-xs">
          <div className="flex justify-between py-1 border-b border-rule-subtle">
            <span className="text-ink-soft">Focus Search Bar</span>
            <kbd className="px-2 py-0.5 bg-paper-sunk border border-rule rounded-xs">/</kbd>
          </div>
          <div className="flex justify-between py-1 border-b border-rule-subtle">
            <span className="text-ink-soft">Go to Requests Queue</span>
            <kbd className="px-2 py-0.5 bg-paper-sunk border border-rule rounded-xs">g then r</kbd>
          </div>
          <div className="flex justify-between py-1 border-b border-rule-subtle">
            <span className="text-ink-soft">Open Shortcuts Help</span>
            <kbd className="px-2 py-0.5 bg-paper-sunk border border-rule rounded-xs">?</kbd>
          </div>
        </div>
      </Modal>

      {/* Publish Official Admin Resource Modal */}
      {adminUploadModalOpen && (
        <Modal
          isOpen={adminUploadModalOpen}
          onClose={() => setAdminUploadModalOpen(false)}
          title="Publish Official Notes / PYQ"
          description="Official materials are published directly to the public Notes & PYQs vault."
        >
          <form onSubmit={handleAdminResourceUpload} className="space-y-3 font-sans text-sm">
            <Input
              label="Document Title"
              placeholder="e.g. Algorithms End-Semester Exam Paper 2025"
              value={adminUploadForm.title}
              onChange={(e) => setAdminUploadForm({ ...adminUploadForm, title: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Subject"
                placeholder="e.g. Algorithms"
                value={adminUploadForm.subject}
                onChange={(e) => setAdminUploadForm({ ...adminUploadForm, subject: e.target.value })}
                required
              />
              <Select
                label="Type"
                options={[
                  { label: 'Lecture Notes', value: 'notes' },
                  { label: 'Previous Year Paper (PYQ)', value: 'pyq' },
                  { label: 'Reference PDF', value: 'pdf' },
                ]}
                value={adminUploadForm.type}
                onChange={(e) =>
                  setAdminUploadForm({ ...adminUploadForm, type: e.target.value as ResourceType })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Course / Branch"
                value={adminUploadForm.course_branch}
                onChange={(e) =>
                  setAdminUploadForm({ ...adminUploadForm, course_branch: e.target.value })
                }
                required
              />
              <Input
                label="Semester / Year"
                value={adminUploadForm.semester_year}
                onChange={(e) =>
                  setAdminUploadForm({ ...adminUploadForm, semester_year: e.target.value })
                }
                required
              />
            </div>
            <Input
              label="Key Topics"
              placeholder="e.g. Dynamic Programming, Graph Cuts"
              value={adminUploadForm.topic}
              onChange={(e) => setAdminUploadForm({ ...adminUploadForm, topic: e.target.value })}
              required
            />
            <div>
              <label className="block text-xs font-mono font-medium text-ink-soft uppercase tracking-wider mb-1">
                Attachment (PDF, DOCX, PPTX, JPG, PNG ≤ 20 MB)
              </label>
              <input
                type="file"
                accept=".pdf,.docx,.pptx,.jpg,.jpeg,.png"
                onChange={(e) => setAdminUploadFile(e.target.files?.[0] || null)}
                className="w-full text-xs font-mono text-ink-soft file:mr-3 file:py-1.5 file:px-3 file:rounded-xs file:border file:border-rule file:bg-paper-sunk file:text-ink"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-rule">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setAdminUploadModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Publish to Vault
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
