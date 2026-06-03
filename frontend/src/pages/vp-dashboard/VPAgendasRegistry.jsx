import React from 'react';
import { FileText } from 'lucide-react';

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
  activeAgendasList,
  formatDate,
  onReview,
}) {
  return (
    <div className="vp-table-card">
      <div className="vp-table-card-header">
        <div className="vp-table-card-top">
          <h3 className="vp-table-card-title">{title}</h3>
        </div>

        {showTabs && (
          <div className="vp-tabs-nav">
            <button
              type="button"
              className={`vp-tab-btn ${activeTab === 'own' ? 'active' : ''}`}
              onClick={() => setActiveTab('own')}
            >
              My Agendas
              <span className="vp-tab-count">{ownAgendas.length}</span>
            </button>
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
          </div>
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
                      {agenda.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="vp-btn vp-btn-primary"
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.74rem',
                        width: 'auto',
                        height: '28px',
                      }}
                      onClick={() => onReview(agenda)}
                    >
                      Review
                    </button>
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
