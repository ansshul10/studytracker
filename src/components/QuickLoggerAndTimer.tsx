import React, { useState } from 'react';
import { Check, Minus, Pause, Play, Plus, RotateCcw, Save } from 'lucide-react';
import { DailyLog, SubjectId, TimerSubjectId } from '../types';
import { useStudyTimer } from '../hooks/useStudyTimer';

interface Props {
  todayLog: DailyLog;
  onQuickVideoDelta: (subject: SubjectId, delta: 1 | -1) => void;
  onLogStudyMinutes: (minutes: number, subject: TimerSubjectId) => void;
  onToggleRevision: () => void;
}

function formatHMS(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export const QuickLoggerAndTimer: React.FC<Props> = ({
  todayLog,
  onQuickVideoDelta,
  onLogStudyMinutes,
  onToggleRevision,
}) => {
  const timer = useStudyTimer();
  const [manualMins, setManualMins] = useState('');
  const [showManual, setShowManual] = useState(false);

  const handleSaveSession = () => {
    if (timer.elapsedSeconds < 60) return;
    const mins = Math.round(timer.elapsedSeconds / 60);
    onLogStudyMinutes(mins, timer.subject);
    timer.reset();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(manualMins, 10);
    if (!isNaN(val) && val > 0) {
      onLogStudyMinutes(val, timer.subject);
      setManualMins('');
      setShowManual(false);
    }
  };

  const subjectRows: { id: SubjectId; label: string; count: number; target: number }[] = [
    { id: 'maths', label: 'Maths', count: todayLog.mathsVideos, target: 4 },
    { id: 'english', label: 'English', count: todayLog.englishVideos, target: 2 },
    { id: 'gs', label: 'GS / GK', count: todayLog.gsVideos, target: 3 },
  ];

  return (
    <div className="bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-5 flex flex-col justify-between gap-5">
      {/* Timer Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            Precision Study Timer
          </h2>
          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="text-xs text-[#0F4C81] dark:text-[#60A5FA] hover:underline"
          >
            {showManual ? 'Close Manual' : '+ Add Minutes'}
          </button>
        </div>

        <div className="flex gap-1.5 mb-4">
          {(['maths', 'english', 'gs', 'revision'] as TimerSubjectId[]).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => timer.setSubject(sub)}
              className={`flex-1 py-1.5 text-xs font-medium rounded border capitalize transition-colors ${
                timer.subject === sub
                  ? 'bg-[#111827] text-white border-[#111827] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:border-[#FAFAFA]'
                  : 'bg-transparent text-[#475569] dark:text-[#A1A1AA] border-[#E2E8F0] dark:border-[#27272A] hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-md bg-[#F8F9FA] dark:bg-[#09090B] border border-[#E2E8F0] dark:border-[#27272A]">
          <div className="text-3xl font-semibold font-mono tabular-nums tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
            {formatHMS(timer.elapsedSeconds)}
          </div>
          <div className="flex items-center gap-2">
            {timer.isRunning ? (
              <button
                type="button"
                onClick={timer.pause}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
              >
                <Pause className="w-3.5 h-3.5" /> Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={timer.start}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-[#0F4C81] text-white hover:bg-[#0A355C]"
              >
                <Play className="w-3.5 h-3.5" /> Start
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveSession}
              disabled={timer.elapsedSeconds < 60}
              title="Save Session (min 1m)"
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-md border border-[#E2E8F0] dark:border-[#27272A] text-[#0F172A] dark:text-[#FAFAFA] disabled:opacity-40 hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
            >
              <Save className="w-3.5 h-3.5" /> Save
            </button>
            <button
              type="button"
              onClick={timer.reset}
              title="Reset Timer"
              className="p-2 rounded-md border border-[#E2E8F0] dark:border-[#27272A] text-[#64748B] hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showManual && (
          <form onSubmit={handleManualSubmit} className="mt-3 flex gap-2">
            <input
              type="number"
              min="1"
              max="720"
              value={manualMins}
              onChange={(e) => setManualMins(e.target.value)}
              placeholder="Minutes studied (e.g. 45)"
              className="flex-1 px-3 py-1.5 text-xs rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B]"
            >
              Log
            </button>
          </form>
        )}
      </div>

      {/* Quick Video Logger */}
      <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#27272A]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            Today&apos;s Quick Video Logger
          </h2>
          <button
            type="button"
            onClick={onToggleRevision}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border ${
              todayLog.revisionCompleted
                ? 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0] dark:bg-[#14532D]/40 dark:text-[#4ADE80] dark:border-[#166534]'
                : 'border-[#E2E8F0] dark:border-[#27272A] text-[#64748B] dark:text-[#A1A1AA]'
            }`}
          >
            <Check className="w-3 h-3" /> Revision Done
          </button>
        </div>

        <div className="space-y-2">
          {subjectRows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between px-3 py-2 rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B]"
            >
              <div>
                <span className="text-xs font-medium text-[#0F172A] dark:text-[#FAFAFA]">
                  {row.label}
                </span>
                <span className="ml-2 text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
                  Target: {row.target}/day
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onQuickVideoDelta(row.id, -1)}
                  disabled={row.count <= 0}
                  className="w-8 h-8 flex items-center justify-center rounded border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#111113] text-[#0F172A] dark:text-[#FAFAFA] disabled:opacity-35 hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
                  {row.count}
                </span>
                <button
                  type="button"
                  onClick={() => onQuickVideoDelta(row.id, 1)}
                  className="w-8 h-8 flex items-center justify-center rounded bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] hover:opacity-90"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
