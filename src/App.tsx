import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Chapter, DailyLog, SecurityRecord, SubjectId, TimerSubjectId, UserProfile } from './types';
import {
  addTimerSession,
  getAllDailyLogs,
  getDailyLog,
  getLocalDateString,
  getProfile,
  getSecurityRecord,
  requestPersistentStorage,
  saveChapter,
  saveDailyLog,
  saveProfile,
  seedChaptersIfEmpty,
} from './services/db';
import { computeMetrics } from './services/analytics';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useAutoLock } from './hooks/useAutoLock';
import { PatternLockScreen } from './components/PatternLockScreen';
import { Header } from './components/Header';
import { KpiOverviewStrip } from './components/KpiOverviewStrip';
import { QuickLoggerAndTimer } from './components/QuickLoggerAndTimer';
import { WeeklyActivityChart } from './components/WeeklyActivityChart';
import { SyllabusTracker } from './components/SyllabusTracker';
import { SettingsBackupModal } from './components/SettingsBackupModal';
import { OnboardingNameModal } from './components/OnboardingNameModal';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [securityRecord, setSecurityRecord] = useState<SecurityRecord | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [changingPattern, setChangingPattern] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [isPersistentStorage, setIsPersistentStorage] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const pwa = usePWAInstall();

  const loadWorkspaceData = useCallback(async () => {
    const [sec, prof, chs, allLogs, persisted] = await Promise.all([
      getSecurityRecord(),
      getProfile(),
      seedChaptersIfEmpty(),
      getAllDailyLogs(),
      requestPersistentStorage(),
    ]);
    setSecurityRecord(sec);
    setProfile(prof);
    setChapters(chs);
    setLogs(allLogs);
    setIsPersistentStorage(persisted);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  useEffect(() => {
    if (profile?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [profile?.theme]);

  const handleLockNow = useCallback(() => {
    setShowSettings(false);
    setIsUnlocked(false);
  }, []);

  useAutoLock(profile?.autoLockMinutes ?? 0, isUnlocked, handleLockNow);

  const todayDate = getLocalDateString();
  const todayLog: DailyLog = useMemo(() => {
    return (
      logs.find((l) => l.date === todayDate) ?? {
        date: todayDate,
        mathsVideos: 0,
        englishVideos: 0,
        gsVideos: 0,
        totalMinutesStudied: 0,
        revisionCompleted: false,
        notes: '',
      }
    );
  }, [logs, todayDate]);

  const metrics = useMemo(() => {
    if (!profile) return null;
    return computeMetrics(profile, chapters, logs);
  }, [profile, chapters, logs]);

  const upsertTodayLog = async (mutator: (log: DailyLog) => DailyLog) => {
    const current = await getDailyLog(todayDate);
    const updated = mutator(current);
    await saveDailyLog(updated);
    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.date === todayDate);
      if (idx === -1) return [...prev, updated];
      const next = [...prev];
      next[idx] = updated;
      return next;
    });
  };

  const handleChapterDelta = async (chapterId: string, delta: 1 | -1) => {
    const target = chapters.find((c) => c.id === chapterId);
    if (!target) return;
    const nextCompleted = Math.max(0, Math.min(target.totalVideos, target.completedVideos + delta));
    if (nextCompleted === target.completedVideos) return;

    const updatedChapter: Chapter = {
      ...target,
      completedVideos: nextCompleted,
      lastUpdatedAt: Date.now(),
    };
    await saveChapter(updatedChapter);
    setChapters((prev) => prev.map((c) => (c.id === chapterId ? updatedChapter : c)));

    await upsertTodayLog((log) => {
      const key = `${target.subject}Videos` as 'mathsVideos' | 'englishVideos' | 'gsVideos';
      return { ...log, [key]: Math.max(0, log[key] + delta) };
    });
  };

  const handleQuickVideoDelta = async (subject: SubjectId, delta: 1 | -1) => {
    const subChapters = chapters.filter((c) => c.subject === subject);
    const targetChapter =
      delta === 1
        ? subChapters.find((c) => c.completedVideos < c.totalVideos)
        : [...subChapters].reverse().find((c) => c.completedVideos > 0);

    if (targetChapter) {
      await handleChapterDelta(targetChapter.id, delta);
    } else {
      await upsertTodayLog((log) => {
        const key = `${subject}Videos` as 'mathsVideos' | 'englishVideos' | 'gsVideos';
        return { ...log, [key]: Math.max(0, log[key] + delta) };
      });
    }
  };

  const handleUpdateTotalVideos = async (chapterId: string, newTotal: number) => {
    const target = chapters.find((c) => c.id === chapterId);
    if (!target) return;
    const updated: Chapter = {
      ...target,
      totalVideos: newTotal,
      completedVideos: Math.min(target.completedVideos, newTotal),
      lastUpdatedAt: Date.now(),
    };
    await saveChapter(updated);
    setChapters((prev) => prev.map((c) => (c.id === chapterId ? updated : c)));
  };

  const handleLogStudyMinutes = async (minutes: number, subject: TimerSubjectId) => {
    const now = Date.now();
    await addTimerSession({
      id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
      date: todayDate,
      subject,
      startedAt: now - minutes * 60000,
      endedAt: now,
      durationSeconds: minutes * 60,
    });
    await upsertTodayLog((log) => ({
      ...log,
      totalMinutesStudied: log.totalMinutesStudied + minutes,
    }));
  };

  const handleToggleRevision = async () => {
    await upsertTodayLog((log) => ({ ...log, revisionCompleted: !log.revisionCompleted }));
  };

  const handleCreateProfile = async (name: string) => {
    const newProfile: UserProfile = {
      id: 'primary',
      userName: name,
      targetExamDate: '2027-07-01',
      targetDays: 90,
      startDate: getLocalDateString(),
      dailyVideoTarget: 9,
      dailyHourTarget: 8.5,
      sundayRevisionMode: true,
      theme: 'light',
      autoLockMinutes: 15,
      lastBackupAt: null,
    };
    await saveProfile(newProfile);
    setProfile(newProfile);
  };

  const handleSaveProfile = async (updated: UserProfile) => {
    await saveProfile(updated);
    setProfile(updated);
  };

  const handleInstallClick = async () => {
    const res = await pwa.triggerInstall();
    if (res === 'ios') setShowIOSGuide(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#09090B] text-xs font-mono text-[#64748B]">
        Initializing Local Workspace...
      </div>
    );
  }

  if (changingPattern) {
    return (
      <PatternLockScreen
        securityRecord={securityRecord}
        userName={profile?.userName}
        mode="change"
        onSuccess={(rec) => {
          setSecurityRecord(rec);
          setChangingPattern(false);
        }}
        onCancel={() => setChangingPattern(false)}
      />
    );
  }

  if (!isUnlocked) {
    return (
      <PatternLockScreen
        securityRecord={securityRecord}
        userName={profile?.userName}
        onSuccess={(rec) => {
          setSecurityRecord(rec);
          setIsUnlocked(true);
        }}
      />
    );
  }

  if (!profile || !metrics) {
    return <OnboardingNameModal onComplete={handleCreateProfile} />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#09090B] pb-12">
      <Header
        profile={profile}
        metrics={metrics}
        canInstall={pwa.canInstall}
        onInstallClick={handleInstallClick}
        onToggleTheme={() =>
          handleSaveProfile({ ...profile, theme: profile.theme === 'dark' ? 'light' : 'dark' })
        }
        onOpenSettings={() => setShowSettings(true)}
        onLockNow={handleLockNow}
      />

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <KpiOverviewStrip profile={profile} metrics={metrics} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <QuickLoggerAndTimer
            todayLog={todayLog}
            onQuickVideoDelta={handleQuickVideoDelta}
            onLogStudyMinutes={handleLogStudyMinutes}
            onToggleRevision={handleToggleRevision}
          />
          <WeeklyActivityChart profile={profile} metrics={metrics} />
        </div>

        <SyllabusTracker
          chapters={chapters}
          onChapterDelta={handleChapterDelta}
          onUpdateTotalVideos={handleUpdateTotalVideos}
        />
      </main>

      {showSettings && (
        <SettingsBackupModal
          profile={profile}
          isPersistentStorage={isPersistentStorage}
          onSaveProfile={handleSaveProfile}
          onRequestChangePattern={() => {
            setShowSettings(false);
            setChangingPattern(true);
          }}
          onRestoreComplete={() => {
            setShowSettings(false);
            loadWorkspaceData();
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
              Install on iPhone / iPad
            </h3>
            <p className="text-xs text-[#475569] dark:text-[#A1A1AA]">
              1. Tap the <strong>Share</strong> icon in Safari.<br />
              2. Scroll down and tap <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2 text-xs font-medium rounded-md bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
