import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, FileText, Calendar, BookOpen, Bell, Lock, Menu, X, LogOut } from 'lucide-react';
import useNotifications from '../../hooks/useNotifications';
import useMinutes from '../../hooks/useMinutes';
import MinutesDropdown from './MinutesDropdown';
import { getCurrentUser, getCurrentRole, logout, normalizeRole } from '../../utils/auth';
import NotificationDropdown from './NotificationDropdown';

const MOBILE_NAV_LINK =
  'flex w-full items-center gap-2 text-[#e2e8f0] no-underline text-[0.95rem] font-medium py-3.5 px-6 border-b border-white/5 transition-colors hover:bg-white/5 hover:text-white';

const MOBILE_NAV_ACTIVE =
  'bg-white/5 border-l-4 border-l-white pl-[22px] text-white font-semibold';

const DESKTOP_NAV_LINK =
  'flex items-center gap-2 text-[#e2e8f0] no-underline text-[0.9rem] font-medium py-2 relative transition-colors whitespace-nowrap hover:text-white';

const DESKTOP_NAV_ACTIVE =
  "text-white font-semibold after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-white after:rounded-sm";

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
  const navRef = useRef(null);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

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
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsNotificationOpen(false);
        setIsMinutesOpen(false);
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((open) => {
      if (!open) {
        setIsNotificationOpen(false);
        setIsMinutesOpen(false);
        setIsProfileOpen(false);
      }
      return !open;
    });
  };

  const handleNavClick = (e, menu) => {
    e.preventDefault();
    if (menu === 'Notifications') {
      setIsMinutesOpen(false);
      setIsNotificationOpen((open) => !open);
      return;
    }
    if (menu === 'Minutes') {
      setIsNotificationOpen(false);
      setIsMinutesOpen((open) => !open);
      return;
    }
    setMenuOpen(menu);
    setIsNotificationOpen(false);
    setIsMinutesOpen(false);
    if (isMobileMenuOpen) closeMobileMenu();
  };

  const getDesktopNavClass = (menuName) =>
    `${DESKTOP_NAV_LINK} ${menuOpen === menuName ? DESKTOP_NAV_ACTIVE : ''}`;

  const getMobileNavClass = (menuName, extraOpen = false) =>
    `${MOBILE_NAV_LINK} ${menuOpen === menuName || extraOpen ? MOBILE_NAV_ACTIVE : ''}`;

  return (
    <nav
      ref={navRef}
      className="sticky top-0 z-[100] flex items-center justify-between bg-[#030F26] px-4 py-2.5 text-white shadow-[0_2px_10px_rgba(0,0,0,0.3)] sm:px-6 sm:py-3 lg:px-8"
    >
      {/* Brand */}
      <div className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none">
        <img
          src="/logo.png"
          alt="IITG Logo"
          className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5 sm:h-11 sm:w-11 lg:h-[50px] lg:w-[50px]"
        />
        <div className="min-w-0">
          <h1 className="m-0 truncate text-base font-semibold tracking-wide sm:text-lg lg:text-[1.2rem] lg:whitespace-nowrap">
            <span className="sm:hidden">Senate Portal</span>
            <span className="hidden sm:inline">Students&apos; Senate Portal</span>
          </h1>
          <p className="m-0 mt-0.5 hidden truncate text-[0.7rem] font-normal text-[#a0aec0] md:block lg:text-[0.75rem]">
            Students&apos; Gymkhana Council, IIT Guwahati
          </p>
        </div>
      </div>

      {/* Hamburger — tablet & mobile */}
      <button
        type="button"
        className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white lg:hidden"
        onClick={toggleMobileMenu}
        aria-expanded={isMobileMenuOpen}
        aria-controls="navbar-menu"
        aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Backdrop — tablet & mobile */}
      {isMobileMenuOpen && (
        <button
          type="button"
          className="fixed inset-0 top-[60px] z-[98] bg-black/50 backdrop-blur-[1px] lg:hidden"
          aria-label="Close menu"
          onClick={closeMobileMenu}
        />
      )}

      {/* Nav panel */}
      <div
        id="navbar-menu"
        className={[
          'lg:flex lg:flex-1 lg:items-center lg:justify-end lg:gap-6',
          'max-lg:fixed max-lg:left-0 max-lg:right-0 max-lg:top-[60px] max-lg:z-[99] max-lg:flex max-lg:max-h-[calc(100dvh-60px)] max-lg:flex-col max-lg:overflow-y-auto max-lg:bg-[#030F26] max-lg:shadow-[0_8px_24px_rgba(0,0,0,0.35)]',
          'max-lg:transition-transform max-lg:duration-300 max-lg:ease-out',
          isMobileMenuOpen ? 'max-lg:translate-x-0' : 'max-lg:pointer-events-none max-lg:translate-x-full',
        ].join(' ')}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:gap-8">
          <a href="#" className={getDesktopNavClass('Home') + ' max-lg:hidden'} onClick={(e) => handleNavClick(e, 'Home')}>
            <Home size={18} className="opacity-90" />
            <span>Home</span>
          </a>
          <a
            href="#"
            className={getMobileNavClass('Home') + ' lg:hidden'}
            onClick={(e) => handleNavClick(e, 'Home')}
          >
            <Home size={18} className="opacity-90 shrink-0" />
            <span>Home</span>
          </a>

          <a href="#" className={getDesktopNavClass('Agendas') + ' max-lg:hidden'} onClick={(e) => handleNavClick(e, 'Agendas')}>
            <FileText size={18} className="opacity-90" />
            <span>Agendas</span>
          </a>
          <a
            href="#"
            className={getMobileNavClass('Agendas') + ' lg:hidden'}
            onClick={(e) => handleNavClick(e, 'Agendas')}
          >
            <FileText size={18} className="opacity-90 shrink-0" />
            <span>Agendas</span>
          </a>

          <a
            href="#"
            className={getDesktopNavClass('Senate Meetings') + ' max-lg:hidden'}
            onClick={(e) => handleNavClick(e, 'Senate Meetings')}
          >
            <Calendar size={18} className="opacity-90" />
            <span>Senate Meetings</span>
          </a>
          <a
            href="#"
            className={getMobileNavClass('Senate Meetings') + ' lg:hidden'}
            onClick={(e) => handleNavClick(e, 'Senate Meetings')}
          >
            <Calendar size={18} className="opacity-90 shrink-0" />
            <span>Senate Meetings</span>
          </a>

          <div className="relative max-lg:w-full" ref={minutesRef}>
            <a
              href="#"
              className={`${getDesktopNavClass('Minutes')} max-lg:hidden ${isMinutesOpen ? DESKTOP_NAV_ACTIVE : ''}`}
              onClick={(e) => handleNavClick(e, 'Minutes')}
              aria-expanded={isMinutesOpen}
              aria-haspopup="dialog"
            >
              <div className="relative flex min-w-[22px] items-center justify-center">
                <BookOpen size={18} className="opacity-90" />
                {publishedWithFiles.length > 0 && (
                  <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[0.65rem] font-bold leading-none text-white shadow-[0_0_0_2px_#030F26]">
                    {publishedWithFiles.length > 9 ? '9+' : publishedWithFiles.length}
                  </span>
                )}
              </div>
              <span>Minutes</span>
            </a>
            <a
              href="#"
              className={`${getMobileNavClass('Minutes', isMinutesOpen)} lg:hidden`}
              onClick={(e) => handleNavClick(e, 'Minutes')}
              aria-expanded={isMinutesOpen}
              aria-haspopup="dialog"
            >
              <div className="relative flex min-w-[22px] items-center justify-center shrink-0">
                <BookOpen size={18} className="opacity-90" />
                {publishedWithFiles.length > 0 && (
                  <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[0.65rem] font-bold leading-none text-white shadow-[0_0_0_2px_#030F26]">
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

          <div className="relative max-lg:w-full" ref={notificationRef}>
            <a
              href="#"
              className={`${getDesktopNavClass('Notifications')} max-lg:hidden ${isNotificationOpen ? DESKTOP_NAV_ACTIVE : ''}`}
              onClick={(e) => handleNavClick(e, 'Notifications')}
              aria-expanded={isNotificationOpen}
              aria-haspopup="dialog"
            >
              <div className="relative flex min-w-[22px] items-center justify-center">
                <Bell size={18} className="opacity-90" />
                {unreadCount > 0 && (
                  <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[0.65rem] font-bold leading-none text-white shadow-[0_0_0_2px_#030F26]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              <span>Notifications</span>
            </a>
            <a
              href="#"
              className={`${getMobileNavClass('Notifications', isNotificationOpen)} lg:hidden`}
              onClick={(e) => handleNavClick(e, 'Notifications')}
              aria-expanded={isNotificationOpen}
              aria-haspopup="dialog"
            >
              <div className="relative flex min-w-[22px] items-center justify-center shrink-0">
                <Bell size={18} className="opacity-90" />
                {unreadCount > 0 && (
                  <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[0.65rem] font-bold leading-none text-white shadow-[0_0_0_2px_#030F26]">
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
              onSubmitNow={(notif, meetingId) => {
                if (!notif.isRead) markAsRead(notif._id);
                setIsNotificationOpen(false);
                closeMobileMenu();
                const submitBase =
                  normalizeRole(getCurrentRole()) === 'vp'
                    ? '/vp-dashboard/submit-agenda'
                    : '/submit-agenda';
                if (meetingId) {
                  localStorage.setItem('pendingMeetingId', meetingId);
                  navigate(
                    `${submitBase}?meetingId=${encodeURIComponent(meetingId)}`,
                  );
                } else {
                  navigate(submitBase);
                }
              }}
            />
          </div>
        </div>

        {/* Profile / Login */}
        <div className="mt-auto border-t border-white/10 p-4 lg:mt-0 lg:border-0 lg:p-0">
          {currentUser ? (
            <div className="relative w-full lg:w-auto" ref={profileRef}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-white transition-colors hover:bg-white/10 lg:w-auto lg:gap-2.5 lg:px-3 lg:py-1.5"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                aria-expanded={isProfileOpen}
              >
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || 'User')}&background=0ea5e9&color=fff&bold=true`}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-full lg:h-7 lg:w-7"
                />
                <div className="flex min-w-0 flex-1 flex-col items-start text-left lg:flex-none">
                  <span className="truncate text-sm font-semibold leading-tight">
                    {currentUser.name?.split(' ')[0] || 'User'}
                  </span>
                  <span className="truncate text-xs capitalize tracking-wide text-[#94a3b8]">
                    {currentUser.role?.replace(/_/g, ' ')}
                  </span>
                </div>
              </button>

              {isProfileOpen && (
                <div className="absolute bottom-full left-0 right-0 z-[200] mb-2 flex flex-col rounded-xl border border-gray-100 bg-white py-2 text-gray-800 shadow-2xl lg:bottom-auto lg:left-auto lg:right-0 lg:top-[calc(100%+12px)] lg:mb-0 lg:w-[220px]">
                  <div className="flex flex-col border-b border-gray-100 px-5 py-3">
                    <span className="truncate text-[0.95rem] font-bold text-[#0f172a]">{currentUser.name}</span>
                    <span className="mt-1 truncate text-[0.8rem] text-[#64748b]">{currentUser.email}</span>
                  </div>
                  <div className="p-2">
                    <button
                      type="button"
                      className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-none bg-transparent px-3 py-2.5 text-left text-[0.9rem] font-medium text-[#ef4444] transition-colors hover:bg-red-50 hover:text-red-700"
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
              type="button"
              className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-white/40 bg-transparent px-4 py-3 text-[0.9rem] font-medium text-white transition-all hover:border-white hover:bg-white/10 lg:w-auto lg:py-2"
              onClick={() => {
                closeMobileMenu();
                navigate('/login');
              }}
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
