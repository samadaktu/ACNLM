import React from 'react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

interface EmptyStateProps {
  type?: 'shelf' | 'bookmark' | 'stamp' | 'search';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'shelf',
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  const renderIllustration = () => {
    switch (type) {
      case 'shelf':
        // Minimalist hand-drawn wooden library shelf with bookends
        return (
          <svg className="w-24 h-24 stroke-ink-faint text-ink-faint" viewBox="0 0 96 96" fill="none">
            {/* Shelf bottom board */}
            <path d="M12 72H84" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M14 78H82" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3 3" />
            {/* Left bookend */}
            <path d="M22 72V44L32 44V72" strokeWidth="1.75" />
            <path d="M32 44L38 48V72" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Single leaned book */}
            <path d="M52 72L64 42L72 45L60 72" strokeWidth="1.75" strokeLinejoin="round" />
            {/* Spine ribbon */}
            <line x1="61" y1="48" x2="57" y2="66" strokeWidth="1" strokeDasharray="2 2" />
          </svg>
        );
      case 'bookmark':
        // Editorial linen ribbon and paper page
        return (
          <svg className="w-24 h-24 stroke-ink-faint text-ink-faint" viewBox="0 0 96 96" fill="none">
            {/* Sheet page */}
            <rect x="24" y="16" width="48" height="64" rx="2" strokeWidth="1.75" />
            <line x1="32" y1="28" x2="64" y2="28" strokeWidth="1.25" />
            <line x1="32" y1="36" x2="56" y2="36" strokeWidth="1.25" />
            <line x1="32" y1="44" x2="60" y2="44" strokeWidth="1.25" />
            {/* Ribbon bookmark hanging down */}
            <path d="M52 14V50L58 45L64 50V14" fill="var(--paper-sunk)" strokeWidth="1.5" />
          </svg>
        );
      case 'stamp':
        // Stamped wax seal / rubber stamp
        return (
          <svg className="w-24 h-24 stroke-ink-faint text-ink-faint" viewBox="0 0 96 96" fill="none">
            <circle cx="48" cy="48" r="30" strokeWidth="1.75" strokeDasharray="4 2" />
            <circle cx="48" cy="48" r="24" strokeWidth="1" />
            <path d="M38 48H58" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M48 38V58" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );
      case 'search':
      default:
        // Monocle / lens with catalog card lines
        return (
          <svg className="w-24 h-24 stroke-ink-faint text-ink-faint" viewBox="0 0 96 96" fill="none">
            <circle cx="44" cy="42" r="20" strokeWidth="2" />
            <line x1="58" y1="56" x2="76" y2="74" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="34" y1="38" x2="54" y2="38" strokeWidth="1.25" strokeDasharray="2 2" />
            <line x1="36" y1="45" x2="52" y2="45" strokeWidth="1.25" strokeDasharray="2 2" />
          </svg>
        );
    }
  };

  return (
    <div
      className={cn(
        'p-8 md:p-12 text-center flex flex-col items-center justify-center max-w-md mx-auto',
        className
      )}
    >
      <div className="mb-4 opacity-80">{renderIllustration()}</div>
      <h4 className="font-serif text-lg font-semibold text-ink">{title}</h4>
      <p className="font-sans text-xs md:text-sm text-ink-faint mt-1.5 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
