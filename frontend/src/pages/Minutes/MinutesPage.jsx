import React, { useEffect, useMemo, useRef, useState } from 'react';
import { renderAsync } from 'docx-preview';
import {
  BookOpen,
  Calendar,
  Download,
  FileText,
  Loader2,
  AlertCircle,
  Inbox,
} from 'lucide-react';
import useMinutes from '../../hooks/useMinutes';
import {
  resolveUploadUrl,
  getOfficeEmbedUrl,
  getMinutesFileKind,
  getMinutesFileLabel,
} from '../../utils/uploads';

const formatDate = (dateString) => {
  if (!dateString) return 'TBD';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getMeetingLabel = (minutes) => {
  const meeting = minutes.senate;
  if (!meeting) return 'Senate Meeting Minutes';
  const num = meeting.meetingNumber ? `Meeting ${meeting.meetingNumber}` : '';
  return [meeting.title, num].filter(Boolean).join(' · ');
};

function MinutesDocumentViewer({ selected }) {
  const docxContainerRef = useRef(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);

  const fileInfo = useMemo(() => getMinutesFileKind(selected), [selected]);
  const fileUrl = fileInfo ? resolveUploadUrl(fileInfo.path) : '';
  const officeEmbedUrl = fileInfo && fileInfo.kind !== 'pdf'
    ? getOfficeEmbedUrl(fileInfo.path)
    : '';

  useEffect(() => {
    if (!fileInfo || fileInfo.kind !== 'docx' || !fileUrl) {
      setPreviewError(null);
      setPreviewLoading(false);
      return undefined;
    }

    let cancelled = false;
    const container = docxContainerRef.current;

    const loadDocx = async () => {
      setPreviewLoading(true);
      setPreviewError(null);
      try {
        const response = await fetch(fileUrl);
        if (!response.ok) {
          throw new Error('Could not load the document file.');
        }
        const blob = await response.blob();
        if (cancelled || !docxContainerRef.current) return;

        docxContainerRef.current.innerHTML = '';
        await renderAsync(blob, docxContainerRef.current, null, {
          className: 'docx-preview-page',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
        });
      } catch (err) {
        if (!cancelled) {
          setPreviewError(err.message || 'Failed to preview this document.');
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    };

    loadDocx();

    return () => {
      cancelled = true;
      if (container) container.innerHTML = '';
    };
  }, [fileInfo, fileUrl]);

  if (!fileInfo || !fileUrl) return null;

  if (fileInfo.kind === 'pdf') {
    return (
      <iframe
        src={fileUrl}
        title={getMeetingLabel(selected)}
        className="h-full min-h-[min(60vh,640px)] w-full flex-1 rounded-lg border border-slate-200 bg-white"
      />
    );
  }

  if (fileInfo.kind === 'docx') {
    return (
      <div className="relative h-full min-h-[min(60vh,640px)] w-full flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {previewLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white/90 text-slate-500">
            <Loader2 size={28} className="animate-spin text-blue-600" />
            <p className="text-sm">Loading document…</p>
          </div>
        )}
        {previewError && officeEmbedUrl ? (
          <iframe
            src={officeEmbedUrl}
            title={getMeetingLabel(selected)}
            className="h-full min-h-[min(60vh,640px)] w-full rounded-lg border border-slate-200 bg-white"
          />
        ) : previewError ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
            <AlertCircle size={32} className="text-amber-500" />
            <p className="max-w-sm text-sm text-slate-600">{previewError}</p>
          </div>
        ) : (
          <div
            ref={docxContainerRef}
            className="h-full min-h-[min(60vh,640px)] overflow-auto bg-white p-4 sm:p-6"
          />
        )}
      </div>
    );
  }

  return (
    <iframe
      src={officeEmbedUrl}
      title={getMeetingLabel(selected)}
      className="h-full min-h-[min(60vh,640px)] w-full flex-1 rounded-lg border border-slate-200 bg-white"
    />
  );
}

export default function MinutesPage() {
  const { publishedWithFiles, loading, error, refetch } = useMinutes();
  const [selectedId, setSelectedId] = useState(null);

  const selected = useMemo(() => {
    if (!publishedWithFiles.length) return null;
    return (
      publishedWithFiles.find((m) => m._id === selectedId) || publishedWithFiles[0]
    );
  }, [publishedWithFiles, selectedId]);

  useEffect(() => {
    if (publishedWithFiles.length && !selectedId) {
      setSelectedId(publishedWithFiles[0]._id);
    }
  }, [publishedWithFiles, selectedId]);

  const fileInfo = useMemo(() => getMinutesFileKind(selected), [selected]);
  const fileUrl = fileInfo ? resolveUploadUrl(fileInfo.path) : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#030F26] text-white shadow-md">
            <BookOpen size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Senate Meeting Minutes
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              View and download published minutes of meeting (MoM) documents
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-24 text-slate-500 shadow-sm ring-1 ring-slate-200">
            <Loader2 size={32} className="animate-spin text-blue-600" />
            <p className="text-sm font-medium">Loading minutes…</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-24 text-red-600 shadow-sm ring-1 ring-slate-200">
            <AlertCircle size={36} />
            <p className="max-w-md text-center text-sm">{error}</p>
            <button
              type="button"
              onClick={refetch}
              className="mt-2 rounded-lg bg-[#030F26] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f2744]"
            >
              Try again
            </button>
          </div>
        ) : publishedWithFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-24 text-slate-500 shadow-sm ring-1 ring-slate-200">
            <Inbox size={40} className="text-slate-300" />
            <h2 className="text-lg font-bold text-slate-800">No minutes published yet</h2>
            <p className="max-w-md text-center text-sm">
              Published senate meeting minutes will appear here once uploaded by the Vice President.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <aside className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
              <div className="border-b border-slate-100 px-4 py-3">
                <h2 className="text-sm font-bold text-slate-800">Published archive</h2>
                <p className="text-xs text-slate-500">{publishedWithFiles.length} document(s)</p>
              </div>
              <ul className="max-h-[min(70vh,640px)] overflow-y-auto p-2">
                {publishedWithFiles.map((item) => {
                  const isActive = selected?._id === item._id;
                  return (
                    <li key={item._id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(item._id)}
                        className={`mb-1 w-full rounded-xl border px-3 py-3 text-left transition ${
                          isActive
                            ? 'border-blue-200 bg-blue-50 shadow-sm'
                            : 'border-transparent bg-white hover:border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                            <FileText size={15} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold leading-snug text-slate-900">
                              {getMeetingLabel(item)}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                              <Calendar size={11} />
                              {formatDate(item.publishedAt || item.updatedAt)}
                            </p>
                            <span className="mt-1 inline-block text-[0.65rem] font-bold uppercase tracking-wide text-emerald-700">
                              {getMinutesFileLabel(item)}
                            </span>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            <section className="flex min-h-[min(70vh,720px)] flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
              {selected && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        {getMeetingLabel(selected)}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Published {formatDate(selected.publishedAt || selected.updatedAt)}
                        {fileInfo ? ` · ${getMinutesFileLabel(selected)}` : ''}
                      </p>
                    </div>
                    {fileUrl && (
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#030F26] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0f2744]"
                      >
                        <Download size={14} />
                        Download
                      </a>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col bg-slate-100 p-3 sm:p-4">
                    <MinutesDocumentViewer selected={selected} />
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Minutes are published by the Vice President after each senate meeting.
        </p>
      </div>
    </div>
  );
}
