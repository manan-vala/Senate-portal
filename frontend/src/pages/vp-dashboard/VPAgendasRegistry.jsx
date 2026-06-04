import React from 'react';
import { FileText, CheckCircle2, Edit3, Trash2 } from 'lucide-react';
import {
  canSubmitterEditAgenda,
  canVpDeleteOwnAgenda,
} from '../../utils/agendaPermissions';

const formatAgendaStatus = (status) => {
  if (status === 'finalised') return 'Finalised';
  if (!status) return 'Unknown';
  return status.replace(/_/g, ' ');
};

export default function VPAgendasRegistry({
  title = 'Agendas Registry',
  showTabs = true,
  loading,
  error,
  activeTab,
  setActiveTab,
  ownAgendas,
  gsAgendas,
  senateAgendas,
  finalisedAgendas = [],
  activeAgendasList,
  formatDate,
  onReview,
  onEdit,
  onDelete,
  showOwnActions = false,
  ownEditDeleteOnly = false,
  hideOwnTab = false,
  ownTabLabel = 'My Agendas',
  onFinalise,
  finaliseLoadingId = null,
}) {
  return (
    <div className="vp-table-card">
      <div className="vp-table-card-header">
        <div className="vp-table-card-top">
          <h3 className="vp-table-card-title">{title}</h3>
        </div>

        {showTabs && (
          <>
          <div className="vp-tabs-nav">
            {!hideOwnTab && (
            <button
              type="button"
              className={`vp-tab-btn ${activeTab === 'own' ? 'active' : ''}`}
              onClick={() => setActiveTab('own')}
            >
              {ownTabLabel}
              <span className="vp-tab-count">{ownAgendas.length}</span>
            </button>
            )}
            <button
              type="button"
              className={`vp-tab-btn ${activeTab === 'gs' ? 'active' : ''}`}
              onClick={() => setActiveTab('gs')}
            >
              GS Submitted
              <span className="vp-tab-count">{gsAgendas.length}</span>
            </button>
            <button
              type="button"
              className={`vp-tab-btn ${activeTab === 'senate' ? 'active' : ''}`}
              onClick={() => setActiveTab('senate')}
            >
              Senate Submitted
              <span className="vp-tab-count">{senateAgendas.length}</span>
            </button>
            <button
              type="button"
              className={`vp-tab-btn ${activeTab === 'finalised' ? 'active' : ''}`}
              onClick={() => setActiveTab('finalised')}
            >
              Finalised Agendas
              <span className="vp-tab-count">{finalisedAgendas.length}</span>
            </button>
          </div>
          {!showOwnActions && (
            <p className="vp-registry-hint">
              Click <strong>Review</strong> on a row to accept, reject, merge, or finalise that agenda.
            </p>
          )}
          </>
        )}
      </div>

      {loading ? (
        <div className="vp-loading-state">
          <div className="vp-spinner"></div>
          <p>Loading agendas from the registry...</p>
        </div>
      ) : error ? (
        <div className="vp-loading-state" style={{ color: '#ef4444' }}>
          <p>Error: {error}</p>
          <button
            type="button"
            className="vp-meeting-btn"
            style={{ width: 'auto', padding: '6px 16px', fontSize: '0.78rem' }}
            onClick={() => window.location.reload()}
          >
            Retry Connection
          </button>
        </div>
      ) : activeAgendasList.length === 0 ? (
        <div className="vp-empty-state">
          <FileText size={40} className="vp-empty-state-icon" />
          <h3>No Agendas Found</h3>
          <p>There are no agendas listed in this category at the moment.</p>
        </div>
      ) : (
        <div className="vp-table-container">
          <table className="vp-table">
            <thead>
              <tr>
                <th>Agenda ID</th>
                <th>Title</th>
                <th>Category / Board</th>
                <th>Submitted By</th>
                <th>Date</th>
                <th>Status</th>
                {activeTab === 'finalised' && <th>Item #</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeAgendasList.map((agenda) => (
                <tr key={agenda._id}>
                  <td>
                    <span className="vp-agenda-id">{agenda.agendaId || 'TBD'}</span>
                  </td>
                  <td>
                    <div className="vp-agenda-title-cell">
                      <h4 className="vp-agenda-title" title={agenda.title}>
                        {agenda.title || 'Untitled Agenda'}
                      </h4>
                      <p className="vp-agenda-desc" title={agenda.description}>
                        {agenda.description || 'No description provided.'}
                      </p>
                    </div>
                  </td>
                  <td>
                    <span className="vp-agenda-board">{agenda.boardOrConstituency}</span>
                  </td>
                  <td>
                    <div className="vp-agenda-submitter">
                      <span className="vp-submitter-name">
                        {agenda.submittedBy?.name || 'Unknown submitter'}
                      </span>
                      <span className="vp-submitter-role">
                        {agenda.submittedBy?.role || 'Senator'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="vp-agenda-date">{formatDate(agenda.createdAt)}</span>
                  </td>
                  <td>
                    <span className={`vp-status-badge ${agenda.status}`}>
                      {formatAgendaStatus(agenda.status)}
                    </span>
                  </td>
                  {activeTab === 'finalised' && (
                    <td>
                      <span className="vp-agenda-id">{agenda.itemNumber ?? '—'}</span>
                    </td>
                  )}
                  <td>
                    <div className="vp-agenda-actions">
                      {showOwnActions ? (
                        <>
                          {canSubmitterEditAgenda(agenda.status) && onEdit && (
                            <button
                              type="button"
                              className="vp-agenda-action-btn vp-agenda-action-btn--edit"
                              onClick={() => onEdit(agenda)}
                            >
                              <Edit3 size={13} />
                              Edit
                            </button>
                          )}
                          {canVpDeleteOwnAgenda(agenda.status) && onDelete && (
                            <button
                              type="button"
                              className="vp-agenda-action-btn vp-agenda-action-btn--delete"
                              onClick={() => onDelete(agenda)}
                            >
                              <Trash2 size={13} />
                              Delete
                            </button>
                          )}
                          {!ownEditDeleteOnly && onReview && (
                            <button
                              type="button"
                              className="vp-btn vp-btn-primary vp-agenda-action-primary"
                              onClick={() => onReview(agenda)}
                            >
                              {agenda.status === 'finalised' ? 'View' : 'Review'}
                            </button>
                          )}
                          {!ownEditDeleteOnly &&
                            agenda.status === 'accepted' &&
                            onFinalise && (
                            <button
                              type="button"
                              className="vp-btn vp-agenda-action-finalise"
                              disabled={finaliseLoadingId === agenda._id}
                              onClick={() => onFinalise(agenda)}
                            >
                              <CheckCircle2 size={14} />
                              {finaliseLoadingId === agenda._id ? 'Saving…' : 'Finalise'}
                            </button>
                          )}
                          {ownEditDeleteOnly &&
                            !canSubmitterEditAgenda(agenda.status) &&
                            !canVpDeleteOwnAgenda(agenda.status) && (
                            <span className="vp-agenda-action-muted">No actions</span>
                          )}
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="vp-btn vp-btn-primary vp-agenda-action-primary"
                            onClick={() => onReview(agenda)}
                          >
                            {agenda.status === 'finalised' ? 'View' : 'Review'}
                          </button>
                          {agenda.status === 'accepted' && onFinalise && (
                            <button
                              type="button"
                              className="vp-btn vp-agenda-action-finalise"
                              disabled={finaliseLoadingId === agenda._id}
                              onClick={() => onFinalise(agenda)}
                            >
                              <CheckCircle2 size={14} />
                              {finaliseLoadingId === agenda._id ? 'Saving…' : 'Finalise'}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
