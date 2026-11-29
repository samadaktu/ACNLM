import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Book } from '../../types';
import { cn, getBookUrl } from '../../lib/utils';
import { Badge } from './Badge';

interface CatalogueCardProps {
  book: Book;
  onQuickRequest?: (book: Book) => void;
  className?: string;
}

export const CatalogueCard: React.FC<CatalogueCardProps> = ({ book, onQuickRequest, className }) => {
  const isAvailable = book.available_copies > 0;
  const spineColor = isAvailable ? 'bg-moss' : 'bg-slateStatus';

  return (
    <motion.article
      whileHover={{ y: -4, transition: { duration: 0.18, ease: 'easeOut' } }}
      whileTap={{ scale: 0.99 }}
      className={cn(
        'group bg-paper-raised border border-rule rounded-sm hover:border-ink-soft shadow-paper hover:shadow-card flex flex-col justify-between relative overflow-hidden p-4 md:p-5 transition-colors',
        className
      )}
    >
      {/* Spine-stripe status on the left edge */}
      <div
        className={cn('absolute left-0 top-0 bottom-0 w-1 transition-colors', spineColor)}
        aria-hidden="true"
      />

      <div>
        {/* Top catalog-card header rule: Call number & Shelf location */}
        <div className="flex justify-between items-center pb-2 mb-3 border-b border-rule-subtle font-mono text-[11px] text-ink-faint">
          <span className="tracking-widest uppercase font-medium">
            {book.shelf_location}
          </span>
          <span className="text-ink-soft">
            {book.edition_year}
          </span>
        </div>

        {/* Title in editorial serif */}
        <Link
          to={getBookUrl(book)}
          className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent block"
        >
          <h3 className="font-serif text-lg font-semibold text-ink leading-snug line-clamp-2 group-hover:text-accent transition-colors">
            {book.title}
          </h3>
        </Link>

        {/* Author beneath */}
        <p className="text-xs font-sans text-ink-soft mt-1.5 line-clamp-1 italic">
          by {book.author}
        </p>

        {/* Description brief */}
        <p className="text-xs font-sans text-ink-faint mt-2.5 line-clamp-2 leading-relaxed">
          {book.description}
        </p>
      </div>

      {/* Footer: Subject tag + Live Copies Badge + Action */}
      <div className="pt-4 mt-3 border-t border-rule-subtle flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge status={book.status} withDot>
            {isAvailable ? `${book.available_copies} of ${book.total_copies} available` : 'All copies issued'}
          </Badge>
          <span className="text-[11px] font-mono text-ink-faint hidden sm:inline">
            • {book.subject}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onQuickRequest && isAvailable && (
            <button
              onClick={() => onQuickRequest(book)}
              className="text-xs font-mono font-medium text-accent hover:text-accent-hover hover:underline px-1.5 py-0.5 rounded-xs transition-colors"
              title="Quick request this title"
            >
              Request →
            </button>
          )}
          <Link
            to={getBookUrl(book)}
            className="text-xs font-mono text-ink-soft hover:text-ink px-2 py-0.5 border border-rule hover:border-ink-soft rounded-xs transition-colors"
          >
            Details
          </Link>
        </div>
      </div>
    </motion.article>
  );
};
