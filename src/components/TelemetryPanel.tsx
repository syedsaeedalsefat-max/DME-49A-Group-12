import React from 'react';
import { Activity, AlertTriangle, CheckCircle2, MessageSquareWarning, Radio } from 'lucide-react';
import { StructuralResults, formatVoiceMessage } from '../analytical';
import { APP_CONFIG } from '../config';

interface TelemetryPanelProps {
  results: StructuralResults;
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({ results }) => {
  const isCritical = results.status === 'CRITICAL';
  const spokenText = formatVoiceMessage(
    results.status,
    results.deflectionMm,
    results.factorOfSafety
  );

  // Clamp gauge fill between 0 and 1.25 (100% = limit threshold)
  const clampedRatio = Math.min(Math.max(results.stressUtilization, 0), 1.25);
  const normalizedArc = clampedRatio / 1.25; // 0..1 across 240° sweep
  const pressurePct = Math.round(results.stressUtilization * 100);

  // SVG semi-circular arc geometry
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 240 / 360;
  const totalArcLength = circumference * arcFraction;
  const filledLength = totalArcLength * normalizedArc;

  const gaugeColor = isCritical
    ? '#EF4444'
    : results.stressUtilization > 0.8
    ? '#D97706'
    : '#10B981';

  return (
    <aside
      className={`glass-panel p-5 flex flex-col gap-5 transition-all duration-300 ${
        isCritical ? 'animate-pulse-critical border-red-500/60' : 'border-white/10'
      }`}
    >
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
            Telemetry
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400">
          <Radio className={`h-3 w-3 ${isCritical ? 'text-red-400 animate-ping' : 'text-emerald-400'}`} />
          LIVE
        </span>
      </div>

      {/* Large Glowing Status Pill */}
      <div
        className={`relative overflow-hidden rounded-2xl border px-4 py-3.5 flex items-center justify-between transition-all duration-300 ${
          isCritical
            ? 'bg-red-500/15 border-red-500/50 shadow-[0_0_28px_rgba(239,68,68,0.28)]'
            : 'bg-emerald-500/12 border-emerald-500/40 shadow-[0_0_24px_rgba(16,185,129,0.2)]'
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="relative flex h-3.5 w-3.5">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isCritical ? 'bg-red-400' : 'bg-emerald-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-3.5 w-3.5 ${
                isCritical ? 'bg-red-500' : 'bg-emerald-500'
              }`}
            />
          </span>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-slate-400">
              Structural State
            </div>
            <div
              className={`text-lg font-bold tracking-widest ${
                isCritical ? 'text-red-300' : 'text-emerald-300'
              }`}
            >
              {results.status}
            </div>
          </div>
        </div>
        {isCritical ? (
          <AlertTriangle className="h-6 w-6 text-red-400 shrink-0" />
        ) : (
          <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
        )}
      </div>

      {/* Custom SVG System Pressure / Structural Load Gauge */}
      <div className="rounded-2xl bg-slate-950/45 border border-white/10 p-4 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            System Load Pressure
          </span>
          <span className="text-[10px] font-mono text-slate-500">LIMIT 100%</span>
        </div>

        <div className="relative flex items-center justify-center w-48 h-40">
          <svg viewBox="0 0 180 165" className="w-full h-full overflow-visible">
            <defs>
              <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Background Track Arc */}
            <circle
              cx="90"
              cy="92"
              r={radius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.14)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${totalArcLength} ${circumference}`}
              transform="rotate(150 90 92)"
            />

            {/* 100% Design Limit Tick */}
            <circle
              cx="90"
              cy="92"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="14"
              strokeDasharray={`2 ${circumference}`}
              strokeDashoffset={-(totalArcLength * (1 / 1.25))}
              transform="rotate(150 90 92)"
            />

            {/* Active Value Arc */}
            <circle
              cx="90"
              cy="92"
              r={radius}
              fill="none"
              stroke={gaugeColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${filledLength} ${circumference}`}
              transform="rotate(150 90 92)"
              filter="url(#gaugeGlow)"
              style={{ transition: 'stroke-dasharray 0.35s ease, stroke 0.3s ease' }}
            />

            {/* Center Readout */}
            <text
              x="90"
              y="88"
              textAnchor="middle"
              className="fill-slate-100 font-mono font-bold text-3xl"
            >
              {pressurePct}%
            </text>
            <text
              x="90"
              y="108"
              textAnchor="middle"
              className="fill-slate-400 text-[10px] uppercase tracking-widest"
            >
              {isCritical ? 'OVERSTRESSED' : 'WITHIN TARGET'}
            </text>
          </svg>
        </div>

        {/* Target Criteria Pills */}
        <div className="w-full grid grid-cols-2 gap-2 mt-1">
          <div
            className={`px-2.5 py-2 rounded-xl border text-center transition-colors ${
              results.fosPass
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider opacity-80">
              FoS ≥ {APP_CONFIG.designTargets.minFoS.toFixed(1)}
            </div>
            <div className="font-mono text-xs font-bold mt-0.5">
              {results.fosPass ? 'PASS' : 'FAIL'} ({results.factorOfSafety >= 99 ? '99+' : results.factorOfSafety.toFixed(2)})
            </div>
          </div>

          <div
            className={`px-2.5 py-2 rounded-xl border text-center transition-colors ${
              results.deflectionPass
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider opacity-80">
              δ ≤ {APP_CONFIG.designTargets.maxDeflectionMm.toFixed(1)} mm
            </div>
            <div className="font-mono text-xs font-bold mt-0.5">
              {results.deflectionPass ? 'PASS' : 'FAIL'} ({results.deflectionMm.toFixed(2)})
            </div>
          </div>
        </div>
      </div>

      {/* AI Instruction Card (Exact Spoken Text) */}
      <div
        className={`rounded-2xl border p-4 flex flex-col gap-2 transition-colors duration-300 ${
          isCritical
            ? 'bg-red-950/35 border-red-500/35'
            : 'bg-emerald-950/25 border-emerald-500/25'
        }`}
      >
        <div className="flex items-center gap-2">
          <MessageSquareWarning
            className={`h-4 w-4 shrink-0 ${isCritical ? 'text-red-400' : 'text-emerald-400'}`}
          />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            AI Voice Advisory
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-200 font-normal">
          “{spokenText}”
        </p>
      </div>
    </aside>
  );
};
