import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  const libraryName = import.meta.env.VITE_LIBRARY_NAME || 'ACN Library Management';
  const collegeName = import.meta.env.VITE_COLLEGE_NAME || 'ACN Central Reading Room & Archives';
  const hours = import.meta.env.VITE_LIBRARY_HOURS || 'Monday – Saturday: 08:30 – 19:30 | Reading Hall: 24/7';
  const location = import.meta.env.VITE_LIBRARY_LOCATION || 'Block B, Second Floor, West Wing';
  const email = import.meta.env.VITE_LIBRARY_EMAIL || 'library@acn.edu';
  const phone = import.meta.env.VITE_LIBRARY_PHONE || '+91 (080) 2839-4400';

  return (
    <footer className="bg-paper-raised border-t border-rule mt-20 pb-16 md:pb-8 text-xs font-sans text-ink-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-rule-subtle">
          {/* Col 1-5: Library Manifesto & Hours */}
          <div className="md:col-span-5 space-y-3">
            <h4 className="font-serif text-base font-semibold text-ink">
              {libraryName}
            </h4>
            <span className="font-mono text-[11px] text-accent font-bold block uppercase tracking-wider">
              {collegeName}
            </span>
            <p className="text-ink-faint leading-relaxed max-w-sm">
              Supporting academic research, coursework preservation, and peer knowledge exchange with quiet order and care across all engineering departments.
            </p>
            <div className="font-mono text-[11px] text-ink-soft pt-1 space-y-1">
              <div>
                <span className="text-ink-faint uppercase">Hours: </span>
                {hours}
              </div>
              <div>
                <span className="text-ink-faint uppercase">Location: </span>
                {location}
              </div>
            </div>
          </div>

          {/* Col 6-8: Quick Links */}
          <div className="md:col-span-3 space-y-2">
            <h5 className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
              Catalogue & Vault
            </h5>
            <ul className="space-y-1.5 font-mono text-[11px]">
              <li>
                <Link to="/books" className="hover:text-accent transition-colors">
                  Classified Branch Shelves
                </Link>
              </li>
              <li>
                <Link to="/resources?type=notes" className="hover:text-accent transition-colors">
                  Subject Lecture Notes
                </Link>
              </li>
              <li>
                <Link to="/resources?type=pyq" className="hover:text-accent transition-colors">
                  Previous Year Papers (PYQ)
                </Link>
              </li>
              <li>
                <Link to="/dashboard?tab=request-notes" className="hover:text-accent transition-colors">
                  Request Missing Notes
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 9-12: Circulation Inquiries & Policy */}
          <div className="md:col-span-4 space-y-2">
            <h5 className="font-mono text-xs uppercase tracking-wider text-ink font-semibold">
              Circulation Desk
            </h5>
            <p className="text-ink-faint leading-relaxed">
              Book requests and availability alerts are subject to physical review by the chief librarian. A request is not a confirmed booking.
            </p>
            <div className="font-mono text-[11px] text-ink-soft pt-1">
              <div>Desk Tel: {phone}</div>
              <div>Inquiries: {email}</div>
            </div>
          </div>
        </div>

        {/* Bottom copyright & design note */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-ink-faint">
          <div>
            © {new Date().getFullYear()} {libraryName}. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <Link to="/help" className="hover:text-ink">Library Regulations</Link>
            <span className="text-ink-soft">Reading Room v1.2</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
