import React from 'react';
import { motion } from 'framer-motion';
import { cn, formatDate, formatTime } from '../../lib/utils';
import { BookRequest } from '../../types';
import { Stamp } from './Stamp';

interface DueSlipTrackerProps {
  request: BookRequest;
  className?: string;
}

export const DueSlipTracker: React.FC<DueSlipTrackerProps> = ({ request, className }) => {
  const steps: {
    key: string;
    label: string;
    date?: string;
    isPassed: boolean;
    isCurrent: boolean;
    isRejected?: boolean;
    isCancelled?: boolean;
  }[] = [
    {
      key: 'submitted',
      label: '1. Request Filed',
      date: request.submitted_at,
      isPassed: true,
      isCurrent: request.status === 'submitted',
    },
    {
      key: 'reviewed',
      label: '2. Librarian Review',
      date: request.reviewed_at || request.allotted_at,
      isPassed: ['under_review', 'waiting', 'approved_allotted', 'issued', 'returned'].includes(request.status),
      isCurrent: ['under_review', 'waiting'].includes(request.status),
    },
    {
      key: 'allotted',
      label: '3. Allotted for Pickup',
      date: request.allotted_at,
      isPassed: ['approved_allotted', 'issued', 'returned'].includes(request.status),
      isCurrent: request.status === 'approved_allotted',
    },
    {
      key: 'issued',
      label: '4. Handed Over (Issued)',
      date: request.issued_at,
      isPassed: ['issued', 'returned'].includes(request.status),
      isCurrent: request.status === 'issued',
    },
    {
      key: 'returned',
      label: '5. Returned to Shelf',
      date: request.returned_at,
      isPassed: request.status === 'returned',
      isCurrent: request.status === 'returned',
    },
  ];

  if (request.status === 'rejected') {
    steps.push({
      key: 'rejected',
      label: 'Notice: Request Rejected',
      date: request.rejected_at,
      isPassed: true,
      isCurrent: true,
      isRejected: true,
    });
  }

  if (request.status === 'cancelled') {
    steps.push({
      key: 'cancelled',
      label: 'Notice: Cancelled by Student',
      date: request.cancelled_at,
      isPassed: true,
      isCurrent: true,
      isCancelled: true,
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'bg-paper-raised border border-rule p-4 md:p-6 rounded-sm shadow-card max-w-lg relative overflow-hidden',
        className
      )}
    >
      {/* Due slip header motif */}
      <div className="border-b border-rule-subtle pb-3 mb-4">
        <div className="flex justify-between items-start">
          <div>
            <span className="font-mono text-[10px] tracking-widest uppercase text-ink-faint">
              Circulation Desk • Due Slip Tracker
            </span>
            <h4 className="font-serif text-lg text-ink font-semibold mt-0.5">
              {request.book?.title || 'Library Circulation Slip'}
            </h4>
          </div>
          <Stamp
            variant={
              request.status === 'approved_allotted'
                ? 'teal'
                : request.status === 'issued'
                ? 'slate'
                : request.status === 'returned'
                ? 'moss'
                : request.status === 'rejected'
                ? 'brick'
                : 'ochre'
            }
          >
            {request.status.replace('_', ' ')}
          </Stamp>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-ink-soft mt-2 pt-2 border-t border-dashed border-rule">
          <div>
            <span className="text-ink-faint">Borrower: </span>
            {request.student_name}
          </div>
          <div>
            <span className="text-ink-faint">Shelf: </span>
            {request.book?.shelf_location || 'General'}
          </div>
          <div>
            <span className="text-ink-faint">Req ID: </span>
            {request.id.slice(0, 8)}
          </div>
        </div>
      </div>

      {/* Perforated edge line motif */}
      <div className="due-slip-edge my-4 opacity-50" />

      {/* Stamped Timeline Rows */}
      <div className="space-y-3">
        {steps.map((s, idx) => {
          return (
            <motion.div
              key={s.key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.2 }}
              className={cn(
                'flex items-center justify-between py-1 px-2 rounded-xs transition-colors text-xs font-mono',
                s.isCurrent && !s.isRejected && !s.isCancelled && 'bg-paper-sunk/80 font-bold text-accent',
                s.isRejected && 'bg-brick-bg text-brick font-bold',
                s.isCancelled && 'bg-paper-sunk text-ink-faint line-through',
                !s.isCurrent && s.isPassed && 'text-ink-soft',
                !s.isPassed && 'text-ink-faint/60'
              )}
            >
              <div className="flex items-center gap-2">
                <span className="inline-block w-4 text-center">
                  {s.isPassed ? (s.isRejected ? '✕' : '✓') : `${idx + 1}`}
                </span>
                <span>{s.label}</span>
              </div>

              <div className="text-[11px] text-right">
                {s.date ? (
                  <span>
                    {formatDate(s.date)} <span className="opacity-70">{formatTime(s.date)}</span>
                  </span>
                ) : (
                  <span className="italic text-ink-faint/50">Pending</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Admin Note / Rejection Reason Box */}
      {(request.admin_note || request.rejection_reason) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-2.5 bg-paper-sunk border border-rule text-xs rounded-xs"
        >
          <span className="font-mono text-[10px] uppercase text-ink-faint tracking-wider block mb-0.5">
            Librarian Note:
          </span>
          <p className="font-sans text-ink-soft italic">
            {request.rejection_reason || request.admin_note}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};
