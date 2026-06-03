import React, { useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Edit3,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  GitMerge,
  AlertCircle,
  LayoutDashboard,
} from 'lucide-react';
import useAgendas from '../../hooks/useAgendas';

// ---- Helpers ----
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const STATUS_CONFIG = {
  submitted: {
    label: 'Submitted',
    classes: 'bg-blue-50 text-blue-700 border border-blue-200',
    icon: <Clock size={12} />,
  },
  under_review: {
    label: 'Under Review',
    classes: 'bg-amber-50 text-amber-700 border border-amber-200',
    icon: <AlertCircle size={12} />,
  },
  accepted: {
    label: 'Accepted',
    classes: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    icon: <CheckCircle size={12} />,
  },
  finalised: {
    label: 'Finalised',
    classes: 'bg-blue-50 text-blue-800 border border-blue-200',
    icon: <CheckCircle size={12} />,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-red-50 text-red-700 border border-red-200',
    icon: <XCircle size={12} />,
  },
  merged: {
    label: 'Merged',
    classes: 'bg-purple-50 text-purple-700 border border-purple-200',
    icon: <GitMerge size={12} />,
  },
};

// Only allow edit while the agenda is still pending review
const canEdit = (status) => ['submitted', 'under_review'].includes(status);

// ---- Component ----
const MemberDashboard = () => {
  const navigate = useNavigate();
  const { agendas, loading, error, refetch, deleteAgenda } = useAgendas();

  // Aggregate stats
  const stats = useMemo(() => ({
    total: agendas.length,
    submitted: agendas.filter((a) => a.status === 'submitted').length,
    accepted: agendas.filter((a) => a.status === 'accepted').length,
    rejected: agendas.filter((a) => a.status === 'rejected').length,
    under_review: agendas.filter((a) => a.status === 'under_review').length,
    merged: agendas.filter((a) => a.status === 'merged').length,
  }), [agendas]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this agenda? This action cannot be undone.')) return;

    try {
      await deleteAgenda(id);
    } catch (err) {
      alert(err.message || 'Failed to delete agenda.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 px-4 py-10 sm:px-6 lg:px-10">

      {/* ---- Page Header ---- */}
      <div className="mb-8 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
            <LayoutDashboard size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              My Agendas Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              View and manage your submitted agendas
            </p>
          </div>
        </div>

        <Link
          to="/submit-agenda"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:mt-0"
        >
          <Plus size={16} />
          Submit New Agenda
        </Link>
      </div>

      {/* ---- Stats Row ---- */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total Agendas" value={stats.total} colorClass="text-slate-800" bgClass="bg-white" />
        <StatCard label="Submitted" value={stats.submitted} colorClass="text-blue-700" bgClass="bg-blue-50" />
        <StatCard label="Accepted" value={stats.accepted} colorClass="text-emerald-700" bgClass="bg-emerald-50" />
        <StatCard label="Rejected / Merged" value={stats.rejected + stats.merged} colorClass="text-red-700" bgClass="bg-red-50" />
      </div>

      {/* ---- Main Table Card ---- */}
      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_4px_24px_rgba(16,24,40,0.07)] ring-1 ring-slate-200">
        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-800">Agendas Registry</h2>
          <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-600">
            {agendas.length} total
          </span>
        </div>

        {/* States */}
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : agendas.length === 0 ? (
          <EmptyState />
        ) : (
          /* Table */
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50">
                  {['Agenda ID', 'Title / Description', 'Board', 'Status', 'Submitted On', 'Actions'].map((h) => (
                    <th
                      key={h}
                      className="whitespace-nowrap px-5 py-3 text-left text-xs font-700 uppercase tracking-wide text-slate-500"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...agendas]
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .map((agenda) => {
                    const statusCfg = STATUS_CONFIG[agenda.status] || STATUS_CONFIG.submitted;
                    const editable = canEdit(agenda.status);

                    return (
                      <tr key={agenda._id} className="transition-colors hover:bg-slate-50/60">
                        {/* ID */}
                        <td className="px-5 py-4">
                          <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-600">
                            {agenda.agendaId || 'TBD'}
                          </span>
                        </td>

                        {/* Title / Description */}
                        <td className="px-5 py-4">
                          <p className="max-w-[220px] truncate font-semibold text-slate-800">
                            {agenda.title || 'Untitled Agenda'}
                          </p>
                          <p className="mt-0.5 max-w-[220px] truncate text-xs text-slate-400">
                            {agenda.description || '—'}
                          </p>
                          {agenda.vpRemarks && (
                            <div className="mt-2 rounded bg-amber-50 p-2 text-xs text-amber-800 ring-1 ring-amber-200">
                              <span className="font-semibold text-amber-900">VP Remarks: </span>
                              {agenda.vpRemarks}
                            </div>
                          )}
                        </td>

                        {/* Board */}
                        <td className="px-5 py-4">
                          <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                            {agenda.boardOrConstituency}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusCfg.classes}`}
                          >
                            {statusCfg.icon}
                            {statusCfg.label}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatDate(agenda.createdAt)}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {editable ? (
                              <button
                                onClick={() => navigate(`/edit-agenda/${agenda._id}`)}
                                className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                              >
                                <Edit3 size={12} />
                                Edit
                              </button>
                            ) : (
                              <span
                                title="Cannot edit after review"
                                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-400"
                              >
                                <Edit3 size={12} />
                                Edit
                              </span>
                            )}

                            {editable && (
                              <button
                                onClick={() => handleDelete(agenda._id)}
                                className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                              >
                                <Trash2 size={12} />
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ---- Sub-components ----

const StatCard = ({ label, value, colorClass, bgClass }) => (
  <div className={`rounded-xl ${bgClass} p-5 shadow-sm ring-1 ring-slate-200/60`}>
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
    <p className={`mt-1 text-3xl font-extrabold ${colorClass}`}>{value}</p>
  </div>
);

const LoadingState = () => (
  <div className="flex flex-col items-center justify-center gap-4 py-20 text-slate-400">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
    <p className="text-sm">Loading your agendas…</p>
  </div>
);

const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-20 text-red-500">
    <XCircle size={40} />
    <p className="text-sm font-medium">{message}</p>
    <button
      onClick={onRetry}
      className="mt-1 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
    >
      Retry
    </button>
  </div>
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
    <FileText size={48} strokeWidth={1.4} className="text-slate-300" />
    <h3 className="text-base font-bold text-slate-600">No Agendas Found</h3>
    <p className="text-sm">You haven't submitted any agendas yet.</p>
    <Link
      to="/submit-agenda"
      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
    >
      <Plus size={14} />
      Submit Your First Agenda
    </Link>
  </div>
);

export default MemberDashboard;
