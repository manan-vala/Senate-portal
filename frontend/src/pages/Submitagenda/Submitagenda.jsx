import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { getAuthHeaders, getCurrentUser } from '../../utils/auth';
import { validateAgendaDocument } from '../../utils/validateFile';
import { normalizeMeetingId } from '../../utils/meetingId';
import {
  canRoleSubmitToMeeting,
  getMeetingTypeLabel,
  getMeetingTypeDescription,
} from '../../utils/meetingType';

const BOARD_OPTIONS = [
  'Academic',
  'Hostel Affairs',
  'Sports',
  'Technical',
  'Infrastructure',
  'Cultural',
  'Finance',
  'Welfare',
  'Administrative',
  'Other',
];

const Submitagenda = ({ embedded = false, lockedMeetingId: lockedMeetingIdProp = '' }) => {
  const [searchParams] = useSearchParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [board, setBoard] = useState(BOARD_OPTIONS[0]);
  const [senate, setSenate] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [supportingFiles, setSupportingFiles] = useState([]);
  const [supportingDrag, setSupportingDrag] = useState(false);
  const [documentDrag, setDocumentDrag] = useState(false);
  const [meetingInfo, setMeetingInfo] = useState(null);
  const [meetingInfoError, setMeetingInfoError] = useState(null);
  const userEditedSenateRef = useRef(false);
  const meetingIdFromUrl = normalizeMeetingId(searchParams.get('meetingId'));
  const lockedMeetingId = normalizeMeetingId(lockedMeetingIdProp);
  const fixedMeetingId = meetingIdFromUrl || lockedMeetingId;
  const isMeetingIdLocked = Boolean(fixedMeetingId);
  const currentUser = getCurrentUser();

  const handleSenateChange = (value) => {
    userEditedSenateRef.current = true;
    setSenate(value);
    const normalized = normalizeMeetingId(value);
    if (normalized) {
      localStorage.setItem('pendingMeetingId', normalized);
    } else {
      localStorage.removeItem('pendingMeetingId');
    }
  };

  // Supporting files drag handlers
  const onSupportingDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setSupportingDrag(true);
    if (e.type === 'dragleave') setSupportingDrag(false);
  };
  const onSupportingDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSupportingDrag(false);
    const files = e.dataTransfer?.files;
    if (files && files.length) setSupportingFiles(Array.from(files));
  };

  // Main document drag handlers
  const onDocumentDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDocumentDrag(true);
    if (e.type === 'dragleave') setDocumentDrag(false);
  };
  const onDocumentDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDocumentDrag(false);
    const files = e.dataTransfer?.files;
    if (files && files.length) setDocumentFile(files[0]);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!description.trim() || !board || !senate.trim() || !documentFile) {
      setMessage({ type: 'error', text: 'Please fill all required fields and attach the agenda document.' });
      return;
    }

    if (cannotSubmitToMeeting) {
      setMessage({
        type: 'error',
        text: `You cannot submit to this ${getMeetingTypeLabel(meetingInfo.meetingType)} meeting. ${getMeetingTypeDescription(meetingInfo.meetingType)}.`,
      });
      return;
    }

    const fileError = await validateAgendaDocument(documentFile);
    if (fileError) {
      setMessage({ type: 'error', text: fileError });
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('description', description);
      form.append('boardOrConstituency', board);
      form.append('senate', senate);
      if (documentFile) form.append('document', documentFile);
      if (supportingFiles && supportingFiles.length) {
        supportingFiles.forEach((f) => form.append('supporting', f));
      }

      const apiConfig = {
        headers: getAuthHeaders(),
      };

      // Use axios for multipart upload (browser will set Content-Type boundary)
      const res = await axios.post('/api/agendas', form, apiConfig);

      setMessage({ type: 'success', text: res.data?.message || 'Agenda submitted successfully.' });
      setTitle('');
      setDescription('');
      setBoard(BOARD_OPTIONS[0]);
      userEditedSenateRef.current = false;
      setSenate('');
      localStorage.removeItem('pendingMeetingId');
      setDocumentFile(null);
      setSupportingFiles([]);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message || 'Failed to submit agenda';
      setMessage({ type: 'error', text: msg });
    } finally {
      setLoading(false);
    }
  };

  // Prefill from URL or VP locked meeting (read-only), else stored pending id (editable)
  useEffect(() => {
    if (fixedMeetingId) {
      localStorage.setItem('pendingMeetingId', fixedMeetingId);
      setSenate(fixedMeetingId);
      return;
    }

    if (userEditedSenateRef.current) return;

    const pending = normalizeMeetingId(localStorage.getItem('pendingMeetingId'));
    if (pending) setSenate(pending);
  }, [fixedMeetingId]);

  useEffect(() => {
    const meetingId = normalizeMeetingId(senate);
    if (!meetingId) {
      setMeetingInfo(null);
      setMeetingInfoError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await axios.get(`/api/senate-meetings/${meetingId}`, {
          headers: getAuthHeaders(),
        });
        if (!cancelled) {
          setMeetingInfo(res.data);
          setMeetingInfoError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setMeetingInfo(null);
          setMeetingInfoError(
            err.response?.data?.message || 'Could not load meeting details.',
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [senate]);

  const cannotSubmitToMeeting =
    meetingInfo &&
    currentUser?.role &&
    !canRoleSubmitToMeeting(currentUser.role, meetingInfo.meetingType);

  const outerClass = embedded
    ? 'vp-submit-agenda-wrap w-full'
    : 'min-h-screen bg-linear-to-br from-slate-50 via-white to-blue-50 px-4 py-10 sm:px-6 lg:px-8';

  return (
    <div className={outerClass}>
      <form
        className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-6 shadow-[0_6px_30px_rgba(16,24,40,0.06)] ring-1 ring-slate-200 sm:p-8"
        onSubmit={submit}
      >
        <h2 className="mb-6 text-2xl font-bold tracking-tight text-blue-700 sm:text-3xl">
          Submit Agenda
        </h2>

        {message && (
          <div
            className={`mb-4 rounded-lg px-4 py-3 text-sm font-medium ${
              message.type === 'error'
                ? 'bg-red-100 text-red-800 ring-1 ring-red-200'
                : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
            }`}
          >
            {message.text}
          </div>
        )}

        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>Title (optional)</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short descriptive title (optional)"
          />
        </label>

        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>Description</span>
          <textarea
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Full description"
            rows={6}
          />
        </label>

        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>Board / Constituency</span>
          <select
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            value={board}
            onChange={(e) => setBoard(e.target.value)}
          >
            {BOARD_OPTIONS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>

        <div className="mb-2 mt-4 block text-sm font-semibold text-slate-900">
          Agenda Documents (PDF / DOC / DOCX)
        </div>
        <label
          className={`relative mt-2 block overflow-hidden rounded-xl border-2 border-dashed p-3 transition ${
            documentDrag ? 'border-blue-400 bg-slate-50' : 'border-slate-300 bg-white'
          }`}
          onDragEnter={onDocumentDrag}
          onDragOver={onDocumentDrag}
          onDragLeave={onDocumentDrag}
          onDrop={onDocumentDrop}
        >
          <div className="flex items-center gap-3 text-slate-700">
            <svg className="h-7 w-7 shrink-0 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h10a4 4 0 100-8 5 5 0 10-9.9 1" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 13l-4-4-4 4" />
            </svg>
            <div className="text-sm text-slate-700">
              Drop files to attach, or <span className="cursor-pointer text-blue-700 underline decoration-blue-300 underline-offset-4">browse</span>
            </div>
          </div>
          <input
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="file"
            accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => setDocumentFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
          />
          {documentFile && <div className="mt-2 text-sm text-slate-600">Selected: {documentFile.name}</div>}
        </label>

        <div className="mb-2 mt-4 block text-sm font-semibold text-slate-900">
          Supporting Files (optional)
        </div>
        <label
          className={`relative mt-2 block overflow-hidden rounded-xl border-2 border-dashed p-3 transition ${
            supportingDrag ? 'border-blue-400 bg-slate-50' : 'border-slate-300 bg-white'
          }`}
          onDragEnter={onSupportingDrag}
          onDragOver={onSupportingDrag}
          onDragLeave={onSupportingDrag}
          onDrop={onSupportingDrop}
        >
          <div className="flex items-center gap-3 text-slate-700">
            <svg className="h-7 w-7 shrink-0 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h10a4 4 0 100-8 5 5 0 10-9.9 1" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 13l-4-4-4 4" />
            </svg>
            <div className="text-sm text-slate-700">
              Drop files to attach, or <span className="cursor-pointer text-blue-700 underline decoration-blue-300 underline-offset-4">browse</span>
            </div>
          </div>
          <input
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="file"
            accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            multiple
            onChange={(e) => setSupportingFiles(e.target.files ? Array.from(e.target.files) : [])}
          />
          {supportingFiles && supportingFiles.length > 0 && (
            <div className="mt-2 text-sm text-slate-600">{supportingFiles.map((f) => f.name).join(', ')}</div>
          )}
        </label>

        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>Senate Meeting ID</span>
          <input
            className={`mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition placeholder:text-slate-400 ${
              isMeetingIdLocked
                ? 'cursor-not-allowed bg-slate-50 text-slate-500'
                : 'text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
            }`}
            value={senate}
            onChange={(e) => handleSenateChange(e.target.value)}
            placeholder="Meeting ID (e.g. 64a7f3e2b9c4d5f6a7b8c9d0)"
            readOnly={isMeetingIdLocked}
            title={
              isMeetingIdLocked
                ? 'Senate Meeting ID is fixed for this meeting submission'
                : undefined
            }
            required
          />
          {isMeetingIdLocked && (
            <p className="mt-1 text-xs text-slate-400">
              This submission is for a specific meeting — the meeting ID cannot be changed.
            </p>
          )}
          {meetingInfo && (
            <p className="mt-2 text-xs font-medium text-blue-700">
              Meeting type: {getMeetingTypeLabel(meetingInfo.meetingType)} —{' '}
              {getMeetingTypeDescription(meetingInfo.meetingType)}
            </p>
          )}
          {meetingInfoError && (
            <p className="mt-2 text-xs font-medium text-red-600">{meetingInfoError}</p>
          )}
          {cannotSubmitToMeeting && (
            <p className="mt-2 text-xs font-medium text-red-600">
              Your role cannot submit agendas for this meeting type.
            </p>
          )}
        </label>

        <button
          type="submit"
          className="mt-2 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-65"
          disabled={loading || cannotSubmitToMeeting}
        >
          {loading ? 'Submitting…' : 'Submit'}
        </button>
      </form>
    </div>
  );
};

export default Submitagenda;
