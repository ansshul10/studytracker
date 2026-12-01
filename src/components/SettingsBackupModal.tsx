import React, { useRef, useState } from 'react';
import { Download, KeyRound, Upload, X } from 'lucide-react';
import { UserProfile } from '../types';
import { applyBackupPayload, exportBackupFile, validateBackupPayload } from '../services/backup';

interface Props {
  profile: UserProfile;
  isPersistentStorage: boolean;
  onSaveProfile: (updated: UserProfile) => void;
  onRequestChangePattern: () => void;
  onRestoreComplete: () => void;
  onClose: () => void;
}

export const SettingsBackupModal: React.FC<Props> = ({
  profile,
  isPersistentStorage,
  onSaveProfile,
  onRequestChangePattern,
  onRestoreComplete,
  onClose,
}) => {
  const [userName, setUserName] = useState(profile.userName);
  const [dailyVideoTarget, setDailyVideoTarget] = useState(String(profile.dailyVideoTarget));
  const [dailyHourTarget, setDailyHourTarget] = useState(String(profile.dailyHourTarget));
  const [targetDays, setTargetDays] = useState(String(profile.targetDays));
  const [autoLockMinutes, setAutoLockMinutes] = useState(String(profile.autoLockMinutes));
  const [sundayRevisionMode, setSundayRevisionMode] = useState(profile.sundayRevisionMode);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      userName: userName.trim() || 'Aspirant',
      dailyVideoTarget: Math.max(1, parseInt(dailyVideoTarget, 10) || 9),
      dailyHourTarget: Math.max(1, parseFloat(dailyHourTarget) || 8.5),
      targetDays: Math.max(30, parseInt(targetDays, 10) || 90),
      autoLockMinutes: Math.max(0, parseInt(autoLockMinutes, 10) || 0),
      sundayRevisionMode,
    });
    setStatusMsg('Settings saved to IndexedDB.');
  };

  const handleExport = async () => {
    try {
      await exportBackupFile();
      setStatusMsg('Backup JSON downloaded successfully.');
    } catch {
      setStatusMsg('Failed to export backup.');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = validateBackupPayload(JSON.parse(text));
      await applyBackupPayload(parsed);
      setStatusMsg('Backup restored successfully.');
      onRestoreComplete();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Invalid backup file.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] dark:border-[#27272A] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
            Workspace Settings &amp; Local Backup
          </h2>
          <button type="button" onClick={onClose} className="text-[#64748B] hover:text-[#0F172A]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#475569] dark:text-[#A1A1AA] mb-1">
              Your Name
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-[#A1A1AA] mb-1">
                Videos/Day
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={dailyVideoTarget}
                onChange={(e) => setDailyVideoTarget(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-[#A1A1AA] mb-1">
                Hours/Day
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="18"
                value={dailyHourTarget}
                onChange={(e) => setDailyHourTarget(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-[#A1A1AA] mb-1">
                Target Days
              </label>
              <input
                type="number"
                min="30"
                max="365"
                value={targetDays}
                onChange={(e) => setTargetDays(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-xs font-medium text-[#475569] dark:text-[#A1A1AA] mb-1">
                Auto-Lock (mins, 0=Off)
              </label>
              <input
                type="number"
                min="0"
                max="120"
                value={autoLockMinutes}
                onChange={(e) => setAutoLockMinutes(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B]"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#A1A1AA] mt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={sundayRevisionMode}
                onChange={(e) => setSundayRevisionMode(e.target.checked)}
              />
              Sunday Revision Mode
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-2 text-xs font-medium rounded-md bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
          >
            Save Preferences
          </button>
        </form>

        <div className="px-5 py-4 bg-[#F8F9FA] dark:bg-[#09090B] border-t border-[#E2E8F0] dark:border-[#27272A] space-y-3">
          <div className="flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
            <span>Storage Mode: {isPersistentStorage ? 'Persistent IndexedDB' : 'Standard IndexedDB'}</span>
            <span>
              Last Backup:{' '}
              {profile.lastBackupAt ? new Date(profile.lastBackupAt).toLocaleDateString() : 'Never'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#111113] hover:bg-[#F1F3F5]"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#111113] hover:bg-[#F1F3F5]"
            >
              <Upload className="w-3.5 h-3.5" /> Import JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </div>

          <button
            type="button"
            onClick={onRequestChangePattern}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md border border-[#E2E8F0] dark:border-[#27272A] text-[#0F172A] dark:text-[#FAFAFA] hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
          >
            <KeyRound className="w-3.5 h-3.5" /> Change Access Pattern
          </button>

          {statusMsg && <p className="text-xs text-center text-[#0F4C81] dark:text-[#60A5FA]">{statusMsg}</p>}
        </div>
      </div>
    </div>
  );
};
