import { FileText, Users, Briefcase, User, CheckCircle, BookOpen } from 'lucide-react';
import './Overview.css';

export default function Overview() {
  return (
    <div className="overview-container">
      <h2 className="overview-title">Overview</h2>
      <div className="overview-grid">
        
        {/* Total Agendas */}
        <div className="overview-card total-agendas">
          <div className="icon-wrapper">
            <FileText size={20} />
          </div>
          <div className="card-content">
            <span className="card-number">87</span>
            <span className="card-label">Total Agendas Submitted</span>
            <span className="card-subtext">From all sources</span>
          </div>
        </div>

        {/* Campus Janta */}
        <div className="overview-card campus-janta">
          <div className="icon-wrapper">
            <Users size={20} />
          </div>
          <div className="card-content">
            <span className="card-number">32</span>
            <span className="card-label">From Campus Janta</span>
            <span className="card-subtext">(Students)</span>
          </div>
        </div>

        {/* From Boards */}
        <div className="overview-card from-boards">
          <div className="icon-wrapper">
            <Briefcase size={20} />
          </div>
          <div className="card-content">
            <span className="card-number">28</span>
            <span className="card-label">From Boards</span>
            <span className="card-subtext">(GS)</span>
          </div>
        </div>

        {/* From Senators */}
        <div className="overview-card from-senators">
          <div className="icon-wrapper">
            <User size={20} />
          </div>
          <div className="card-content">
            <span className="card-number">27</span>
            <span className="card-label">From Senators</span>
          </div>
        </div>

        {/* Agendas Shortlisted */}
        <div className="overview-card shortlisted">
          <div className="icon-wrapper">
            <CheckCircle size={20} />
          </div>
          <div className="card-content">
            <span className="card-number">56</span>
            <span className="card-label">Agendas Shortlisted</span>
            <span className="card-subtext">For Discussion</span>
          </div>
        </div>

        {/* Meetings Conducted */}
        <div className="overview-card meetings">
          <div className="icon-wrapper">
            <BookOpen size={20} />
          </div>
          <div className="card-content">
            <span className="card-number">12</span>
            <span className="card-label">Meetings Conducted</span>
            <span className="card-subtext">This Semester</span>
          </div>
        </div>

      </div>
    </div>
  );
}