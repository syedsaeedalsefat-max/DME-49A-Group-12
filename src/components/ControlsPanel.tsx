import React from 'react';
import {
  Download,
  Layers,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Weight,
  Wrench,
  Zap,
} from 'lucide-react';
import { APP_CONFIG } from '../config';
import {
  MATERIALS,
  MaterialId,
  StructuralInputs,
  StructuralResults,
} from '../analytical';

interface ControlsPanelProps {
  inputs: StructuralInputs;
  results: StructuralResults;
  onChangeLoad: (loadN: number) => void;
  onChangeThickness: (thicknessMm: number) => void;
  onToggleGusset: () => void;
  onChangeMaterial: (materialId: MaterialId) => void;
  onApplyPreset: (preset: 'baseline' | 'optimal' | 'overload') => void;
  onExportReport: () => void;
  onReset: () => void;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  inputs,
  results,
  onChangeLoad,
  onChangeThickness,
  onToggleGusset,
  onChangeMaterial,
  onApplyPreset,
  onExportReport,
  onReset,
}) => {
  const { load, thickness } = APP_CONFIG.sliderBounds;
  const loadPct = ((inputs.loadN - load.min) / (load.max - load.min)) * 100;
  const thickPct = ((inputs.thicknessMm - thickness.min) / (thickness.max - thickness.min)) * 100;
  const activeMaterial = inputs.materialId ?? 'a36_steel';

  return (
    <aside className="glass-panel p-5 flex flex-col gap-4">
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
          title="Reset to Baseline (1,000 N, 10 mm, No Gusset, A36 Steel)"
        >
          <RotateCcw className="h-3 w-3 text-amber-400" />
          <span>BASELINE</span>
        </button>
      </div>

      {/* Quick Scenario Presets */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => onApplyPreset('baseline')}
          className="px-2 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[10px] font-semibold uppercase tracking-wider text-slate-300 transition-colors"
        >
          Baseline
        </button>
        <button
          type="button"
          onClick={() => onApplyPreset('optimal')}
          className="px-2 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 transition-colors"
        >
          Safe Optimal
        </button>
        <button
          type="button"
          onClick={() => onApplyPreset('overload')}
          className="px-2 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-[10px] font-semibold uppercase tracking-wider text-red-300 transition-colors inline-flex items-center justify-center gap-1"
        >
          <Zap className="h-2.5 w-2.5" />
          Surge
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
              {inputs.loadN.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-400">N</span>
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

      {/* Material Alloy Selector */}
      <div className="rounded-2xl bg-slate-950/45 border border-white/10 p-3.5 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-300">
              Bracket Alloy
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            E = {(results.material.youngsModulusMPa / 1000).toFixed(1)} GPa
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(MATERIALS) as MaterialId[]).map((matId) => {
            const mat = MATERIALS[matId];
            const selected = activeMaterial === matId;
            return (
              <button
                key={matId}
                type="button"
                onClick={() => onChangeMaterial(matId)}
                className={`px-2 py-1.5 rounded-xl border text-[10px] font-semibold tracking-wide transition-all ${
                  selected
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-[0_0_12px_rgba(217,119,6,0.2)]'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.06]'
                }`}
              >
                {mat.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gusset Toggle */}
      <button
        type="button"
        onClick={onToggleGusset}
        className={`w-full rounded-2xl border p-3.5 flex items-center justify-between transition-all duration-200 text-left ${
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
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Structural Readouts
            </span>
          </div>
          <button
            type="button"
            onClick={onExportReport}
            className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-400 hover:text-amber-300 transition-colors"
            title="Download JSON Engineering Report"
          >
            <Download className="h-3 w-3" />
            <span>Export JSON</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {/* Von Mises Stress */}
          <div className="rounded-xl bg-slate-950/50 border border-white/10 p-2.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Von Mises (σ_VM)
            </div>
            <div className="font-mono text-base font-bold text-slate-100 mt-0.5">
              {results.vonMisesStressMPa.toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-slate-400">MPa</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              sy = {results.material.yieldStrengthMPa} MPa
            </div>
          </div>

          {/* Tip Deflection */}
          <div
            className={`rounded-xl border p-2.5 transition-colors ${
              results.deflectionPass
                ? 'bg-slate-950/50 border-white/10'
                : 'bg-red-500/10 border-red-500/35'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Deflection (δ)
            </div>
            <div
              className={`font-mono text-base font-bold mt-0.5 ${
                results.deflectionPass ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {results.deflectionMm.toFixed(2)}{' '}
              <span className="text-[11px] font-normal opacity-75">mm</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500">Target ≤ 1.00 mm</div>
          </div>

          {/* Factor of Safety */}
          <div
            className={`rounded-xl border p-2.5 transition-colors ${
              results.fosPass
                ? 'bg-slate-950/50 border-white/10'
                : 'bg-red-500/10 border-red-500/35'
            }`}
          >
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Factor of Safety
            </div>
            <div
              className={`font-mono text-base font-bold mt-0.5 ${
                results.fosPass ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {results.factorOfSafety >= 99 ? '99.9+' : results.factorOfSafety.toFixed(2)}
            </div>
            <div className="text-[10px] font-mono text-slate-500">Target ≥ 2.00</div>
          </div>

          {/* Bracket Mass */}
          <div className="rounded-xl bg-slate-950/50 border border-white/10 p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                Bracket Mass
              </span>
              <Weight className="h-3 w-3 text-slate-500" />
            </div>
            <div className="font-mono text-base font-bold text-slate-100 mt-0.5">
              {results.massKg.toFixed(2)}{' '}
              <span className="text-[11px] font-normal text-slate-400">kg</span>
            </div>
            <div className="text-[10px] font-mono text-slate-500">
              {results.material.densityKgPerM3.toLocaleString()} kg/m³
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
