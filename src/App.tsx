import React, { useMemo, useState } from 'react';
import { APP_CONFIG } from './config';
import { MaterialId, StructuralInputs, evaluateBracket } from './analytical';
import { useAlarm } from './hooks/useAlarm';
import { Hero } from './components/Hero';
import { TelemetryPanel } from './components/TelemetryPanel';
import { BracketScene } from './components/BracketScene';
import { ControlsPanel } from './components/ControlsPanel';

const INITIAL_INPUTS: StructuralInputs = {
  loadN: APP_CONFIG.sliderBounds.load.default,
  thicknessMm: APP_CONFIG.sliderBounds.thickness.default,
  gussetEnabled: false,
  materialId: 'a36_steel',
};

export const App: React.FC = () => {
  const [inputs, setInputs] = useState<StructuralInputs>(INITIAL_INPUTS);

  const results = useMemo(() => evaluateBracket(inputs), [inputs]);

  const { isMuted, toggleMute } = useAlarm({
    status: results.status,
    deflectionMm: results.deflectionMm,
    factorOfSafety: results.factorOfSafety,
  });

  const handleReset = () => {
    setInputs(INITIAL_INPUTS);
  };

  const handleApplyPreset = (preset: 'baseline' | 'optimal' | 'overload') => {
    if (preset === 'baseline') {
      setInputs(INITIAL_INPUTS);
    } else if (preset === 'optimal') {
      setInputs({
        loadN: 1000,
        thicknessMm: 12,
        gussetEnabled: true,
        materialId: inputs.materialId ?? 'a36_steel',
      });
    } else {
      setInputs({
        loadN: 1800,
        thicknessMm: 10,
        gussetEnabled: false,
        materialId: inputs.materialId ?? 'a36_steel',
      });
    }
  };

  const handleExportReport = () => {
    const payload = {
      timestamp: new Date().toISOString(),
      course: APP_CONFIG.course,
      group: APP_CONFIG.group,
      title: APP_CONFIG.title,
      team: APP_CONFIG.team,
      inputs,
      results,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DME49A-Group12-Report-${results.status}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="marine-mesh-bg min-h-screen w-full text-slate-100 flex flex-col">
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 py-4 flex-1 flex flex-col gap-4">
        {/* Top Header */}
        <Hero status={results.status} isMuted={isMuted} onToggleMute={toggleMute} />

        {/* 3-Column Responsive Workspace (25% / 50% / 25%) */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-3 flex flex-col">
            <TelemetryPanel results={results} />
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <BracketScene inputs={inputs} results={results} />
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <ControlsPanel
              inputs={inputs}
              results={results}
              onChangeLoad={(loadN) => setInputs((prev) => ({ ...prev, loadN }))}
              onChangeThickness={(thicknessMm) =>
                setInputs((prev) => ({ ...prev, thicknessMm }))
              }
              onToggleGusset={() =>
                setInputs((prev) => ({ ...prev, gussetEnabled: !prev.gussetEnabled }))
              }
              onChangeMaterial={(materialId: MaterialId) =>
                setInputs((prev) => ({ ...prev, materialId }))
              }
              onApplyPreset={handleApplyPreset}
              onExportReport={handleExportReport}
              onReset={handleReset}
            />
          </div>
        </main>

        {/* Engineering Formula & System Status Footer */}
        <footer className="glass-panel px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>b = 120 mm</span>
            <span>L_eff = {results.effectiveLengthMm} mm</span>
            <span>E = {(results.material.youngsModulusMPa / 1000).toFixed(1)} GPa</span>
            <span>σ_y = {results.material.yieldStrengthMPa} MPa</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500">
            <span>σ_B = M·(t/2)/I</span>
            <span>δ = P·L³/(3EI)</span>
            <span>FoS = σ_y / σ_VM</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
