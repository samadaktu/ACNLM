import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Search, FileText, HelpCircle, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';

export const MobileBottomNav: React.FC = () => {
  const { isAdmin } = useAuth();
  const location = useLocation();

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-paper-raised/95 backdrop-blur-md border-t border-rule px-2 py-2 flex justify-around items-center text-ink-soft shadow-[0_-4px_16px_rgba(0,0,0,0.08)] pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <Link
        to="/"
        className={cn(
          'flex flex-col items-center gap-0.5 text-[9.5px] font-mono px-2 py-1 rounded-xs transition-colors',
          location.pathname === '/' ? 'text-accent font-semibold' : 'text-ink-faint hover:text-ink'
        )}
      >
        <BookOpen className="w-4 h-4" />
        <span>Home</span>
      </Link>
      <Link
        to="/books"
        className={cn(
          'flex flex-col items-center gap-0.5 text-[9.5px] font-mono px-2 py-1 rounded-xs transition-colors',
          location.pathname.startsWith('/books') ? 'text-accent font-semibold' : 'text-ink-faint hover:text-ink'
        )}
      >
        <Search className="w-4 h-4" />
        <span>Catalogue</span>
      </Link>
      <Link
        to="/resources"
        className={cn(
          'flex flex-col items-center gap-0.5 text-[9.5px] font-mono px-2 py-1 rounded-xs transition-colors',
          location.pathname.startsWith('/resources') ? 'text-accent font-semibold' : 'text-ink-faint hover:text-ink'
        )}
      >
        <FileText className="w-4 h-4" />
        <span>Notes/PYQ</span>
      </Link>
      <Link
        to="/help"
        className={cn(
          'flex flex-col items-center gap-0.5 text-[9.5px] font-mono px-2 py-1 rounded-xs transition-colors',
          location.pathname === '/help' ? 'text-accent font-semibold' : 'text-ink-faint hover:text-ink'
        )}
      >
        <HelpCircle className="w-4 h-4" />
        <span>Rules</span>
      </Link>
      <Link
        to={isAdmin ? '/admin' : '/dashboard'}
        className={cn(
          'flex flex-col items-center gap-0.5 text-[9.5px] font-mono px-2 py-1 rounded-xs transition-colors',
          location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/admin')
            ? 'text-accent font-semibold'
            : 'text-ink-faint hover:text-ink'
        )}
      >
        <LayoutDashboard className="w-4 h-4" />
        <span>{isAdmin ? 'Admin' : 'My Desk'}</span>
      </Link>
    </nav>
  );
};
