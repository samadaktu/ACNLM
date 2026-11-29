import React from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown, Clock, MapPin, Mail, Phone, BookCheck, ShieldCheck } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Stamp } from '../components/ui/Stamp';
import { useSEO } from '../hooks/useSEO';

export const HelpPage: React.FC = () => {
  const collegeName = import.meta.env.VITE_COLLEGE_NAME || 'ACN Central Reading Room & Archives';
  const hours = import.meta.env.VITE_LIBRARY_HOURS || 'Monday – Saturday: 08:30 – 19:30';
  const location = import.meta.env.VITE_LIBRARY_LOCATION || 'Block B, Second Floor, West Wing';
  const email = import.meta.env.VITE_LIBRARY_EMAIL || 'library@acn.edu';
  const phone = import.meta.env.VITE_LIBRARY_PHONE || '+91 (080) 2839-4400';

  useSEO({
    title: 'Circulation Rules & Help | ACN Library Management',
    description: `Read ${collegeName} borrowing policies, due-slip statuses, notes upload guidelines, and desk timings.`,
  });

  const statuses = [
    {
      status: 'available',
      title: 'Available on Shelf',
      desc: 'Physical copies are currently on the stack. Any registered student may submit a request slip for pickup.',
    },
    {
      status: 'issued',
      title: 'All Copies Issued',
      desc: 'All copies are currently checked out. You can tap "Notify me when available" to be alerted the moment one is returned.',
    },
    {
      status: 'submitted',
      title: 'Request Submitted',
      desc: 'Your slip is in the queue awaiting librarian review. It is not yet reserved.',
    },
    {
      status: 'approved_allotted',
      title: 'Approved & Allotted',
      desc: 'The copy has been reserved at the circulation counter under your roll number. Collect within 48 hours.',
    },
    {
      status: 'issued',
      title: 'Handed Over (Issued)',
      desc: 'You have collected the physical book. Return it to the counter before term closing.',
    },
    {
      status: 'returned',
      title: 'Returned to Shelf',
      desc: 'The book was checked back into the system. Active availability alerts for this title were notified.',
    },
    {
      status: 'rejected',
      title: 'Request Rejected',
      desc: 'The request could not be fulfilled due to allocation limits or coursework reservations.',
    },
  ];

  const faqs = [
    {
      q: 'Is submitting a book request a confirmed booking?',
      a: 'No. As per library policy, a request or availability alert is never an automatic booking. The librarian reviews every request in person, prioritizing students currently enrolled in the relevant course.',
    },
    {
      q: 'What happens when I click "Notify me when available"?',
      a: 'An alert is placed on your account. The moment a returned copy is registered by staff, you receive an in-site notification immediately. Note that setting an alert does not automatically allot the book; you must submit a request once notified.',
    },
    {
      q: 'What types of lecture notes and files can I upload?',
      a: 'Registered students may share PDF, DOCX, PPTX, JPG, and PNG files up to 20 MB. Every uploaded file enters a "Pending Review" queue and remains private until library staff verify its accuracy, formatting, and copyright compliance.',
    },
    {
      q: 'How many books can a student borrow simultaneously?',
      a: 'Undergraduate students can hold up to 2 active physical books at a time. Postgraduate and research scholars may hold up to 4 titles with departmental endorsement.',
    },
    {
      q: 'How do I request study material or notes not currently in the vault?',
      a: 'Navigate to "My Desk", open the "Request Notes" tab, and submit the subject, topic, and semester. The library staff and student contributors will endeavor to index relevant materials.',
    },
  ];

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* Editorial Header */}
      <div className="border-b border-rule pb-5">
        <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
          Library Regulations & Knowledge Base
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          Circulation Guide & Policies
        </h1>
        <p className="font-sans text-xs sm:text-sm text-ink-soft mt-2 leading-relaxed max-w-2xl">
          Everything you need to know about borrowing physical books, tracking your due-slip, and contributing peer study notes.
        </p>
      </div>

      {/* Circulation Statuses Explained */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
          <BookCheck className="w-5 h-5 text-accent" />
          Every Status in Plain Language
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {statuses.map((s, idx) => (
            <div
              key={idx}
              className="p-4 bg-paper-raised border border-rule rounded-sm shadow-paper space-y-1.5"
            >
              <div className="flex justify-between items-center">
                <Badge status={s.status} withDot />
                <span className="font-serif text-sm font-semibold text-ink">{s.title}</span>
              </div>
              <p className="font-sans text-xs text-ink-soft leading-relaxed pt-1">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Upload and Contribution Rules */}
      <section className="p-6 bg-paper-raised border border-rule rounded-sm shadow-paper space-y-3">
        <h3 className="font-serif text-lg font-bold text-ink flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-tealStatus" />
          Notes Contribution Rules & Copyright Duty
        </h3>
        <p className="font-sans text-xs sm:text-sm text-ink-soft leading-relaxed">
          The notes repository is a peer-academic resource. When uploading notes or question papers:
        </p>
        <ul className="list-disc list-inside space-y-1.5 font-sans text-xs text-ink-soft pt-1">
          <li>Supported formats: PDF, DOCX, PPTX, JPG, and PNG files up to 20 MB.</li>
          <li>You must have the right to share the material (handwritten notes, student summaries, or authorized lecture slides).</li>
          <li>Never upload copyrighted entire textbooks or commercially distributed question banks.</li>
          <li>All student submissions remain strictly private under "Pending Review" until approved by the library administration.</li>
        </ul>
      </section>

      {/* Accordion FAQ */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-ink">
          Frequently Asked Questions
        </h2>
        <Accordion.Root type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <Accordion.Item
              key={i}
              value={`item-${i}`}
              className="border border-rule rounded-sm bg-paper-raised overflow-hidden shadow-paper"
            >
              <Accordion.Header>
                <Accordion.Trigger className="w-full p-4 text-left font-serif text-sm sm:text-base font-semibold text-ink flex justify-between items-center hover:bg-paper-sunk/60 transition-colors group">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-4 h-4 text-ink-faint group-hover:text-ink transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="p-4 pt-0 font-sans text-xs sm:text-sm text-ink-soft leading-relaxed border-t border-rule-subtle bg-paper-sunk/30">
                {faq.a}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </section>

      {/* Circulation Desk Contacts */}
      <section className="p-6 bg-paper-sunk/60 border border-rule rounded-sm grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
        <div>
          <span className="text-ink-faint uppercase block text-[10px]">Library Location</span>
          <p className="font-sans text-ink font-medium mt-0.5">{location}</p>
          <span className="text-ink-faint uppercase block text-[10px] mt-3">Staff Timings</span>
          <p className="font-sans text-ink font-medium mt-0.5">{hours}</p>
        </div>
        <div>
          <span className="text-ink-faint uppercase block text-[10px]">Circulation Telephone</span>
          <p className="text-ink font-mono mt-0.5">{phone}</p>
          <span className="text-ink-faint uppercase block text-[10px] mt-3">Official Inquiries</span>
          <p className="text-ink font-mono mt-0.5">{email}</p>
        </div>
      </section>
    </div>
  );
};
