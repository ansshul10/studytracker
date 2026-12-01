import React from 'react';
import { DashboardMetrics, formatMinutes } from '../services/analytics';
import { UserProfile } from '../types';

interface Props {
  profile: UserProfile;
  metrics: DashboardMetrics;
}

export const KpiOverviewStrip: React.FC<Props> = ({ profile, metrics }) => {
  const paceBadge = {
    AHEAD: { label: 'AHEAD OF PACE', cls: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#4ADE80]' },
    ON_TRACK: { label: 'ON TRACK', cls: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#4ADE80]' },
    BEHIND: { label: 'BEHIND PACE', cls: 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#78350F]/40 dark:text-[#FBBF24]' },
    IDLE: { label: 'NOT STARTED', cls: 'bg-[#F1F3F5] text-[#475569] dark:bg-[#18181B] dark:text-[#A1A1AA]' },
  }[metrics.paceStatus];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Today */}
      <div className="bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            Today&apos;s Progress
          </span>
          <span className="text-xs font-mono tabular-nums text-[#475569] dark:text-[#A1A1AA]">
            {metrics.todayVideos}/{profile.dailyVideoTarget} vid
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
            {metrics.todayPercent}%
          </span>
          <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
            {formatMinutes(metrics.todayMinutes)} / {profile.dailyHourTarget}h
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full bg-[#F1F3F5] dark:bg-[#27272A] rounded overflow-hidden">
          <div
            className="h-full bg-[#0F4C81] dark:bg-[#3B82F6] transition-all duration-200"
            style={{ width: `${metrics.todayPercent}%` }}
          />
        </div>
      </div>

      {/* Card 2: Weekly */}
      <div className="bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            This Week (Mon–Sun)
          </span>
          <span className="text-xs font-mono tabular-nums text-[#475569] dark:text-[#A1A1AA]">
            {metrics.weeklyVideos}/{metrics.weeklyTargetVideos} vid
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
            {metrics.weeklyPercent}%
          </span>
          <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
            {formatMinutes(metrics.weeklyMinutes)}
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full bg-[#F1F3F5] dark:bg-[#27272A] rounded overflow-hidden">
          <div
            className="h-full bg-[#0F4C81] dark:bg-[#3B82F6] transition-all duration-200"
            style={{ width: `${metrics.weeklyPercent}%` }}
          />
        </div>
      </div>

      {/* Card 3: Speed & Projection */}
      <div className="bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            Study Speed
          </span>
          <span className={`px-1.5 py-0.5 text-[10px] font-semibold rounded ${paceBadge.cls}`}>
            {paceBadge.label}
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
            {metrics.rollingSpeed}
          </span>
          <span className="text-xs text-[#64748B] dark:text-[#A1A1AA]">
            vid/day (req: {metrics.requiredSpeed})
          </span>
        </div>
        <p className="mt-2.5 text-xs text-[#475569] dark:text-[#A1A1AA] font-mono tabular-nums truncate">
          Est. Finish: {metrics.projectedFinishDate ?? 'Start logging'}
        </p>
      </div>

      {/* Card 4: Overall & Streak */}
      <div className="bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            Syllabus &amp; Streak
          </span>
          <span className="text-xs font-mono tabular-nums text-[#475569] dark:text-[#A1A1AA]">
            {metrics.totalCompletedVideos}/{metrics.totalSyllabusVideos}
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
            {metrics.overallPercent}%
          </span>
          <span className="text-xs font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA] font-medium">
            {metrics.currentStreak}d streak
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full bg-[#F1F3F5] dark:bg-[#27272A] rounded overflow-hidden">
          <div
            className="h-full bg-[#111827] dark:bg-[#FAFAFA] transition-all duration-200"
            style={{ width: `${metrics.overallPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
};
