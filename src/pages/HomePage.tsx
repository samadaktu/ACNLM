import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, BookOpen, FileText, Bookmark, Clock, MapPin, Sparkles } from 'lucide-react';
import { useLibraryData } from '../hooks/useLibraryData';
import { useSEO } from '../hooks/useSEO';
import { getBookUrl } from '../lib/utils';
import { CatalogueCard } from '../components/ui/CatalogueCard';
import { BookSpine } from '../components/ui/BookSpine';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const HomePage: React.FC = () => {
  const { books, getResources } = useLibraryData();
  const navigate = useNavigate();

  useSEO({
    title: 'ACN Library Management — Reading Room & Academic Stacks',
    description:
      'Official college library portal for ACN. Browse classified department stacks across CSE, IT, ECE, Civil, Mechanical, borrow textbooks, and consult course records & PYQs.',
  });

  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Suggestions for combined search
  const suggestions = useMemo(() => {
    if (!query.trim()) return { books: [], resources: [] };
    const q = query.toLowerCase();
    const matchedBooks = books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.subject.toLowerCase().includes(q)
    ).slice(0, 4);

    const approvedResources = getResources();
    const matchedResources = approvedResources.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q)
    ).slice(0, 3);

    return { books: matchedBooks, resources: matchedResources };
  }, [query, books, getResources]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/books?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const recentlyAddedBooks = books.slice(0, 4);
  const subjects = [
    'Computer Science',
    'Electronics & Comm',
    'Mechanical Engineering',
    'Civil Engineering',
    'Mathematics',
    'Information Technology',
    'Electrical Engineering',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-16 sm:space-y-24"
    >
      {/* Editorial Opening */}
      <section className="pt-4 sm:pt-10 max-w-4xl">
        <motion.span
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="font-mono text-xs uppercase tracking-widest text-accent font-semibold block mb-3"
        >
          ACN Library Management • Central Reading Room & Archives
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="font-serif text-3xl sm:text-5xl lg:text-6xl text-ink font-bold tracking-tight leading-[1.15]"
        >
          A quiet place to read, borrow textbooks, and consult course records.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.14 }}
          className="font-sans text-base sm:text-lg text-ink-soft mt-5 max-w-2xl leading-relaxed"
        >
          Classified department stacks, 40+ physical textbook titles, lecture digests handwritten by top scorers, and previous year university exam solutions.
        </motion.p>

        {/* Unified Search Box with Instant Suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
          className="relative mt-8 max-w-2xl"
        >
          <form onSubmit={handleSearchSubmit} className="relative">
            <div className="flex items-center bg-paper-raised border border-rule hover:border-ink-soft focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 rounded-sm shadow-card transition-all p-1 sm:p-0">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-ink-faint ml-2 sm:ml-4 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Search by title, author, course (e.g. Algorithms, Sedra)..."
                className="w-full bg-transparent px-2.5 sm:px-4 py-2.5 sm:py-3.5 text-xs sm:text-base text-ink placeholder:text-ink-faint focus:outline-none min-w-0"
              />
              <Button type="submit" variant="primary" size="sm" className="mr-1 sm:mr-2 shrink-0 sm:min-h-[40px] sm:px-4">
                Search
              </Button>
            </div>
          </form>

          {/* Instant Suggestions Popdown with Framer Motion AnimatePresence */}
          <AnimatePresence>
            {showSuggestions && query.trim().length > 1 && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="absolute left-0 right-0 top-full mt-2 z-50 bg-paper-raised border border-rule rounded-sm shadow-popover p-3 max-h-96 overflow-y-auto"
                onMouseLeave={() => setShowSuggestions(false)}
              >
                <div className="flex justify-between items-center pb-2 border-b border-rule font-mono text-[11px] text-ink-faint">
                  <span>Instant Suggestions</span>
                  <span className="italic">Press enter for all results</span>
                </div>

                {suggestions.books.length > 0 && (
                  <div className="pt-2">
                    <span className="font-mono text-[10px] text-accent uppercase tracking-wider block mb-1">
                      Books
                    </span>
                    {suggestions.books.map((b) => (
                      <Link
                        key={b.id}
                        to={getBookUrl(b)}
                        className="block p-2 rounded-xs hover:bg-paper-sunk transition-colors"
                        onClick={() => setShowSuggestions(false)}
                      >
                        <div className="flex justify-between items-baseline">
                          <span className="font-serif text-sm font-semibold text-ink">{b.title}</span>
                          <Badge status={b.status} className="scale-90">
                            {b.available_copies > 0 ? `${b.available_copies} avail` : 'Issued'}
                          </Badge>
                        </div>
                        <span className="text-xs text-ink-soft italic">by {b.author}</span>
                      </Link>
                    ))}
                  </div>
                )}

                {suggestions.resources.length > 0 && (
                  <div className="pt-2 border-t border-rule-subtle mt-2">
                    <span className="font-mono text-[10px] text-tealStatus uppercase tracking-wider block mb-1">
                      Notes & Exam Papers
                    </span>
                    {suggestions.resources.map((r) => (
                      <Link
                        key={r.id}
                        to={`/resources?q=${encodeURIComponent(r.title)}`}
                        className="block p-2 rounded-xs hover:bg-paper-sunk transition-colors"
                        onClick={() => setShowSuggestions(false)}
                      >
                        <span className="font-serif text-sm font-semibold text-ink">{r.title}</span>
                        <div className="text-xs text-ink-faint font-mono">
                          {r.type.toUpperCase()} • {r.subject}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {suggestions.books.length === 0 && suggestions.resources.length === 0 && (
                  <div className="p-4 text-center text-xs font-sans text-ink-faint">
                    No direct matches for "{query}". Try checking subject keywords or browse the full catalogue.
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* 3 Real Entry Points with Animated Hover Lifts */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.25 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8"
        >
          <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/books"
              className="p-4 bg-paper-raised border border-rule hover:border-ink-soft rounded-sm transition-all group shadow-paper block h-full"
            >
              <div className="flex items-center justify-between">
                <BookOpen className="w-5 h-5 text-accent" />
                <ArrowRight className="w-4 h-4 text-ink-faint group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
              </div>
              <h3 className="font-serif text-base font-semibold text-ink mt-3">
                Classified Branch Shelves
              </h3>
              <p className="font-sans text-xs text-ink-soft mt-1 leading-relaxed">
                Explore shelf locations, copy counts, and live availability across all academic departments.
              </p>
            </Link>
          </motion.div>

          <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/resources"
              className="p-4 bg-paper-raised border border-rule hover:border-ink-soft rounded-sm transition-all group shadow-paper block h-full"
            >
              <div className="flex items-center justify-between">
                <FileText className="w-5 h-5 text-tealStatus" />
                <ArrowRight className="w-4 h-4 text-ink-faint group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
              </div>
              <h3 className="font-serif text-base font-semibold text-ink mt-3">
                Notes & Exam Papers
              </h3>
              <p className="font-sans text-xs text-ink-soft mt-1 leading-relaxed">
                Verified summaries, past question keys, and formula handbooks sorted by semester.
              </p>
            </Link>
          </motion.div>

          <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/dashboard?tab=request-notes"
              className="p-4 bg-paper-raised border border-rule hover:border-ink-soft rounded-sm transition-all group shadow-paper block h-full"
            >
              <div className="flex items-center justify-between">
                <Bookmark className="w-5 h-5 text-ochre" />
                <ArrowRight className="w-4 h-4 text-ink-faint group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
              </div>
              <h3 className="font-serif text-base font-semibold text-ink mt-3">
                Request Missing Material
              </h3>
              <p className="font-sans text-xs text-ink-soft mt-1 leading-relaxed">
                Submit a request for missing course notes or syllabus references for library staff review.
              </p>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Realistic Reading Room Bookshelf Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-rule pb-2 gap-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-accent font-semibold">
              Live Stacks
            </span>
            <h2 className="font-serif text-2xl font-bold text-ink mt-0.5">
              Physical Bookshelf Inspection
            </h2>
          </div>
          <Link
            to="/books"
            className="font-mono text-xs text-ink-soft hover:text-accent flex items-center gap-1 group"
          >
            <span>Browse All Branch Shelves</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <p className="text-xs font-sans text-ink-faint">
          Interactive university book spines resting on mahogany library stacks. Hover or click to pull a volume forward.
          <span className="sm:hidden font-mono text-[10px] text-accent block mt-0.5">← Swipe shelf sideways to inspect volumes →</span>
        </p>

        {/* Realistic Wooden Bookshelf */}
        <div className="relative rounded-xs border border-[#2E241B] shadow-inner bg-[#1A1410]">
          <div
            className="pt-8 pb-3 px-4 sm:pt-9 sm:pb-4 sm:px-6 overflow-x-auto"
            style={{
              backgroundImage:
                'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.2)), repeating-linear-gradient(90deg, #1A1410, #1A1410 40px, #201813 41px, #1A1410 42px)',
            }}
          >
            <div className="flex items-end gap-1.5 min-w-max pb-1">
              {books.slice(0, 16).map((book) => (
                <BookSpine key={book.id} book={book} />
              ))}
              {/* Stack Bookend */}
              <div
                className="h-44 w-7 rounded-t-xs flex items-center justify-center select-none shadow-lg ml-2 border-l border-t border-[#644F35]"
                style={{
                  background: 'linear-gradient(135deg, #3C2E21 0%, #251B13 100%)',
                }}
              >
                <span
                  className="font-mono text-[9px] uppercase tracking-widest text-[#BFA074] opacity-80"
                  style={{
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                  }}
                >
                  ACN STACKS
                </span>
              </div>
            </div>
          </div>

          {/* Heavy Solid Wood Shelf Ledge */}
          <div
            className="h-6 w-full flex items-center justify-between px-4 border-t-2 border-[#5C402B] shadow-[0_4px_6px_rgba(0,0,0,0.5)] relative z-20"
            style={{
              background: 'linear-gradient(180deg, #3E2B1E 0%, #2A1D14 50%, #1F150E 100%)',
            }}
          >
            <div className="w-2 h-2 rounded-full bg-[#B89758] border border-[#5E471F] shadow-inner" />
            <div className="px-3 py-0.5 bg-[#2B1F16] border border-[#6B5331] rounded-[1px] font-mono text-[9px] text-[#D4AF37] uppercase tracking-widest font-bold shadow-xs">
              ACN CENTRAL STACKS • MAIN READING ROOM
            </div>
            <div className="w-2 h-2 rounded-full bg-[#B89758] border border-[#5E471F] shadow-inner" />
          </div>
        </div>
      </section>

      {/* Featured Catalog Cards */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-moss font-semibold">
              Fresh on the Shelf
            </span>
            <h2 className="font-serif text-2xl font-bold text-ink mt-0.5">
              Core References & Textbooks
            </h2>
          </div>
          <Link
            to="/books"
            className="font-mono text-xs text-accent hover:underline"
          >
            Catalogue index →
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {recentlyAddedBooks.map((b) => (
            <CatalogueCard key={b.id} book={b} />
          ))}
        </motion.div>
      </section>

      {/* Popular Subjects as Typographic Links */}
      <section className="bg-paper-raised p-6 sm:p-8 border border-rule rounded-sm shadow-paper">
        <h3 className="font-mono text-xs uppercase tracking-widest text-ink-faint font-semibold mb-4">
          Browse Stacks by Academic Department
        </h3>
        <div className="flex flex-wrap gap-2.5 sm:gap-3">
          {subjects.map((s) => (
            <motion.div key={s} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Link
                to={`/books?subject=${encodeURIComponent(s)}`}
                className="font-serif text-sm sm:text-base font-semibold text-ink hover:text-accent px-3 py-1.5 bg-paper border border-rule hover:border-accent/40 rounded-xs transition-colors block"
              >
                {s}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Quiet Library Timing & Location Block */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-8 bg-paper-sunk/60 border border-rule rounded-sm font-sans text-xs text-ink-soft">
        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <h4 className="font-serif text-base font-semibold text-ink">Reading Room Timings</h4>
            <p className="mt-1 leading-relaxed text-ink-soft">
              Circulation Desk: Mon – Sat 08:30 to 19:30. The Quiet Reading Room remains open 24/7 during semester final examinations for registered students.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <h4 className="font-serif text-base font-semibold text-ink">Physical Location</h4>
            <p className="mt-1 leading-relaxed text-ink-soft">
              Block B, Second Floor, West Wing. Allotted books must be collected in person from Counter 2 with valid student ID card.
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
