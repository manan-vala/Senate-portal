import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Megaphone,
  BookOpen,
  Loader2,
  AlertCircle,
  Inbox,
  CheckCircle2,
} from 'lucide-react';
import usePublicMeetings from '../../hooks/usePublicMeetings';
import { formatDate, getDayOfWeek } from '../../utils/meetingDates';
import { getMeetingTypeLabel } from '../../utils/meetingType';

const getMeetingTitle = (meeting) => {
  if (!meeting) return 'Senate Meeting';
  if (meeting.meetingNumber) {
    return `${meeting.meetingNumber}${getOrdinalSuffix(meeting.meetingNumber)} Students' Senate Meeting`;
  }
  return meeting.title || 'Senate Meeting';
};

const getOrdinalSuffix = (n) => {
  const num = Number(n);
  if (Number.isNaN(num)) return '';
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return 'th';
  const mod10 = num % 10;
  if (mod10 === 1) return 'st';
  if (mod10 === 2) return 'nd';
  if (mod10 === 3) return 'rd';
  return 'th';
};

const getUpcomingStatusLabel = (status) => {
  if (status === 'open') return 'Submissions Open';
  if (status === 'review') return 'In Review';
  return 'Scheduled';
};

function MeetingDetailPanel({ meeting, isConducted }) {
  if (!meeting) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-slate-500">
        <Inbox size={40} className="text-slate-300" />
        <p className="text-sm">Select a meeting to view details</p>
      </div>
    );
  }

  const announcements = meeting.announcements || [];

  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide ${
                isConducted
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {isConducted ? (
                <>
                  <CheckCircle2 size={12} />
                  Conducted
                </>
              ) : (
                getUpcomingStatusLabel(meeting.status)
              )}
            </span>
            <h2 className="mt-2 text-lg font-bold text-slate-900">{meeting.title}</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {getMeetingTypeLabel(meeting.meetingType)} meeting
              {meeting.meetingNumber ? ` · Meeting #${meeting.meetingNumber}` : ''}
            </p>
          </div>
          {isConducted && meeting.hasPublishedMinutes && (
            <Link
              to="/minutes"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#030F26] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0f2744]"
            >
              <BookOpen size={14} />
              View Minutes
            </Link>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Calendar size={14} />
              Date
            </div>
            <p className="text-sm font-bold text-slate-900">
              {formatDate(meeting.meetingDate) || 'TBD'}
            </p>
            {meeting.meetingDate && (
              <p className="mt-0.5 text-xs text-slate-500">
                {getDayOfWeek(meeting.meetingDate)}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Clock size={14} />
              Time
            </div>
            <p className="text-sm font-bold text-slate-900">
              {meeting.meetingTime || 'TBD'}
              {meeting.meetingTime ? ' onwards' : ''}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <MapPin size={14} />
              Venue
            </div>
            <p className="text-sm font-bold text-slate-900">{meeting.venue || 'TBD'}</p>
          </div>
        </div>

        {isConducted && meeting.minutesPublishedAt && (
          <p className="text-xs text-slate-500">
            Minutes published on {formatDate(meeting.minutesPublishedAt)}
          </p>
        )}

        <div>
          <div className="mb-3 flex items-center gap-2">
            <Megaphone size={16} className="text-blue-600" />
            <h3 className="text-sm font-bold text-slate-800">Announcements</h3>
          </div>
          {announcements.length > 0 ? (
            <ul className="space-y-2">
              {announcements.map((text, index) => (
                <li
                  key={`${meeting._id}-ann-${index}`}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700"
                >
                  {text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
              No announcements for this meeting.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function MeetingListItem({ meeting, isActive, isConducted, onSelect }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(meeting._id)}
        className={`mb-1 w-full rounded-xl border px-3 py-3 text-left transition ${
          isActive
            ? 'border-blue-200 bg-blue-50 shadow-sm'
            : 'border-transparent bg-white hover:border-slate-200 hover:bg-slate-50'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              isConducted ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}
          >
            <Calendar size={15} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-snug text-slate-900">
              {getMeetingTitle(meeting)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {formatDate(meeting.meetingDate) || 'Date TBD'}
              {meeting.meetingTime ? ` · ${meeting.meetingTime}` : ''}
            </p>
            <span
              className={`mt-1 inline-block text-[0.65rem] font-bold uppercase tracking-wide ${
                isConducted ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {isConducted ? 'Conducted' : getUpcomingStatusLabel(meeting.status)}
            </span>
          </div>
        </div>
      </button>
    </li>
  );
}

export default function SenateMeetingsPage() {
  const { conducted, scheduled, loading, error, refetch } = usePublicMeetings();
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState('conducted');

  const list = activeTab === 'conducted' ? conducted : scheduled;
  const isConductedTab = activeTab === 'conducted';

  const selected = useMemo(() => {
    if (!list.length) return null;
    return list.find((m) => m._id === selectedId) || list[0];
  }, [list, selectedId]);

  useEffect(() => {
    if (conducted.length) {
      setActiveTab('conducted');
      setSelectedId(conducted[0]._id);
    } else if (scheduled.length) {
      setActiveTab('scheduled');
      setSelectedId(scheduled[0]._id);
    }
  }, [conducted, scheduled]);

  useEffect(() => {
    if (list.length) {
      setSelectedId(list[0]._id);
    } else {
      setSelectedId(null);
    }
  }, [activeTab, list]);

  const hasAnyMeetings = conducted.length > 0 || scheduled.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#030F26] text-white shadow-md">
            <Calendar size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Senate Meetings
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              View scheduled and conducted Students&apos; Senate meetings
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-24 text-slate-500 shadow-sm ring-1 ring-slate-200">
            <Loader2 size={32} className="animate-spin text-blue-600" />
            <p className="text-sm font-medium">Loading meetings…</p>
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
        ) : !hasAnyMeetings ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-24 text-slate-500 shadow-sm ring-1 ring-slate-200">
            <Inbox size={40} className="text-slate-300" />
            <h2 className="text-lg font-bold text-slate-800">No meetings to display yet</h2>
            <p className="max-w-md text-center text-sm">
              Upcoming and conducted senate meetings will appear here once the Vice President
              creates and opens them.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <aside className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
              <div className="border-b border-slate-100 px-4 py-3">
                <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('conducted')}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                      activeTab === 'conducted'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Conducted ({conducted.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scheduled')}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                      activeTab === 'scheduled'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Upcoming ({scheduled.length})
                  </button>
                </div>
              </div>
              {list.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-slate-500">
                  No {activeTab} meetings.
                </p>
              ) : (
                <ul className="max-h-[min(70vh,640px)] overflow-y-auto p-2">
                  {list.map((meeting) => (
                    <MeetingListItem
                      key={meeting._id}
                      meeting={meeting}
                      isActive={selected?._id === meeting._id}
                      isConducted={isConductedTab}
                      onSelect={setSelectedId}
                    />
                  ))}
                </ul>
              )}
            </aside>

            <section className="flex min-h-[min(70vh,720px)] flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
              <MeetingDetailPanel meeting={selected} isConducted={isConductedTab} />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
