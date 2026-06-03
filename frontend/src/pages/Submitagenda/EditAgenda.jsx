import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, FileText, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { getAuthHeaders } from '../../utils/auth';
import { resolveUploadUrl } from '../../utils/uploads';
import { validateAgendaDocument } from '../../utils/validateFile';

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

const EditAgenda = ({ embedded = false, returnPath = '/dashboard' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const backPath = returnPath;

  // ---- Form state ----
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [board, setBoard] = useState(BOARD_OPTIONS[0]);
  const [senate, setSenate] = useState('');

  // ---- File state ----
  const [documentFile, setDocumentFile] = useState(null);
  const [supportingFiles, setSupportingFiles] = useState([]);
  const [documentDrag, setDocumentDrag] = useState(false);
  const [supportingDrag, setSupportingDrag] = useState(false);

  // ---- Existing file names (from backend) ----
  const [existingDocument, setExistingDocument] = useState(null);
  const [existingSupportingFiles, setExistingSupportingFiles] = useState([]);

  // ---- UI state ----
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // ---- Fetch existing agenda ----
  useEffect(() => {
    if (!id) return;

    const fetchAgenda = async () => {
      setFetchLoading(true);
      setFetchError(null);
      try {
        const res = await axios.get(`/api/agendas/${id}`, {
          headers: getAuthHeaders(),
        });
        const agenda = res.data;

        setTitle(agenda.title || '');
        setDescription(agenda.description || '');
        setBoard(agenda.boardOrConstituency || BOARD_OPTIONS[0]);
        setSenate(typeof agenda.senate === 'object' ? agenda.senate._id : agenda.senate || '');

        // Store existing file paths for display
        if (agenda.mainDocument) setExistingDocument(agenda.mainDocument);
        if (agenda.supportingFiles && agenda.supportingFiles.length > 0) {
          setExistingSupportingFiles(agenda.supportingFiles);
        }
      } catch (err) {
        setFetchError(
          err.response?.data?.message || err.message || 'Failed to load agenda details.'
        );
      } finally {
        setFetchLoading(false);
      }
    };

    fetchAgenda();
  }, [id]);

  // ---- Drag handlers: main document ----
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

  // ---- Drag handlers: supporting files ----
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

  // ---- Submit handler (PATCH) ----
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (!description.trim() || !board) {
      setMessage({ type: 'error', text: 'Description and Board are required.' });
      return;
    }

    if (documentFile) {
      const fileError = await validateAgendaDocument(documentFile);
      if (fileError) {
        setMessage({ type: 'error', text: fileError });
        return;
      }
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('description', description);
      form.append('boardOrConstituency', board);

      if (documentFile) form.append('document', documentFile);
      if (supportingFiles && supportingFiles.length) {
        supportingFiles.forEach((f) => form.append('supporting', f));
      }

      const headers = getAuthHeaders();

      await axios.patch(`/api/agendas/${id}`, form, { headers });

      setMessage({ type: 'success', text: 'Agenda updated successfully!' });
      // Navigate back to dashboard after a short delay
      setTimeout(() => navigate(backPath), 1500);
    } catch (err) {
      const msg =
        err.response?.data?.message || err.response?.data || err.message || 'Failed to update agenda.';
      setMessage({ type: 'error', text: msg });
    } finally {
      setLoading(false);
    }
  };

  // ---- Extract a readable filename from a server path ----
  const getFileName = (filePath) => {
    if (!filePath) return '';
    return filePath.split('/').pop();
  };

  // ---- Loading state ----
  const outerClass = embedded
    ? 'vp-submit-agenda-wrap w-full'
    : 'min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10 sm:px-6 lg:px-8';

  if (fetchLoading) {
    return (
      <div
        className={
          embedded
            ? 'vp-submit-agenda-wrap flex w-full items-center justify-center py-16'
            : 'flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50'
        }
      >
        <div className="flex flex-col items-center gap-4 text-slate-400">
          <Loader2 size={40} className="animate-spin text-blue-500" />
          <p className="text-sm">Loading agenda details…</p>
        </div>
      </div>
    );
  }

  // ---- Fetch error state ----
  if (fetchError) {
    return (
      <div
        className={
          embedded
            ? 'vp-submit-agenda-wrap flex w-full items-center justify-center px-4 py-10'
            : 'flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4'
        }
      >
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <AlertCircle size={48} className="text-red-400" />
          <h2 className="text-lg font-bold text-slate-800">Failed to Load Agenda</h2>
          <p className="text-sm text-slate-500">{fetchError}</p>
          <button
            onClick={() => navigate(backPath)}
            className="mt-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  // ---- Main Form ----
  return (
    <div className={outerClass}>
      {!embedded && (
        <div className="mx-auto mb-6 w-full max-w-3xl">
          <button
            type="button"
            onClick={() => navigate(backPath)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </div>
      )}

      <form
        className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-6 shadow-[0_6px_30px_rgba(16,24,40,0.07)] ring-1 ring-slate-200 sm:p-8"
        onSubmit={handleSubmit}
      >
        {/* Header */}
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow">
            <FileText size={20} />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-blue-700 sm:text-3xl">
              Edit Agenda
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Update the details of your submitted agenda.
            </p>
          </div>
        </div>

        {/* Feedback Banner */}
        {message && (
          <div
            className={`mb-5 flex items-start gap-2 rounded-lg px-4 py-3 text-sm font-medium ${
              message.type === 'error'
                ? 'bg-red-50 text-red-800 ring-1 ring-red-200'
                : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
            }`}
          >
            {message.type === 'error' ? (
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
            )}
            {message.text}
          </div>
        )}

        {/* ---- Title ---- */}
        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>Title (optional)</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short descriptive title (optional)"
          />
        </label>

        {/* ---- Description ---- */}
        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>
            Description <span className="text-red-500">*</span>
          </span>
          <textarea
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Full description of the agenda"
            rows={6}
          />
        </label>

        {/* ---- Board ---- */}
        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>
            Board / Constituency <span className="text-red-500">*</span>
          </span>
          <select
            className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            value={board}
            onChange={(e) => setBoard(e.target.value)}
          >
            {BOARD_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>

        {/* ---- Senate Meeting ID (read-only) ---- */}
        <label className="mb-4 block text-sm font-semibold text-slate-900">
          <span>Senate Meeting ID</span>
          <input
            className="mt-2 w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 outline-none"
            value={senate}
            readOnly
            title="Senate Meeting ID cannot be changed after submission"
          />
          <p className="mt-1 text-xs text-slate-400">The meeting ID cannot be changed after submission.</p>
        </label>

        {/* ---- Main Document ---- */}
        <div className="mb-2 mt-4 block text-sm font-semibold text-slate-900">
          Agenda Document (PDF / DOC / DOCX)
        </div>

        {/* Existing document notice */}
        {existingDocument && !documentFile && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200">
            <FileText size={14} className="text-blue-500" />
            <span>
              Current file:{' '}
              <a
                href={resolveUploadUrl(existingDocument)}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-blue-600 underline underline-offset-2"
              >
                {getFileName(existingDocument)}
              </a>
            </span>
            <span className="ml-auto text-slate-400">(upload a new file to replace)</span>
          </div>
        )}

        <label
          className={`relative mt-2 block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed p-4 transition ${
            documentDrag ? 'border-blue-400 bg-blue-50' : 'border-slate-300 bg-white hover:border-blue-300'
          }`}
          onDragEnter={onDocumentDrag}
          onDragOver={onDocumentDrag}
          onDragLeave={onDocumentDrag}
          onDrop={onDocumentDrop}
        >
          <div className="flex items-center gap-3 text-slate-600">
            <svg
              className="h-7 w-7 shrink-0 text-slate-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h10a4 4 0 100-8 5 5 0 10-9.9 1" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 13l-4-4-4 4" />
            </svg>
            <div className="text-sm text-slate-700">
              Drop a file to replace, or{' '}
              <span className="cursor-pointer text-blue-700 underline decoration-blue-300 underline-offset-4">
                browse
              </span>
            </div>
          </div>
          <input
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="file"
            accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
          />
          {documentFile && (
            <div className="mt-2 flex items-center gap-1.5 text-sm text-emerald-700">
              <CheckCircle2 size={14} />
              <span>{documentFile.name}</span>
            </div>
          )}
        </label>

        {/* ---- Supporting Files ---- */}
        <div className="mb-2 mt-5 block text-sm font-semibold text-slate-900">
          Supporting Files (optional)
        </div>

        {/* Existing supporting files */}
        {existingSupportingFiles.length > 0 && (
          <div className="mb-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200">
            <p className="mb-1 font-medium text-slate-500">Existing supporting files:</p>
            <ul className="space-y-0.5">
              {existingSupportingFiles.map((f, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <FileText size={12} className="text-blue-400" />
                  <a
                    href={f}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline underline-offset-2"
                  >
                    {getFileName(f)}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-slate-400">(upload new files to replace all supporting files)</p>
          </div>
        )}

        <label
          className={`relative mt-2 block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed p-4 transition ${
            supportingDrag ? 'border-blue-400 bg-blue-50' : 'border-slate-300 bg-white hover:border-blue-300'
          }`}
          onDragEnter={onSupportingDrag}
          onDragOver={onSupportingDrag}
          onDragLeave={onSupportingDrag}
          onDrop={onSupportingDrop}
        >
          <div className="flex items-center gap-3 text-slate-600">
            <svg
              className="h-7 w-7 shrink-0 text-slate-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              aria-hidden
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h10a4 4 0 100-8 5 5 0 10-9.9 1" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 13l-4-4-4 4" />
            </svg>
            <div className="text-sm text-slate-700">
              Drop files to attach, or{' '}
              <span className="cursor-pointer text-blue-700 underline decoration-blue-300 underline-offset-4">
                browse
              </span>
            </div>
          </div>
          <input
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="file"
            accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            multiple
            onChange={(e) => setSupportingFiles(e.target.files ? Array.from(e.target.files) : [])}
          />
          {supportingFiles.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {supportingFiles.map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
                >
                  <FileText size={11} />
                  {f.name}
                </span>
              ))}
            </div>
          )}
        </label>

        {/* ---- Submit ---- */}
        <div className="mt-7 flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : null}
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate(backPath)}
            className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditAgenda;
