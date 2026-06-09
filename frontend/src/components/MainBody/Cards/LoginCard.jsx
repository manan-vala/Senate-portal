import './CSS/LoginCard.css';

const LoginCard = () => {
  const backend = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  const handleLogin = () => {
    // const origin = encodeURIComponent(window.location.origin);
    const origin = encodeURIComponent(
      window.location.origin + import.meta.env.VITE_BASE.replace(/\/$/, '')
    );
    window.location.href = `${backend}/auth/microsoft?origin=${origin}`;
  };

  return (
    <div className="senate-card login-card">
      <div className="card-header-row">
        <div className="icon-wrapper blue-bg">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <div className="header-text-block">
          <span className="subtitle">Login for</span>
          <h3 className="card-title">Senate Members</h3>
        </div>
      </div>
      <p className="card-description">
        Access the dashboard to manage agendas, meetings and minutes.
      </p>
      <button className="card-btn btn-blue" onClick={handleLogin}>
        Login Now
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="btn-arrow">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </button>
    </div>
  );
};

export default LoginCard;