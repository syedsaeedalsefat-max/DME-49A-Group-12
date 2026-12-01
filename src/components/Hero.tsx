import React from 'react';
import { Anchor, ShieldAlert, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { APP_CONFIG } from '../config';
import { SystemStatus } from '../analytical';

interface HeroProps {
  status: SystemStatus;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const Hero: React.FC<HeroProps> = ({ status, isMuted, onToggleMute }) => {
  const isCritical = status === 'CRITICAL';

  return (
    <header className="glass-panel px-5 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      {/* Left: Course, Group & Main Title */}
      <div className="flex items-start sm:items-center gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors duration-300 ${
            isCritical
              ? 'bg-red-500/15 border-red-500/40 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.25)]'
              : 'bg-amber-500/15 border-amber-500/35 text-amber-400 shadow-[0_0_20px_rgba(217,119,6,0.2)]'
          }`}
        >
          <Anchor className="h-5 w-5" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-widest bg-amber-500/15 text-amber-300 border border-amber-500/30">
              {APP_CONFIG.course}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-widest bg-slate-700/60 text-slate-300 border border-white/10">
              {APP_CONFIG.group}
            </span>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 hidden sm:inline">
              Marine Propulsion Auxiliary Systems
            </span>
          </div>
          <h1 className="text-sm sm:text-base lg:text-lg font-semibold tracking-tight text-slate-100 leading-snug">
            {APP_CONFIG.title}
          </h1>
        </div>
      </div>

      {/* Right: Team Roster & Audio Mute Control */}
      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-xs">
          {APP_CONFIG.team.map((member) => (
            <div
              key={member.matricId}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10"
            >
              <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                {member.slot}
              </span>
              <span className="text-slate-200 font-medium truncate max-w-[230px] sm:max-w-none">
                {member.name}
              </span>
              <span className="font-mono text-[11px] text-slate-400">{member.matricId}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold tracking-wider ${
              isCritical
                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            {isCritical ? (
              <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>{status}</span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute Acoustic & Voice Alarms' : 'Mute Acoustic & Voice Alarms'}
            aria-label={isMuted ? 'Unmute alarm' : 'Mute alarm'}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium tracking-wider transition-all duration-200 ${
              isMuted
                ? 'bg-slate-800/70 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20'
                : isCritical
                ? 'bg-red-500/15 border-red-500/40 text-red-200 hover:bg-red-500/25 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10 hover:border-white/25'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX className="h-4 w-4 text-slate-400" />
                <span className="uppercase">Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-amber-400" />
                <span className="uppercase">Audio On</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
