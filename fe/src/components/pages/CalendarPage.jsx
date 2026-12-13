import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useChronicData } from '../../context/ChronicDataContext';
import { getAppCalendarYearMonth } from '../../utils/dateUtils';
import Sidebar from '../layout/Sidebar';
import TopNavbar from '../layout/TopNavbar';
import CalendarHeatmap from '../calendar/CalendarHeatmap';
import MonthlySummaryCard from '../calendar/MonthlySummaryCard';
import DayDetailsModal from '../calendar/DayDetailsModal';
import DailyCheckInModal from '../checkin/DailyCheckInModal';

export default function CalendarPage() {
  const {
    checkIns,
    healthRecords,
    moodRecords,
    todayCheckIn,
    userHabits,
    loading,
    synced,
    syncError,
    syncAllData,
    saveCheckIn,
  } = useChronicData();
  const location = useLocation();
  const navigate = useNavigate();

  const initialYm = getAppCalendarYearMonth();
  const [yearMonth, setYearMonth] = useState(initialYm);
  const [selectedDay, setSelectedDay] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkinModalOpen, setCheckinModalOpen] = useState(false);

  // Support clicking a day from Dashboard's 7-day mini calendar
  useEffect(() => {
    const focusDate = location.state?.focusDate;
    if (!focusDate) return;

    const parts = focusDate.split('-').map(Number);
    if (parts.length === 3) {
      const [y, m, d] = parts;
      const monthIdx = m - 1;
      setYearMonth({ year: y, month: monthIdx });
      const checkIn = checkIns.find((c) => c.date === focusDate) || null;
      setSelectedDay({ dateStr: focusDate, checkIn, day: d, month: monthIdx, year: y });
    }
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.state, location.pathname, navigate, checkIns]);

  // Keep selectedDay synced if checkIns change while modal is open
  useEffect(() => {
    if (!selectedDay) return;
    const latest = checkIns.find((c) => c.date === selectedDay.dateStr) || null;
    if (latest !== selectedDay.checkIn) {
      setSelectedDay((prev) => (prev ? { ...prev, checkIn: latest } : null));
    }
  }, [checkIns]);

  return (
    <>
      <div className="ambient-glow-mesh"></div>

      <div className="app-container">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenCheckin={() => setCheckinModalOpen(true)}
        />

        <main className="main-wrapper">
          <TopNavbar
            onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
            showDatePill={false}
          />

          <div className="calendar-content-container">
            {syncError && (
              <div className="sync-status-banner error" role="alert">
                <span>⚠️ Could not load calendar history: {syncError}</span>
                <button
                  type="button"
                  className="btn-add-reading"
                  onClick={syncAllData}
                  disabled={loading}
                >
                  {loading ? 'Retrying...' : 'Retry'}
                </button>
              </div>
            )}

            {!synced && loading ? (
              <div className="sync-status-banner">
                <span>Loading your calendar heatmap from MongoDB Atlas...</span>
              </div>
            ) : (
              <>
                <CalendarHeatmap
                  checkIns={checkIns}
                  userHabits={userHabits}
                  year={yearMonth.year}
                  month={yearMonth.month}
                  onMonthChange={(nextYear, nextMonth) =>
                    setYearMonth({ year: nextYear, month: nextMonth })
                  }
                  selectedDate={selectedDay?.dateStr || null}
                  onSelectDate={(dayInfo) => setSelectedDay(dayInfo)}
                />

                <MonthlySummaryCard
                  checkIns={checkIns}
                  userHabits={userHabits}
                  year={yearMonth.year}
                  month={yearMonth.month}
                />
              </>
            )}
          </div>
        </main>
      </div>

      <DayDetailsModal
        selectedDay={selectedDay}
        userHabits={userHabits}
        healthRecords={healthRecords}
        moodRecords={moodRecords}
        onClose={() => setSelectedDay(null)}
      />

      <DailyCheckInModal
        isOpen={checkinModalOpen}
        userHabits={userHabits}
        todayCheckIn={todayCheckIn}
        onSubmitCheckIn={saveCheckIn}
        onClose={() => setCheckinModalOpen(false)}
      />
    </>
  );
}
