import React, { useEffect, useRef, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { SecurityRecord } from '../types';
import { generateSalt, hashPattern } from '../services/crypto';
import { saveSecurityRecord } from '../services/db';

interface Props {
  securityRecord: SecurityRecord | null;
  userName?: string;
  mode?: 'unlock' | 'setup' | 'change';
  onSuccess: (record: SecurityRecord) => void;
  onCancel?: () => void;
}

const NODE_COORDS = [
  { x: 50, y: 50 }, { x: 150, y: 50 }, { x: 250, y: 50 },
  { x: 50, y: 150 }, { x: 150, y: 150 }, { x: 250, y: 150 },
  { x: 50, y: 250 }, { x: 150, y: 250 }, { x: 250, y: 250 },
];

const MIDDLE_MAP: Record<string, number> = {
  '0-2': 1, '2-0': 1,
  '3-5': 4, '5-3': 4,
  '6-8': 7, '8-6': 7,
  '0-6': 3, '6-0': 3,
  '1-7': 4, '7-1': 4,
  '2-8': 5, '8-2': 5,
  '0-8': 4, '8-0': 4,
  '2-6': 4, '6-2': 4,
};

const LOCKOUT_KEY = 'cgl2027_lockout_until';

export const PatternLockScreen: React.FC<Props> = ({
  securityRecord,
  userName,
  mode,
  onSuccess,
  onCancel,
}) => {
  const effectiveMode = mode ?? (securityRecord ? 'unlock' : 'setup');
  const [step, setStep] = useState<'verify_old' | 'draw_new' | 'confirm_new' | 'unlock'>(
    effectiveMode === 'change' ? 'verify_old' : effectiveMode === 'setup' ? 'draw_new' : 'unlock'
  );
  const [firstPattern, setFirstPattern] = useState<number[]>([]);
  const [activeNodes, setActiveNodes] = useState<number[]>([]);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isErrorFlash, setIsErrorFlash] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const checkLockout = () => {
      const until = Number(localStorage.getItem(LOCKOUT_KEY) || 0);
      const diff = Math.ceil((until - Date.now()) / 1000);
      setLockoutSeconds(diff > 0 ? diff : 0);
    };
    checkLockout();
    const id = window.setInterval(checkLockout, 1000);
    return () => window.clearInterval(id);
  }, []);

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setIsErrorFlash(true);
    window.setTimeout(() => {
      setIsErrorFlash(false);
      setActiveNodes([]);
      setPointerPos(null);
    }, 420);
  };

  const getSvgCoords = (clientX: number, clientY: number) => {
    if (!svgRef.current) return null;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 300 / rect.width;
    const scaleY = 300 / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const checkHit = (x: number, y: number, current: number[]) => {
    for (let i = 0; i < NODE_COORDS.length; i++) {
      if (current.includes(i)) continue;
      const dx = x - NODE_COORDS[i].x;
      const dy = y - NODE_COORDS[i].y;
      if (Math.hypot(dx, dy) <= 30) {
        const next = [...current];
        if (next.length > 0) {
          const prev = next[next.length - 1];
          const mid = MIDDLE_MAP[`${prev}-${i}`];
          if (mid !== undefined && !next.includes(mid)) {
            next.push(mid);
          }
        }
        next.push(i);
        return next;
      }
    }
    return current;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (lockoutSeconds > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setErrorMsg(null);
    const coords = getSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    setIsDrawing(true);
    setPointerPos(coords);
    setActiveNodes(checkHit(coords.x, coords.y, []));
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawing || lockoutSeconds > 0) return;
    const coords = getSvgCoords(e.clientX, e.clientY);
    if (!coords) return;
    setPointerPos(coords);
    setActiveNodes((prev) => checkHit(coords.x, coords.y, prev));
  };

  const handlePointerUp = async () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setPointerPos(null);

    if (activeNodes.length < 4) {
      triggerError('Connect at least 4 dots.');
      return;
    }

    if (step === 'unlock' || step === 'verify_old') {
      if (!securityRecord) return;
      const computed = await hashPattern(activeNodes, securityRecord.salt);
      if (computed === securityRecord.hash) {
        setFailedAttempts(0);
        localStorage.removeItem(LOCKOUT_KEY);
        if (step === 'verify_old') {
          setActiveNodes([]);
          setStep('draw_new');
        } else {
          onSuccess(securityRecord);
        }
      } else {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        if (nextFails >= 5) {
          localStorage.setItem(LOCKOUT_KEY, String(Date.now() + 30000));
          setLockoutSeconds(30);
          setFailedAttempts(0);
          triggerError('Too many failed attempts. Locked for 30s.');
        } else {
          triggerError(`Incorrect pattern (${5 - nextFails} attempts remaining).`);
        }
      }
      return;
    }

    if (step === 'draw_new') {
      setFirstPattern(activeNodes);
      setActiveNodes([]);
      setStep('confirm_new');
      return;
    }

    if (step === 'confirm_new') {
      if (activeNodes.join('-') !== firstPattern.join('-')) {
        setFirstPattern([]);
        setStep('draw_new');
        triggerError('Patterns did not match. Draw again.');
        return;
      }
      const salt = generateSalt();
      const hash = await hashPattern(activeNodes, salt);
      const record: SecurityRecord = { id: 'pattern', salt, hash, updatedAt: Date.now() };
      await saveSecurityRecord(record);
      onSuccess(record);
    }
  };

  const titleText =
    step === 'draw_new'
      ? 'Initialize Workspace Security'
      : step === 'confirm_new'
      ? 'Confirm Access Pattern'
      : step === 'verify_old'
      ? 'Verify Current Pattern'
      : userName
      ? `${userName}'s Workspace`
      : 'SSC CGL 2027 Workspace';

  const subtitleText =
    step === 'draw_new'
      ? 'Draw your access pattern (minimum 4 dots)'
      : step === 'confirm_new'
      ? 'Redraw the exact pattern to lock your local database'
      : step === 'verify_old'
      ? 'Draw your existing pattern before setting a new one'
      : 'Draw pattern to unlock local study command center';

  const strokeColor = isErrorFlash ? '#B91C1C' : '#0F4C81';

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#09090B] px-4">
      <div className="w-full max-w-sm bg-white dark:bg-[#111113] border border-[#E2E8F0] dark:border-[#27272A] rounded-lg p-6">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-10 h-10 rounded-md bg-[#F1F3F5] dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] flex items-center justify-center mb-3">
            {step === 'draw_new' || step === 'confirm_new' ? (
              <ShieldCheck className="w-5 h-5 text-[#0F172A] dark:text-[#FAFAFA]" strokeWidth={1.5} />
            ) : (
              <Lock className="w-5 h-5 text-[#0F172A] dark:text-[#FAFAFA]" strokeWidth={1.5} />
            )}
          </div>
          <h1 className="text-base font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
            {titleText}
          </h1>
          <p className="text-xs text-[#64748B] dark:text-[#A1A1AA] mt-1">{subtitleText}</p>
        </div>

        <div className={`flex justify-center ${isErrorFlash ? 'animate-shake' : ''}`}>
          <svg
            ref={svgRef}
            viewBox="0 0 300 300"
            className="w-[260px] h-[260px] select-none touch-none cursor-crosshair"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {activeNodes.map((nodeIdx, idx) => {
              if (idx === 0) return null;
              const prev = NODE_COORDS[activeNodes[idx - 1]];
              const curr = NODE_COORDS[nodeIdx];
              return (
                <line
                  key={`${prev.x}-${curr.x}-${idx}`}
                  x1={prev.x}
                  y1={prev.y}
                  x2={curr.x}
                  y2={curr.y}
                  stroke={strokeColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              );
            })}

            {isDrawing && activeNodes.length > 0 && pointerPos && (
              <line
                x1={NODE_COORDS[activeNodes[activeNodes.length - 1]].x}
                y1={NODE_COORDS[activeNodes[activeNodes.length - 1]].y}
                x2={pointerPos.x}
                y2={pointerPos.y}
                stroke={strokeColor}
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            )}

            {NODE_COORDS.map((pt, idx) => {
              const active = activeNodes.includes(idx);
              return (
                <g key={idx}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 18 : 14}
                    className={
                      active
                        ? 'fill-[#0F4C81]/10 stroke-[#0F4C81]'
                        : 'fill-transparent stroke-[#CBD5E1] dark:stroke-[#3F3F46]'
                    }
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 6 : 4.5}
                    fill={active ? strokeColor : '#64748B'}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="min-h-[28px] mt-4 text-center">
          {lockoutSeconds > 0 ? (
            <p className="text-xs font-mono tabular-nums text-[#B91C1C]">
              Locked out. Try again in {lockoutSeconds}s
            </p>
          ) : errorMsg ? (
            <p className="text-xs text-[#B91C1C] font-medium">{errorMsg}</p>
          ) : (
            <p className="text-[11px] text-[#64748B] dark:text-[#71717A]">
              Local SHA-256 Encrypted • Offline Ready
            </p>
          )}
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-3 w-full py-2 text-xs font-medium text-[#475569] dark:text-[#A1A1AA] border border-[#E2E8F0] dark:border-[#27272A] rounded-md hover:bg-[#F1F3F5] dark:hover:bg-[#18181B]"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};
