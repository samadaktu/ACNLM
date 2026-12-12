import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Sun,
  Moon,
  BookOpen,
  FileText,
  HelpCircle,
  LayoutDashboard,
  ShieldAlert,
  User,
  LogIn,
  LogOut,
  ChevronDown,
  Layers,
  Search,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { useLibraryData } from '../../hooks/useLibraryData';
import { Badge } from '../ui/Badge';
import { cn, formatDate, formatRoleLabel } from '../../lib/utils';
import * as Popover from '@radix-ui/react-popover';

export const Header: React.FC = () => {
  const { user, isAdmin, isStudent, isSupabaseAuth, logout, switchDemoUser, availableDemoUsers } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { getNotifications, getAllRequests, store } = useLibraryData();
  const location = useLocation();

  const notifications = user ? getNotifications(user.id) : [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const pendingRequestsCount = isAdmin
    ? getAllRequests().filter((r) => r.status === 'submitted').length
    : 0;

  const libraryName = import.meta.env.VITE_LIBRARY_NAME || 'ACN Library Management';
  const collegeName = import.meta.env.VITE_COLLEGE_NAME || 'Central Reading Room & Archives';

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Wordmark with Proper Academic Library Crest Emblem */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent rounded-xs"
          >
            {/* Proper Academic Emblem Icon */}
            <div className="w-9 h-9 rounded-sm bg-gradient-to-b from-paper-raised to-paper-sunk border border-rule flex items-center justify-center text-accent group-hover:border-accent shadow-paper transition-all">
              <svg className="w-5 h-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                {/* Academic arch / classical portico */}
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                <path d="M6 2v20" />
                {/* Book pages / ribbon bookmark */}
                <path d="M14 2v7l2.5-1.5L19 9V2" fill="var(--accent)" stroke="none" />
                <path d="M10 6h1" strokeWidth="2" />
                <path d="M10 10h5" strokeWidth="1.5" />
                <path d="M10 14h6" strokeWidth="1.5" />
                <path d="M10 18h4" strokeWidth="1.5" />
              </svg>
            </div>
            <div className="max-w-[140px] xs:max-w-[180px] sm:max-w-none">
              <span className="block font-serif text-sm sm:text-lg font-bold text-ink tracking-tight leading-none group-hover:text-accent transition-colors truncate">
                {libraryName}
              </span>
              <span className="font-mono text-[8.5px] sm:text-[9.5px] text-ink-faint tracking-wider uppercase block mt-1 truncate">
                {collegeName}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links with Proper Icons */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-sans">
            <Link
              to="/books"
              className={cn(
                'flex items-center gap-1.5 text-ink-soft hover:text-ink transition-colors pb-1 border-b-2',
                location.pathname.startsWith('/books')
                  ? 'border-accent text-ink font-semibold'
                  : 'border-transparent'
              )}
            >
              <BookOpen className="w-3.5 h-3.5 text-accent" />
              <span>Catalogue</span>
            </Link>
            <Link
              to="/resources"
              className={cn(
                'flex items-center gap-1.5 text-ink-soft hover:text-ink transition-colors pb-1 border-b-2',
                location.pathname.startsWith('/resources')
                  ? 'border-accent text-ink font-semibold'
                  : 'border-transparent'
              )}
            >
              <FileText className="w-3.5 h-3.5 text-tealStatus" />
              <span>Notes & PYQs</span>
            </Link>
            <Link
              to="/help"
              className={cn(
                'flex items-center gap-1.5 text-ink-soft hover:text-ink transition-colors pb-1 border-b-2',
                location.pathname === '/help'
                  ? 'border-accent text-ink font-semibold'
                  : 'border-transparent'
              )}
            >
              <HelpCircle className="w-3.5 h-3.5 text-ochre" />
              <span>Help & Rules</span>
            </Link>
          </nav>

          {/* Right Utility Toolbar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle (Night Reading Room) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xs text-ink-soft hover:text-ink hover:bg-paper-sunk transition-colors border border-transparent hover:border-rule"
              title={theme === 'dark' ? 'Switch to Day Paper Mode' : 'Switch to Night Reading Room'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-ochre" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications Popover */}
            {user && (
              <Popover.Root>
                <Popover.Trigger asChild>
                  <button
                    className="relative p-2 rounded-xs text-ink-soft hover:text-ink hover:bg-paper-sunk transition-colors border border-transparent hover:border-rule focus-visible:outline-none"
                    aria-label="Notifications"
                  >
                    <motion.div
                      animate={
                        unreadCount > 0
                          ? { rotate: [0, -14, 14, -10, 10, 0] }
                          : { rotate: 0 }
                      }
                      transition={{
                        repeat: unreadCount > 0 ? Infinity : 0,
                        repeatDelay: 5,
                        duration: 0.65,
                        ease: 'easeInOut',
                      }}
                    >
                      <Bell className="w-4 h-4" />
                    </motion.div>
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent ring-2 ring-paper animate-pulse" />
                    )}
                  </button>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    align="end"
                    sideOffset={8}
                    className="z-50 w-80 sm:w-96 bg-paper border border-rule rounded-sm shadow-popover p-0 overflow-hidden"
                  >
                    <div className="p-3 bg-paper-sunk/60 border-b border-rule flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-sm font-semibold text-ink">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 bg-accent/10 text-accent rounded-xs border border-accent/20">
                            {unreadCount} unread
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => store.markAllNotificationsAsRead(user.id)}
                          className="text-xs font-mono text-ink-soft hover:text-accent"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-rule-subtle">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs font-sans text-ink-faint">
                          No recent library notifications.
                        </div>
                      ) : (
                        notifications.slice(0, 10).map((n) => (
                          <div
                            key={n.id}
                            onClick={() => store.markNotificationAsRead(n.id)}
                            className={cn(
                              'p-3 cursor-pointer transition-colors text-xs',
                              n.is_read ? 'bg-transparent text-ink-soft' : 'bg-paper-raised text-ink font-medium'
                            )}
                          >
                            <div className="flex justify-between items-start mb-0.5">
                              <span className="font-serif font-semibold text-ink">{n.title}</span>
                              <span className="text-[10px] font-mono text-ink-faint">
                                {formatDate(n.created_at)}
                              </span>
                            </div>
                            <p className="text-[11px] font-sans text-ink-soft leading-relaxed">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            )}

            {/* Role Navigation Buttons */}
            {isStudent && (
              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono font-medium px-2.5 py-1.5 rounded-xs bg-paper-raised hover:bg-paper-sunk border border-rule text-ink transition-colors shadow-paper"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-accent" />
                <span>My Desk</span>
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-medium px-2.5 py-1.5 rounded-xs bg-accent text-paper hover:bg-accent-hover transition-colors shadow-paper"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Admin Desk</span>
                {pendingRequestsCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 bg-paper text-accent text-[10px] font-bold rounded-xs">
                    {pendingRequestsCount}
                  </span>
                )}
              </Link>
            )}

            {/* Auth Buttons (Logged out) or Profile Menu (Logged in) */}
            {!user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth/register"
                  className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xs text-xs font-mono font-medium text-ink-soft hover:text-ink border border-rule bg-paper-raised hover:bg-paper-sunk transition-colors"
                >
                  Register
                </Link>
                <Link
                  to="/auth/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xs text-xs font-mono font-semibold bg-accent text-paper hover:bg-accent-hover transition-colors shadow-paper"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              </div>
            ) : (
              <Popover.Root>
                <Popover.Trigger asChild>
                  <button
                    className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xs text-xs font-mono border border-rule bg-paper-raised hover:bg-paper-sunk transition-colors shadow-paper"
                    title="Account & Role Menu"
                  >
                    <User className="w-3.5 h-3.5 text-ink-soft" />
                    <span className="hidden lg:inline max-w-[110px] truncate text-ink font-medium">
                      {user.full_name.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3 h-3 text-ink-faint" />
                  </button>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    align="end"
                    sideOffset={8}
                    className="z-50 w-72 bg-paper border border-rule rounded-sm shadow-popover p-3 text-xs"
                  >
                    <div className="pb-2 mb-2 border-b border-rule">
                      <span className="font-mono text-[10px] text-ink-faint uppercase tracking-wider block">
                        Active User
                      </span>
                      <div>
                        <p className="font-serif text-sm font-semibold text-ink mt-0.5">{user.full_name}</p>
                        <p className="text-[11px] text-ink-faint font-mono">{user.email}</p>
                        <Badge status={user.role} className="mt-1">
                          Role: {formatRoleLabel(user.role)}
                        </Badge>
                      </div>
                    </div>

                    {/* Quick Demo Role Switcher ONLY when Supabase is not configured */}
                    {!isSupabaseAuth && availableDemoUsers.length > 0 && (
                      <div className="py-1">
                        <span className="font-mono text-[10px] text-ink-faint uppercase tracking-wider block mb-1.5">
                          Switch Role for Testing
                        </span>
                        <div className="space-y-1">
                          {availableDemoUsers.map((p) => (
                            <button
                              key={p.id}
                              onClick={() => switchDemoUser(p.id)}
                              className={cn(
                                'w-full text-left p-1.5 rounded-xs flex items-center justify-between transition-colors font-mono text-[11px]',
                                user.id === p.id
                                  ? 'bg-accent/10 text-accent font-semibold'
                                  : 'hover:bg-paper-sunk text-ink-soft'
                              )}
                            >
                              <span className="truncate">{p.full_name}</span>
                              <span className="text-[10px] uppercase opacity-75">
                                {formatRoleLabel(p.role)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {isSupabaseAuth && (
                      <div className="py-1 space-y-1 font-mono text-[11px]">
                        <Link
                          to={isAdmin ? '/admin' : '/dashboard'}
                          className="block p-1.5 rounded-xs hover:bg-paper-sunk text-ink transition-colors"
                        >
                          {isAdmin ? 'Open Admin Desk →' : 'Open My Desk →'}
                        </Link>
                      </div>
                    )}

                    <div className="pt-2 mt-2 border-t border-rule flex justify-between items-center">
                      <button
                        onClick={() => void logout()}
                        className="flex items-center gap-1.5 text-brick hover:underline font-mono text-[11px]"
                      >
                        <LogOut className="w-3 h-3" />
                        Log out
                      </button>
                      {!isSupabaseAuth && (
                        <button
                          onClick={() => {
                            store.resetToDefault();
                            window.location.reload();
                          }}
                          className="text-ink-faint hover:text-ink text-[10px] font-mono underline"
                          title="Reset seed data to original state"
                        >
                          Reset Seed
                        </button>
                      )}
                    </div>
                  </Popover.Content>
                </Popover.Portal>
              </Popover.Root>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
