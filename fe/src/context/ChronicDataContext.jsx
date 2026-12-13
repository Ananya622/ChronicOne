import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { getTodayDate } from '../utils/dateUtils';
import { getEffectiveUserHabits } from '../constants/conditions';
import { normalizeCheckIn } from '../utils/checkInUtils';

const ChronicDataContext = createContext(null);

const DEFAULT_STREAK_STATS = {
  currentStreak: 0,
  bestStreak: 0,
  graceDaysTotal: 2,
  graceDaysUsed: 0,
  graceDaysRemaining: 2,
  graceUsedToday: false,
  relapse: false,
  recoveryActive: false,
  recoveryDays: 0,
  recoveryGoal: 3,
  recoveryComplete: false,
  recoveryBonusAvailable: false,
  recoveryBonusUsed: false,
  status: 'INITIAL',
  statusLabel: '🌱 Not started',
};

export function ChronicDataProvider({ children }) {
  const { user } = useAuth();
  const [checkIns, setCheckIns] = useState([]);
  const [healthRecords, setHealthRecords] = useState([]);
  const [moodRecords, setMoodRecords] = useState([]);
  const [streakStats, setStreakStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [synced, setSynced] = useState(false);
  const [syncError, setSyncError] = useState(null);

  const syncAllData = useCallback(async () => {
    if (!user) return null;
    setLoading(true);
    setSyncError(null);

    try {
      const results = await Promise.allSettled([
        api.get('/api/checkin'),
        api.get('/api/streak'),
        api.get('/api/health-records'),
        api.get('/api/wellness/mood'),
      ]);

      const [checkInsOutcome, streakOutcome, healthOutcome, moodOutcome] = results;
      const errors = [];

      if (checkInsOutcome.status === 'fulfilled') {
        const val = checkInsOutcome.value;
        if (val && Array.isArray(val.checkIns)) {
          setCheckIns(val.checkIns);
        }
      } else {
        errors.push(checkInsOutcome.reason?.message || 'Failed to load check-ins.');
      }

      if (streakOutcome.status === 'fulfilled') {
        if (streakOutcome.value) {
          setStreakStats(streakOutcome.value);
        }
      } else {
        errors.push(streakOutcome.reason?.message || 'Failed to load streak stats.');
      }

      if (healthOutcome.status === 'fulfilled') {
        const val = healthOutcome.value;
        if (val && Array.isArray(val.records)) {
          setHealthRecords(val.records);
        }
      } else {
        errors.push(healthOutcome.reason?.message || 'Failed to load health records.');
      }

      if (moodOutcome.status === 'fulfilled') {
        const val = moodOutcome.value;
        if (val && Array.isArray(val.moods)) {
          setMoodRecords(val.moods);
        }
      } else {
        errors.push(moodOutcome.reason?.message || 'Failed to load mood records.');
      }

      if (errors.length > 0) {
        setSyncError(errors[0]);
      } else {
        setSynced(true);
      }
    } catch (err) {
      setSyncError(err.message || 'Unable to sync data from ChronicOne server.');
    } finally {
      setLoading(false);
    }
  }, [user?._id, user?.id]);

  useEffect(() => {
    if (!user) {
      setCheckIns([]);
      setHealthRecords([]);
      setMoodRecords([]);
      setStreakStats(null);
      setSynced(false);
      setSyncError(null);
      setLoading(false);
      return;
    }
    syncAllData();
  }, [user?._id, user?.id, syncAllData]);

  const userHabits = useMemo(() => getEffectiveUserHabits(user), [user]);

  const sortedCheckIns = useMemo(() => {
    return [...checkIns]
      .map((c) => normalizeCheckIn(c, userHabits))
      .filter(Boolean)
      .sort((a, b) => new Date(a.date + 'T00:00:00') - new Date(b.date + 'T00:00:00'));
  }, [checkIns, userHabits]);

  const sortedHealthRecords = useMemo(() => {
    return [...healthRecords].sort(
      (a, b) => new Date(b.date + 'T00:00:00') - new Date(a.date + 'T00:00:00')
    );
  }, [healthRecords]);

  const sortedMoodRecords = useMemo(() => {
    return [...moodRecords].sort(
      (a, b) => new Date(b.date + 'T00:00:00') - new Date(a.date + 'T00:00:00')
    );
  }, [moodRecords]);

  const todayDate = getTodayDate();

  const todayCheckIn = useMemo(
    () => sortedCheckIns.find((c) => c.date === todayDate) || null,
    [sortedCheckIns, todayDate]
  );

  const todayMood = useMemo(
    () => sortedMoodRecords.find((m) => m.date === todayDate) || null,
    [sortedMoodRecords, todayDate]
  );

  const saveCheckIn = useCallback(async ({ date, habits, notes }) => {
    const res = await api.post('/api/checkin', { date, habits, notes });
    if (res && res.checkIn) {
      setCheckIns((prev) => {
        const idx = prev.findIndex((c) => c.date === res.checkIn.date);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = res.checkIn;
          return next;
        }
        return [...prev, res.checkIn];
      });
    }
    if (res && res.streakStats) {
      setStreakStats(res.streakStats);
    } else {
      const latestStreak = await api.get('/api/streak').catch(() => null);
      if (latestStreak) setStreakStats(latestStreak);
    }
    return res;
  }, []);

  const saveHealthReading = useCallback(async ({ type, value, unit, date }) => {
    const res = await api.post('/api/health-records', { type, value, unit, date });
    if (res && res.record) {
      setHealthRecords((prev) => {
        const idx = prev.findIndex(
          (r) => r.type === res.record.type && r.date === res.record.date
        );
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = res.record;
          return next;
        }
        return [res.record, ...prev];
      });
    }
    return res;
  }, []);

  const saveMood = useCallback(async ({ mood, date }) => {
    const res = await api.post('/api/wellness/mood', { mood, date });
    if (res && res.record) {
      setMoodRecords((prev) => {
        const idx = prev.findIndex((m) => m.date === res.record.date);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = res.record;
          return next;
        }
        return [res.record, ...prev];
      });
    }
    return res;
  }, []);

  return (
    <ChronicDataContext.Provider
      value={{
        checkIns: sortedCheckIns,
        healthRecords: sortedHealthRecords,
        moodRecords: sortedMoodRecords,
        streakStats: streakStats || DEFAULT_STREAK_STATS,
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
      }}
    >
      {children}
    </ChronicDataContext.Provider>
  );
}

export function useChronicData() {
  const ctx = useContext(ChronicDataContext);
  if (!ctx) {
    throw new Error('useChronicData must be used within a ChronicDataProvider');
  }
  return ctx;
}
