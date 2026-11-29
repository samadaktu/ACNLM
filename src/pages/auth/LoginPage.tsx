import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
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
      navigate(res.role === 'admin' ? '/admin' : '/dashboard');
    } else {
      error('Authentication Error', res.error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-8 border border-rule rounded-sm bg-paper-raised shadow-card overflow-hidden grid grid-cols-1 md:grid-cols-12">
      {/* Left Column: Quiet Typographic Manifesto */}
      <div className="md:col-span-5 bg-paper-sunk p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-rule">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent font-semibold block mb-2">
            ACN Library Management
          </span>
          <h2 className="font-serif text-2xl font-bold text-ink leading-tight">
            Central Reading Room
          </h2>
          <p className="font-sans text-xs text-ink-soft mt-3 leading-relaxed">
            Borrow reference volumes, follow circulation due-slips, download lecture digests, and receive availability alerts.
          </p>
        </div>

        {isSupabaseAuth ? (
          <div className="pt-6 border-t border-rule mt-6 text-xs font-mono text-ink-faint space-y-1.5">
            <div className="text-ink font-semibold uppercase text-[10px]">
              Authorized Access
            </div>
            <div>• Students sign in to access My Desk</div>
            <div>• Librarians & Admins route to Admin Desk</div>
            <div>• Protected by Supabase Auth & RLS</div>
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
                <div className="text-[10px] text-ink-faint">aarav.sharma@college.edu</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const a = availableDemoUsers.find((u) => u.role === 'admin');
                  if (a) {
                    switchDemoUser(a.id);
                    navigate('/admin');
                  }
                }}
                className="w-full text-left p-2 rounded-xs bg-paper border border-rule hover:border-accent text-ink transition-colors"
              >
                <div className="font-semibold text-ink">Librarian Persona (Eleanor)</div>
                <div className="text-[10px] text-ink-faint">admin.library@college.edu</div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Sign In Form */}
      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
        <h3 className="font-serif text-xl font-bold text-ink">Sign in with College ID</h3>
        <p className="font-sans text-xs text-ink-soft mt-1">
          Enter your student or librarian email and password to access your desk.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <Input
            label="College Email Address"
            type="email"
            placeholder="e.g. yourname@acn.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={isSupabaseAuth}
          />

          <Button type="submit" variant="primary" size="md" className="w-full" isLoading={isLoading}>
            Sign In to Library Desk
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-rule text-center font-sans text-xs text-ink-soft">
          Don't have an account registered?{' '}
          <Link to="/auth/register" className="text-accent hover:underline font-medium">
            Register new student ID →
          </Link>
        </div>
      </div>
    </div>
  );
};
