export type SubjectId = 'maths' | 'english' | 'gs';
export type TimerSubjectId = SubjectId | 'revision';

export interface UserProfile {
  id: 'primary';
  userName: string;
  targetExamDate: string;
  targetDays: number;
  startDate: string;
  dailyVideoTarget: number;
  dailyHourTarget: number;
  sundayRevisionMode: boolean;
  theme: 'light' | 'dark';
  autoLockMinutes: number;
  lastBackupAt: number | null;
}

export interface SecurityRecord {
  id: 'pattern';
  salt: string;
  hash: string;
  updatedAt: number;
}

export interface Chapter {
  id: string;
  subject: SubjectId;
  category: string;
  title: string;
  totalVideos: number;
  completedVideos: number;
  orderIndex: number;
  notes: string;
  lastUpdatedAt: number | null;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD local timezone
  mathsVideos: number;
  englishVideos: number;
  gsVideos: number;
  totalMinutesStudied: number;
  revisionCompleted: boolean;
  notes: string;
}

export interface TimerSession {
  id: string;
  date: string;
  subject: TimerSubjectId;
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
}

export interface BackupPayload {
  version: number;
  exportedAt: number;
  profile: UserProfile;
  chapters: Chapter[];
  dailyLogs: DailyLog[];
  timerSessions: TimerSession[];
}
