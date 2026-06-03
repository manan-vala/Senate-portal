import React from 'react';
import {
  BookOpen,
  Download,
  Loader2,
  Inbox,
  AlertCircle,
  Calendar,
  FileText,
} from 'lucide-react';
import { resolveUploadUrl } from '../../utils/uploads';

const formatDate = (dateString) => {
  if (!dateString) return 'TBD';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getMeetingLabel = (minutes) => {
  const meeting = minutes.senate;
  if (!meeting) return 'Senate Meeting Minutes';
  const num = meeting.meetingNumber ? `Meeting ${meeting.meetingNumber}` : '';
  return [meeting.title, num].filter(Boolean).join(' · ');
};

const getDownloadUrl = (minutes) =>
  resolveUploadUrl(minutes.pdfUrl || minutes.docUrl);

const StatePanel = ({ children, className = '' }) => (
  <div
    className={`flex flex-col items-center justify-center gap-2.5 px-6 py-10 text-center text-slate-500 ${className}`}
  >
    {children}
  </div>
);

export default function MinutesDropdown({
  isOpen,
  minutes,
  loading,
  error,
  onRetry,
}) {
  if (!isOpen) return null;

  const publishedList = minutes.filter((m) => m.isPublished && (m.pdfUrl || m.docUrl));

  return (
    <div
      className="absolute top-[calc(100%+14px)] right-0 z-[200] flex w-[min(420px,calc(100vw-32px))] origin-top-right flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-slate-800 shadow-[0_24px_48px_-12px_rgba(3,15,38,0.28),0_8px_20px_-8px_rgba(3,15,38,0.12)] transition-all duration-200 ease-out max-[1200px]:left-[30px] max-[1200px]:right-auto max-[1200px]:w-[calc(100%-60px)] max-[480px]:left-[15px] max-[480px]:w-[calc(100%-30px)]"
      role="dialog"
      aria-label="Meeting minutes"
    >
      <div className="pointer-events-none absolute -top-[6px] right-7 h-3 w-3 rotate-45 border-l border-t border-slate-200/80 bg-[#030F26] max-[1200px]:left-[30px] max-[1200px]:right-auto max-[480px]:left-6" />

      <header className="flex items-center justify-between gap-3 bg-gradient-to-br from-[#030F26] to-[#0f2744] px-[18px] py-4 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <BookOpen size={18} />
          </div>
          <div>
            <h3 className="m-0 text-[1.05rem] font-bold tracking-tight">Senate Minutes</h3>
            <p className="mt-0.5 text-[0.78rem] text-slate-300">
              {publishedList.length > 0
                ? `${publishedList.length} published document${publishedList.length === 1 ? '' : 's'}`
                : 'Published MoM archive'}
            </p>
          </div>
        </div>
        {publishedList.length > 0 && (
          <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 px-2 text-xs font-bold">
            {publishedList.length > 99 ? '99+' : publishedList.length}
          </span>
        )}
      </header>

      <div className="max-h-[min(420px,55vh)] overflow-y-auto bg-slate-100 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300">
        {loading ? (
          <StatePanel>
            <Loader2 size={28} className="animate-spin text-blue-600" />
            <p className="text-sm">Loading minutes…</p>
          </StatePanel>
        ) : error ? (
          <StatePanel>
            <AlertCircle size={32} className="text-red-500" />
            <p className="max-w-[260px] text-sm leading-relaxed">{error}</p>
            <button
              type="button"
              className="mt-1 rounded-lg bg-[#030F26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f2744]"
              onClick={onRetry}
            >
              Try again
            </button>
          </StatePanel>
        ) : publishedList.length > 0 ? (
          <div className="flex flex-col gap-2.5 p-3">
            {publishedList.map((item) => {
              const downloadUrl = getDownloadUrl(item);
              const fileLabel = item.pdfUrl ? 'PDF' : 'Document';
              return (
                <article
                  key={item._id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 transition-all hover:border-slate-300 hover:shadow-md"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
                        <FileText size={16} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="m-0 text-sm font-bold leading-snug text-slate-900">
                          {getMeetingLabel(item)}
                        </h4>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <Calendar size={12} />
                          Published {formatDate(item.publishedAt || item.updatedAt)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-emerald-800">
                      {fileLabel}
                    </span>
                  </div>
                  {downloadUrl && (
                    <a
                      href={downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#030F26] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0f2744]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Download size={14} />
                      Download Minutes
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <StatePanel>
            <div className="mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-slate-500">
              <Inbox size={32} />
            </div>
            <h4 className="m-0 text-base font-bold text-slate-900">No minutes yet</h4>
            <p className="m-0 max-w-[260px] text-sm leading-relaxed">
              Published senate meeting minutes will appear here for download.
            </p>
          </StatePanel>
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white px-4 py-3">
        <p className="m-0 text-center text-xs text-slate-500">
          Minutes are published by the Vice President after each senate meeting.
        </p>
      </footer>
    </div>
  );
}
