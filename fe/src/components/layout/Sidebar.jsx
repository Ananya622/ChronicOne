import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  Home,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Smile,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChronicData } from '../../context/ChronicDataContext';
import { getUserInitials } from '../../utils/dateUtils';

const NAV_MODAL_ITEMS = [
  { key: 'progress', label: 'Progress', Icon: TrendingUp },
  { key: 'health', label: 'Health', Icon: Activity },
  { key: 'wellness', label: 'Wellness', Icon: Smile },
  { key: 'recovery', label: 'Recovery', Icon: RefreshCw },
  { key: 'achievements', label: 'Achievements', Icon: Award },
  { key: 'journal', label: 'Journal', Icon: BookOpen },
  { key: 'reminders', label: 'Reminders', Icon: Bell },
  { key: 'profile', label: 'Profile', Icon: User },
];

export default function Sidebar({ mobileOpen, onCloseMobile, onOpenCheckin, onOpenFeatureModal }) {
  const { user, activeTheme, toggleTheme, logout } = useAuth();
  const { todayCheckIn } = useChronicData();
  const location = useLocation();
  const navigate = useNavigate();

  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/dashboard.html';
  const isCalendar = location.pathname === '/calendar' || location.pathname === '/calendar.html';

  const handleNavAction = (navKey) => {
    if (onCloseMobile) onCloseMobile();
    if (navKey === 'checkin') {
      if (onOpenCheckin) {
        onOpenCheckin();
      } else {
        navigate('/dashboard', { state: { openModal: 'checkin' } });
      }
      return;
    }

    if (isDashboard && onOpenFeatureModal) {
      onOpenFeatureModal(navKey);
    } else {
      navigate('/dashboard', { state: { openModal: navKey } });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`} id="appSidebar">
        <div
          className="sidebar-header"
          onClick={() => {
            if (onCloseMobile) onCloseMobile();
            navigate('/dashboard');
          }}
          style={{ cursor: 'pointer' }}
        >
          <ShieldCheck className="brand-icon" />
          <span className="brand-title">ChronicOne</span>
          <button
            type="button"
            className="sidebar-mobile-close"
            aria-label="Close Navigation Menu"
            onClick={(e) => {
              e.stopPropagation();
              if (onCloseMobile) onCloseMobile();
            }}
          >
            <X size={18} />
          </button>
        </div>

      <nav className="sidebar-nav">
        <Link
          to="/dashboard"
          className={`nav-link ${isDashboard ? 'active' : ''}`}
          onClick={onCloseMobile}
        >
          <Home size={18} />
          <span>Home</span>
        </Link>

        <button
          type="button"
          className="nav-link"
          id="navCheckinBtn"
          onClick={() => handleNavAction('checkin')}
        >
          <CalendarCheck size={18} />
          <span>Daily Check-in</span>
          {isDashboard && (
            <span
              className="nav-badge-pill"
              id="navCheckinBadge"
              style={
                todayCheckIn
                  ? { background: 'rgba(16, 185, 129, 0.2)', color: '#10B981' }
                  : undefined
              }
            >
              {todayCheckIn ? 'Done' : 'Pending'}
            </span>
          )}
        </button>

        <Link
          to="/calendar"
          className={`nav-link ${isCalendar ? 'active' : ''}`}
          id="navCalendarLink"
          onClick={onCloseMobile}
        >
          <Calendar size={18} />
          <span>Calendar</span>
        </Link>

        {NAV_MODAL_ITEMS.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            className="nav-link"
            data-nav={key}
            onClick={() => handleNavAction(key)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile-pill">
          <div className="user-avatar-circle" id="sidebarAvatar">
            {getUserInitials(user?.name)}
          </div>
          <div className="user-info-text">
            <div className="user-info-name" id="sidebarUserName">
              {user?.name || 'Loading...'}
            </div>
            <div className="user-info-email" id="sidebarUserEmail">
              {user?.email || 'user@example.com'}
            </div>
          </div>
        </div>

        <div className="sidebar-action-row">
          <button
            type="button"
            id="themeToggleBtn"
            className="btn-sidebar-icon"
            title="Toggle Light/Dark Theme"
            aria-label="Toggle Theme"
            onClick={toggleTheme}
          >
            {activeTheme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <button
            type="button"
            id="btnLogout"
            className="btn-sidebar-icon"
            title="Sign Out of Account"
            aria-label="Sign Out"
            onClick={handleLogout}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
