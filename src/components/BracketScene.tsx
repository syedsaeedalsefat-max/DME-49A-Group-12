import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Grid, Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Box, Camera, Compass, Eye, Grid3x3, Tag, Triangle } from 'lucide-react';
import { StructuralInputs, StructuralResults } from '../analytical';

type CameraPreset = 'iso' | 'front' | 'top';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  iso: { position: [3.2, 2.1, 3.1], target: [0.85, 0.1, 0] },
  front: { position: [0.95, 0.25, 3.8], target: [0.95, 0.1, 0] },
  top: { position: [0.95, 4.1, 0.01], target: [0.95, 0, 0] },
};

interface BracketSceneProps {
  inputs: StructuralInputs;
  results: StructuralResults;
}

interface CameraControllerProps {
  preset: CameraPreset;
  presetTrigger: number;
}

const CameraController: React.FC<CameraControllerProps> = ({ preset, presetTrigger }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const animatingRef = useRef<boolean>(false);
  const lastTriggerRef = useRef<number>(presetTrigger);

  if (lastTriggerRef.current !== presetTrigger) {
    lastTriggerRef.current = presetTrigger;
    animatingRef.current = true;
  }

  useFrame((_, delta) => {
    if (!animatingRef.current || !controlsRef.current) return;

    const { position, target } = CAMERA_PRESETS[preset];
    const desiredPos = new THREE.Vector3(...position);
    const desiredTarget = new THREE.Vector3(...target);

    const alpha = Math.min(1, delta * 5.5);
    camera.position.lerp(desiredPos, alpha);
    controlsRef.current.target.lerp(desiredTarget, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos) < 0.015 &&
      controlsRef.current.target.distanceTo(desiredTarget) < 0.015
    ) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.8}
      maxDistance={8}
      target={CAMERA_PRESETS.iso.target}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
};

interface AssemblyMeshProps {
  inputs: StructuralInputs;
  results: StructuralResults;
  showLabels: boolean;
  wireframe: boolean;
}

const AssemblyMesh: React.FC<AssemblyMeshProps> = ({
  inputs,
  results,
  showLabels,
  wireframe,
}) => {
  const isCritical = results.status === 'CRITICAL';
  const plateWidth = 1.2; // 120 mm
  const plateLength = 2.0; // 200 mm
  const plateThickness = inputs.thicknessMm / 100; // e.g., 10 mm -> 0.10 units
  const flangeHeight = 1.4; // 140 mm

  // Exaggerate deflection by x20 (in scene units: mm * 20 / 100 = mm * 0.2)
  const targetExaggeratedDeflection = Math.min((results.deflectionMm * 20) / 100, 1.35);
  const animatedDeflectionRef = useRef<number>(targetExaggeratedDeflection);

  const plateGeomRef = useRef<THREE.BoxGeometry | null>(null);
  const basePositionsRef = useRef<Float32Array | null>(null);
  const pumpGroupRef = useRef<THREE.Group | null>(null);
  const loadArrowRef = useRef<THREE.Group | null>(null);
  const steelMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  // Build segmented box geometry for smooth cantilever bending
  const plateGeometry = useMemo(() => {
    const geom = new THREE.BoxGeometry(plateLength, plateThickness, plateWidth, 36, 1, 1);
    geom.translate(plateLength / 2, -plateThickness / 2, 0);
    basePositionsRef.current = new Float32Array(geom.attributes.position.array);
    return geom;
  }, [plateThickness]);

  // Triangular gusset geometry
  const gussetGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.8, 0);
    shape.lineTo(0, -0.8);
    shape.closePath();

    const extrudeSettings = {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    };
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.translate(0, -plateThickness, -0.05);
    return geom;
  }, [plateThickness]);

  useFrame((state, dt) => {
    // Smoothly interpolate deflection
    const lerpFactor = Math.min(1, dt * 8);
    animatedDeflectionRef.current = THREE.MathUtils.lerp(
      animatedDeflectionRef.current,
      targetExaggeratedDeflection,
      lerpFactor
    );

    const d = animatedDeflectionRef.current;

    // Deform cantilever plate vertices using cubic beam curve
    if (plateGeomRef.current && basePositionsRef.current) {
      const posAttr = plateGeomRef.current.attributes.position as THREE.BufferAttribute;
      const base = basePositionsRef.current;
      const startX = inputs.gussetEnabled ? 0.6 : 0;
      const bendSpan = plateLength - startX;

      for (let i = 0; i < posAttr.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];

        const u = Math.max(0, Math.min(1, (bx - startX) / bendSpan));
        const shapeFactor = (3 * u * u - u * u * u) / 2;
        const dy = -d * shapeFactor;

        posAttr.setXYZ(i, bx, by + dy, bz);
      }
      posAttr.needsUpdate = true;
      plateGeomRef.current.computeVertexNormals();
    }

    // Position brass pump & load arrow on top of deflected plate at x = 1.55
    const pumpX = 1.55;
    const startX = inputs.gussetEnabled ? 0.6 : 0;
    const uPump = Math.max(0, Math.min(1, (pumpX - startX) / (plateLength - startX)));
    const pumpDy = -d * ((3 * uPump * uPump - uPump * uPump * uPump) / 2);
    const slopeAngle = -d * ((3 * uPump - 1.5 * uPump * uPump) / (plateLength - startX));

    if (pumpGroupRef.current) {
      pumpGroupRef.current.position.set(pumpX, pumpDy, 0);
      pumpGroupRef.current.rotation.z = Math.max(-0.45, Math.min(0, slopeAngle));
    }

    if (loadArrowRef.current) {
      const bob = Math.sin(state.clock.elapsedTime * 3.2) * 0.03;
      loadArrowRef.current.position.set(pumpX, pumpDy + 0.92 + bob, 0);
    }

    // Emissive red glow pulse when CRITICAL
    if (steelMatRef.current) {
      if (isCritical) {
        const pulse = 0.28 + 0.22 * (0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 4.5));
        steelMatRef.current.emissive.set('#EF4444');
        steelMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
          steelMatRef.current.emissiveIntensity,
          pulse,
          lerpFactor
        );
      } else {
        steelMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
          steelMatRef.current.emissiveIntensity,
          0,
          lerpFactor
        );
      }
    }
  });

  const sharedSteelMaterial = (
    <meshStandardMaterial
      ref={steelMatRef}
      color="#94a3b8"
      metalness={0.8}
      roughness={0.3}
      emissive="#EF4444"
      emissiveIntensity={0}
      wireframe={wireframe}
    />
  );

  // Tip deflection for label anchor
  const tipY = -targetExaggeratedDeflection;

  return (
    <group position={[0, 0.15, 0]}>
      {/* Bulkhead Mounting Wall Reference */}
      <mesh position={[-plateThickness - 0.06, -0.1, 0]} receiveShadow>
        <boxGeometry args={[0.12, 2.2, 2.0]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.65} />
      </mesh>

      {/* Vertical Mounting Flange */}
      <mesh position={[-plateThickness / 2, -0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[plateThickness, flangeHeight, plateWidth]} />
        <meshStandardMaterial
          color="#94a3b8"
          metalness={0.8}
          roughness={0.3}
          emissive={isCritical ? '#EF4444' : '#000000'}
          emissiveIntensity={isCritical ? 0.18 : 0}
        />
      </mesh>

      {/* 4 Mounting Hex Bolts */}
      {[
        [0.32, 0.38],
        [0.32, -0.38],
        [-0.62, 0.38],
        [-0.62, -0.38],
      ].map(([by, bz], idx) => (
        <mesh
          key={idx}
          position={[0.02, by, bz]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.045, 0.045, 0.05, 6]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Deformable Horizontal Cantilever Plate */}
      <mesh geometry={plateGeometry} castShadow receiveShadow>
        <primitive object={plateGeometry} ref={plateGeomRef} attach="geometry" />
        {sharedSteelMaterial}
      </mesh>

      {/* Optional Triangular Stiffening Gusset */}
      {inputs.gussetEnabled && (
        <mesh geometry={gussetGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            color="#94a3b8"
            metalness={0.8}
            roughness={0.3}
            emissive={isCritical ? '#EF4444' : '#000000'}
            emissiveIntensity={isCritical ? 0.2 : 0}
          />
        </mesh>
      )}

      {/* Polished Brass Booster Pump Cylinder on Top */}
      <group ref={pumpGroupRef} position={[1.55, 0, 0]}>
        {/* Pump Base Collar */}
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.34, 0.36, 0.08, 32]} />
          <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Main Brass Pump Body */}
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.52, 36]} />
          <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Upper Cooling Cap */}
        <mesh position={[0, 0.63, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.26, 0.08, 32]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.18} />
        </mesh>
        {/* Side Discharge Nozzle */}
        <mesh position={[0, 0.36, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.18, 24]} />
          <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Downward Load Vector Arrow */}
      <group ref={loadArrowRef} position={[1.55, 0.92, 0]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.26, 16]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#D97706"
            emissiveIntensity={0.7}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.065, 0.14, 16]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#D97706"
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* Pointer Lines + Sleek Glass HTML Labels */}
      {showLabels && (
        <>
          <Line
            points={[
              [1.55, tipY + 0.65, 0],
              [1.95, tipY + 1.1, 0],
            ]}
            color="#f59e0b"
            lineWidth={1.2}
            transparent
            opacity={0.75}
          />
          <Html position={[1.98, tipY + 1.12, 0]} center distanceFactor={6}>
            <div className="pointer-events-none select-none whitespace-nowrap rounded-lg bg-slate-900/80 backdrop-blur-md border border-amber-500/40 px-2.5 py-1 shadow-xl">
              <div className="text-[9px] font-semibold uppercase tracking-widest text-amber-400">
                Booster Pump Load
              </div>
              <div className="font-mono text-[11px] font-bold text-slate-100">
                {inputs.loadN.toLocaleString()} N ↓
              </div>
            </div>
          </Html>

          <Line
            points={[
              [1.95, tipY - plateThickness / 2, 0.55],
              [2.25, tipY - 0.35, 0.75],
            ]}
            color={isCritical ? '#EF4444' : '#10B981'}
            lineWidth={1.2}
            transparent
            opacity={0.75}
          />
          <Html position={[2.28, tipY - 0.38, 0.75]} center distanceFactor={6}>
            <div
              className={`pointer-events-none select-none whitespace-nowrap rounded-lg bg-slate-900/80 backdrop-blur-md border px-2.5 py-1 shadow-xl ${
                isCritical ? 'border-red-500/50' : 'border-emerald-500/40'
              }`}
            >
              <div className="text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                Tip Deflection (×20)
              </div>
              <div
                className={`font-mono text-[11px] font-bold ${
                  isCritical ? 'text-red-300' : 'text-emerald-300'
                }`}
              >
                δ = {results.deflectionMm.toFixed(2)} mm
              </div>
            </div>
          </Html>

          <Line
            points={[
              [0.35, -0.45, 0.05],
              [0.35, -0.95, 0.55],
            ]}
            color="#94a3b8"
            lineWidth={1}
            transparent
            opacity={0.6}
          />
          <Html position={[0.35, -1.0, 0.58]} center distanceFactor={6}>
            <div className="pointer-events-none select-none whitespace-nowrap rounded-lg bg-slate-900/80 backdrop-blur-md border border-white/15 px-2.5 py-1 shadow-xl">
              <div className="text-[9px] font-semibold uppercase tracking-widest text-slate-400">
                {inputs.gussetEnabled ? 'Gusset Active' : 'Cantilever Span'}
              </div>
              <div className="font-mono text-[11px] font-bold text-slate-200">
                L_eff = {results.effectiveLengthMm} mm · t = {inputs.thicknessMm} mm
              </div>
            </div>
          </Html>
        </>
      )}
    </group>
  );
};

export const BracketScene: React.FC<BracketSceneProps> = ({ inputs, results }) => {
  const [preset, setPreset] = useState<CameraPreset>('iso');
  const [presetTrigger, setPresetTrigger] = useState<number>(0);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [wireframe, setWireframe] = useState<boolean>(false);

  const handleSelectPreset = (next: CameraPreset) => {
    setPreset(next);
    setPresetTrigger((c) => c + 1);
  };

  return (
    <section className="glass-panel relative overflow-hidden min-h-[420px] lg:min-h-[560px] flex flex-col">
      {/* Top Overlay Header */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-xl bg-slate-950/60 backdrop-blur-md border border-white/10 px-3 py-1.5">
          <Compass className="h-3.5 w-3.5 text-amber-400" />
          <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-300">
            3D Structural Viewport
          </span>
        </div>

        {/* Camera Preset Floating Buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl bg-slate-950/65 backdrop-blur-md border border-white/10 p-1">
          {(
            [
              { id: 'iso', label: 'Iso', icon: Box },
              { id: 'front', label: 'Front', icon: Eye },
              { id: 'top', label: 'Top', icon: Camera },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = preset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectPreset(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-all ${
                  active
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_12px_rgba(217,119,6,0.25)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Legend & CAD Viewport Toggles */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
        <div className="pointer-events-auto flex items-center gap-1 rounded-xl bg-slate-950/65 backdrop-blur-md border border-white/10 p-1">
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg uppercase tracking-wider transition-colors ${
              showGrid
                ? 'bg-white/10 text-slate-200 border border-white/15'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Grid3x3 className="h-3 w-3" />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg uppercase tracking-wider transition-colors ${
              showLabels
                ? 'bg-white/10 text-slate-200 border border-white/15'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Tag className="h-3 w-3" />
            <span>Labels</span>
          </button>
          <button
            type="button"
            onClick={() => setWireframe((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg uppercase tracking-wider transition-colors ${
              wireframe
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            <Triangle className="h-3 w-3" />
            <span>Mesh</span>
          </button>
        </div>

        <span className="px-2.5 py-1 rounded-lg bg-slate-950/55 backdrop-blur-md border border-white/10">
          DEFLECTION: 20× · DRAG TO ORBIT
        </span>
      </div>

      {/* Three.js Canvas */}
      <div className="flex-1 w-full h-full min-h-[420px]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: CAMERA_PRESETS.iso.position, fov: 42, near: 0.1, far: 50 }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight
            position={[4, 6, 4]}
            intensity={1.4}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-2, 2, -2]} intensity={0.45} color="#38bdf8" />

          <Environment preset="city" />

          <AssemblyMesh
            inputs={inputs}
            results={results}
            showLabels={showLabels}
            wireframe={wireframe}
          />

          {showGrid && (
            <Grid
              position={[0.85, -1.06, 0]}
              args={[10, 10]}
              cellSize={0.5}
              cellThickness={0.5}
              cellColor="#1e293b"
              sectionSize={2}
              sectionThickness={1}
              sectionColor="#334155"
              fadeDistance={10}
              fadeStrength={1.5}
            />
          )}

          <ContactShadows
            position={[0.85, -1.05, 0]}
            opacity={0.55}
            scale={6}
            blur={2.2}
            far={3}
          />

          <CameraController preset={preset} presetTrigger={presetTrigger} />
        </Canvas>
      </div>
    </section>
  );
};
