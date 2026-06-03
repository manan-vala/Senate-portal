import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, FileText, Calendar, BookOpen, Bell, Lock, Menu, X, Settings, ThumbsUp, LogOut } from 'lucide-react';
import useNotifications from '../../hooks/useNotifications';
import useMinutes from '../../hooks/useMinutes';
import MinutesDropdown from './MinutesDropdown';
import { getCurrentUser, logout } from '../../utils/auth';

const formatTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
  }).format(date);
};

const Navbar = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState('Home');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isMinutesOpen, setIsMinutesOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { notifications, unreadCount, markAsRead, markAllRead, deleteNotification } = useNotifications();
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
              className={getNavLinkClass('Notifications')}
              onClick={(e) => handleNavClick(e, 'Notifications')}
            >
              <div className="relative">
                <Bell size={18} className="opacity-90" />
                {unreadCount > 0 && (
                  <span className="absolute -top-[3px] -right-[3px] flex h-[9px] w-[9px]">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-[9px] w-[9px] bg-red-500"></span>
                  </span>
                )}
              </div>
              <span>Notifications</span>
            </a>
            
            {/* Notification Dropdown */}
            {isNotificationOpen && (
              <div className="absolute top-[calc(100%+15px)] right-0 w-[400px] bg-white rounded-lg shadow-xl z-[200] max-[1200px]:left-[30px] max-[1200px]:top-[auto] max-[1200px]:w-[calc(100%-60px)] max-[480px]:left-[15px] max-[480px]:w-[calc(100%-30px)] text-gray-800 font-[Inter,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Oxygen,Ubuntu,Cantarell,sans-serif] border border-gray-100 flex flex-col before:content-[''] before:absolute before:-top-[6px] before:right-[20px] before:w-[12px] before:h-[12px] before:bg-white before:rotate-45 before:border-l before:border-t before:border-gray-100 max-[1200px]:before:left-[30px] max-[1200px]:before:right-auto">
                
                {/* Header */}
                <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100">
                  <h3 className="font-semibold text-lg text-[#1a1f36] m-0">Notification</h3>
                  <button className="text-gray-500 hover:text-gray-700 bg-transparent border-none cursor-pointer p-1 transition-colors">
                    <Settings size={20} />
                  </button>
                </div>
                
                {/* Body */}
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications && notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div 
                        key={notif._id} 
                        className={`flex gap-4 p-5 border-b border-gray-100 relative transition-colors ${!notif.isRead ? 'bg-[#f8f9fa]' : 'bg-white'} hover:bg-gray-50`}
                        onClick={() => !notif.isRead && markAsRead(notif._id)}
                      >
                        <img 
                          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(notif.title || 'System')}&background=random`} 
                          alt={notif.title} 
                          className="w-12 h-12 rounded-full object-cover shrink-0" 
                        />
                        
                        <div className="flex-1 pr-6">
                          <h4 className="font-bold text-[1rem] text-[#1a1f36] m-0 mb-1">{notif.title}</h4>
                          <p className="text-[#4a5568] text-[0.95rem] leading-[1.4] m-0 mb-2">{notif.message}</p>
                          
                          {/* Dynamic Fields from Metadata */}
                          {notif.metadata?.category === 'submission_open' && (
                            <div className="mt-3 mb-3 border border-gray-200 rounded-md p-3 bg-white shadow-sm">
                              <div className="text-sm text-gray-700 font-medium mb-3 flex items-center">
                                <span className="text-gray-400 mr-2">For -</span>
                                <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-800">{notif.metadata.forRole || 'All'}</span>
                              </div>
                              {notif.metadata.actionLink && (
                                <a 
                                  href={notif.metadata.actionLink}
                                  className="inline-block px-4 py-2 bg-[#2563eb] text-white text-[0.85rem] font-semibold rounded hover:bg-[#1d4ed8] transition-colors shadow-sm"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {notif.metadata.actionText || 'Submit Now'}
                                </a>
                              )}
                            </div>
                          )}

                          {notif.metadata?.category === 'meeting' && (
                            <div className="mt-3 mb-3 border border-gray-200 rounded-md p-3 bg-white shadow-sm text-[0.9rem]">
                              <div className="text-gray-700 font-medium mb-2 pb-2 border-b border-gray-100 flex items-center">
                                <span className="text-gray-400 mr-2">For -</span>
                                <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-800">{notif.metadata.forRole || 'All'}</span>
                              </div>
                              <div className="flex flex-col gap-1.5 text-gray-600 mt-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-gray-400 text-[0.85rem]">Date</span>
                                  <span className="font-semibold text-gray-800">{notif.metadata.meetingDate ? new Date(notif.metadata.meetingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-gray-400 text-[0.85rem]">Venue</span>
                                  <span className="font-semibold text-gray-800">{notif.metadata.venue || 'TBD'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-gray-400 text-[0.85rem]">Time</span>
                                  <span className="font-semibold text-gray-800">{notif.metadata.meetingTime || 'TBD'}</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {notif.metadata?.category === 'deadline' && (
                            <div className="mt-3 mb-3 border border-gray-200 rounded-md p-3 bg-white shadow-sm text-[0.9rem]">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-400">Date</span>
                                <span className="font-semibold text-gray-800">{notif.metadata.deadlineDate ? new Date(notif.metadata.deadlineDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD'}</span>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-gray-500 text-[0.85rem] font-medium mt-1">
                            <ThumbsUp size={16} className="text-[#6366f1]" />
                            <span>{formatTime(notif.createdAt)}</span>
                          </div>
                        </div>
                        
                        {!notif.isRead && (
                          <div className="absolute top-5 right-5 w-[8px] h-[8px] bg-[#0ea5e9] rounded-full"></div>
                        )}
                        
                        <button 
                          onClick={(e) => { e.stopPropagation(); deleteNotification(notif._id); }}
                          className="absolute top-[2.5rem] right-[1.1rem] text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-1"
                        >
                          <X size={16} strokeWidth={2.5} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 flex flex-col items-center justify-center text-center px-6 bg-white">
                      <Bell size={48} className="text-[#cbd5e1] mb-4" strokeWidth={1.5} />
                      <h3 className="font-bold text-xl text-[#1a1f36] m-0 mb-2">No Notifications Logged</h3>
                      <p className="text-[#64748b] text-[0.95rem] m-0">Your notification tray is completely clear.</p>
                    </div>
                  )}
                </div>
                
                {/* Footer */}
                <div className="flex justify-between items-center px-5 py-4 bg-white rounded-b-lg border-t border-gray-100 text-[0.95rem]">
                  <button className="text-[#64748b] hover:text-[#1a1f36] font-medium bg-transparent border-none cursor-pointer p-0 transition-colors">See all Notifications</button>
                  <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); markAllRead(); }} className="text-[#64748b] hover:text-[#1a1f36] font-medium bg-transparent border-none cursor-pointer p-0 transition-colors">Mark all as read</button>
                </div>
              </div>
            )}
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

