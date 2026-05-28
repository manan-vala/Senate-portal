import './CSS/CampusJantaCard.css';

const CampusJantaCard = () => {
  return (
    <div className="senate-card campus-card">
      <div className="card-header-row">
        <div className="icon-wrapper green-bg">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <div className="header-text-block">
          <span className="subtitle">For</span>
          <h3 className="card-title green-text">Campus Janta</h3>
        </div>
      </div>
      <p className="card-description">
        Submit your agendas, issues or suggestions for the senate.
      </p>
      <button className="card-btn btn-green">
        Submit Agenda 
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="btn-arrow">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </button>
    </div>
  );
};

export default CampusJantaCard;