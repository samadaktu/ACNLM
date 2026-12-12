import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Bell, BellOff, BookOpen, MapPin, CheckCircle2, Clock, Info, Calendar, Lock, ShieldCheck } from 'lucide-react';
import { useLibraryData } from '../hooks/useLibraryData';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/Toast';
import { useSEO } from '../hooks/useSEO';
import { slugify, formatDate } from '../lib/utils';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input, Textarea } from '../components/ui/Input';
import { CatalogueCard } from '../components/ui/CatalogueCard';

export const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getBook, books, store, getStudentAlerts, getBookBookingWindows, getAllRequests } = useLibraryData();
  const { user, isAdmin } = useAuth();
  const { success, error, info: toastInfo } = useToast();

  const book = id ? getBook(id) : undefined;

  // Canonical SEO URL rewrite: if user accesses via raw UUID or shelf code, replace address bar with clean slug
  useEffect(() => {
    if (book) {
      const canonicalSlug = slugify(book.title);
      if (id && id !== canonicalSlug) {
        navigate(`/books/${canonicalSlug}`, { replace: true });
      }
    }
  }, [book, id, navigate]);

  // SEO Metadata injection (Schema.org, OpenGraph, Canonical)
  useSEO({
    title: book
      ? `${book.title} — ${book.author} | ACN Library Management`
      : 'Title Not Found | ACN Library Management',
    description: book
      ? `Borrow "${book.title}" (${book.shelf_location}) by ${book.author} at ACN Library Management. ${book.available_copies} of ${book.total_copies} physical copies currently available on shelf.`
      : 'Accession number or book entry not found in the academic catalogue.',
    type: 'book',
    jsonLd: book
      ? {
          '@context': 'https://schema.org',
          '@type': 'Book',
          name: book.title,
          author: {
            '@type': 'Person',
            name: book.author,
          },
          isbn: book.isbn || undefined,
          bookEdition: book.edition_year,
          about: book.subject,
          genre: book.category,
          description: book.description,
          offers: {
            '@type': 'Offer',
            availability:
              book.available_copies > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            itemOffered: {
              '@type': 'IndividualProduct',
              serialNumber: book.shelf_location,
            },
          },
        }
      : undefined,
  });

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [studentName, setStudentName] = useState(user?.full_name || '');
  const [rollNumber, setRollNumber] = useState(user?.roll_number || '');
  const [courseBranch, setCourseBranch] = useState(user?.course_branch || '');
  const [yearSemester, setYearSemester] = useState(user?.year_semester || '');
  const [collegeEmail, setCollegeEmail] = useState(user?.email || '');
  const [contactMobile, setContactMobile] = useState(user?.mobile || '');
  const [bookingFrom, setBookingFrom] = useState(() => new Date().toISOString().split('T')[0]);
  const [bookingTo, setBookingTo] = useState(
    () => new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );

  useEffect(() => {
    if (user) {
      setStudentName(user.full_name || '');
      setRollNumber(user.roll_number || '');
      setCourseBranch(user.course_branch || '');
      setYearSemester(user.year_semester || '');
      setCollegeEmail(user.email || '');
      setContactMobile(user.mobile || '');
    }
  }, [user]);

  if (!book) {
    return (
      <div className="py-16 text-center">
        <h2 className="font-serif text-2xl font-bold text-ink">Title Not Found</h2>
        <p className="text-ink-soft text-sm mt-2">
          This accession number or book entry does not exist in the catalogue.
        </p>
        <Button variant="secondary" size="sm" onClick={() => navigate('/books')} className="mt-4">
          ← Back to Catalogue
        </Button>
      </div>
    );
  }

  const isAvailable = book.available_copies > 0;
  const bookingWindows = getBookBookingWindows(book.id);
  const staffActiveAllocations = isAdmin
    ? getAllRequests().filter(
        (r) =>
          r.book_id === book.id &&
          ['submitted', 'approved_allotted', 'issued'].includes(r.status)
      )
    : [];

  // Check if current student has an active alert on this book
  const studentAlerts = user ? getStudentAlerts(user.id) : [];
  const activeAlert = studentAlerts.find((a) => a.book_id === book.id && a.is_active);
  const hasActiveAlert = Boolean(activeAlert);

  // Related books from the same subject
  const relatedBooks = books
    .filter((b) => b.subject === book.subject && b.id !== book.id)
    .slice(0, 3);

  const handleAlertToggle = () => {
    if (!user) {
      error('Sign in required', 'Please log in with your college account to set availability alerts.');
      return;
    }
    const isActiveNow = store.toggleAlert(book.id, user.id);
    if (isActiveNow) {
      success(
        'Alert Set',
        `We will notify your account the moment a copy of "${book.title}" is returned to the shelf.`
      );
    } else {
      toastInfo('Alert Cancelled', `Availability notifications for "${book.title}" have been turned off.`);
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      error('Sign in required', 'Please sign in to file a request.');
      return;
    }
    if (
      !studentName.trim() ||
      !rollNumber.trim() ||
      !courseBranch.trim() ||
      !yearSemester.trim() ||
      !collegeEmail.trim() ||
      !contactMobile.trim() ||
      !bookingFrom ||
      !bookingTo
    ) {
      error('Missing Required Fields', 'Please complete all required fields before submitting.');
      return;
    }

    const res = store.submitRequest(
      book.id,
      {
        ...user,
        full_name: studentName.trim(),
        roll_number: rollNumber.trim(),
        course_branch: courseBranch.trim(),
        year_semester: yearSemester.trim(),
        email: collegeEmail.trim(),
        mobile: contactMobile.trim(),
      },
      requestMessage,
      bookingFrom,
      bookingTo
    );
    if (res.success) {
      setRequestModalOpen(false);
      setRequestMessage('');
      success(
        'Request Slip Filed',
        `Your request for "${book.title}" has been placed in the librarian queue. Check "My Desk" for updates.`
      );
    } else {
      error('Failed to submit request', res.error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-12 max-w-5xl mx-auto"
    >
      {/* Back link */}
      <div>
        <Link
          to="/books"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-soft hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalogue</span>
        </Link>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 bg-paper-raised border border-rule rounded-sm p-4 sm:p-6 md:p-8 shadow-card">
        {/* Left: Tactile Book Card Graphic / Spine Motif */}
        <div className="md:col-span-4 flex flex-col items-center">
          <motion.div
            whileHover={{ scale: 1.04, rotateY: -6, rotateX: 2 }}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            style={{ perspective: 800, transformStyle: 'preserve-3d' }}
            className="w-full max-w-[220px] aspect-[2/3] bg-paper-sunk border-2 border-rule rounded-xs p-5 flex flex-col justify-between shadow-card relative overflow-hidden group cursor-pointer"
          >
            {/* Spine stripe */}
            <div
              className={`absolute left-0 top-0 bottom-0 w-2.5 ${
                isAvailable ? 'bg-moss' : 'bg-slateStatus'
              }`}
            />

            <div>
              <div className="font-mono text-[10px] text-ink-faint uppercase tracking-wider pb-1.5 border-b border-rule">
                {book.shelf_location}
              </div>
              <h3 className="font-serif text-lg font-bold text-ink leading-snug mt-3">
                {book.title}
              </h3>
              <p className="font-sans text-xs text-ink-soft italic mt-1">by {book.author}</p>
            </div>

            <div className="pt-2 border-t border-rule font-mono text-[10px] text-ink-faint">
              <div>{book.subject}</div>
              <div>{book.edition_year}</div>
            </div>
          </motion.div>

          <div className="mt-4 font-mono text-xs text-ink-faint text-center">
            Shelf Call No: <span className="font-bold text-ink">{book.shelf_location}</span>
          </div>
        </div>

        {/* Right: Metadata & Actions */}
        <div className="md:col-span-8 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge status={book.status} withDot>
                {isAvailable ? `${book.available_copies} of ${book.total_copies} available` : 'All copies issued'}
              </Badge>
              <span className="font-mono text-xs text-ink-faint">• {book.category}</span>
              <span className="font-mono text-xs text-ink-faint">• {book.subject}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight">
              {book.title}
            </h1>
            <p className="font-sans text-sm text-ink-soft mt-1">Written by {book.author}</p>

            <div className="my-4 pt-4 border-t border-rule-subtle">
              <h4 className="font-mono text-xs uppercase tracking-wider text-ink-soft font-semibold mb-2">
                Coursework Synopsis
              </h4>
              <p className="font-sans text-sm text-ink leading-relaxed">
                {book.description}
              </p>
            </div>

            {/* Shelf & Edition Facts */}
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-paper-sunk/60 border border-rule rounded-xs font-mono text-xs text-ink-soft">
              <div>
                <span className="text-ink-faint block text-[10px] uppercase">Edition / Year</span>
                {book.edition_year}
              </div>
              <div>
                <span className="text-ink-faint block text-[10px] uppercase">Shelf Location</span>
                {book.shelf_location}
              </div>
              <div>
                <span className="text-ink-faint block text-[10px] uppercase">ISBN Code</span>
                {book.isbn || 'Archival copy'}
              </div>
            </div>
          </div>

          {/* Action Box with Non-Negotiable Rules */}
          <div className="pt-4 border-t border-rule space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {isAvailable ? (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setRequestModalOpen(true)}
                  className="w-full sm:w-auto"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Request This Book
                </Button>
              ) : (
                <Button
                  variant={hasActiveAlert ? 'secondary' : 'primary'}
                  size="md"
                  onClick={handleAlertToggle}
                  className="w-full sm:w-auto"
                >
                  {hasActiveAlert ? (
                    <>
                      <BellOff className="w-4 h-4 mr-2 text-ochre" />
                      Alert Active (Click to Cancel)
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4 mr-2" />
                      Notify Me When Available
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Plain Language Circulation Notice (Non-negotiable) */}
            <div className="flex items-start gap-2 p-2.5 bg-paper border border-rule-subtle rounded-xs text-xs font-sans text-ink-soft">
              <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-ink">Circulation Policy: </span>
                A request or availability alert is not a confirmed booking. The librarian reviews and physically allocates every title based on academic schedule and coursework priority.
              </div>
            </div>

            {/* Anonymized Booking Windows (Visible to all users, zero student PII) */}
            {bookingWindows.length > 0 && (
              <div className="p-3 bg-paper-sunk/60 border border-rule rounded-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-soft font-semibold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-ochre" />
                    Current Booked Dates
                  </span>
                  <span className="font-mono text-[10px] text-ink-faint flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Borrower Private
                  </span>
                </div>
                <div className="space-y-1.5">
                  {bookingWindows.map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between text-xs font-mono bg-paper px-2.5 py-1.5 rounded-xs border border-rule-subtle"
                    >
                      <span className="text-ink font-medium">
                        Booked: {formatDate(w.booking_from)} → {formatDate(w.booking_to)}
                      </span>
                      <Badge status={w.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Staff-only Borrower Details (Librarian & Super Admin ONLY) */}
            {isAdmin && staffActiveAllocations.length > 0 && (
              <div className="p-3 bg-accent/5 border border-accent/25 rounded-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-accent font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Staff View — Assigned Student(s)
                  </span>
                  <Link to="/admin" className="font-mono text-[10px] text-accent hover:underline">
                    Manage in Admin Desk →
                  </Link>
                </div>
                <div className="space-y-1.5">
                  {staffActiveAllocations.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono bg-paper px-2.5 py-1.5 rounded-xs border border-rule-subtle"
                    >
                      <div>
                        <span className="font-semibold text-ink">{req.student_name}</span>
                        {req.roll_number && (
                          <span className="text-ink-faint ml-1.5">({req.roll_number})</span>
                        )}
                      </div>
                      <span className="text-ink-soft text-[11px]">
                        {req.booking_from ? formatDate(req.booking_from) : '—'} →{' '}
                        {req.booking_to ? formatDate(req.booking_to) : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Books in Same Department */}
      {relatedBooks.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-rule">
          <div className="flex justify-between items-baseline">
            <h3 className="font-serif text-xl font-bold text-ink">
              Related Titles in {book.subject}
            </h3>
            <Link to={`/books?subject=${encodeURIComponent(book.subject)}`} className="text-xs font-mono text-accent hover:underline">
              View all in {book.subject} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {relatedBooks.map((rel) => (
              <CatalogueCard key={rel.id} book={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Request Form Modal */}
      <Modal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title="Circulation Request Slip"
        description="Submit your request slip to the librarian desk for physical copy allotment."
      >
        <form onSubmit={handleRequestSubmit} className="space-y-4 font-sans text-sm">
          <div className="p-3 bg-paper-sunk border border-rule rounded-xs">
            <span className="font-mono text-[10px] text-ink-faint uppercase block">
              Title Requested ({book.shelf_location})
            </span>
            <p className="font-serif font-semibold text-ink">{book.title}</p>
            <p className="text-xs text-ink-soft italic">by {book.author}</p>
          </div>

          {user ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Student Name *"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  required
                />
                <Input
                  label="Roll Number *"
                  placeholder="e.g. 21CS1042"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Course / Branch *"
                  value={courseBranch}
                  onChange={(e) => setCourseBranch(e.target.value)}
                  required
                />
                <Input
                  label="Year / Semester *"
                  value={yearSemester}
                  onChange={(e) => setYearSemester(e.target.value)}
                  required
                />
              </div>
              <Input
                label="College Email *"
                type="email"
                value={collegeEmail}
                onChange={(e) => setCollegeEmail(e.target.value)}
                required
              />
              <Input
                label="Contact Mobile *"
                type="tel"
                placeholder="+91 98765 43210"
                value={contactMobile}
                onChange={(e) => setContactMobile(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Book From Date *"
                  type="date"
                  value={bookingFrom}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setBookingFrom(e.target.value)}
                  required
                />
                <Input
                  label="Book To Date *"
                  type="date"
                  value={bookingTo}
                  min={bookingFrom}
                  onChange={(e) => setBookingTo(e.target.value)}
                  required
                />
              </div>
              <Textarea
                label="Note to Librarian (Optional)"
                placeholder="Reason or academic context (e.g. Preparing for end-sem algorithms test)"
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
              />
            </div>
          ) : (
            <div className="p-4 bg-paper-sunk text-center rounded-xs">
              <p className="text-xs text-ink-soft mb-2">
                You must be logged into a student account to request book allotments.
              </p>
              <Link to="/auth/login" className="text-accent underline text-xs font-mono">
                Sign in with College Email →
              </Link>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-rule">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setRequestModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={!user}>
              Submit Request Slip
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};
