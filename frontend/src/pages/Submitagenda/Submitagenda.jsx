import React, { useState } from 'react';
import axios from 'axios';
import './Submitagenda.css';
import { useEffect } from 'react';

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

const Submitagenda = () => {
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

    setLoading(true);
    try {
      const token = localStorage.getItem('authToken') || localStorage.getItem('token') || localStorage.getItem('userToken');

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
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      };

      // Use axios for multipart upload (browser will set Content-Type boundary)
      const res = await axios.post('/api/agendas', form, apiConfig);

      setMessage({ type: 'success', text: res.data?.message || 'Agenda submitted successfully.' });
      setTitle('');
      setDescription('');
      setBoard(BOARD_OPTIONS[0]);
      setSenate('');
      setDocumentFile(null);
      setSupportingFiles([]);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message || 'Failed to submit agenda';
      setMessage({ type: 'error', text: msg });
    } finally {
      setLoading(false);
    }
  };

  // If user opened the app via a meeting notification link, capture meetingId and prefill senate
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const meetingId = params.get('meetingId');
      if (meetingId) {
        // persist so navigation doesn't lose it
        localStorage.setItem('pendingMeetingId', meetingId);
        setSenate(meetingId);
      } else {
        const pending = localStorage.getItem('pendingMeetingId');
        if (pending && !senate) setSenate(pending);
      }
    } catch (err) {
      // ignore
    }
  }, []);

  

  return (
    <div className="submit-agenda-page">
      <form className="submit-agenda-form" onSubmit={submit}>
        <h2>Submit Agenda </h2>

        {message && (
          <div className={`form-alert ${message.type === 'error' ? 'error' : 'success'}`}>{message.text}</div>
        )}

        <label>
          Title (optional)
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short descriptive title (optional)" />
        </label>

        <label>
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Full description" rows={6} />
        </label>

        <label>
          Board / Constituency
          <select value={board} onChange={(e) => setBoard(e.target.value)}>
            {BOARD_OPTIONS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>

        <div className="upload-label">Agenda Documents (PDF / DOC / DOCX)</div>
        <label className={`file-upload-frame ${documentDrag ? 'drag-over' : ''}`} onDragEnter={onDocumentDrag} onDragOver={onDocumentDrag} onDragLeave={onDocumentDrag} onDrop={onDocumentDrop}>
          <div className="drop-zone">
            <svg className="dz-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" width="28" height="28" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h10a4 4 0 100-8 5 5 0 10-9.9 1" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 13l-4-4-4 4" />
            </svg>
            <div className="dz-text">Drop files to attach, or <span className="dz-browse">browse</span></div>
          </div>
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => setDocumentFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
            className="dz-input"
          />
          {documentFile && <div className="selected-file">Selected: {documentFile.name}</div>}
        </label>

        <div className="upload-label">Supporting Files (optional)</div>
        <label className={`file-upload-frame ${supportingDrag ? 'drag-over' : ''}`} onDragEnter={onSupportingDrag} onDragOver={onSupportingDrag} onDragLeave={onSupportingDrag} onDrop={onSupportingDrop}>
          <div className="drop-zone">
            <svg className="dz-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" width="28" height="28" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h10a4 4 0 100-8 5 5 0 10-9.9 1" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 13l-4-4-4 4" />
            </svg>
            <div className="dz-text">Drop files to attach, or <span className="dz-browse">browse</span></div>
          </div>
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            multiple
            onChange={(e) => setSupportingFiles(e.target.files ? Array.from(e.target.files) : [])}
            className="dz-input"
          />
          {supportingFiles && supportingFiles.length > 0 && (
            <div className="selected-files">{supportingFiles.map((f) => f.name).join(', ')}</div>
          )}
        </label>

        <label>
          Senate Meeting ID
          <input value={senate} onChange={(e) => setSenate(e.target.value)} placeholder="Meeting ID (e.g. 64a7f3e2b9c4d5f6a7b8c9d0)" />
        </label>

        <button type="submit" className="submit-btn" disabled={loading}>{loading ? 'Submitting…' : 'Submit'}</button>
      </form>
    </div>
  );
};

export default Submitagenda;
