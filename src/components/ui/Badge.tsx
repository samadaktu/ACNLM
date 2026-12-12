import React from 'react';
import { cn } from '../../lib/utils';
import { BookStatus, BookRequestStatus, ResourceStatus } from '../../types';

export type StatusType = BookStatus | BookRequestStatus | ResourceStatus | 'active_alert' | 'inactive_alert' | string;

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: StatusType;
  showSpineStripe?: boolean;
  withDot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  status,
  showSpineStripe = false,
  withDot = false,
  className,
  children,
  ...props
}) => {
  const getStatusStyles = (s?: string) => {
    switch (s) {
      case 'available':
      case 'approved':
      case 'fulfilled':
        return {
          bg: 'bg-moss-bg text-moss border-moss-border',
          spine: 'bg-moss',
          dot: 'bg-moss',
          label: s === 'available' ? 'Available' : s === 'approved' ? 'Approved' : 'Fulfilled',
        };
      case 'issued':
        return {
          bg: 'bg-slateStatus-bg text-slateStatus border-slateStatus-border',
          spine: 'bg-slateStatus',
          dot: 'bg-slateStatus',
          label: 'Issued',
        };
      case 'unavailable':
      case 'rejected':
        return {
          bg: 'bg-brick-bg text-brick border-brick-border',
          spine: 'bg-brick',
          dot: 'bg-brick',
          label: s === 'rejected' ? 'Rejected' : 'Unavailable',
        };
      case 'waiting':
      case 'under_review':
      case 'in_progress':
        return {
          bg: 'bg-ochre-bg text-ochre border-ochre-border',
          spine: 'bg-ochre',
          dot: 'bg-ochre',
          label: s === 'waiting' ? 'Waiting' : s === 'in_progress' ? 'In Progress' : 'Under Review',
        };
      case 'approved_allotted':
        return {
          bg: 'bg-tealStatus-bg text-tealStatus border-tealStatus-border',
          spine: 'bg-tealStatus',
          dot: 'bg-tealStatus',
          label: 'Ready for Pickup',
        };
      case 'pending_review':
        return {
          bg: 'bg-plum-bg text-plum border-plum-border',
          spine: 'bg-plum',
          dot: 'bg-plum',
          label: 'Pending Review',
        };
      case 'changes_requested':
        return {
          bg: 'bg-ochre-bg text-ochre border-ochre-border',
          spine: 'bg-ochre',
          dot: 'bg-ochre',
          label: 'Changes Requested',
        };
      case 'submitted':
        return {
          bg: 'bg-paper-sunk text-ink-soft border-rule',
          spine: 'bg-ink-faint',
          dot: 'bg-ink-faint',
          label: 'Submitted',
        };
      case 'returned':
        return {
          bg: 'bg-paper-sunk text-ink-soft border-rule',
          spine: 'bg-ink-faint',
          dot: 'bg-ink-faint',
          label: 'Returned',
        };
      case 'cancelled':
        return {
          bg: 'bg-paper-sunk text-ink-faint border-rule line-through',
          spine: 'bg-rule',
          dot: 'bg-rule',
          label: 'Cancelled',
        };
      case 'super_admin':
        return {
          bg: 'bg-ochre-bg text-ochre border-ochre-border',
          spine: 'bg-ochre',
          dot: 'bg-ochre',
          label: 'Super Admin',
        };
      case 'librarian':
        return {
          bg: 'bg-tealStatus-bg text-tealStatus border-tealStatus-border',
          spine: 'bg-tealStatus',
          dot: 'bg-tealStatus',
          label: 'Librarian',
        };
      case 'student':
        return {
          bg: 'bg-paper-sunk text-ink-soft border-rule',
          spine: 'bg-ink-faint',
          dot: 'bg-ink-faint',
          label: 'Student',
        };
      default:
        return {
          bg: 'bg-paper-sunk text-ink-soft border-rule',
          spine: 'bg-rule',
          dot: 'bg-ink-faint',
          label: children || s || '',
        };
    }
  };

  const current = getStatusStyles(status);

  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-mono font-medium border px-2 py-0.5 rounded-sm tracking-wide select-none',
        current.bg,
        showSpineStripe && 'pl-2 relative overflow-hidden',
        className
      )}
      {...props}
    >
      {showSpineStripe && (
        <span
          className={cn('absolute left-0 top-0 bottom-0 w-1', current.spine)}
          aria-hidden="true"
        />
      )}
      {withDot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full mr-1.5', current.dot)}
          aria-hidden="true"
        />
      )}
      {children || current.label}
    </span>
  );
};
