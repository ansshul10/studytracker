import { BackupPayload } from '../types';
import {
  getAllChapters,
  getAllDailyLogs,
  getAllTimerSessions,
  getLocalDateString,
  getProfile,
  restoreFullBackup,
  saveProfile,
} from './db';

export async function exportBackupFile(): Promise<void> {
  const [profile, chapters, dailyLogs, timerSessions] = await Promise.all([
    getProfile(),
    getAllChapters(),
    getAllDailyLogs(),
    getAllTimerSessions(),
  ]);
  if (!profile) throw new Error('Profile not found.');

  const now = Date.now();
  const updatedProfile = { ...profile, lastBackupAt: now };
  await saveProfile(updatedProfile);

  const payload: BackupPayload = {
    version: 1,
    exportedAt: now,
    profile: updatedProfile,
    chapters,
    dailyLogs,
    timerSessions,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ssc-cgl-2027-backup-${getLocalDateString()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function validateBackupPayload(raw: unknown): BackupPayload {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid JSON structure.');
  const obj = raw as Partial<BackupPayload>;
  if (obj.version !== 1 || !obj.profile || !Array.isArray(obj.chapters) || !Array.isArray(obj.dailyLogs)) {
    throw new Error('Unsupported or corrupted backup file.');
  }
  return {
    version: 1,
    exportedAt: obj.exportedAt ?? Date.now(),
    profile: obj.profile,
    chapters: obj.chapters,
    dailyLogs: obj.dailyLogs,
    timerSessions: Array.isArray(obj.timerSessions) ? obj.timerSessions : [],
  };
}

export async function applyBackupPayload(payload: BackupPayload): Promise<void> {
  await restoreFullBackup({
    profile: payload.profile,
    chapters: payload.chapters,
    dailyLogs: payload.dailyLogs,
    timerSessions: payload.timerSessions,
  });
}
