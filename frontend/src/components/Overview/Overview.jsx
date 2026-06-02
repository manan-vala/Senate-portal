import { FileText, Users, Briefcase, User, CheckCircle, BookOpen } from 'lucide-react';
import './Overview.css';

export default function Overview({ agendas = [], meetings = [], loading = false }) {
  const total = agendas.length;
  const campusJantaCount = agendas.filter((a) => a.submittedBy?.role === 'campus_janta').length;
  const gsCount = agendas.filter((a) => a.submittedBy?.role === 'gs').length;
  const senatorCount = agendas.filter((a) => a.submittedBy?.role === 'senator').length;
  const vpCount = agendas.filter((a) => a.submittedBy?.role === 'vp').length;
  const shortlistedCount = agendas.filter((a) =>
    ['accepted', 'under_review'].includes(a.status)
  ).length;
  const meetingsConducted = meetings.filter((m) => m.status === 'completed').length;

  const cards = [
    {
      key: 'total',
      className: 'total-agendas',
      icon: FileText,
      value: total,
      label: 'Total Agendas Submitted',
      subtext: 'From all sources',
    },
    {
      key: 'campus',
      className: 'campus-janta',
      icon: Users,
      value: campusJantaCount,
      label: 'From Campus Janta',
      subtext: '(Students)',
    },
    {
      key: 'gs',
      className: 'from-boards',
      icon: Briefcase,
      value: gsCount,
      label: 'From General Secretaries',
      subtext: '(GS)',
    },
    {
      key: 'senators',
      className: 'from-senators',
      icon: User,
      value: senatorCount,
      label: 'From Senators',
      subtext: vpCount > 0 ? `+ ${vpCount} from VP` : undefined,
    },
    {
      key: 'shortlisted',
      className: 'shortlisted',
      icon: CheckCircle,
      value: shortlistedCount,
      label: 'Agendas Shortlisted',
      subtext: 'Accepted or under review',
    },
    {
      key: 'meetings',
      className: 'meetings',
      icon: BookOpen,
      value: meetingsConducted,
      label: 'Meetings Conducted',
      subtext: 'Completed meetings',
    },
  ];

  return (
    <div className="overview-container">
      <h2 className="overview-title">Overview</h2>
      <div className="overview-grid">
        {cards.map(({ key, className, icon: Icon, value, label, subtext }) => (
          <div key={key} className={`overview-card ${className}`}>
            <div className="icon-wrapper">
              <Icon size={20} />
            </div>
            <div className="card-content">
              <span className="card-number">{loading ? '—' : value}</span>
              <span className="card-label">{label}</span>
              {subtext && <span className="card-subtext">{subtext}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
