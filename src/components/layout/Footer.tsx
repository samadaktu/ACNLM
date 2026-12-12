import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, MapPin, Phone, Mail, ArrowUp, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Footer: React.FC = () => {
  const { user, isAdmin, isSuperAdmin } = useAuth();

  const libraryName = import.meta.env.VITE_LIBRARY_NAME || 'ACN Library Management';
  const collegeName = import.meta.env.VITE_COLLEGE_NAME || 'ACN Central Reading Room & Archives';
  const hours = import.meta.env.VITE_LIBRARY_HOURS || 'Monday – Saturday: 08:30 – 19:30 | Reading Hall: 24/7';
  const location = import.meta.env.VITE_LIBRARY_LOCATION || 'Block B, Second Floor, West Wing';
  const email = import.meta.env.VITE_LIBRARY_EMAIL || 'library@acn.edu';
  const phone = import.meta.env.VITE_LIBRARY_PHONE || '+91 (080) 2839-4400';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-paper-raised border-t border-rule mt-20 pb-20 md:pb-8 text-xs font-sans text-ink-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-rule">
          {/* Column 1: Brand & Campus Info */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xs bg-paper-sunk border border-rule flex items-center justify-center text-accent group-hover:border-accent transition-colors">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif text-base font-bold text-ink leading-none group-hover:text-accent transition-colors">
                  {libraryName}
                </h4>
                <span className="font-mono text-[10px] text-accent font-semibold block uppercase tracking-wider mt-1">
                  {collegeName}
                </span>
              </div>
            </Link>

            <p className="text-ink-faint leading-relaxed max-w-sm">
              Official digital repository and circulation desk for ACN students—supporting textbook reservations, academic notes, and past exam archives.
            </p>

            <div className="pt-1 space-y-1.5 font-mono text-[11px] text-ink-soft">
              <div className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                <span>{hours}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                <span>{location}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Catalogue & Vault */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="font-mono text-[11px] uppercase tracking-wider text-ink font-semibold">
              Catalogue &amp; Vault
            </h5>
            <ul className="space-y-2 font-mono text-[11px]">
              <li>
                <Link to="/books" className="hover:text-accent transition-colors">
                  All Library Books
                </Link>
              </li>
              <li>
                <Link to="/books?subject=Computer%20Science" className="hover:text-accent transition-colors">
                  Computer Science
                </Link>
              </li>
              <li>
                <Link to="/resources?type=notes" className="hover:text-accent transition-colors">
                  Subject Lecture Notes
                </Link>
              </li>
              <li>
                <Link to="/resources?type=pyq" className="hover:text-accent transition-colors">
                  Previous Year Papers
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Portal & Account */}
          <div className="lg:col-span-3 space-y-3">
            <h5 className="font-mono text-[11px] uppercase tracking-wider text-ink font-semibold">
              Student &amp; Staff Portal
            </h5>
            <ul className="space-y-2 font-mono text-[11px]">
              {!user ? (
                <>
                  <li>
                    <Link to="/auth/login" className="hover:text-accent transition-colors">
                      Sign In with ACN ID
                    </Link>
                  </li>
                  <li>
                    <Link to="/auth/register" className="hover:text-accent transition-colors">
                      Student Registration
                    </Link>
                  </li>
                </>
              ) : isAdmin ? (
                <>
                  <li>
                    <Link to="/admin" className="hover:text-accent transition-colors">
                      {isSuperAdmin ? 'Super Admin Control Desk' : 'Librarian Circulation Desk'}
                    </Link>
                  </li>
                  <li>
                    <Link to="/admin?tab=requests" className="hover:text-accent transition-colors">
                      Manage Book Requests
                    </Link>
                  </li>
                  {isSuperAdmin && (
                    <li>
                      <Link to="/admin?tab=users-roles" className="hover:text-accent transition-colors">
                        Users &amp; Role Management
                      </Link>
                    </li>
                  )}
                </>
              ) : (
                <>
                  <li>
                    <Link to="/dashboard" className="hover:text-accent transition-colors">
                      My Library Desk
                    </Link>
                  </li>
                  <li>
                    <Link to="/dashboard?tab=request-notes" className="hover:text-accent transition-colors">
                      Request Missing Notes
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/help" className="hover:text-accent transition-colors">
                  Library Rules &amp; Help
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Circulation Desk & Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h5 className="font-mono text-[11px] uppercase tracking-wider text-ink font-semibold">
              Circulation Desk
            </h5>
            <p className="text-ink-faint leading-relaxed">
              Book requests are reviewed by library staff. Borrower identities remain private to other students.
            </p>
            <div className="space-y-1.5 font-mono text-[11px] pt-1">
              <a
                href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                className="flex items-center gap-2 text-ink-soft hover:text-accent transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-ink-faint" />
                <span>{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 text-ink-soft hover:text-accent transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-ink-faint" />
                <span>{email}</span>
              </a>
              <div className="flex items-center gap-2 text-moss pt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>ACN Verified Access • RLS Protected</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Quick Utility Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-ink-faint">
          <div>
            © {new Date().getFullYear()} {libraryName}. Exclusively for ACN Students &amp; Faculty.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/books" className="hover:text-ink transition-colors">
              Catalogue
            </Link>
            <Link to="/resources" className="hover:text-ink transition-colors">
              Notes &amp; PYQs
            </Link>
            <Link to="/help" className="hover:text-ink transition-colors">
              Regulations
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xs border border-rule bg-paper hover:bg-paper-sunk text-ink-soft hover:text-ink transition-colors"
            >
              <span>Top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
