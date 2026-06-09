import React, { useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Edit3, Trash2 } from 'lucide-react';
import useMinutes from '../../hooks/useMinutes';
import { validateAgendaDocument } from '../../utils/validateFile';
import { resolveUploadUrl } from '../../utils/uploads';

export default function VPUploadMinutes() {
  const { meetings, meetingsLoading, formatDate } = useOutletContext();
  const {
    minutes,
    loading: minutesLoading,
    uploading,
    replacingId,
    deletingId,
    error,
    uploadMinutesFile,
    replaceMinutesFile,
    deleteMinutesFile,
    refetch,
  } = useMinutes();

  const replaceInputRef = useRef(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [file, setFile] = useState(null);
  const [localError, setLocalError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [replacingMinutesId, setReplacingMinutesId] = useState(null);
  const [suppressExistingMinutesBanner, setSuppressExistingMinutesBanner] = useState(false);

  const sortedMeetings = useMemo(
    () =>
      [...(meetings || [])].sort(
        (a, b) => new Date(b.meetingDate || 0) - new Date(a.meetingDate || 0),
      ),
    [meetings],
  );

  const minutesWithFiles = useMemo(
    () => minutes.filter((m) => m.pdfUrl || m.docUrl),
    [minutes],
  );

  const publishedByMeeting = useMemo(() => {
    const map = new Map();
    minutesWithFiles.forEach((m) => {
      const id = m.senate?._id || m.senate;
      if (id) map.set(String(id), m);
    });
    return map;
  }, [minutesWithFiles]);

  const selectedMinutesRecord = useMemo(() => {
    if (!selectedMeetingId) return null;
    return (
      minutesWithFiles.find(
        (m) => String(m.senate?._id || m.senate) === String(selectedMeetingId),
      ) || null
    );
  }, [minutesWithFiles, selectedMeetingId]);

  const handleFileChange = (e) => {
    setFile(e.target.files?.[0] || null);
    setLocalError(null);
    setSuccessMessage('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage('');

    if (!selectedMeetingId) {
      setLocalError('Please select a senate meeting.');
      return;
    }
    if (!file) {
      setLocalError('Please choose a PDF, DOC, or DOCX file.');
      return;
    }

    const validationError = await validateAgendaDocument(file);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    try {
      await uploadMinutesFile(selectedMeetingId, file);
      setSuccessMessage('Minutes uploaded and published. They are now visible on the Minutes page.');
      setSuppressExistingMinutesBanner(true);
      setFile(null);
      e.currentTarget.reset();
      await refetch();
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const handleReplaceClick = (minutesId) => {
    setReplacingMinutesId(minutesId);
    setLocalError(null);
    setSuccessMessage('');
    replaceInputRef.current?.click();
  };

  const handleReplaceFileSelected = async (e) => {
    const nextFile = e.target.files?.[0];
    e.target.value = '';
    if (!nextFile || !replacingMinutesId) return;

    setLocalError(null);
    setSuccessMessage('');

    const validationError = await validateAgendaDocument(nextFile);
    if (validationError) {
      setLocalError(validationError);
      setReplacingMinutesId(null);
      return;
    }

    try {
      await replaceMinutesFile(replacingMinutesId, nextFile);
      setSuccessMessage('Minutes file updated successfully.');
      await refetch();
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setReplacingMinutesId(null);
    }
  };

  const handleDelete = async (minutesRecord) => {
    const meeting = minutesRecord.senate;
    const label = meeting?.title || 'this meeting';
    if (
      !window.confirm(
        `Remove the uploaded minutes file for "${label}"? It will no longer appear on the public Minutes page.`,
      )
    ) {
      return;
    }

    setLocalError(null);
    setSuccessMessage('');

    try {
      await deleteMinutesFile(minutesRecord._id);
      setSuccessMessage('Minutes file removed from the public archive.');
      await refetch();
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const renderFileActions = (minutesRecord) => {
    if (!minutesRecord) return null;

    const url = resolveUploadUrl(minutesRecord.pdfUrl || minutesRecord.docUrl);
    const isReplacing = replacingId === minutesRecord._id;
    const isDeleting = deletingId === minutesRecord._id;
    const busy = isReplacing || isDeleting || uploading;

    return (
      <div className="vp-agenda-actions">
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="vp-btn vp-btn-primary vp-agenda-action-primary"
          >
            Download
          </a>
        )}
        <button
          type="button"
          className="vp-agenda-action-btn vp-agenda-action-btn--edit"
          disabled={busy}
          onClick={() => handleReplaceClick(minutesRecord._id)}
        >
          {isReplacing ? <Loader2 size={13} className="animate-spin" /> : <Edit3 size={13} />}
          Edit
        </button>
        <button
          type="button"
          className="vp-agenda-action-btn vp-agenda-action-btn--delete"
          disabled={busy}
          onClick={() => handleDelete(minutesRecord)}
        >
          {isDeleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
          Delete
        </button>
      </div>
    );
  };

  return (
    <>
      <input
        ref={replaceInputRef}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        style={{ display: 'none' }}
        onChange={handleReplaceFileSelected}
      />

      <div className="vp-hero-card" style={{ marginBottom: '24px', width: '100%' }}>
        <h1
          className="vp-hero-title"
          style={{
            fontSize: '1.75rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <Upload size={28} style={{ color: 'var(--primary-blue)' }} />
          Upload Senate Meet
        </h1>
        <p
          className="vp-hero-subtitle"
          style={{ fontSize: '0.92rem', color: 'var(--text-muted)', marginTop: '6px' }}
        >
          Upload meeting minutes (MoM) as PDF or Word. Published files appear on the Minutes page in the navbar.
        </p>
      </div>

      <div className="vp-table-card" style={{ padding: '24px', maxWidth: '720px' }}>
        <form onSubmit={handleUpload}>
          <div style={{ marginBottom: '20px' }}>
            <label
              htmlFor="meeting-select"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Senate Meeting
            </label>
            <select
              id="meeting-select"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              value={selectedMeetingId}
              onChange={(e) => {
                setSelectedMeetingId(e.target.value);
                setLocalError(null);
                setSuccessMessage('');
                setSuppressExistingMinutesBanner(false);
              }}
              disabled={meetingsLoading || uploading}
            >
              <option value="">Select a meeting…</option>
              {sortedMeetings.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.title}
                  {m.meetingNumber ? ` (Meeting ${m.meetingNumber})` : ''}
                  {m.meetingDate ? ` — ${formatDate(m.meetingDate)}` : ''}
                  {publishedByMeeting.has(String(m._id)) ? ' · MoM uploaded' : ''}
                </option>
              ))}
            </select>
          </div>

          {selectedMinutesRecord && !suppressExistingMinutesBanner && (
            <div
              style={{
                marginBottom: '20px',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid #bfdbfe',
                background: '#eff6ff',
              }}
            >
              <p
                style={{
                  margin: '0 0 12px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#1e3a8a',
                }}
              >
                This meeting already has uploaded minutes. You can edit or delete them below.
              </p>
              {renderFileActions(selectedMinutesRecord)}
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <label
              htmlFor="minutes-file-input"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Minutes Document
            </label>
            <input
              id="minutes-file-input"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
              onChange={handleFileChange}
              disabled={uploading}
            />
            <p className="mt-2 text-xs text-slate-500">PDF, DOC, or DOCX · Max 10 MB</p>
          </div>

          {(localError || error) && (
            <div
              className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              role="alert"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{localError || error}</span>
            </div>
          )}

          {successMessage && (
            <div
              className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
              role="status"
            >
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          <button
            type="submit"
            className="vp-btn vp-btn-primary inline-flex items-center gap-2"
            disabled={uploading || meetingsLoading}
            style={{ height: '42px' }}
          >
            {uploading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <Upload size={18} />
                Upload & Publish Minutes
              </>
            )}
          </button>
        </form>
      </div>

      <div className="vp-table-card" style={{ marginTop: '24px' }}>
        <div className="vp-table-card-header">
          <h3 className="vp-table-card-title">Published Minutes Archive</h3>
        </div>
        {minutesLoading ? (
          <div className="vp-loading-state">
            <div className="vp-spinner" />
            <p>Loading published minutes…</p>
          </div>
        ) : minutesWithFiles.length === 0 ? (
          <div className="vp-empty-state">
            <FileText size={40} className="vp-empty-state-icon" />
            <h3>No uploads yet</h3>
            <p>Uploaded minutes will be listed here and on the public Minutes page.</p>
          </div>
        ) : (
          <div className="vp-table-container">
            <table className="vp-table">
              <thead>
                <tr>
                  <th>Meeting</th>
                  <th>Published</th>
                  <th>Status</th>
                  <th className="vp-table-actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {minutesWithFiles.map((m) => {
                  const meeting = m.senate;

                  return (
                    <tr key={m._id}>
                      <td>
                        {meeting?.title || 'Senate Meeting'}
                        {meeting?.meetingNumber ? ` (#${meeting.meetingNumber})` : ''}
                      </td>
                      <td>{formatDate(m.publishedAt || m.updatedAt)}</td>
                      <td>
                        <span
                          className={`vp-status-badge ${m.isPublished ? 'accepted' : 'under_review'}`}
                        >
                          {m.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="vp-table-actions-col">{renderFileActions(m)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
