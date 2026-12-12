import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, EyeOff, Lock, ShieldCheck, ArrowLeft, GraduationCap } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { isStaffRole } from '../../types';
import { useSEO } from '../../hooks/useSEO';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export const LoginPage: React.FC = () => {
  const { login, switchDemoUser, availableDemoUsers, isSupabaseAuth } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  useSEO({
    title: 'Sign In | ACN Library Management',
    description: 'Sign in with your student or librarian college credentials to access ACN Library Management.',
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      error('Email required', 'Please enter your college email address.');
      return;
    }
    if (isSupabaseAuth && !password) {
      error('Password required', 'Please enter your account password.');
      return;
    }

    setIsLoading(true);
    const res = await login(email.trim(), password);
    setIsLoading(false);
    if (res.success) {
      success('Welcome back', 'You are signed in to ACN Library Management.');
      navigate(isStaffRole(res.role) ? '/admin' : '/dashboard');
    } else {
      error('Authentication Error', res.error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-4 sm:my-10 px-2 sm:px-0">
      <div className="border border-rule rounded-sm bg-paper-raised shadow-card overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Column: Academic Manifesto & Security Highlights */}
        <div className="md:col-span-5 bg-paper-sunk p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-rule">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-paper border border-rule font-mono text-[10px] uppercase tracking-widest text-accent font-semibold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>ACN Library Management</span>
            </div>

            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-tight">
                Central Reading Room
              </h2>
              <p className="font-sans text-xs sm:text-sm text-ink-soft mt-2 leading-relaxed">
                Reserve textbooks with custom dates, track due-date slips, and access verified lecture digests.
              </p>
            </div>
          </div>

          {isSupabaseAuth ? (
            <div className="pt-5 border-t border-rule mt-6 space-y-2.5 font-sans text-xs text-ink-soft">
              <div className="font-mono text-[10px] text-ink uppercase tracking-wider font-semibold">
                Portal Access &amp; Security
              </div>
              <div className="flex items-start gap-2">
                <GraduationCap className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>Students route to personal My Desk &amp; bookings</span>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-tealStatus shrink-0 mt-0.5" />
                <span>Librarians &amp; Super Admins route to Control Desk</span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-moss shrink-0 mt-0.5" />
                <span>Protected by Supabase Auth &amp; Row Level Security</span>
              </div>
            </div>
          ) : (
          <div className="pt-6 border-t border-rule mt-6">
            <span className="font-mono text-[10px] text-ink-faint uppercase tracking-wider block mb-2">
              One-Click Demo Credentials
            </span>
            <div className="space-y-1.5 font-mono text-xs">
              <button
                type="button"
                onClick={() => {
                  const s = availableDemoUsers.find((u) => u.role === 'student');
                  if (s) {
                    switchDemoUser(s.id);
                    navigate('/dashboard');
                  }
                }}
                className="w-full text-left p-2 rounded-xs bg-paper border border-rule hover:border-accent text-ink transition-colors"
              >
                <div className="font-semibold text-accent">Student Persona (Aarav)</div>
                <div className="text-[10px] text-ink-faint">aarav.sharma@acn.edu.in</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const a = availableDemoUsers.find((u) => u.role === 'librarian');
                  if (a) {
                    switchDemoUser(a.id);
                    navigate('/admin');
                  }
                }}
                className="w-full text-left p-2 rounded-xs bg-paper border border-rule hover:border-accent text-ink transition-colors"
              >
                <div className="font-semibold text-ink">Librarian Persona (Eleanor)</div>
                <div className="text-[10px] text-ink-faint">librarian@acn.edu.in</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const sa = availableDemoUsers.find((u) => u.role === 'super_admin');
                  if (sa) {
                    switchDemoUser(sa.id);
                    navigate('/admin');
                  }
                }}
                className="w-full text-left p-2 rounded-xs bg-paper border border-rule hover:border-accent text-ink transition-colors"
              >
                <div className="font-semibold text-ochre">Super Admin Persona (Dr. Menon)</div>
                <div className="text-[10px] text-ink-faint">superadmin@acn.edu.in</div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Sign In Form */}
      <div className="md:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
        <div className="mb-4">
          <Link
            to="/books"
            className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-faint hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Back to Catalogue</span>
          </Link>
        </div>

        <h3 className="font-serif text-2xl font-bold text-ink">Sign in with College ID</h3>
        <p className="font-sans text-xs sm:text-sm text-ink-soft mt-1">
          Enter your ACN student, librarian, or super admin credentials.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <Input
            label="College Email Address"
            type="email"
            placeholder="e.g. yourname@acn.edu.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={isSupabaseAuth}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-[30px] p-1 text-ink-faint hover:text-ink transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Button type="submit" variant="primary" size="md" className="w-full" isLoading={isLoading}>
            Sign In to Library Desk
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-rule text-center font-sans text-xs text-ink-soft">
          New ACN student?{' '}
          <Link to="/auth/register" className="text-accent hover:underline font-medium">
            Create your student account →
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
};
