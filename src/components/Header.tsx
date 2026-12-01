import React from 'react';
import { Download, Lock, Moon, Settings, Sun } from 'lucide-react';
import { UserProfile } from '../types';
import { DashboardMetrics } from '../services/analytics';

interface Props {
  profile: UserProfile;
  metrics: DashboardMetrics;
  canInstall: boolean;
  onInstallClick: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onLockNow: () => void;
}

export const Header: React.FC<Props> = ({
  profile,
  metrics,
  canInstall,
  onInstallClick,
  onToggleTheme,
  onOpenSettings,
  onLockNow,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-[#111113] border-b border-[#E2E8F0] dark:border-[#27272A]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA] truncate">
              {profile.userName} — SSC CGL 2027
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded bg-[#F1F3F5] dark:bg-[#18181B] text-[#475569] dark:text-[#A1A1AA] border border-[#E2E8F0] dark:border-[#27272A]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
              Local DB
            </span>
          </div>
          <p className="text-[11px] text-[#64748B] dark:text-[#A1A1AA] font-mono tabular-nums mt-0.5">
            Day {metrics.dayNumber} of {profile.targetDays} • {metrics.daysRemaining}d remaining
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canInstall && (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] hover:opacity-90 transition-opacity"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span className="hidden xs:inline">Install App</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Theme"
            className="p-2 rounded-md border border-[#E2E8F0] dark:border-[#27272A] text-[#475569] dark:text-[#A1A1AA] hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
          >
            {profile.theme === 'dark' ? (
              <Sun className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="Settings & Backup"
            className="p-2 rounded-md border border-[#E2E8F0] dark:border-[#27272A] text-[#475569] dark:text-[#A1A1AA] hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
          >
            <Settings className="w-4 h-4" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={onLockNow}
            title="Lock Workspace"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-[#E2E8F0] dark:border-[#27272A] text-[#0F172A] dark:text-[#FAFAFA] hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
          >
            <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Lock</span>
          </button>
        </div>
      </div>
    </header>
  );
};
