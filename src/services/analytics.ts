import { Chapter, DailyLog, UserProfile } from '../types';
import { getLocalDateString } from './db';

export interface DashboardMetrics {
  todayDate: string;
  todayVideos: number;
  todayMinutes: number;
  todayPercent: number;
  weeklyVideos: number;
  weeklyTargetVideos: number;
  weeklyMinutes: number;
  weeklyPercent: number;
  rollingSpeed: number;
  requiredSpeed: number;
  paceStatus: 'AHEAD' | 'ON_TRACK' | 'BEHIND' | 'IDLE';
  projectedFinishDate: string | null;
  totalSyllabusVideos: number;
  totalCompletedVideos: number;
  overallPercent: number;
  currentStreak: number;
  bestStreak: number;
  dayNumber: number;
  daysRemaining: number;
  last7Days: {
    date: string;
    label: string;
    maths: number;
    english: number;
    gs: number;
    totalVideos: number;
    hours: number;
  }[];
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function diffDays(a: string, b: string): number {
  const ms = parseLocalDate(b).getTime() - parseLocalDate(a).getTime();
  return Math.floor(ms / 86400000);
}

export function formatMinutes(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function computeMetrics(
  profile: UserProfile,
  chapters: Chapter[],
  logs: DailyLog[]
): DashboardMetrics {
  const todayDate = getLocalDateString();
  const logMap = new Map<string, DailyLog>();
  for (const l of logs) logMap.set(l.date, l);

  const todayLog = logMap.get(todayDate);
  const todayVideos = todayLog
    ? todayLog.mathsVideos + todayLog.englishVideos + todayLog.gsVideos
    : 0;
  const todayMinutes = todayLog ? todayLog.totalMinutesStudied : 0;
  const todayPercent = Math.min(
    100,
    profile.dailyVideoTarget > 0 ? Number(((todayVideos / profile.dailyVideoTarget) * 100).toFixed(1)) : 0
  );

  // Current week (Monday to Sunday)
  const todayObj = parseLocalDate(todayDate);
  const dayOfWeek = todayObj.getDay(); // 0 Sun, 1 Mon
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  let weeklyVideos = 0;
  let weeklyMinutes = 0;
  for (let i = 0; i <= daysSinceMonday; i++) {
    const d = new Date(todayObj);
    d.setDate(todayObj.getDate() - i);
    const l = logMap.get(getLocalDateString(d));
    if (l) {
      weeklyVideos += l.mathsVideos + l.englishVideos + l.gsVideos;
      weeklyMinutes += l.totalMinutesStudied;
    }
  }
  const activeWeekDays = profile.sundayRevisionMode ? 6 : 7;
  const weeklyTargetVideos = activeWeekDays * profile.dailyVideoTarget;
  const weeklyPercent = Math.min(
    100,
    weeklyTargetVideos > 0 ? Number(((weeklyVideos / weeklyTargetVideos) * 100).toFixed(1)) : 0
  );

  // Last 7 days array for chart + rolling speed
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const last7Days = [];
  let sumLast7Videos = 0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayObj);
    d.setDate(todayObj.getDate() - i);
    const ds = getLocalDateString(d);
    const l = logMap.get(ds);
    const maths = l?.mathsVideos ?? 0;
    const english = l?.englishVideos ?? 0;
    const gs = l?.gsVideos ?? 0;
    const totalVideos = maths + english + gs;
    const hours = Number(((l?.totalMinutesStudied ?? 0) / 60).toFixed(2));
    sumLast7Videos += totalVideos;
    last7Days.push({
      date: ds,
      label: dayNames[d.getDay()],
      maths,
      english,
      gs,
      totalVideos,
      hours,
    });
  }

  // Syllabus totals
  const totalSyllabusVideos = chapters.reduce((acc, c) => acc + c.totalVideos, 0);
  const totalCompletedVideos = chapters.reduce((acc, c) => acc + c.completedVideos, 0);
  const overallPercent =
    totalSyllabusVideos > 0
      ? Number(((totalCompletedVideos / totalSyllabusVideos) * 100).toFixed(1))
      : 0;

  // Timeline & velocity
  const daysElapsed = Math.max(1, diffDays(profile.startDate, todayDate) + 1);
  const dayNumber = Math.min(profile.targetDays, daysElapsed);
  const daysRemaining = Math.max(1, profile.targetDays - daysElapsed + 1);

  const windowDays = Math.min(7, daysElapsed);
  const rollingSpeed = Number((sumLast7Videos / windowDays).toFixed(1));
  const remainingVideos = Math.max(0, totalSyllabusVideos - totalCompletedVideos);
  const requiredSpeed = Number((remainingVideos / daysRemaining).toFixed(1));

  let paceStatus: DashboardMetrics['paceStatus'] = 'IDLE';
  if (rollingSpeed === 0 && totalCompletedVideos === 0) {
    paceStatus = 'IDLE';
  } else if (rollingSpeed >= requiredSpeed + 0.5) {
    paceStatus = 'AHEAD';
  } else if (rollingSpeed >= requiredSpeed - 0.3) {
    paceStatus = 'ON_TRACK';
  } else {
    paceStatus = 'BEHIND';
  }

  let projectedFinishDate: string | null = null;
  if (remainingVideos === 0) {
    projectedFinishDate = 'Completed';
  } else if (rollingSpeed > 0) {
    const daysNeeded = Math.ceil(remainingVideos / rollingSpeed);
    const finishObj = new Date(todayObj);
    finishObj.setDate(todayObj.getDate() + daysNeeded);
    projectedFinishDate = finishObj.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  // Streak calculation
  const isQualifyingDay = (ds: string): boolean => {
    const l = logMap.get(ds);
    const dObj = parseLocalDate(ds);
    const isSun = dObj.getDay() === 0;
    if (!l) return false;
    const vids = l.mathsVideos + l.englishVideos + l.gsVideos;
    if (vids > 0 || l.totalMinutesStudied >= 30) return true;
    if (isSun && profile.sundayRevisionMode && l.revisionCompleted) return true;
    return false;
  };

  let currentStreak = 0;
  let cursor = new Date(todayObj);
  if (!isQualifyingDay(getLocalDateString(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (isQualifyingDay(getLocalDateString(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  let bestStreak = currentStreak;
  let tempStreak = 0;
  const sortedDates = Array.from(logMap.keys()).sort();
  let prevDate: string | null = null;
  for (const ds of sortedDates) {
    if (isQualifyingDay(ds)) {
      if (prevDate && diffDays(prevDate, ds) === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
      if (tempStreak > bestStreak) bestStreak = tempStreak;
      prevDate = ds;
    } else {
      tempStreak = 0;
      prevDate = null;
    }
  }

  return {
    todayDate,
    todayVideos,
    todayMinutes,
    todayPercent,
    weeklyVideos,
    weeklyTargetVideos,
    weeklyMinutes,
    weeklyPercent,
    rollingSpeed,
    requiredSpeed,
    paceStatus,
    projectedFinishDate,
    totalSyllabusVideos,
    totalCompletedVideos,
    overallPercent,
    currentStreak,
    bestStreak,
    dayNumber,
    daysRemaining,
    last7Days,
  };
}
