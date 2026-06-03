import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, FileText, Calendar, BookOpen, Bell, Lock, Menu, X, LogOut } from 'lucide-react';
import useNotifications from '../../hooks/useNotifications';
import useMinutes from '../../hooks/useMinutes';
import MinutesDropdown from './MinutesDropdown';
import { getCurrentUser, logout } from '../../utils/auth';
import NotificationDropdown from './NotificationDropdown';

const Navbar = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState('Home');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isMinutesOpen, setIsMinutesOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationsError,
    refetch: refetchNotifications,
    markAsRead,
    markAllRead,
    deleteNotification,
  } = useNotifications();
  const {
    publishedWithFiles,
    loading: minutesLoading,
    error: minutesError,
    refetch: refetchMinutes,
  } = useMinutes();
  const currentUser = getCurrentUser();

  const notificationRef = useRef(null);
  const minutesRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
      if (minutesRef.current && !minutesRef.current.contains(event.target)) {
        setIsMinutesOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavClick = (e, menu) => {
    e.preventDefault();
    if (menu === 'Notifications') {
      setIsMinutesOpen(false);
      setIsNotificationOpen(!isNotificationOpen);
      return;
    }
    if (menu === 'Minutes') {
      setIsNotificationOpen(false);
      setIsMinutesOpen(!isMinutesOpen);
      return;
    }
    setMenuOpen(menu);
    setIsNotificationOpen(false);
    setIsMinutesOpen(false);
    if (isMobileMenuOpen) setIsMobileMenuOpen(false);
  };

  const getNavLinkClass = (menuName) => {
    const baseClass = "flex items-center gap-[8px] text-[#e2e8f0] no-underline text-[0.9rem] font-medium py-[8px] relative transition-colors duration-200 ease-in whitespace-nowrap hover:text-white max-[1200px]:w-full max-[1200px]:px-[30px] max-[1200px]:py-[15px] max-[1200px]:border-b max-[1200px]:border-white/5";
    const activeClass = "text-white font-semibold after:content-[''] after:absolute after:-bottom-[4px] after:left-0 after:w-full after:h-[2px] after:bg-white after:rounded-[2px] max-[1200px]:bg-white/5 max-[1200px]:border-l-[4px] max-[1200px]:border-l-white max-[1200px]:pl-[26px] max-[1200px]:after:hidden";
    
    return `${baseClass} ${menuOpen === menuName ? activeClass : ''}`;
  };

  return (
    <nav className="flex items-center justify-between bg-[#030F26] px-[30px] py-[12px] text-white font-[Inter,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Oxygen,Ubuntu,Cantarell,sans-serif] shadow-[0_2px_10px_rgba(0,0,0,0.3)] relative max-[480px]:px-[15px] max-[480px]:py-[10px]">
      <div className="flex items-center gap-[15px] z-[100]">
        <img 
          src="/logo.png" 
          alt="IITG Logo" 
          className="w-[50px] h-[50px] rounded-full object-contain bg-white p-[3px] max-[480px]:w-[40px] max-[480px]:h-[40px]" 
        />
        <div>
          <h1 className="m-0 text-[1.2rem] font-semibold tracking-[0.5px] whitespace-nowrap max-[480px]:text-[1rem] max-[480px]:whitespace-normal">Students' Senate Portal</h1>
          <p className="m-[2px_0_0_0] text-[0.75rem] text-[#a0aec0] font-normal whitespace-nowrap max-[480px]:hidden">Students' Gymkhana Council, IIT Guwahati</p>
        </div>
      </div>
      
      <button className="hidden bg-transparent border-none text-white cursor-pointer z-[100] max-[1200px]:block" onClick={toggleMobileMenu}>
        {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      <div className={`flex items-center flex-1 justify-end gap-[30px] max-[1200px]:absolute max-[1200px]:top-full max-[1200px]:left-0 max-[1200px]:w-full max-[1200px]:bg-[#030F26] max-[1200px]:flex-col max-[1200px]:items-start max-[1200px]:p-0 max-[1200px]:gap-0 max-[1200px]:overflow-visible max-[1200px]:transition-[max-height] max-[1200px]:duration-300 max-[1200px]:ease-in-out max-[1200px]:shadow-[0_4px_10px_rgba(0,0,0,0.2)] max-[1200px]:z-[99] ${isMobileMenuOpen ? 'max-[1200px]:max-h-[800px] max-[1200px]:pt-[10px] max-[1200px]:pb-[20px]' : 'max-[1200px]:max-h-0 max-[1200px]:overflow-hidden'}`}>
        <div className="flex items-center gap-[30px] mr-[20px] max-[1200px]:flex-col max-[1200px]:items-start max-[1200px]:w-full max-[1200px]:m-0 max-[1200px]:gap-0">
          <a
            href="#"
            className={getNavLinkClass('Home')}
            onClick={(e) => handleNavClick(e, 'Home')}
          >
            <Home size={18} className="opacity-90" />
            <span>Home</span>
          </a>
          <a
            href="#"
            className={getNavLinkClass('Agendas')}
            onClick={(e) => handleNavClick(e, 'Agendas')}
          >
            <FileText size={18} className="opacity-90" />
            <span>Agendas</span>
          </a>
          <a
            href="#"
            className={getNavLinkClass('Senate Meetings')}
            onClick={(e) => handleNavClick(e, 'Senate Meetings')}
          >
            <Calendar size={18} className="opacity-90" />
            <span>Senate Meetings</span>
          </a>
          <div className="relative" ref={minutesRef}>
            <a
              href="#"
              className={`${getNavLinkClass('Minutes')} ${isMinutesOpen ? 'text-white font-semibold' : ''}`}
              onClick={(e) => handleNavClick(e, 'Minutes')}
              aria-expanded={isMinutesOpen}
              aria-haspopup="dialog"
            >
              <div className="relative flex items-center justify-center min-w-[22px]">
                <BookOpen size={18} className="opacity-90" />
                {publishedWithFiles.length > 0 && (
                  <span className="absolute -top-[9px] -right-[10px] min-w-[18px] h-[18px] px-[5px] flex items-center justify-center rounded-full bg-emerald-500 text-white text-[0.65rem] font-bold leading-none shadow-[0_0_0_2px_#030F26]">
                    {publishedWithFiles.length > 9 ? '9+' : publishedWithFiles.length}
                  </span>
                )}
              </div>
              <span>Minutes</span>
            </a>
            <MinutesDropdown
              isOpen={isMinutesOpen}
              minutes={publishedWithFiles}
              loading={minutesLoading}
              error={minutesError}
              onRetry={refetchMinutes}
            />
          </div>
          
          <div className="relative" ref={notificationRef}>
            <a
              href="#"
              className={`${getNavLinkClass('Notifications')} ${isNotificationOpen ? 'text-white font-semibold' : ''}`}
              onClick={(e) => handleNavClick(e, 'Notifications')}
              aria-expanded={isNotificationOpen}
              aria-haspopup="dialog"
            >
              <div className="relative flex items-center justify-center min-w-[22px]">
                <Bell size={18} className="opacity-90" />
                {unreadCount > 0 && (
                  <span className="absolute -top-[9px] -right-[10px] min-w-[18px] h-[18px] px-[5px] flex items-center justify-center rounded-full bg-red-500 text-white text-[0.65rem] font-bold leading-none shadow-[0_0_0_2px_#030F26]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              <span>Notifications</span>
            </a>
            
            <NotificationDropdown
              isOpen={isNotificationOpen}
              notifications={notifications}
              unreadCount={unreadCount}
              loading={notificationsLoading}
              error={notificationsError}
              onMarkAllRead={markAllRead}
              onMarkRead={markAsRead}
              onDelete={deleteNotification}
              onRetry={refetchNotifications}
              onGoHome={() => {
                setIsNotificationOpen(false);
                navigate('/');
              }}
            />
          </div>
        </div>

        <div className="flex items-center max-[1200px]:w-full max-[1200px]:px-[30px] max-[1200px]:py-[15px]">
          {currentUser ? (
            <div className="relative" ref={profileRef}>
              <button
                className="flex items-center gap-[10px] bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 px-[12px] py-[6px] rounded-full transition-colors text-white"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
              >
                <img 
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || 'User')}&background=0ea5e9&color=fff&bold=true`} 
                  alt="Profile" 
                  className="w-7 h-7 rounded-full"
                />
                <div className="flex flex-col items-start max-[480px]:hidden">
                  <span className="text-[0.85rem] font-semibold leading-none mb-1">{currentUser.name?.split(' ')[0] || 'User'}</span>
                  <span className="text-[0.7rem] text-[#94a3b8] capitalize leading-none tracking-wide">{currentUser.role?.replace(/_/g, ' ')}</span>
                </div>
              </button>
              
              {isProfileOpen && (
                <div className="absolute top-[calc(100%+12px)] right-0 w-[220px] bg-white rounded-xl shadow-2xl z-[200] text-gray-800 border border-gray-100 flex flex-col py-2 max-[1200px]:left-0 max-[1200px]:right-auto max-[480px]:w-full">
                  <div className="px-5 py-3 border-b border-gray-100 flex flex-col">
                    <span className="text-[0.95rem] font-bold text-[#0f172a] truncate">{currentUser.name}</span>
                    <span className="text-[0.8rem] text-[#64748b] truncate mt-1">{currentUser.email}</span>
                  </div>
                  <div className="p-2">
                    <button
                      className="flex items-center gap-3 px-3 py-2.5 text-[0.9rem] text-[#ef4444] hover:bg-red-50 hover:text-red-700 font-medium transition-colors cursor-pointer border-none bg-transparent w-full text-left rounded-lg"
                      onClick={() => logout()}
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              className={`flex items-center gap-[8px] bg-transparent text-white border border-white/40 px-[16px] py-[8px] rounded-[6px] text-[0.85rem] font-medium cursor-pointer transition-all duration-200 ease-in whitespace-nowrap hover:bg-white/10 hover:border-white max-[1200px]:w-full max-[1200px]:justify-center max-[1200px]:p-[12px] ${menuOpen === 'Login' ? 'active' : ''}`}
              onClick={() => navigate('/login')}
            >
              <Lock size={16} />
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

