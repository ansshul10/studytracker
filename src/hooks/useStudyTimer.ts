import { useEffect, useState } from 'react';
import { TimerSubjectId } from '../types';

const STORAGE_KEY = 'cgl2027_active_timer';

interface StoredTimerState {
  subject: TimerSubjectId;
  accumulatedMs: number;
  runningSince: number | null;
}

function loadTimer(): StoredTimerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as StoredTimerState;
  } catch {
    // ignore
  }
  return { subject: 'maths', accumulatedMs: 0, runningSince: null };
}

export function useStudyTimer() {
  const [state, setState] = useState<StoredTimerState>(loadTimer);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!state.runningSince) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [state.runningSince]);

  const elapsedMs = state.accumulatedMs + (state.runningSince ? Math.max(0, now - state.runningSince) : 0);
  const elapsedSeconds = Math.floor(elapsedMs / 1000);
  const isRunning = state.runningSince !== null;

  const setSubject = (subject: TimerSubjectId) => {
    setState((prev) => ({ ...prev, subject }));
  };

  const start = () => {
    if (state.runningSince) return;
    const t = Date.now();
    setNow(t);
    setState((prev) => ({ ...prev, runningSince: t }));
  };

  const pause = () => {
    if (!state.runningSince) return;
    const t = Date.now();
    setState((prev) => ({
      ...prev,
      accumulatedMs: prev.accumulatedMs + Math.max(0, t - (prev.runningSince ?? t)),
      runningSince: null,
    }));
  };

  const reset = () => {
    setState((prev) => ({ ...prev, accumulatedMs: 0, runningSince: null }));
  };

  return {
    subject: state.subject,
    setSubject,
    elapsedSeconds,
    isRunning,
    start,
    pause,
    reset,
  };
}
