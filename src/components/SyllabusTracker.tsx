import React, { useMemo, useState } from 'react';
import { Check, Edit2, Minus, Plus, Search } from 'lucide-react';
import { Chapter, SubjectId } from '../types';

interface Props {
  chapters: Chapter[];
  onChapterDelta: (chapterId: string, delta: 1 | -1) => void;
  onUpdateTotalVideos: (chapterId: string, newTotal: number) => void;
}

export const SyllabusTracker: React.FC<Props> = ({
  chapters,
  onChapterDelta,
  onUpdateTotalVideos,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_progress' | 'not_started' | 'completed'>('all');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const filtered = useMemo(() => {
    return chapters.filter((c) => {
      if (subjectFilter !== 'all' && c.subject !== subjectFilter) return false;
      if (statusFilter === 'completed' && c.completedVideos < c.totalVideos) return false;
      if (statusFilter === 'not_started' && c.completedVideos > 0) return false;
      if (statusFilter === 'in_progress' && (c.completedVideos === 0 || c.completedVideos >= c.totalVideos))
        return false;
      if (search.trim() && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [chapters, subjectFilter, statusFilter, search]);

  const tabStats = useMemo(() => {
    const calc = (list: Chapter[]) => {
      const done = list.reduce((a, c) => a + c.completedVideos, 0);
      const tot = list.reduce((a, c) => a + c.totalVideos, 0);
      return {
        count: list.length,
        done,
        tot,
        pct: tot > 0 ? Math.round((done / tot) * 100) : 0,
      };
    };
    return {
      all: calc(chapters),
      maths: calc(chapters.filter((c) => c.subject === 'maths')),
      english: calc(chapters.filter((c) => c.subject === 'english')),
      gs: calc(chapters.filter((c) => c.subject === 'gs')),
    };
  }, [chapters]);

  const activeStat = tabStats[subjectFilter];

  const startEdit = (ch: Chapter) => {
    setEditingId(ch.id);
    setEditValue(String(ch.totalVideos));
  };

  const commitEdit = (id: string) => {
    const num = parseInt(editValue, 10);
    if (!isNaN(num) && num >= 1 && num <= 200) {
      onUpdateTotalVideos(id, num);
    }
    setEditingId(null);
  };

  return (
    <section className="bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg">
      {/* Top Bar */}
      <div className="p-4 sm:p-5 border-b border-[#E2E8F0] dark:border-[#27272A] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `All (${tabStats.all.count})` },
                { id: 'maths', label: `Maths (${tabStats.maths.count})` },
                { id: 'english', label: `English (${tabStats.english.count})` },
                { id: 'gs', label: `GS (${tabStats.gs.count})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubjectFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  subjectFilter === tab.id
                    ? 'bg-[#111827] text-white border-[#111827] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:border-[#FAFAFA]'
                    : 'text-[#475569] dark:text-[#A1A1AA] border-[#E2E8F0] dark:border-[#27272A] hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chapter..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-2.5 py-1.5 text-xs rounded-md border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8F9FA] dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]"
            >
              <option value="all">All Status</option>
              <option value="in_progress">In Progress</option>
              <option value="not_started">Not Started</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Active Subject Summary */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-[#F1F3F5] dark:bg-[#27272A] rounded overflow-hidden">
            <div
              className="h-full bg-[#0F4C81] dark:bg-[#3B82F6] transition-all duration-200"
              style={{ width: `${activeStat.pct}%` }}
            />
          </div>
          <span className="text-xs font-mono tabular-nums text-[#475569] dark:text-[#A1A1AA] shrink-0">
            {activeStat.done} / {activeStat.tot} videos ({activeStat.pct}%)
          </span>
        </div>
      </div>

      {/* Chapter List */}
      <div className="divide-y divide-[#E2E8F0] dark:divide-[#27272A]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#64748B] dark:text-[#A1A1AA]">
            No chapters match your current filter.
          </div>
        ) : (
          filtered.map((ch) => {
            const pct = ch.totalVideos > 0 ? Math.round((ch.completedVideos / ch.totalVideos) * 100) : 0;
            const isDone = ch.completedVideos >= ch.totalVideos;
            return (
              <div
                key={ch.id}
                className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8F9FA] dark:hover:bg-[#18181B]/60 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-medium truncate ${
                        isDone
                          ? 'text-[#64748B] dark:text-[#71717A] line-through'
                          : 'text-[#0F172A] dark:text-[#FAFAFA]'
                      }`}
                    >
                      {ch.title}
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] font-medium uppercase rounded bg-[#F1F3F5] dark:bg-[#18181B] text-[#64748B] dark:text-[#A1A1AA] border border-[#E2E8F0] dark:border-[#27272A] shrink-0">
                      {ch.category}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 max-w-xs">
                    <div className="flex-1 h-1 bg-[#F1F3F5] dark:bg-[#27272A] rounded overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          isDone ? 'bg-[#15803D]' : 'bg-[#0F4C81] dark:bg-[#3B82F6]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#A1A1AA] w-8">
                      {pct}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onChapterDelta(ch.id, -1)}
                    disabled={ch.completedVideos <= 0}
                    className="w-8 h-8 flex items-center justify-center rounded border border-[#E2E8F0] dark:border-[#27272A] text-[#0F172A] dark:text-[#FAFAFA] disabled:opacity-35 hover:bg-[#F1F3F5] dark:hover:bg-[#27272A]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  {editingId === ch.id ? (
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-mono tabular-nums text-[#64748B]">
                        {ch.completedVideos} /
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="200"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && commitEdit(ch.id)}
                        className="w-12 px-1.5 py-1 text-xs font-mono tabular-nums rounded border border-[#0F4C81] bg-white dark:bg-[#09090B] text-[#0F172A] dark:text-[#FAFAFA]"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => commitEdit(ch.id)}
                        className="p-1 text-[#15803D]"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 min-w-[74px] justify-center">
                      <span className="text-xs font-mono tabular-nums font-medium text-[#0F172A] dark:text-[#FAFAFA]">
                        {ch.completedVideos} / {ch.totalVideos}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEdit(ch)}
                        title="Edit total videos"
                        className="p-1 text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#FAFAFA]"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onChapterDelta(ch.id, 1)}
                    disabled={isDone}
                    className="w-8 h-8 flex items-center justify-center rounded bg-[#111827] dark:bg-[#FAFAFA] text-white dark:text-[#09090B] disabled:opacity-35 hover:opacity-90"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
