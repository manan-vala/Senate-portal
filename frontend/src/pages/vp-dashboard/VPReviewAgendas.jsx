import React, { useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import VPAgendasRegistry from './VPAgendasRegistry';

export default function VPReviewAgendas() {
  const {
    loading,
    error,
    activeTab,
    setActiveTab,
    ownAgendas,
    gsAgendas,
    senateAgendas,
    finalisedAgendas,
    formatDate,
    setSelectedAgenda,
    setReviewItemNumber,
    setReviewVpRemarks,
    setReviewMergedInto,
    setIsReviewModalOpen,
    handleFinaliseAgenda,
    finaliseLoadingId,
    handleEditOwnAgenda,
    handleDeleteOwnAgenda,
  } = useOutletContext();

  useEffect(() => {
    setActiveTab('senate');
  }, [setActiveTab]);

  const reviewTab = activeTab;

  const reviewAgendasList = useMemo(() => {
    let list = [];
    if (reviewTab === 'own') list = ownAgendas;
    else if (reviewTab === 'gs') list = gsAgendas;
    else if (reviewTab === 'senate') list = senateAgendas;
    else if (reviewTab === 'finalised') list = finalisedAgendas;
    else list = senateAgendas;

    if (reviewTab === 'finalised') {
      return [...list].sort((a, b) => (a.itemNumber ?? 999) - (b.itemNumber ?? 999));
    }
    return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [reviewTab, ownAgendas, gsAgendas, senateAgendas, finalisedAgendas]);

  const handleReview = (agenda) => {
    setSelectedAgenda(agenda);
    setReviewItemNumber(agenda.itemNumber || '');
    setReviewVpRemarks(agenda.vpRemarks || '');
    setReviewMergedInto(agenda.mergedInto || '');
    setIsReviewModalOpen(true);
  };

  const isPendingReview = (a) =>
    ['submitted', 'under_review', 'accepted'].includes(a.status);

  const pendingVp = ownAgendas.filter(isPendingReview).length;
  const pendingSenate = senateAgendas.filter(isPendingReview).length;
  const pendingGs = gsAgendas.filter(isPendingReview).length;

  return (
    <>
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
          <ClipboardCheck size={28} style={{ color: 'var(--primary-blue)' }} />
          Review Agendas
        </h1>
        <p
          className="vp-hero-subtitle"
          style={{ fontSize: '0.92rem', color: 'var(--text-muted)', marginTop: '6px' }}
        >
          Review, edit, or delete agendas from all submitters. On the VP Submitted tab you can
          edit or delete your own agendas while they are still open.
        </p>
        {(pendingVp > 0 || pendingSenate > 0 || pendingGs > 0) && (
          <p className="vp-hero-subtitle" style={{ fontSize: '0.85rem', marginTop: '8px' }}>
            Pending: {pendingVp} VP · {pendingSenate} Senate · {pendingGs} GS
          </p>
        )}
      </div>

      <VPAgendasRegistry
        title="Agendas Pending Review"
        showTabs
        loading={loading}
        error={error}
        activeTab={reviewTab}
        setActiveTab={setActiveTab}
        ownAgendas={ownAgendas}
        gsAgendas={gsAgendas}
        senateAgendas={senateAgendas}
        finalisedAgendas={finalisedAgendas}
        activeAgendasList={reviewAgendasList}
        formatDate={formatDate}
        onReview={handleReview}
        onFinalise={handleFinaliseAgenda}
        finaliseLoadingId={finaliseLoadingId}
        showOwnActions={false}
        ownTabLabel="VP Submitted"
      />
    </>
  );
}
