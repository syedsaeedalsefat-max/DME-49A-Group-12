import { APP_CONFIG } from './config';

export type SystemStatus = 'NOMINAL' | 'CRITICAL';

export type MaterialId = 'a36_steel' | 'ss_316l' | 'al_6061';

export interface MaterialSpec {
  id: MaterialId;
  name: string;
  shortName: string;
  youngsModulusMPa: number;
  yieldStrengthMPa: number;
  densityKgPerMm3: number;
  densityKgPerM3: number;
}

export const MATERIALS: Record<MaterialId, MaterialSpec> = {
  a36_steel: {
    id: 'a36_steel',
    name: 'ASTM A36 Structural Steel',
    shortName: 'A36 Steel',
    youngsModulusMPa: 200000,
    yieldStrengthMPa: 250,
    densityKgPerMm3: 7.85e-6,
    densityKgPerM3: 7850,
  },
  ss_316l: {
    id: 'ss_316l',
    name: '316L Marine Stainless Steel',
    shortName: '316L Stainless',
    youngsModulusMPa: 193000,
    yieldStrengthMPa: 290,
    densityKgPerMm3: 8.0e-6,
    densityKgPerM3: 8000,
  },
  al_6061: {
    id: 'al_6061',
    name: '6061-T6 Marine Aluminum',
    shortName: '6061-T6 Alu',
    youngsModulusMPa: 68900,
    yieldStrengthMPa: 276,
    densityKgPerMm3: 2.7e-6,
    densityKgPerM3: 2700,
  },
};

export interface StructuralInputs {
  /** Applied downward pump load P in Newtons (N) */
  loadN: number;
  /** Horizontal plate thickness t in millimetres (mm) */
  thicknessMm: number;
  /** Whether the triangular stiffening gusset is active */
  gussetEnabled: boolean;
  /** Selected bracket alloy */
  materialId?: MaterialId;
}

export interface StructuralResults {
  /** Effective cantilever moment arm L in mm (200 mm, or 140 mm with gusset) */
  effectiveLengthMm: number;
  /** Plate width b in mm (120 mm) */
  widthMm: number;
  /** Second moment of area I in mm^4 */
  momentOfInertiaMm4: number;
  /** Bending moment M in N·mm */
  bendingMomentNmm: number;
  /** Maximum bending stress sigma_B in MPa */
  bendingStressMPa: number;
  /** Maximum transverse shear stress tau in MPa */
  shearStressMPa: number;
  /** Von Mises equivalent stress sigma_VM in MPa */
  vonMisesStressMPa: number;
  /** Tip deflection delta in mm */
  deflectionMm: number;
  /** Factor of Safety (sy / sVM) */
  factorOfSafety: number;
  /** Estimated structural bracket mass in kg */
  massKg: number;
  /** Individual design target checks */
  fosPass: boolean;
  deflectionPass: boolean;
  /** Overall structural evaluation state */
  status: SystemStatus;
  /** Normalized system load / pressure ratio for telemetry gauge (0 to 1+) */
  stressUtilization: number;
  /** Active material specification */
  material: MaterialSpec;
}

/** Material & Geometric Constants (Structural Steel ASTM A36 / Grade 250) */
export const MATERIAL_CONSTANTS = {
  widthMm: 120,
  baseLengthMm: 200,
  gussetLengthMm: 140,
  youngsModulusMPa: 200000,
  yieldStrengthMPa: 250,
  steelDensityKgPerMm3: 7.85e-6,
  verticalFlangeHeightMm: 140,
  gussetLegMm: 80,
  gussetThicknessMm: 10,
} as const;

/**
 * Evaluates cantilever bracket structural metrics using Euler-Bernoulli beam
 * theory combined with transverse shear and Von Mises yield criterion.
 */
export function evaluateBracket(inputs: StructuralInputs): StructuralResults {
  const { loadN, thicknessMm, gussetEnabled, materialId = 'a36_steel' } = inputs;
  const material = MATERIALS[materialId] ?? MATERIALS.a36_steel;
  const {
    widthMm: b,
    baseLengthMm,
    gussetLengthMm,
    verticalFlangeHeightMm,
    gussetLegMm,
    gussetThicknessMm,
  } = MATERIAL_CONSTANTS;
  const E = material.youngsModulusMPa;
  const sy = material.yieldStrengthMPa;
  const densityKgPerMm3 = material.densityKgPerMm3;

  const L = gussetEnabled ? gussetLengthMm : baseLengthMm;
  const t = Math.max(thicknessMm, 1);
  const P = Math.max(loadN, 0);

  const M = P * L;
  const I = (b * Math.pow(t, 3)) / 12;
  const sB = (M * (t / 2)) / I;
  const tau = (1.5 * P) / (b * t);
  const sVM = Math.sqrt(Math.pow(sB, 2) + 3 * Math.pow(tau, 2));
  const delta = (P * Math.pow(L, 3)) / (3 * E * I);
  const FoS = sVM > 1e-6 ? sy / sVM : 99.99;

  // Mass calculation: horizontal cantilever plate + vertical mounting flange + optional gusset
  const plateVolumeMm3 = b * baseLengthMm * t;
  const flangeVolumeMm3 = b * verticalFlangeHeightMm * t;
  const gussetVolumeMm3 = gussetEnabled ? 0.5 * gussetLegMm * gussetLegMm * gussetThicknessMm : 0;
  const massKg = (plateVolumeMm3 + flangeVolumeMm3 + gussetVolumeMm3) * densityKgPerMm3;

  const fosPass = FoS >= APP_CONFIG.designTargets.minFoS;
  const deflectionPass = delta <= APP_CONFIG.designTargets.maxDeflectionMm;
  const status: SystemStatus = fosPass && deflectionPass ? 'NOMINAL' : 'CRITICAL';

  // Gauge utilization: worst-case ratio of (stress / allowable) vs (deflection / limit)
  const allowableStressMPa = sy / APP_CONFIG.designTargets.minFoS;
  const stressRatio = sVM / allowableStressMPa;
  const deflectionRatio = delta / APP_CONFIG.designTargets.maxDeflectionMm;
  const stressUtilization = Math.max(stressRatio, deflectionRatio);

  return {
    effectiveLengthMm: L,
    widthMm: b,
    momentOfInertiaMm4: I,
    bendingMomentNmm: M,
    bendingStressMPa: sB,
    shearStressMPa: tau,
    vonMisesStressMPa: sVM,
    deflectionMm: delta,
    factorOfSafety: FoS,
    massKg,
    fosPass,
    deflectionPass,
    status,
    stressUtilization,
    material,
  };
}

export function formatVoiceMessage(
  status: SystemStatus,
  deflectionMm: number,
  factorOfSafety: number
): string {
  if (status === 'CRITICAL') {
    const fosStr = factorOfSafety >= 99 ? '99.9' : factorOfSafety.toFixed(2);
    return `Critical alert. Bracket deflection ${deflectionMm.toFixed(2)} millimetres and factor of safety ${fosStr}. Increase plate thickness or activate the gusset.`;
  }
  return 'System nominal. Bracket within design targets.';
}
