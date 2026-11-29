import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useSEO } from '../../hooks/useSEO';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export const RegisterPage: React.FC = () => {
  const { signup, isSupabaseAuth } = useAuth();
  const { success, error, info } = useToast();
  const navigate = useNavigate();

  useSEO({
    title: 'Student Registration | ACN Library Management',
    description: 'Create a student account to submit book requests, availability alerts, and notes uploads.',
  });

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    mobile: '',
    course_branch: 'Computer Science & Engineering',
    year_semester: 'Year 1, Sem 1',
    roll_number: '',
  });
  const [password, setPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name || !formData.email || !formData.mobile) {
      error('Missing Information', 'Please complete all required fields.');
      return;
    }
    if (isSupabaseAuth && password.length < 6) {
      error('Weak Password', 'Please enter a password of at least 6 characters.');
      return;
    }

    setIsLoading(true);
    const res = await signup(formData, password);
    setIsLoading(false);

    if (res.success) {
      if (res.requiresEmailConfirmation) {
        info(
          'Confirm Your Email',
          'Account created! Please check your email inbox to verify your address before signing in.'
        );
        navigate('/auth/login');
      } else {
        success('Registration Successful', 'Welcome to ACN Library Management.');
        navigate('/dashboard');
      }
    } else {
      error('Registration Failed', res.error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-8 border border-rule rounded-sm bg-paper-raised shadow-card overflow-hidden grid grid-cols-1 md:grid-cols-12">
      {/* Left Column: Manifesto */}
      <div className="md:col-span-5 bg-paper-sunk p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-rule">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent font-semibold block mb-2">
            ACN Library Management
          </span>
          <h2 className="font-serif text-2xl font-bold text-ink leading-tight">
            Student Registration
          </h2>
          <p className="font-sans text-xs text-ink-soft mt-3 leading-relaxed">
            Register your university identity to file book reservation slips, save alerts, download syllabus keys, and share notes.
          </p>
        </div>

        <div className="pt-6 border-t border-rule mt-6 text-xs font-mono text-ink-faint space-y-1">
          <div>• Valid College ID card required at pickup</div>
          <div>• Max 2 simultaneous physical book loans</div>
          <div>• Real-time due slip notifications</div>
        </div>
      </div>

      {/* Right Column: Register Form */}
      <div className="md:col-span-7 p-6 sm:p-8">
        <h3 className="font-serif text-xl font-bold text-ink">Create Student Account</h3>
        <p className="font-sans text-xs text-ink-soft mt-1">
          Enter your academic details exactly as registered in university records.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-5">
          <Input
            label="Full Name"
            placeholder="e.g. Priya Sharma"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="College Email"
              type="email"
              placeholder="e.g. priya.sharma@acn.edu"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <Input
              label="Mobile Number"
              type="tel"
              placeholder="+91 98765 43210"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              required
            />
          </div>

          <Input
            label="Password"
            type="password"
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={isSupabaseAuth}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Course & Branch"
              options={[
                { label: 'Computer Science & Engineering', value: 'Computer Science & Engineering' },
                { label: 'Information Technology', value: 'Information Technology' },
                { label: 'Electronics & Communication', value: 'Electronics & Communication' },
                { label: 'Electrical Engineering', value: 'Electrical Engineering' },
                { label: 'Mechanical Engineering', value: 'Mechanical Engineering' },
                { label: 'Civil Engineering', value: 'Civil Engineering' },
                { label: 'Basic Sciences / Mathematics', value: 'Basic Sciences / Mathematics' },
              ]}
              value={formData.course_branch}
              onChange={(e) => setFormData({ ...formData, course_branch: e.target.value })}
            />
            <Select
              label="Year & Semester"
              options={[
                { label: 'Year 1, Sem 1', value: 'Year 1, Sem 1' },
                { label: 'Year 1, Sem 2', value: 'Year 1, Sem 2' },
                { label: 'Year 2, Sem 3', value: 'Year 2, Sem 3' },
                { label: 'Year 2, Sem 4', value: 'Year 2, Sem 4' },
                { label: 'Year 3, Sem 5', value: 'Year 3, Sem 5' },
                { label: 'Year 3, Sem 6', value: 'Year 3, Sem 6' },
                { label: 'Year 4, Sem 7', value: 'Year 4, Sem 7' },
                { label: 'Year 4, Sem 8', value: 'Year 4, Sem 8' },
              ]}
              value={formData.year_semester}
              onChange={(e) => setFormData({ ...formData, year_semester: e.target.value })}
            />
          </div>

          <Input
            label="College Roll / Register Number (Optional)"
            placeholder="e.g. 22CS1098"
            value={formData.roll_number}
            onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
          />

          <Button type="submit" variant="primary" size="md" className="w-full mt-2" isLoading={isLoading}>
            Complete Registration
          </Button>
        </form>

        <div className="mt-5 pt-3 border-t border-rule text-center font-sans text-xs text-ink-soft">
          Already registered?{' '}
          <Link to="/auth/login" className="text-accent hover:underline font-medium">
            Sign in with email →
          </Link>
        </div>
      </div>
    </div>
  );
};
