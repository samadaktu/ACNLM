import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Bell,
  Upload,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  FileQuestion,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLibraryData } from '../../hooks/useLibraryData';
import { useSEO } from '../../hooks/useSEO';
import { useToast } from '../../components/ui/Toast';
import { Skeleton } from '../../components/ui/Skeleton';
import { Tabs, TabItem } from '../../components/ui/Tabs';
import { DueSlipTracker } from '../../components/ui/DueSlipTracker';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDate, formatBytes } from '../../lib/utils';
import { ResourceType } from '../../types';

export const StudentDashboardPage: React.FC = () => {
  const { user, isLoadingAuth, isSupabaseAuth } = useAuth();
  const {
    getStudentRequests,
    getStudentAlerts,
    getStudentNotesRequests,
    getResources,
    getNotifications,
    store,
  } = useLibraryData();
  const { success, error, info } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  useSEO({
    title: 'My Study Desk | ACN Library Management',
    description: 'Track book requests, allotted pickups, availability alerts, and notes contributions.',
  });

  const currentTab = searchParams.get('tab') || 'requests';

  // Upload Form state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubject, setUploadSubject] = useState('');
  const [uploadTopic, setUploadTopic] = useState('');
  const [uploadType, setUploadType] = useState<ResourceType>('notes');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Notes Request Form state
  const [notesReqTopic, setNotesReqTopic] = useState('');
  const [notesReqCourse, setNotesReqCourse] = useState(user?.course_branch || 'Computer Science & Engineering');
  const [notesReqSem, setNotesReqSem] = useState(user?.year_semester || 'Year 2, Sem 4');
  const [notesReqType, setNotesReqType] = useState<ResourceType>('notes');
  const [notesReqDetails, setNotesReqDetails] = useState('');

  if (isLoadingAuth) {
    return (
      <div className="space-y-6 max-w-4xl py-8">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-16 text-center max-w-md mx-auto">
        <h2 className="font-serif text-2xl font-bold text-ink">Student Desk Access</h2>
        <p className="text-ink-soft text-sm mt-2">
          Please sign in with your college account to view your circulation records, due slips, and alerts.
        </p>
        <Link to="/auth/login" className="mt-4 inline-block">
          <Button variant="primary" size="md">
            Sign In with College Email →
          </Button>
        </Link>
      </div>
    );
  }

  const requests = getStudentRequests(user.id);
  const alerts = getStudentAlerts(user.id);
  const notesRequests = getStudentNotesRequests(user.id);
  const myUploads = getResources(user.id).filter((r) => r.uploader_id === user.id);
  const notifications = getNotifications(user.id);

  // Active / Allotted requests
  const allottedReady = requests.filter((r) => r.status === 'approved_allotted');
  const currentlyIssued = requests.filter((r) => r.status === 'issued');
  const pendingRequests = requests.filter((r) => r.status === 'submitted' || r.status === 'under_review' || r.status === 'waiting');

  // Top summary sentence in words (Non-negotiable PRD rule)
  const getSummarySentence = () => {
    if (allottedReady.length > 0) {
      return `You have ${allottedReady.length} book${
        allottedReady.length > 1 ? 's' : ''
      } ready for pickup at Counter 2 (${allottedReady[0].book?.title || 'requested title'}).`;
    }
    if (currentlyIssued.length > 0) {
      return `You have ${currentlyIssued.length} active book loan${
        currentlyIssued.length > 1 ? 's' : ''
      } checked out to your account.`;
    }
    if (pendingRequests.length > 0) {
      return `You have ${pendingRequests.length} circulation request${
        pendingRequests.length > 1 ? 's' : ''
      } under review by the library desk.`;
    }
    return `Your study desk is clear. No active book reservations or overdue circulation slips.`;
  };

  const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
  const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.pptx', '.jpg', '.jpeg', '.png'];

  const validateSelectedFile = (file: File): string | null => {
    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!hasAllowedExt) {
      return 'Unsupported file format. Allowed: PDF, DOCX, PPTX, JPG, PNG.';
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return 'File exceeds the 20 MB maximum upload limit.';
    }
    return null;
  };

  const handleFileUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle || !uploadSubject || !uploadTopic) {
      error('Missing fields', 'Please enter title, subject, and topic.');
      return;
    }
    if (isSupabaseAuth && !uploadFile) {
      error('File required', 'Please attach a PDF, DOCX, PPTX, JPG, or PNG file to submit.');
      return;
    }
    if (uploadFile) {
      const fileErr = validateSelectedFile(uploadFile);
      if (fileErr) {
        error('Invalid file', fileErr);
        return;
      }
    }
    if (!hasPermission) {
      error('Permission required', 'Please confirm you have the right to share this study material.');
      return;
    }

    setIsUploading(true);
    setTimeout(() => {
      const newRes = store.uploadResource(
        {
          title: uploadTitle,
          subject: uploadSubject,
          topic: uploadTopic,
          type: uploadType,
          course_branch: user.course_branch,
          semester_year: user.year_semester,
          file_path: `/uploads/${uploadFile ? uploadFile.name : 'notes_document.pdf'}`,
          file_size_bytes: uploadFile ? uploadFile.size : 2450000,
          mime_type: uploadFile ? uploadFile.type : 'application/pdf',
          uploader_id: user.id,
          uploader_name: user.full_name,
          uploader_role: 'student',
        },
        false,
        uploadFile
      );

      setIsUploading(false);
      setUploadTitle('');
      setUploadSubject('');
      setUploadTopic('');
      setUploadFile(null);
      setHasPermission(false);
      success(
        'Upload Submitted for Review',
        'Your contribution is placed in Pending Review. It will be published once approved by staff.'
      );
      setSearchParams({ tab: 'uploads' });
    }, 600);
  };

  const handleNotesRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notesReqTopic) {
      error('Topic required', 'Please specify the subject or topic you need.');
      return;
    }

    store.submitNotesRequest({
      student_id: user.id,
      student_name: user.full_name,
      student_email: user.email,
      subject_topic: notesReqTopic,
      course_branch: notesReqCourse,
      semester_year: notesReqSem,
      resource_type: notesReqType,
      details: notesReqDetails,
    });

    setNotesReqTopic('');
    setNotesReqDetails('');
    success(
      'Notes Request Filed',
      'The librarian and academic contributors have been notified of your request.'
    );
  };

  const tabs: TabItem[] = [
    {
      id: 'requests',
      label: 'My Requests',
      count: requests.length,
      content: (
        <div className="space-y-6">
          {requests.length === 0 ? (
            <EmptyState
              type="shelf"
              title="No Circulation Requests"
              description="You haven't requested any books yet. Browse the catalogue to submit a request slip."
              actionLabel="Explore Catalogue"
              onAction={() => navigate('/books')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {requests.map((req) => (
                <div key={req.id} className="space-y-2">
                  <DueSlipTracker request={req} />
                  {req.status === 'submitted' && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => {
                          const cancelled = store.cancelRequest(req.id, user.id);
                          if (cancelled) {
                            info('Request Cancelled', 'Your request slip was withdrawn.');
                          }
                        }}
                        className="text-xs font-mono text-brick hover:underline"
                      >
                        Cancel Request Slip
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'allotted',
      label: 'Allotted & Issued',
      count: allottedReady.length + currentlyIssued.length,
      content: (
        <div className="space-y-6">
          {allottedReady.length === 0 && currentlyIssued.length === 0 ? (
            <EmptyState
              type="bookmark"
              title="No Books in Possession"
              description="You do not currently have any checked-out or allotted books awaiting pickup."
            />
          ) : (
            <div className="space-y-6">
              {allottedReady.length > 0 && (
                <div className="p-4 bg-tealStatus-bg/50 border border-tealStatus-border rounded-sm space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-tealStatus" />
                    <h3 className="font-serif text-base font-semibold text-ink">
                      Ready for Physical Pickup ({allottedReady.length})
                    </h3>
                  </div>
                  <p className="text-xs font-sans text-ink-soft">
                    Please visit the circulation desk (Counter 2) with your student ID card within 48 hours to collect your title.
                  </p>
                  <div className="divide-y divide-tealStatus-border/40">
                    {allottedReady.map((req) => (
                      <div key={req.id} className="py-2.5 flex justify-between items-center text-xs font-mono">
                        <div>
                          <span className="font-serif font-bold text-ink text-sm block">
                            {req.book?.title}
                          </span>
                          <span className="text-ink-faint">Shelf: {req.book?.shelf_location}</span>
                        </div>
                        <Badge status="approved_allotted">Allotted</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentlyIssued.length > 0 && (
                <div className="p-4 bg-paper-raised border border-rule rounded-sm space-y-3">
                  <h3 className="font-serif text-base font-semibold text-ink">
                    Currently Issued Loans ({currentlyIssued.length})
                  </h3>
                  <div className="divide-y divide-rule-subtle">
                    {currentlyIssued.map((req) => (
                      <div key={req.id} className="py-3 flex justify-between items-center text-xs font-mono">
                        <div>
                          <span className="font-serif font-bold text-ink text-sm block">
                            {req.book?.title}
                          </span>
                          <span className="text-ink-faint">
                            Issued on: {formatDate(req.issued_at || req.submitted_at)}
                          </span>
                        </div>
                        <Badge status="issued">Issued</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'alerts',
      label: 'Availability Alerts',
      count: alerts.filter((a) => a.is_active).length,
      content: (
        <div className="space-y-4">
          <p className="text-xs font-sans text-ink-soft">
            When an issued book is returned to the shelf, active alerts trigger an immediate in-site notification.
          </p>
          {alerts.length === 0 ? (
            <EmptyState
              type="stamp"
              title="No Watch Alerts Active"
              description="When a book is fully issued, tap 'Notify me when available' on its catalogue page to watch it."
            />
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3.5 bg-paper-raised border border-rule rounded-sm flex items-center justify-between shadow-paper"
                >
                  <div>
                    <span className="font-serif text-sm font-semibold text-ink block">
                      {alert.book?.title || 'Archival Title'}
                    </span>
                    <span className="font-mono text-xs text-ink-faint">
                      Shelf: {alert.book?.shelf_location} • Copies on shelf: {alert.book?.available_copies}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge status={alert.is_active ? 'under_review' : 'returned'}>
                      {alert.is_active ? 'Watching' : 'Notified'}
                    </Badge>
                    <button
                      onClick={() => {
                        store.toggleAlert(alert.book_id, user.id);
                        info('Alert Toggled', 'Availability alert setting updated.');
                      }}
                      className="text-xs font-mono text-brick hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'uploads',
      label: 'My Uploads & Reviews',
      count: myUploads.length,
      content: (
        <div className="space-y-4">
          {myUploads.length === 0 ? (
            <EmptyState
              type="bookmark"
              title="No Uploaded Notes Yet"
              description="Share lecture digests, handwritten formula sheets, or exam keys with your department."
              actionLabel="Upload First File"
              onAction={() => setSearchParams({ tab: 'upload' })}
            />
          ) : (
            <div className="space-y-3">
              {myUploads.map((res) => (
                <div
                  key={res.id}
                  className="p-4 bg-paper-raised border border-rule rounded-sm space-y-2 shadow-paper"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold uppercase text-accent">
                          [{res.type.toUpperCase()}]
                        </span>
                        <h4 className="font-serif text-sm font-bold text-ink">{res.title}</h4>
                      </div>
                      <p className="font-sans text-xs text-ink-soft mt-0.5">
                        {res.subject} • {res.topic}
                      </p>
                    </div>
                    <Badge status={res.status} />
                  </div>

                  {res.admin_feedback && (
                    <div className="p-2.5 bg-paper-sunk border border-rule rounded-xs text-xs font-sans space-y-1.5">
                      <span className="font-mono text-[10px] uppercase text-ink-faint block">
                        Librarian Feedback:
                      </span>
                      <p className="text-ink-soft italic">{res.admin_feedback}</p>
                      {res.status === 'changes_requested' && (
                        <button
                          type="button"
                          onClick={() => {
                            setUploadTitle(res.title);
                            setUploadSubject(res.subject);
                            setUploadTopic(res.topic);
                            setUploadType(res.type);
                            setSearchParams({ tab: 'upload' });
                          }}
                          className="text-[11px] font-mono text-accent hover:underline font-semibold"
                        >
                          Upload Revised Version →
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 border-t border-rule-subtle font-mono text-[11px] text-ink-faint">
                    <span>Uploaded: {formatDate(res.created_at)}</span>
                    <span>Downloads: {res.download_count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'upload',
      label: 'Upload Notes/PYQs',
      content: (
        <div className="max-w-2xl bg-paper-raised border border-rule rounded-sm p-6 shadow-paper space-y-5">
          <div>
            <h3 className="font-serif text-lg font-bold text-ink">
              Contribute Academic Study Materials
            </h3>
            <p className="font-sans text-xs text-ink-soft mt-1 leading-relaxed">
              Allowed formats: PDF, DOCX, PPTX, JPG, PNG (Max 20 MB). Submissions start in "Pending Review" and are published publicly only after librarian approval.
            </p>
          </div>

          <form onSubmit={handleFileUpload} className="space-y-4 font-sans text-sm">
            <Input
              label="Document Title"
              placeholder="e.g. Unit 3 Dynamic Programming Summary & Tree Traversals"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Subject Name"
                placeholder="e.g. Design & Analysis of Algorithms"
                value={uploadSubject}
                onChange={(e) => setUploadSubject(e.target.value)}
                required
              />
              <Select
                label="Document Classification"
                options={[
                  { label: 'Lecture Notes / Digest', value: 'notes' },
                  { label: 'Previous Year Question Paper (PYQ)', value: 'pyq' },
                  { label: 'Reference Guide / Handbook', value: 'pdf' },
                ]}
                value={uploadType}
                onChange={(e) => setUploadType(e.target.value as any)}
              />
            </div>

            <Input
              label="Key Topics Covered"
              placeholder="e.g. Memoization, Bellman-Ford, Floyd-Warshall, Matrix Chain"
              value={uploadTopic}
              onChange={(e) => setUploadTopic(e.target.value)}
              required
            />

            {/* File Dropzone Area */}
            <div className="space-y-1">
              <label className="block text-xs font-mono font-medium text-ink-soft uppercase tracking-wider">
                Select File (PDF, DOCX, PPTX, Images ≤ 20 MB)
              </label>
              <div className="border-2 border-dashed border-rule hover:border-accent p-6 rounded-xs text-center bg-paper-sunk/40 cursor-pointer transition-colors">
                <input
                  type="file"
                  id="file-upload"
                  accept=".pdf,.docx,.pptx,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (!selected) return;
                    const fileErr = validateSelectedFile(selected);
                    if (fileErr) {
                      error('Invalid File', fileErr);
                      e.target.value = '';
                      setUploadFile(null);
                      return;
                    }
                    setUploadFile(selected);
                  }}
                  className="hidden"
                />
                <label htmlFor="file-upload" className="cursor-pointer block">
                  <Upload className="w-6 h-6 text-ink-faint mx-auto mb-2" />
                  {uploadFile ? (
                    <div>
                      <span className="font-mono text-xs font-semibold text-accent block">
                        {uploadFile.name}
                      </span>
                      <span className="font-mono text-[11px] text-ink-faint">
                        {formatBytes(uploadFile.size)}
                      </span>
                    </div>
                  ) : (
                    <div>
                      <span className="font-sans text-xs text-ink font-medium">
                        Click to select document or drag & drop
                      </span>
                      <span className="block text-[11px] font-mono text-ink-faint mt-1">
                        PDF, DOCX, PPTX, JPG, PNG up to 20 MB
                      </span>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Non-negotiable Copyright Permission Checkbox */}
            <div className="flex items-start gap-2 pt-2">
              <input
                type="checkbox"
                id="perm-check"
                checked={hasPermission}
                onChange={(e) => setHasPermission(e.target.checked)}
                className="mt-1 accent-accent"
                required
              />
              <label htmlFor="perm-check" className="text-xs font-sans text-ink-soft leading-normal">
                <span className="font-medium text-ink">Permission Confirmation: </span>
                I confirm that I have the right to share this material (handwritten notes, summaries, or authorized slides) and that this submission does not violate college copyright guidelines.
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              isLoading={isUploading}
            >
              Submit for Librarian Review
            </Button>
          </form>
        </div>
      ),
    },
    {
      id: 'request-notes',
      label: 'Request Notes',
      count: notesRequests.length,
      content: (
        <div className="space-y-6">
          <div className="max-w-2xl bg-paper-raised border border-rule rounded-sm p-6 shadow-paper space-y-4">
            <div>
              <h3 className="font-serif text-lg font-bold text-ink">
                Request Missing Notes or Exam Papers
              </h3>
              <p className="font-sans text-xs text-ink-soft mt-1">
                Tell us which syllabus unit, lab manual, or previous year paper you need.
              </p>
            </div>

            <form onSubmit={handleNotesRequestSubmit} className="space-y-3.5 font-sans text-sm">
              <Input
                label="Subject & Topic Needed"
                placeholder="e.g. Distributed Systems Paxos & Raft Consensus"
                value={notesReqTopic}
                onChange={(e) => setNotesReqTopic(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Course / Branch"
                  value={notesReqCourse}
                  onChange={(e) => setNotesReqCourse(e.target.value)}
                  required
                />
                <Input
                  label="Year / Semester"
                  value={notesReqSem}
                  onChange={(e) => setNotesReqSem(e.target.value)}
                  required
                />
              </div>

              <Select
                label="Resource Type"
                options={[
                  { label: 'Lecture Notes / Summary', value: 'notes' },
                  { label: 'Previous Year Question Paper (PYQ)', value: 'pyq' },
                  { label: 'Reference Document / Handbook', value: 'pdf' },
                ]}
                value={notesReqType}
                onChange={(e) => setNotesReqType(e.target.value as any)}
              />

              <Textarea
                label="Additional Context / Details"
                placeholder="e.g. Required for final year seminar or mid-term test"
                value={notesReqDetails}
                onChange={(e) => setNotesReqDetails(e.target.value)}
              />

              <Button type="submit" variant="primary" size="md" className="w-full">
                File Notes Request
              </Button>
            </form>
          </div>

          {notesRequests.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-serif text-base font-bold text-ink">
                Your Past Notes Requests
              </h4>
              <div className="space-y-2">
                {notesRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 bg-paper-raised border border-rule rounded-sm flex justify-between items-center text-xs font-mono shadow-paper"
                  >
                    <div>
                      <span className="font-serif text-sm font-semibold text-ink block">
                        {req.subject_topic}
                      </span>
                      <span className="text-ink-faint">
                        {req.course_branch} • {req.semester_year}
                      </span>
                    </div>
                    <Badge status={req.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Editorial Desk Header */}
      <div className="border-b border-rule pb-5">
        <span className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
          Student Study Desk • Roll No: {user.roll_number || '21CS1042'}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          {user.full_name}
        </h1>
        <p className="font-sans text-xs sm:text-sm text-ink-soft mt-1">
          {user.course_branch} • {user.year_semester} • {user.email}
        </p>

        {/* PRD Non-Negotiable Top Summary Line in Plain Words */}
        <div className="mt-4 p-3 bg-paper-sunk border border-rule rounded-xs flex items-center gap-2.5 text-xs sm:text-sm font-serif text-ink">
          <BookOpen className="w-4 h-4 text-accent shrink-0" />
          <span>{getSummarySentence()}</span>
        </div>
      </div>

      {/* Tabs Layout */}
      <Tabs
        tabs={tabs}
        defaultTab={currentTab}
        onTabChange={(tabId) => setSearchParams({ tab: tabId })}
      />
    </div>
  );
};
