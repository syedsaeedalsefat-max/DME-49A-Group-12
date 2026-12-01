import React, { useMemo, useState } from 'react';
import { APP_CONFIG } from './config';
import { StructuralInputs, evaluateBracket } from './analytical';
import { useAlarm } from './hooks/useAlarm';
import { Hero } from './components/Hero';
import { TelemetryPanel } from './components/TelemetryPanel';
import { BracketScene } from './components/BracketScene';
import { ControlsPanel } from './components/ControlsPanel';

const INITIAL_INPUTS: StructuralInputs = {
  loadN: APP_CONFIG.sliderBounds.load.default,
  thicknessMm: APP_CONFIG.sliderBounds.thickness.default,
  gussetEnabled: false,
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
              onReset={handleReset}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
