import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Grid, List, SlidersHorizontal, X } from 'lucide-react';
import { useLibraryData } from '../hooks/useLibraryData';
import { CatalogueCard } from '../components/ui/CatalogueCard';
import { BookSpine } from '../components/ui/BookSpine';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Book } from '../types';
import { useAuth } from '../hooks/useAuth';
import { Modal } from '../components/ui/Modal';
import { Input, Textarea } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { useSEO } from '../hooks/useSEO';
import { cn } from '../lib/utils';

interface BranchShelfConfig {
  name: string;
  shortCode: string;
  aisleCode: string;
  shelfRange: string;
  location: string;
  subjectMatch: string;
}

const BRANCH_SHELVES: BranchShelfConfig[] = [
  {
    name: 'Department of Computer Science & Engineering',
    shortCode: 'CSE',
    aisleCode: 'AISLE 01',
    shelfRange: 'CS-ALG-01 – CS-LRN-04',
    location: 'West Wing • Second Floor',
    subjectMatch: 'Computer Science',
  },
  {
    name: 'Department of Information Technology & Systems',
    shortCode: 'IT',
    aisleCode: 'AISLE 02',
    shelfRange: 'IT-DBS-01 – IT-CLD-04',
    location: 'West Wing • Second Floor',
    subjectMatch: 'Information Technology',
  },
  {
    name: 'Department of Electronics & Communication',
    shortCode: 'ECE',
    aisleCode: 'AISLE 03',
    shelfRange: 'EC-NET-01 – EC-COM-07',
    location: 'East Wing • Second Floor',
    subjectMatch: 'Electronics & Comm',
  },
  {
    name: 'Department of Electrical & Power Engineering',
    shortCode: 'EEE',
    aisleCode: 'AISLE 04',
    shelfRange: 'EE-MCH-01 – EE-PEL-04',
    location: 'East Wing • Second Floor',
    subjectMatch: 'Electrical Engineering',
  },
  {
    name: 'Department of Mechanical Engineering',
    shortCode: 'MECH',
    aisleCode: 'AISLE 05',
    shelfRange: 'ME-MEC-01 – ME-ROB-06',
    location: 'North Wing • Second Floor',
    subjectMatch: 'Mechanical Engineering',
  },
  {
    name: 'Department of Civil & Structural Engineering',
    shortCode: 'CIVIL',
    aisleCode: 'AISLE 06',
    shelfRange: 'CE-STR-01 – CE-TRN-03',
    location: 'North Wing • Second Floor',
    subjectMatch: 'Civil Engineering',
  },
  {
    name: 'Department of Mathematics & Basic Sciences',
    shortCode: 'MATH',
    aisleCode: 'AISLE 07',
    shelfRange: 'MA-ENG-01 – MA-NUM-04',
    location: 'Central Vault • Ground Floor',
    subjectMatch: 'Mathematics',
  },
];

export const BooksCataloguePage: React.FC = () => {
  const { books, store } = useLibraryData();
  const { user } = useAuth();
  const { success, error } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  useSEO({
    title: 'Textbook Catalogue & Department Shelves | ACN Library Management',
    description:
      'Search and browse classified college textbooks across Computer Science, IT, Electronics, Mechanical, Civil, and Mathematics with live copy availability.',
  });

  // URL query params
  const initialQuery = searchParams.get('q') || '';
  const initialSubject = searchParams.get('subject') || 'all';

  const [query, setQuery] = useState(initialQuery);
  const [selectedSubject, setSelectedSubject] = useState(initialSubject);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'issued'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'title' | 'author' | 'year' | 'copies'>('title');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeFiltersCount =
    (selectedSubject !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (availabilityFilter !== 'all' ? 1 : 0) +
    (query.trim() ? 1 : 0);

  // View mode: 'shelf' or 'list' persisted in localStorage
  const [viewMode, setViewMode] = useState<'shelf' | 'list'>(() => {
    return (localStorage.getItem('reading_room_books_view') as 'shelf' | 'list') || 'shelf';
  });

  const handleViewChange = (mode: 'shelf' | 'list') => {
    setViewMode(mode);
    localStorage.setItem('reading_room_books_view', mode);
  };

  // Quick Request modal state
  const [selectedBookForRequest, setSelectedBookForRequest] = useState<Book | null>(null);
  const [requestMessage, setRequestMessage] = useState('');

  // Extract subjects and categories from catalog
  const subjects = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => set.add(b.subject));
    return Array.from(set).sort();
  }, [books]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => set.add(b.category));
    return Array.from(set).sort();
  }, [books]);

  // Filter & sort logic
  const filteredBooks = useMemo(() => {
    return books
      .filter((book) => {
        // Query filter
        if (query.trim()) {
          const q = query.toLowerCase();
          const matchesTitle = book.title.toLowerCase().includes(q);
          const matchesAuthor = book.author.toLowerCase().includes(q);
          const matchesSubject = book.subject.toLowerCase().includes(q);
          const matchesLocation = book.shelf_location.toLowerCase().includes(q);
          if (!matchesTitle && !matchesAuthor && !matchesSubject && !matchesLocation) return false;
        }

        // Subject filter
        if (selectedSubject !== 'all' && book.subject !== selectedSubject) {
          return false;
        }

        // Category filter
        if (categoryFilter !== 'all' && book.category !== categoryFilter) {
          return false;
        }

        // Availability filter
        if (availabilityFilter === 'available' && book.available_copies <= 0) {
          return false;
        }
        if (availabilityFilter === 'issued' && book.available_copies > 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'author') return a.author.localeCompare(b.author);
        if (sortBy === 'year') return b.edition_year.localeCompare(a.edition_year);
        if (sortBy === 'copies') return b.available_copies - a.available_copies;
        return 0;
      });
  }, [books, query, selectedSubject, categoryFilter, availabilityFilter, sortBy]);

  // Group filtered books by branch shelf
  const branchGroups = useMemo(() => {
    return BRANCH_SHELVES.map((branch) => {
      const branchBooks = filteredBooks.filter((b) => b.subject === branch.subjectMatch);
      const availCount = branchBooks.reduce((sum, b) => sum + (b.available_copies > 0 ? 1 : 0), 0);
      return {
        ...branch,
        books: branchBooks,
        availableCount: availCount,
      };
    }).filter((bg) => bg.books.length > 0);
  }, [filteredBooks]);

  const handleQuickRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      error('Sign in required', 'Please log in with your college account to file a request.');
      return;
    }
    if (!selectedBookForRequest) return;

    const res = store.submitRequest(selectedBookForRequest.id, user, requestMessage);
    if (res.success) {
      success('Request Submitted', `Your request for "${selectedBookForRequest.title}" was logged.`);
      setSelectedBookForRequest(null);
      setRequestMessage('');
    } else {
      error('Failed to submit request', res.error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-8"
    >
      {/* Editorial Header */}
      <div className="border-b border-rule pb-5">
        <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
          ACN Central Library • Academic Stacks
        </span>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-1">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
              Catalogue & Branch Shelves
            </h1>
            <p className="font-sans text-xs sm:text-sm text-ink-soft mt-1">
              Classified shelf browsing across college engineering and science departments ({filteredBooks.length} titles listed).
            </p>
          </div>

          {/* View Mode Toggle (Shelf Spines vs Catalogue Cards) */}
          <div className="flex items-center gap-1 p-1 bg-paper-sunk border border-rule rounded-sm self-start sm:self-auto">
            <button
              onClick={() => handleViewChange('shelf')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-xs transition-colors ${
                viewMode === 'shelf'
                  ? 'bg-paper-raised text-ink font-semibold shadow-paper'
                  : 'text-ink-faint hover:text-ink'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Branch Shelves</span>
            </button>
            <button
              onClick={() => handleViewChange('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-xs transition-colors ${
                viewMode === 'list'
                  ? 'bg-paper-raised text-ink font-semibold shadow-paper'
                  : 'text-ink-faint hover:text-ink'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Card Index</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Filter Accordion Toggle */}
      <div className="lg:hidden flex items-center justify-between p-3.5 bg-paper-raised border border-rule rounded-sm shadow-paper">
        <button
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          className="flex items-center gap-2 text-xs font-mono font-semibold text-ink hover:text-accent transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4 text-accent" />
          <span>{mobileFilterOpen ? 'Hide Filters & Search' : 'Filter & Search Stacks'}</span>
          {activeFiltersCount > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] bg-accent text-paper rounded-full font-bold">
              {activeFiltersCount} active
            </span>
          )}
        </button>
        <span className="text-xs font-mono text-ink-faint">
          {filteredBooks.length} titles
        </span>
      </div>

      {/* Main Grid: Left Rail Filters + Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Rail Filters */}
        <aside
          className={cn(
            'lg:col-span-3 bg-paper-raised border border-rule rounded-sm p-4 sm:p-5 space-y-6 shadow-paper transition-all',
            mobileFilterOpen ? 'block' : 'hidden lg:block'
          )}
        >
          <div className="flex items-center justify-between border-b border-rule-subtle pb-2">
            <span className="font-mono text-xs uppercase tracking-wider text-ink font-semibold flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
              Filter Stacks
            </span>
            {(selectedSubject !== 'all' || categoryFilter !== 'all' || availabilityFilter !== 'all' || query) && (
              <button
                onClick={() => {
                  setSelectedSubject('all');
                  setCategoryFilter('all');
                  setAvailabilityFilter('all');
                  setQuery('');
                  setSearchParams({});
                }}
                className="text-[11px] font-mono text-accent hover:underline flex items-center gap-0.5"
              >
                <X className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* Search Field */}
          <div>
            <label className="font-mono text-xs text-ink-soft uppercase tracking-wider block mb-1">
              Search Titles / Authors / Shelf Call
            </label>
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Algorithms, Sedra, CS-ALG..."
                className="w-full bg-paper-sunk text-ink text-xs px-3 py-2 pl-8 border border-rule rounded-xs focus:outline-none focus:border-accent"
              />
              <Search className="w-3.5 h-3.5 text-ink-faint absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Availability Radio Pills */}
          <div>
            <label className="font-mono text-xs text-ink-soft uppercase tracking-wider block mb-1.5">
              Availability
            </label>
            <div className="space-y-1 text-xs font-sans">
              {[
                { label: 'All Titles', value: 'all' },
                { label: 'Available on Shelf Only', value: 'available' },
                { label: 'All Copies Issued', value: 'issued' },
              ].map((item) => (
                <label
                  key={item.value}
                  className="flex items-center gap-2 cursor-pointer p-1 rounded-xs hover:bg-paper-sunk text-ink transition-colors"
                >
                  <input
                    type="radio"
                    name="availability"
                    checked={availabilityFilter === item.value}
                    onChange={() => setAvailabilityFilter(item.value as any)}
                    className="accent-accent"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Branch / Department Filter */}
          <div>
            <label className="font-mono text-xs text-ink-soft uppercase tracking-wider block mb-1.5">
              Academic Department (Branch)
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full bg-paper-sunk text-ink text-xs p-2 border border-rule rounded-xs focus:outline-none focus:border-accent font-sans"
            >
              <option value="all">All Departments ({books.length} Books)</option>
              {subjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          {/* Classification Filter */}
          <div>
            <label className="font-mono text-xs text-ink-soft uppercase tracking-wider block mb-1.5">
              Classification
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-paper-sunk text-ink text-xs p-2 border border-rule rounded-xs focus:outline-none focus:border-accent"
            >
              <option value="all">All Classifications</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="font-mono text-xs text-ink-soft uppercase tracking-wider block mb-1.5">
              Sort Sequence
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-paper-sunk text-ink text-xs p-2 border border-rule rounded-xs focus:outline-none focus:border-accent font-sans"
            >
              <option value="title">Title (Alphabetical)</option>
              <option value="author">Author (A to Z)</option>
              <option value="year">Edition / Recency</option>
              <option value="copies">Available Copies (High to Low)</option>
            </select>
          </div>
        </aside>

        {/* Content Area with AnimatePresence view transitions */}
        <section className="lg:col-span-9 space-y-6">
          <AnimatePresence mode="wait">
            {filteredBooks.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-paper-raised border border-rule rounded-sm p-8"
              >
                <EmptyState
                  type="shelf"
                  title="No titles match your criteria"
                  description="We couldn't locate any textbook matching the selected filters. Try broadening your keywords or clearing the availability filter."
                  actionLabel="Clear all filters"
                  onAction={() => {
                    setSelectedSubject('all');
                    setCategoryFilter('all');
                    setAvailabilityFilter('all');
                    setQuery('');
                    setSearchParams({});
                  }}
                />
              </motion.div>
            ) : viewMode === 'shelf' ? (
              /* ========================================================== */
              /* CLASSIFIED BRANCH-WISE REALISTIC BOOKSHELVES               */
              /* ========================================================== */
              <motion.div
                key="shelf-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-10"
              >
                {branchGroups.map((branch, idx) => (
                  <motion.div
                    key={branch.name}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.06, ease: 'easeOut' }}
                    className="bg-paper-raised border border-rule rounded-sm p-5 sm:p-6 shadow-paper space-y-4"
                  >
                    {/* Brass Plaque Header for Branch */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-rule gap-2">
                      <div className="flex items-start sm:items-center gap-2.5">
                        <div className="px-2.5 py-1 bg-[#261E17] text-[#D4AF37] border border-[#6B5331] font-mono text-xs font-bold rounded-xs shadow-inner tracking-wider shrink-0">
                          {branch.aisleCode}
                        </div>
                        <div>
                          <h2 className="font-serif text-lg sm:text-xl font-bold text-ink leading-snug">
                            {branch.name}
                          </h2>
                          <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-ink-faint mt-0.5">
                            <span>{branch.location}</span>
                            <span>•</span>
                            <span>{branch.shelfRange}</span>
                          </div>
                        </div>
                      </div>

                      <div className="font-mono text-xs text-ink-soft shrink-0 sm:text-right">
                        <span className="font-bold text-ink">{branch.books.length}</span> volumes on shelf •{' '}
                        <span className="text-moss font-semibold">{branch.availableCount}</span> available
                      </div>
                    </div>

                    {/* Physical Wooden Bookshelf Container */}
                    <div className="relative rounded-xs border border-[#2E241B] shadow-inner bg-[#1A1410]">
                      {/* Dark Oak Woodgrain Backboard */}
                      <div
                        className="pt-8 pb-3 px-4 sm:pt-9 sm:pb-4 sm:px-6 overflow-x-auto"
                        style={{
                          backgroundImage:
                            'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.2)), repeating-linear-gradient(90deg, #1A1410, #1A1410 40px, #201813 41px, #1A1410 42px)',
                        }}
                      >
                        {/* Books Row standing on the shelf with bookend */}
                        <div className="flex items-end gap-1.5 min-w-max pb-1">
                          {branch.books.map((book) => (
                            <BookSpine key={book.id} book={book} />
                          ))}

                          {/* Solid Cast Iron / Brass Bookend at End of Row */}
                          <div
                            className="h-44 w-7 rounded-t-xs flex items-center justify-center select-none shadow-lg ml-2 border-l border-t border-[#644F35]"
                            style={{
                              background:
                                'linear-gradient(135deg, #3C2E21 0%, #251B13 100%)',
                            }}
                            title="Library Stack Bookend"
                          >
                            <span
                              className="font-mono text-[9px] uppercase tracking-widest text-[#BFA074] opacity-80"
                              style={{
                                writingMode: 'vertical-rl',
                                transform: 'rotate(180deg)',
                              }}
                            >
                              ACN • {branch.shortCode}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Heavy Solid Wood Shelf Ledge */}
                      <div
                        className="h-6 w-full flex items-center justify-between px-4 border-t-2 border-[#5C402B] shadow-[0_4px_6px_rgba(0,0,0,0.5)] relative z-20"
                        style={{
                          background:
                            'linear-gradient(180deg, #3E2B1E 0%, #2A1D14 50%, #1F150E 100%)',
                        }}
                      >
                        <div className="w-2 h-2 rounded-full bg-[#B89758] border border-[#5E471F] shadow-inner" />
                        <div className="px-3 py-0.5 bg-[#2B1F16] border border-[#6B5331] rounded-[1px] font-mono text-[9px] text-[#D4AF37] uppercase tracking-widest font-bold shadow-xs">
                          {branch.shortCode} ARCHIVES • STACKS {branch.shelfRange.split('–')[0]?.trim()}
                        </div>
                        <div className="w-2 h-2 rounded-full bg-[#B89758] border border-[#5E471F] shadow-inner" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              /* ========================================================== */
              /* CARD INDEX VIEW (CATALOGUE CARDS)                          */
              /* ========================================================== */
              <motion.div
                key="list-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
              >
                {filteredBooks.map((book) => (
                  <CatalogueCard
                    key={book.id}
                    book={book}
                    onQuickRequest={(b) => setSelectedBookForRequest(b)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      {/* Quick Request Modal */}
      {selectedBookForRequest && (
        <Modal
          isOpen={Boolean(selectedBookForRequest)}
          onClose={() => setSelectedBookForRequest(null)}
          title="File Circulation Request"
          description="A request is not a confirmed booking. The librarian reviews every request before allotment."
        >
          <form onSubmit={handleQuickRequestSubmit} className="space-y-4 font-sans text-sm">
            <div className="p-3 bg-paper-sunk border border-rule rounded-xs">
              <span className="font-mono text-[10px] text-ink-faint uppercase block">
                Selected Title ({selectedBookForRequest.shelf_location})
              </span>
              <p className="font-serif font-semibold text-ink text-base">
                {selectedBookForRequest.title}
              </p>
              <p className="text-xs text-ink-soft italic">by {selectedBookForRequest.author}</p>
            </div>

            {user ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Student Name" value={user.full_name} readOnly />
                  <Input label="Roll Number" value={user.roll_number || 'N/A'} readOnly />
                </div>
                <Input label="Email" value={user.email} readOnly />
                <Textarea
                  label="Note to Librarian (Optional)"
                  placeholder="e.g. For semester project research or exam reference"
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                />
              </div>
            ) : (
              <div className="p-4 bg-paper-sunk text-center rounded-xs space-y-2">
                <p className="text-xs text-ink-soft">
                  You must be signed in with a student account to request books.
                </p>
                <Link to="/auth/login" className="text-accent underline text-xs font-mono inline-block">
                  Sign in with College Email →
                </Link>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-rule">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedBookForRequest(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={!user}>
                Submit Request Slip
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </motion.div>
  );
};
