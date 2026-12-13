import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChronicData } from '../../context/ChronicDataContext';
import { CONDITIONS_CONFIG } from '../../constants/conditions';
import Sidebar from '../layout/Sidebar';
import TopNavbar from '../layout/TopNavbar';
import StreakStatGrid from '../dashboard/StreakStatGrid';
import TodayHabitsList from '../dashboard/TodayHabitsList';
import BiomarkersSection from '../dashboard/BiomarkersSection';
import BehavioralInsightCard from '../dashboard/BehavioralInsightCard';
import MoodPicker from '../dashboard/MoodPicker';
import MiniCalendar7Day from '../dashboard/MiniCalendar7Day';
import AchievementsCard from '../dashboard/AchievementsCard';
import RecentActivityCard from '../dashboard/RecentActivityCard';
import DailyCheckInModal from '../checkin/DailyCheckInModal';
import AddReadingModal from '../dashboard/AddReadingModal';
import FeatureModals from '../dashboard/FeatureModals';
import ProfileModal from '../dashboard/ProfileModal';
import RemindersModal from '../dashboard/RemindersModal';

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    checkIns,
    healthRecords,
    moodRecords,
    streakStats,
    todayCheckIn,
    todayMood,
    userHabits,
    loading,
    synced,
    syncError,
    syncAllData,
    saveCheckIn,
    saveHealthReading,
    saveMood,
  } = useChronicData();

  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkinModalOpen, setCheckinModalOpen] = useState(false);
  const [targetHabitId, setTargetHabitId] = useState(null);
  const [readingModalOpen, setReadingModalOpen] = useState(false);
  const [preselectedBiomarker, setPreselectedBiomarker] = useState('');
  const [activeFeatureModal, setActiveFeatureModal] = useState(null);

  // Handle cross-page sidebar modal intents (e.g., from CalendarPage)
  useEffect(() => {
    const openModal = location.state?.openModal;
    if (!openModal) return;

    if (openModal === 'checkin') {
      setTargetHabitId(null);
      setCheckinModalOpen(true);
    } else if (openModal === 'health') {
      setPreselectedBiomarker('');
      setReadingModalOpen(true);
    } else {
      setActiveFeatureModal(openModal);
    }

    navigate(location.pathname, { replace: true, state: {} });
  }, [location.state, location.pathname, navigate]);

  const hour = new Date().getHours();
  let greeting = 'Good day';
  if (hour >= 5 && hour < 12) greeting = 'Good morning';
  else if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
  else if (hour >= 17 && hour < 22) greeting = 'Good evening';
  else greeting = 'Good night';

  const firstName = user?.name ? user.name.split(' ')[0] : 'Friend';

  let greetingSubtext =
    'Here is your chronic condition adherence and resilience summary for today.';
  if (checkIns.length === 0) {
    greetingSubtext =
      '✨ Welcome! Today is Day 1 of your health journey. Complete your check-in below to start your streak!';
  } else if (checkIns.length === 1 && todayCheckIn) {
    greetingSubtext = '🔥 Day 1 Check-in Complete! ';
  }

  const adherencePercent = todayCheckIn ? Math.round(todayCheckIn.dailyScore * 100) : 0;
  const dayNum = checkIns.length + (todayCheckIn ? 0 : 1);

  const openCheckIn = (habitId = null) => {
    setTargetHabitId(habitId);
    setCheckinModalOpen(true);
  };

  const openAddReading = (metricKey = '') => {
    setPreselectedBiomarker(metricKey);
    setReadingModalOpen(true);
  };

  return (
    <>
      <div className="ambient-glow-mesh"></div>

      <div className="app-container">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenCheckin={() => openCheckIn(null)}
          onOpenFeatureModal={(navKey) => {
            if (navKey === 'health') {
              openAddReading('');
            } else {
              setActiveFeatureModal(navKey);
            }
          }}
        />

        <main className="main-wrapper">
          <TopNavbar onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)} showDatePill />

          {syncError && (
            <div className="sync-status-banner error" role="alert">
              <span>⚠️ Could not sync your latest records: {syncError}</span>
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
              <span>Loading your health dashboard from MongoDB Atlas...</span>
            </div>
          ) : (
            <>

          {/* Welcome Hero Section */}
          <section className="welcome-hero-card">
            <div className="welcome-left">
              <h1 className="greeting-text" id="userGreetingTitle">
                {greeting}, {firstName} 👋
              </h1>
              <p className="greeting-subtext">{greetingSubtext}</p>

              <div className="conditions-tag-row" id="userConditionsTagRow">
                {checkIns.length === 0 ? (
                  <span
                    className="condition-pill"
                    style={{
                      background: 'rgba(99, 102, 241, 0.2)',
                      color: '#818CF8',
                      borderColor: 'rgba(99, 102, 241, 0.4)',
                    }}
                  >
                    <span>🌟</span> <span>Day 1</span>
                  </span>
                ) : (
                  <span
                    className="condition-pill"
                    style={{
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: '#10B981',
                      borderColor: 'rgba(16, 185, 129, 0.3)',
                    }}
                  >
                    <span>🗓️</span> <span>Day {dayNum}</span>
                  </span>
                )}

                {user?.conditions && user.conditions.length > 0 ? (
                  user.conditions.map((condKey) => {
                    if (condKey.startsWith('custom:')) {
                      return (
                        <span key={condKey} className="condition-pill">
                          <span>✨</span> <span>{condKey.replace('custom:', '')}</span>
                        </span>
                      );
                    }
                    if (condKey === 'prefer_not_to_say') {
                      return (
                        <span key={condKey} className="condition-pill">
                          <span>🔒</span> <span>General Wellness</span>
                        </span>
                      );
                    }
                    const config = CONDITIONS_CONFIG[condKey];
                    return (
                      <span key={condKey} className="condition-pill">
                        <span>{config ? config.icon : '🩺'}</span>{' '}
                        <span>{config ? config.name : condKey}</span>
                      </span>
                    );
                  })
                ) : (
                  <span className="condition-pill">
                    <span>🌱</span> <span>General Wellness</span>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              id="btnHeroCheckin"
              className={`welcome-cta-btn ${todayCheckIn ? 'completed' : ''}`}
              onClick={() => openCheckIn(null)}
            >
              <CheckCircle2 size={18} />
              <span id="heroCheckinBtnText">
                {todayCheckIn
                  ? `✓ Today's Check-in (${adherencePercent}%)`
                  : checkIns.length === 0
                  ? 'Complete Day 1 Check-in'
                  : "Complete Today's Check-in"}
              </span>
            </button>
          </section>

          {/* Core Streak & Metrics Grid */}
          <StreakStatGrid
            streakStats={streakStats}
            todayCheckIn={todayCheckIn}
            historyCount={checkIns.length}
            totalHabits={userHabits.length}
          />

          {/* 2-Column Main Body */}
          <div className="dashboard-columns-grid">
            <div className="column-section">
              <TodayHabitsList
                userHabits={userHabits}
                todayCheckIn={todayCheckIn}
                onEditHabit={(habitId) => openCheckIn(habitId)}
              />

              <BiomarkersSection
                user={user}
                healthRecords={healthRecords}
                onOpenAddReading={openAddReading}
              />

              <BehavioralInsightCard historyCount={checkIns.length} streakStats={streakStats} />
            </div>

            <div className="column-section">
              <MoodPicker todayMood={todayMood} onSaveMood={saveMood} />

              <MiniCalendar7Day checkIns={checkIns} userHabits={userHabits} />

              <AchievementsCard
                historyCount={checkIns.length}
                streakStats={streakStats}
                onViewAll={() => setActiveFeatureModal('achievements')}
              />

              <RecentActivityCard
                checkIns={checkIns}
                healthRecords={healthRecords}
                moodRecords={moodRecords}
                userHabits={userHabits}
              />
            </div>
          </div>
            </>
          )}
        </main>
      </div>

      <DailyCheckInModal
        isOpen={checkinModalOpen}
        userHabits={userHabits}
        todayCheckIn={todayCheckIn}
        targetHabitId={targetHabitId}
        onSubmitCheckIn={saveCheckIn}
        onClose={() => {
          setCheckinModalOpen(false);
          setTargetHabitId(null);
        }}
      />

      <AddReadingModal
        isOpen={readingModalOpen}
        preselectedType={preselectedBiomarker}
        user={user}
        healthRecords={healthRecords}
        onSaveReading={saveHealthReading}
        onClose={() => setReadingModalOpen(false)}
      />

      <FeatureModals
        activeModal={activeFeatureModal}
        checkIns={checkIns}
        moodRecords={moodRecords}
        streakStats={streakStats}
        onClose={() => setActiveFeatureModal(null)}
      />

      <ProfileModal
        isOpen={activeFeatureModal === 'profile'}
        onClose={() => setActiveFeatureModal(null)}
      />

      <RemindersModal
        isOpen={activeFeatureModal === 'reminders'}
        onClose={() => setActiveFeatureModal(null)}
      />
    </>
  );
}
