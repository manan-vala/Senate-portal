import React, { useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FileText, Plus } from 'lucide-react';
import VPAgendasRegistry from './VPAgendasRegistry';

export default function VPMyAgendas() {
  const {
    loading,
    error,
    ownAgendas,
    activeTab,
    setActiveTab,
    formatDate,
    navigate,
    setSelectedAgenda,
    setReviewItemNumber,
    setReviewVpRemarks,
    setReviewMergedInto,
    setIsReviewModalOpen,
    handleEditOwnAgenda,
    handleDeleteOwnAgenda,
  } = useOutletContext();

  useEffect(() => {
    setActiveTab('own');
  }, [setActiveTab]);

  const sortedOwnAgendas = useMemo(
    () =>
      [...ownAgendas].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      ),
    [ownAgendas]
  );

  const handleReview = (agenda) => {
    setSelectedAgenda(agenda);
    setReviewItemNumber(agenda.itemNumber || '');
    setReviewVpRemarks(agenda.vpRemarks || '');
    setReviewMergedInto(agenda.mergedInto || '');
    setIsReviewModalOpen(true);
  };

  return (
    <>
      <div className="vp-hero-card" style={{ marginBottom: '24px', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <h1 className="vp-hero-title" style={{ fontSize: '1.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FileText size={28} style={{ color: 'var(--primary-blue)' }} />
              My Agendas
            </h1>
            <p className="vp-hero-subtitle" style={{ fontSize: '0.92rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              Agendas you have submitted as Vice President ({ownAgendas.length} total)
            </p>
          </div>
          <button
            type="button"
            className="vp-btn vp-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '40px' }}
            onClick={() => navigate('/vp-dashboard/submit-agenda')}
          >
            <Plus size={16} />
            Submit Agenda
          </button>
        </div>
      </div>

      <VPAgendasRegistry
        title="My Submitted Agendas"
        showTabs={false}
        loading={loading}
        error={error}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        ownAgendas={ownAgendas}
        gsAgendas={[]}
        senateAgendas={[]}
        activeAgendasList={sortedOwnAgendas}
        formatDate={formatDate}
        onReview={handleReview}
        onEdit={handleEditOwnAgenda}
        onDelete={handleDeleteOwnAgenda}
        showOwnActions
      />
    </>
  );
}
