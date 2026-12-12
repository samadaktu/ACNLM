import React, { useState, useMemo } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Download,
  FileText,
  Bookmark,
  Eye,
  SlidersHorizontal,
  Upload,
  CheckCircle,
} from 'lucide-react';
import { useLibraryData } from '../hooks/useLibraryData';
import { Resource, ResourceType } from '../types';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { formatDate, formatBytes } from '../lib/utils';
import { useSEO } from '../hooks/useSEO';

export const ResourcesPage: React.FC = () => {
  const { getResources, store } = useLibraryData();
  const { success } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useSEO({
    title: 'Lecture Notes, PYQs & Reference Guides | ACN Library Management',
    description:
      'Curated lecture summaries, university PYQs with answer keys, and faculty reference guides by academic branch and semester.',
  });

  const initialType = (searchParams.get('type') as ResourceType | 'all') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [selectedType, setSelectedType] = useState<ResourceType | 'all'>(initialType);
  const [selectedSubject, setSelectedSubject] = useState('all');

  // Preview Modal state
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);

  const approvedResources = getResources();

  // Extract distinct subjects
  const subjects = useMemo(() => {
    const set = new Set<string>();
    approvedResources.forEach((r) => set.add(r.subject));
    return Array.from(set).sort();
  }, [approvedResources]);

  // Filtered list
  const filtered = useMemo(() => {
    return approvedResources.filter((r) => {
      if (selectedType !== 'all' && r.type !== selectedType) return false;
      if (selectedSubject !== 'all' && r.subject !== selectedSubject) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        const matchesTitle = r.title.toLowerCase().includes(q);
        const matchesSubj = r.subject.toLowerCase().includes(q);
        const matchesTopic = r.topic.toLowerCase().includes(q);
        const matchesCourse = r.course_branch.toLowerCase().includes(q);
        if (!matchesTitle && !matchesSubj && !matchesTopic && !matchesCourse) return false;
      }

      return true;
    });
  }, [approvedResources, selectedType, selectedSubject, query]);

  const handleDownload = (res: Resource) => {
    store.incrementResourceDownload(res.id);
    success(
      'Document Download Started',
      `"${res.title}" has been saved. Download count updated.`
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-8"
    >
      {/* Editorial Header */}
      <div className="border-b border-rule pb-5">
        <span className="font-mono text-xs uppercase tracking-widest text-tealStatus font-semibold">
          Course Vault & Archives
        </span>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-1">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
              Notes, PDFs & Question Papers
            </h1>
            <p className="font-sans text-xs sm:text-sm text-ink-soft mt-1">
              Curated lecture digests, university PYQs with answer keys, and faculty reference guides.
            </p>
          </div>

          <Link to="/dashboard?tab=upload">
            <Button variant="secondary" size="sm">
              <Upload className="w-3.5 h-3.5 mr-1.5" />
              Contribute Notes
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 bg-paper-raised border border-rule rounded-sm shadow-paper items-center">
        <div className="sm:col-span-5 relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, PYQs, topics (e.g. Algorithms, Dynamic Programming)..."
            className="w-full bg-paper-sunk text-ink text-xs px-3 py-2 pl-8 border border-rule rounded-xs focus:outline-none focus:border-accent"
          />
          <Search className="w-3.5 h-3.5 text-ink-faint absolute left-2.5 top-2.5" />
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as any)}
            className="w-full bg-paper-sunk text-ink text-xs p-2 border border-rule rounded-xs focus:outline-none focus:border-accent font-mono"
          >
            <option value="all">All Document Types</option>
            <option value="notes">Lecture Notes</option>
            <option value="pyq">Previous Year Papers (PYQ)</option>
            <option value="pdf">Reference Guides & Handbooks</option>
          </select>
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full bg-paper-sunk text-ink text-xs p-2 border border-rule rounded-xs focus:outline-none focus:border-accent"
          >
            <option value="all">All Subjects ({approvedResources.length})</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-paper-raised border border-rule rounded-sm p-8">
          <EmptyState
            type="bookmark"
            title="No documents match this filter"
            description="We didn't find any approved notes or exam papers matching your search. You can submit a request for missing notes."
            actionLabel="Request Missing Notes"
            onAction={() => navigate('/dashboard?tab=request-notes')}
          />
        </div>
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.05 },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {filtered.map((res) => (
            <motion.div
              key={res.id}
              variants={{
                hidden: { opacity: 0, y: 12 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
              }}
              whileHover={{ y: -4, transition: { duration: 0.16, ease: 'easeOut' } }}
              className="bg-paper-raised border border-rule rounded-sm p-4 sm:p-5 flex flex-col justify-between hover:border-ink-soft shadow-paper hover:shadow-card transition-colors duration-150 group"
            >
              <div>
                {/* Header: Document Type Badge + Course Semester */}
                <div className="flex justify-between items-center pb-2 mb-2.5 border-b border-rule-subtle font-mono text-[11px] text-ink-faint">
                  <span
                    className={`font-semibold uppercase tracking-wider ${
                      res.type === 'pyq'
                        ? 'text-accent'
                        : res.type === 'notes'
                        ? 'text-tealStatus'
                        : 'text-ochre'
                    }`}
                  >
                    [{res.type.toUpperCase()}]
                  </span>
                  <span>{res.semester_year}</span>
                </div>

                {/* Title */}
                <h3 className="font-serif text-base font-semibold text-ink group-hover:text-accent transition-colors leading-snug">
                  {res.title}
                </h3>

                {/* Subject & Topic */}
                <p className="font-sans text-xs text-ink-soft mt-1">
                  Subject: <span className="font-medium text-ink">{res.subject}</span>
                </p>
                <p className="font-sans text-xs text-ink-faint mt-1 line-clamp-2">
                  Topic: {res.topic}
                </p>

                {/* Uploader provenance tag */}
                <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-ink-faint">
                  <span className="px-1.5 py-0.5 bg-paper-sunk border border-rule/60 rounded-xs">
                    {res.uploader_role !== 'student' ? 'Official Library Archive' : 'Student Contribution'}
                  </span>
                  {res.uploader_name && <span>• {res.uploader_name}</span>}
                </div>
              </div>

              {/* Footer: Download action & preview */}
              <div className="pt-3 mt-4 border-t border-rule-subtle flex items-center justify-between text-xs font-mono">
                <span className="text-ink-faint">
                  {formatBytes(res.file_size_bytes)} • {res.download_count} dls
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewResource(res)}
                    className="p-1.5 rounded-xs text-ink-soft hover:text-ink hover:bg-paper-sunk border border-rule transition-colors"
                    title="Quick Preview Summary"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDownload(res)}
                    className="gap-1.5 text-xs font-mono"
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Preview Modal */}
      {previewResource && (
        <Modal
          isOpen={Boolean(previewResource)}
          onClose={() => setPreviewResource(null)}
          title={previewResource.title}
          description={`${previewResource.subject} • ${previewResource.course_branch} • ${previewResource.semester_year}`}
        >
          <div className="space-y-4 font-sans text-sm">
            <div className="p-4 bg-paper-sunk border border-rule rounded-xs space-y-2">
              <div className="flex justify-between items-center text-xs font-mono text-ink-faint border-b border-rule pb-2">
                <span>FORMAT: {previewResource.mime_type || 'PDF'}</span>
                <span>SIZE: {formatBytes(previewResource.file_size_bytes)}</span>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-ink-faint block">
                  Core Topics Covered
                </span>
                <p className="text-ink font-serif text-sm mt-0.5">{previewResource.topic}</p>
              </div>
              {previewResource.admin_feedback && (
                <div>
                  <span className="font-mono text-[10px] uppercase text-moss block">
                    Librarian Review Note
                  </span>
                  <p className="text-ink-soft italic text-xs mt-0.5">
                    {previewResource.admin_feedback}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-xs text-ink-faint font-mono">
                Uploaded: {formatDate(previewResource.created_at)}
              </span>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => setPreviewResource(null)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    handleDownload(previewResource);
                    setPreviewResource(null);
                  }}
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  Download File
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </motion.div>
  );
};
