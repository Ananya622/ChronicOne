import React from 'react';
import { Calendar, Menu } from 'lucide-react';
import { APP_TIMEZONE } from '../../utils/dateUtils';

export default function TopNavbar({ onToggleMobileMenu, showDatePill = true }) {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    timeZone: APP_TIMEZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="top-navbar">
      <button
        type="button"
        className="mobile-menu-toggle"
        id="mobileMenuToggle"
        aria-label="Toggle Navigation Menu"
        onClick={onToggleMobileMenu}
      >
        <Menu size={18} />
        <span>Menu</span>
      </button>

      {showDatePill && (
        <div className="date-pill" id="currentDateDisplay">
          <Calendar size={14} style={{ color: 'var(--primary-teal)' }} />
          <span id="liveFormattedDate">{formattedDate}</span>
        </div>
      )}
    </header>
  );
}
