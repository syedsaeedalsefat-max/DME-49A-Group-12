import React from 'react';
import { RotateCcw, Shield, SlidersHorizontal, Weight, Wrench } from 'lucide-react';
import { APP_CONFIG } from '../config';
import { StructuralInputs, StructuralResults } from '../analytical';

interface ControlsPanelProps {
  inputs: StructuralInputs;
  results: StructuralResults;
  onChangeLoad: (loadN: number) => void;
  onChangeThickness: (thicknessMm: number) => void;
  onToggleGusset: () => void;
  onReset: () => void;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  inputs,
  results,
  onChangeLoad,
  onChangeThickness,
  onToggleGusset,
  onReset,
}) => {
  const { load, thickness } = APP_CONFIG.sliderBounds;
  const loadPct = ((inputs.loadN - load.min) / (load.max - load.min)) * 100;
  const thickPct = ((inputs.thicknessMm - thickness.min) / (thickness.max - thickness.min)) * 100;

  return (
    <aside className="glass-panel p-5 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-amber-400" />
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
            Controls
          </h2>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium tracking-wider text-slate-300 transition-colors"
          title="Reset to Baseline (1,000 N, 10 mm, No Gusset)"
        >
          <RotateCcw className="h-3 w-3 text-amber-400" />
          <span>BASELINE</span>
        </button>
      </div>

      {/* Sliders */}
      <div className="flex flex-col gap-4 rounded-2xl bg-slate-950/45 border border-white/10 p-4">
        {/* Load Slider */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="load-slider"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-300"
            >
              Pump Load (P)
            </label>
            <span className="font-mono text-sm font-bold text-amber-400">
              {inputs.loadN.toLocaleString()} <span className="text-xs font-normal text-slate-400">N</span>
            </span>
          </div>
          <input
            id="load-slider"
            type="range"
            min={load.min}
            max={load.max}
            step={load.step}
            value={inputs.loadN}
            onChange={(e) => onChangeLoad(Number(e.target.value))}
            className="marine-slider"
            style={{
              background: `linear-gradient(to right, #D97706 0%, #D97706 ${loadPct}%, rgba(148,163,184,0.22) ${loadPct}%, rgba(148,163,184,0.22) 100%)`,
            }}
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>{load.min} N</span>
            <span>Nominal: 1,000 N</span>
            <span>{load.max} N</span>
          </div>
        </div>

        <div className="h-px bg-white/10" />

        {/* Thickness Slider */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="thickness-slider"
              className="text-[11px] font-semibold uppercase tracking-wider text-slate-300"
            >
              Plate Thickness (t)
            </label>
            <span className="font-mono text-sm font-bold text-amber-400">
              {inputs.thicknessMm.toFixed(1)}{' '}
              <span className="text-xs font-normal text-slate-400">mm</span>
            </span>
          </div>
          <input
            id="thickness-slider"
            type="range"
            min={thickness.min}
            max={thickness.max}
            step={thickness.step}
            value={inputs.thicknessMm}
            onChange={(e) => onChangeThickness(Number(e.target.value))}
            className="marine-slider"
            style={{
              background: `linear-gradient(to right, #D97706 0%, #D97706 ${thickPct}%, rgba(148,163,184,0.22) ${thickPct}%, rgba(148,163,184,0.22) 100%)`,
            }}
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>{thickness.min} mm</span>
            <span>Base: 10 mm</span>
            <span>{thickness.max} mm</span>
          </div>
        </div>
      </div>

      {/* Gusset Toggle */}
      <button
        type="button"
        onClick={onToggleGusset}
        className={`w-full rounded-2xl border p-4 flex items-center justify-between transition-all duration-200 text-left ${
          inputs.gussetEnabled
            ? 'bg-emerald-500/15 border-emerald-500/45 shadow-[0_0_20px_rgba(16,185,129,0.18)]'
            : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center border ${
              inputs.gussetEnabled
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                : 'bg-slate-800/80 border-white/10 text-slate-400'
            }`}
          >
            <Wrench className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-100">
              Stiffening Gusset
            </div>
            <div className="text-[11px] text-slate-400">
              {inputs.gussetEnabled ? 'Active · L_eff = 140 mm' : 'Inactive · L_eff = 200 mm'}
            </div>
          </div>
        </div>

        {/* Switch Pill */}
        <div
          className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
            inputs.gussetEnabled ? 'bg-emerald-500' : 'bg-slate-700'
          }`}
        >
          <div
            className={`h-5 w-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
              inputs.gussetEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </div>
      </button>

      {/* Analytical Data Grid */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <Shield className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Structural Readouts
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {/* Von Mises Stress */}
          <div className="rounded-xl bg-slate-950/50 border border-white/10 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Von Mises (σ_VM)
            </div>
            <div className="font-mono text-base font-bold text-slate-100 mt-1">
              {results.vonMisesStressMPa.toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-slate-400">MPa</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">sy = 250 MPa</div>
          </div>

          {/* Tip Deflection */}
          <div
            className={`rounded-xl border p-3 transition-colors ${
              results.deflectionPass
                ? 'bg-slate-950/50 border-white/10'
                : 'bg-red-500/10 border-red-500/35'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Deflection (δ)
            </div>
            <div
              className={`font-mono text-base font-bold mt-1 ${
                results.deflectionPass ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {results.deflectionMm.toFixed(2)}{' '}
              <span className="text-[11px] font-normal opacity-75">mm</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">Target ≤ 1.00 mm</div>
          </div>

          {/* Factor of Safety */}
          <div
            className={`rounded-xl border p-3 transition-colors ${
              results.fosPass
                ? 'bg-slate-950/50 border-white/10'
                : 'bg-red-500/10 border-red-500/35'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Factor of Safety
            </div>
            <div
              className={`font-mono text-base font-bold mt-1 ${
                results.fosPass ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {results.factorOfSafety >= 99 ? '99.9+' : results.factorOfSafety.toFixed(2)}
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">Target ≥ 2.00</div>
          </div>

          {/* Bracket Mass */}
          <div className="rounded-xl bg-slate-950/50 border border-white/10 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                Bracket Mass
              </span>
              <Weight className="h-3 w-3 text-slate-500" />
            </div>
            <div className="font-mono text-base font-bold text-slate-100 mt-1">
              {results.massKg.toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-slate-400">kg</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">Steel 7,850 kg/m³</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
