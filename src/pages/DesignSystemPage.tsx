import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Stamp } from '../components/ui/Stamp';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { CatalogueCard } from '../components/ui/CatalogueCard';
import { BookSpine } from '../components/ui/BookSpine';
import { DueSlipTracker } from '../components/ui/DueSlipTracker';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import { INITIAL_BOOKS, INITIAL_REQUESTS } from '../lib/mockData';

export const DesignSystemPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const { success, error, info } = useToast();

  const sampleBookAvailable = INITIAL_BOOKS[0]; // Algorithms
  const sampleBookIssued = INITIAL_BOOKS[1]; // OS
  const sampleRequestAllotted = INITIAL_REQUESTS[0];

  return (
    <div className="space-y-16 pb-12">
      {/* Editorial Header */}
      <div className="border-b border-rule pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
          Living Style Guide & Tokens
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-ink font-bold mt-1">
          The Reading Room Design Language
        </h1>
        <p className="font-sans text-sm text-ink-soft max-w-2xl mt-2 leading-relaxed">
          Tactile paper tones, deep iron-gall ink, catalog-card index rulings, authentic rubber stamps, and restrained editorial grids designed for a college library.
        </p>
      </div>

      {/* Palette Tokens */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          1. Color Palette Tokens
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 font-mono text-xs">
          <div className="p-3 bg-paper border border-rule rounded-sm">
            <div className="h-10 bg-paper border border-rule rounded-xs mb-2" />
            <span className="font-bold text-ink">--paper</span>
            <span className="block text-[11px] text-ink-faint">#F4EFE6</span>
          </div>
          <div className="p-3 bg-paper-raised border border-rule rounded-sm">
            <div className="h-10 bg-paper-raised border border-rule rounded-xs mb-2" />
            <span className="font-bold text-ink">--paper-raised</span>
            <span className="block text-[11px] text-ink-faint">#FBF8F2</span>
          </div>
          <div className="p-3 bg-paper-sunk border border-rule rounded-sm">
            <div className="h-10 bg-paper-sunk border border-rule rounded-xs mb-2" />
            <span className="font-bold text-ink">--paper-sunk</span>
            <span className="block text-[11px] text-ink-faint">#EAE3D6</span>
          </div>
          <div className="p-3 bg-paper border border-rule rounded-sm">
            <div className="h-10 bg-accent rounded-xs mb-2" />
            <span className="font-bold text-accent">--accent</span>
            <span className="block text-[11px] text-ink-faint">#7E2F23</span>
          </div>
          <div className="p-3 bg-paper border border-rule rounded-sm">
            <div className="h-10 bg-moss rounded-xs mb-2" />
            <span className="font-bold text-moss">moss (Available)</span>
            <span className="block text-[11px] text-ink-faint">#3F6B4A</span>
          </div>
          <div className="p-3 bg-paper border border-rule rounded-sm">
            <div className="h-10 bg-slateStatus rounded-xs mb-2" />
            <span className="font-bold text-slateStatus">slate (Issued)</span>
            <span className="block text-[11px] text-ink-faint">#4A5568</span>
          </div>
        </div>
      </section>

      {/* Typography Specimen */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          2. Typographic Scale
        </h2>
        <div className="space-y-4 bg-paper-raised p-6 border border-rule rounded-sm">
          <div>
            <span className="font-mono text-[10px] text-ink-faint uppercase">Display Serif (Fraunces)</span>
            <h1 className="font-serif text-3xl font-bold text-ink">
              The Architecture of Stored Knowledge
            </h1>
          </div>
          <div>
            <span className="font-mono text-[10px] text-ink-faint uppercase">UI Grotesque Body (Instrument Sans)</span>
            <p className="font-sans text-sm text-ink-soft leading-relaxed max-w-xl">
              Books may be requested for coursework and research at the main circulation counter. Every title is logged with its archival shelf call number and edition history.
            </p>
          </div>
          <div>
            <span className="font-mono text-[10px] text-ink-faint uppercase">Catalog Metadata Monospace (JetBrains Mono)</span>
            <p className="font-mono text-xs text-ink-faint tracking-wider">
              SHELF: CS-ALG-01 • ISBN 978-0262046305 • 3 COPIES ON SHELF
            </p>
          </div>
        </div>
      </section>

      {/* Buttons & Stamps */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          3. Buttons, Stamps & Badges
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary Action</Button>
          <Button variant="secondary">Secondary Card</Button>
          <Button variant="outline">Outline Rule</Button>
          <Button variant="ghost">Ghost Link</Button>
          <Button variant="danger">Danger Void</Button>
          <Button variant="stamp">Stamp Button</Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Stamp variant="moss">AVAILABLE</Stamp>
          <Stamp variant="slate">ALL ISSUED</Stamp>
          <Stamp variant="ochre">UNDER REVIEW</Stamp>
          <Stamp variant="teal">ALLOTTED</Stamp>
          <Stamp variant="brick">REJECTED</Stamp>
          <Stamp variant="plum">PENDING</Stamp>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Badge status="available" showSpineStripe withDot>
            Available (3 copies)
          </Badge>
          <Badge status="issued" showSpineStripe withDot>
            Issued (0 copies)
          </Badge>
          <Badge status="approved_allotted">Allotted for Pickup</Badge>
          <Badge status="under_review">Under Review</Badge>
          <Badge status="rejected">Rejected</Badge>
        </div>
      </section>

      {/* Signature Catalogue Cards */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          4. Signature Catalogue Cards
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CatalogueCard book={sampleBookAvailable} />
          <CatalogueCard book={sampleBookIssued} />
        </div>
      </section>

      {/* Signature Bookshelf Row (Shelf View) */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          5. Shelf View Spines (Tactile Browsing)
        </h2>
        <p className="text-xs font-sans text-ink-faint">
          Spines feature vertical serif titles, gold/foil embossing lines, and live status dots. Hover over a spine to pull it forward.
        </p>
        <div className="bg-paper-raised p-4 sm:p-6 border border-rule rounded-sm overflow-x-auto">
          <div className="flex items-end gap-1.5 min-w-max pb-2 border-b-4 border-[#3A322D]">
            {INITIAL_BOOKS.slice(0, 14).map((b) => (
              <BookSpine key={b.id} book={b} />
            ))}
          </div>
          <div className="h-3 bg-[#4D423B] border-t border-black/20" />
        </div>
      </section>

      {/* Due Slip Tracker */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          6. Circulation Due-Slip Tracker
        </h2>
        <div className="max-w-md">
          <DueSlipTracker request={sampleRequestAllotted} />
        </div>
      </section>

      {/* Ruled Table */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          7. Lined Data Table
        </h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Call Number</TableHead>
              <TableHead>Book Title</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Copies</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {INITIAL_BOOKS.slice(0, 4).map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono text-xs">{b.shelf_location}</TableCell>
                <TableCell className="font-serif font-semibold">{b.title}</TableCell>
                <TableCell className="text-xs font-sans text-ink-soft">{b.subject}</TableCell>
                <TableCell className="font-mono text-xs">
                  {b.available_copies} / {b.total_copies}
                </TableCell>
                <TableCell>
                  <Badge status={b.status} withDot />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      {/* Empty States & Toast Triggers */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink border-b border-rule-subtle pb-2">
          8. Empty States & Toast Feedback
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-paper-raised p-4 border border-rule rounded-sm">
          <EmptyState
            type="shelf"
            title="Empty Shelf"
            description="No matching books found on this aisle or catalog drawer."
          />
          <EmptyState
            type="bookmark"
            title="No Saved Bookmarks"
            description="Star or flag reference titles to keep them on your study desk."
          />
          <EmptyState
            type="stamp"
            title="No Pending Action"
            description="All active requests and alerts have been processed."
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => success('Book Request Recorded', 'Librarian will review your allocation.')}
          >
            Trigger Success Toast
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => error('Copy Currently Unavailable', 'Added to your notify alerts.')}
          >
            Trigger Error Toast
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => info('New Coursework PYQ Uploaded', 'Verified 2024 Exam paper now indexed.')}
          >
            Trigger Info Toast
          </Button>
          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
            Open Sample Modal
          </Button>
        </div>
      </section>

      {/* Sample Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Circulation Request Slip"
        description="Verify your college registration details before filing this request with the library desk."
      >
        <div className="space-y-3 font-sans">
          <Input label="Student Name" defaultValue="Aarav Sharma" readOnly />
          <Input label="College Roll Number" defaultValue="21CS1042" readOnly />
          <Textarea label="Purpose of Request (Optional)" placeholder="e.g. Final year project research or exam prep" />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                success('Request Submitted', 'Awaiting librarian review.');
              }}
            >
              Submit Slip
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
