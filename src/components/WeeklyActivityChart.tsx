import React, { useState } from 'react';
import { DashboardMetrics } from '../services/analytics';
import { UserProfile } from '../types';

interface Props {
  profile: UserProfile;
  metrics: DashboardMetrics;
}

export const WeeklyActivityChart: React.FC<Props> = ({ profile, metrics }) => {
  const [mode, setMode] = useState<'videos' | 'hours'>('videos');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const targetVal = mode === 'videos' ? profile.dailyVideoTarget : profile.dailyHourTarget;
  const values = metrics.last7Days.map((d) => (mode === 'videos' ? d.totalVideos : d.hours));
  const maxVal = Math.max(targetVal * 1.2, ...values, 1);

  const chartHeight = 160;
  const targetY = chartHeight - (targetVal / maxVal) * chartHeight;
  const activeDay = hoveredIdx !== null ? metrics.last7Days[hoveredIdx] : metrics.last7Days[6];

  return (
    <div className="bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            7-Day Study Consistency
          </h2>
          <p className="text-xs font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA] mt-1">
            {activeDay.date} ({activeDay.label}):{' '}
            <span className="font-semibold">{activeDay.totalVideos} videos</span> •{' '}
            <span className="font-semibold">{activeDay.hours}h</span>
          </p>
        </div>

        <div className="flex rounded-md border border-[#E2E8F0] dark:border-[#27272A] overflow-hidden text-xs">
          <button
            type="button"
            onClick={() => setMode('videos')}
            className={`px-2.5 py-1 font-medium ${
              mode === 'videos'
                ? 'bg-[#111827] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]'
                : 'text-[#64748B] dark:text-[#A1A1AA]'
            }`}
          >
            Videos
          </button>
          <button
            type="button"
            onClick={() => setMode('hours')}
            className={`px-2.5 py-1 font-medium ${
              mode === 'hours'
                ? 'bg-[#111827] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]'
                : 'text-[#64748B] dark:text-[#A1A1AA]'
            }`}
          >
            Hours
          </button>
        </div>
      </div>

      <div className="w-full pt-2">
        <svg viewBox="0 0 420 200" className="w-full h-48 overflow-visible">
          {/* Target dashed reference line */}
          <line
            x1="0"
            y1={targetY + 10}
            x2="420"
            y2={targetY + 10}
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x="418"
            y={targetY + 6}
            textAnchor="end"
            className="fill-[#64748B] dark:fill-[#A1A1AA] text-[10px] font-mono"
          >
            Target: {targetVal}
          </text>

          {metrics.last7Days.map((day, idx) => {
            const val = mode === 'videos' ? day.totalVideos : day.hours;
            const barH = Math.max(2, (val / maxVal) * chartHeight);
            const x = idx * 60 + 14;
            const y = chartHeight - barH + 10;
            const isToday = idx === 6;
            const hitTarget = val >= targetVal;

            return (
              <g
                key={day.date}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setHoveredIdx(idx)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={y}
                  width="32"
                  height={barH}
                  rx="3"
                  className={
                    hitTarget
                      ? 'fill-[#0F4C81] dark:fill-[#3B82F6]'
                      : isToday
                      ? 'fill-[#334155] dark:fill-[#71717A]'
                      : 'fill-[#CBD5E1] dark:fill-[#27272A]'
                  }
                />
                <text
                  x={x + 16}
                  y={chartHeight + 28}
                  textAnchor="middle"
                  className="fill-[#64748B] dark:fill-[#A1A1AA] text-[11px] font-mono"
                >
                  {day.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 pt-3 border-t border-[#E2E8F0] dark:border-[#27272A] flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#A1A1AA] font-mono tabular-nums">
        <span>M: {activeDay.maths}</span>
        <span>E: {activeDay.english}</span>
        <span>GS: {activeDay.gs}</span>
        <span>Total: {activeDay.totalVideos} vid</span>
      </div>
    </div>
  );
};
