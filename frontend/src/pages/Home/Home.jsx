import './Home.css';
import useUpcomingMeeting from '../../hooks/useUpcomingMeeting';
import { publicAsset } from '../../utils/publicAssets';
import SenateMeetingCard from '../../components/MainBody/Cards/SenateMeetingCard';
import SubmissionCard from '../../components/MainBody/Cards/SubmissionCard';
import CalendarWidget from '../../components/MainBody/Calendar/CalendarWidget';
import HowItWorks from '../../components/MainBody/HowItWorks/HowItWorks';

const Home = () => {
  const { upcomingMeeting, loading } = useUpcomingMeeting();

  return (
    <div
      className="home-page-wrapper"
      style={{ '--home-bg-url': `url('${publicAsset('images/home-bg.png')}')` }}
    >
      
      {/* Top Hero Row (Welcome Text, Action Cards, and Deadlines/Calendar Grid) */}
      <div className="portal-hero-row">
        
        {/* Left Side: Large Welcome Text Block + Action Cards */}
        <div className="welcome-hero-block">
          <div className="welcome-header">
            <span className="welcome-subtitle">Welcome to</span>
            <h1 className="welcome-title">Students' Senate Portal</h1>
            <p className="welcome-description">
              A digital platform for agenda submission, senate meetings and automated minutes generation.
            </p>
          </div>
        </div>

        {/* Right Side: Deadline, Meeting Info, and Calendar side-by-side (3-column layout) */}
        <div className="schedule-cards-group">
          <SubmissionCard meeting={upcomingMeeting} isLoading={loading} />
          <SenateMeetingCard meeting={upcomingMeeting} isLoading={loading} />
          <CalendarWidget meeting={upcomingMeeting} isLoading={loading} />
        </div>
      </div>

      {/* Bottom Row: Split layout between Process Flow and Announcements */}
      <div className="portal-bottom-grid">
        <div className="bottom-left-panel">
          <HowItWorks />
        </div>
        <div className="bottom-right-panel">
          {/* RecentAnnouncements removed */}
        </div>
      </div>

    </div>
  );
};

export default Home;