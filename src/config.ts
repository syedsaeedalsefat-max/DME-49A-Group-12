export interface TeamMember {
  slot: string;
  name: string;
  matricId: string;
}

export const APP_CONFIG = {
  appName: 'DME49A Group 12 — Turbocharger Intercooler Pump Bracket Simulator',
  course: 'DME49A',
  group: 'Group 12',
  title: 'Structural Evaluation of a Turbocharger Intercooler Cooling-Water Booster Pump Bracket',
  designTargets: {
    nominalLoadN: 1000,
    minFoS: 2.0,
    maxDeflectionMm: 1.0,
  },
  sliderBounds: {
    load: { min: 0, max: 2000, step: 25, default: 1000, unit: 'N' },
    thickness: { min: 5, max: 20, step: 0.5, default: 10, unit: 'mm' },
  },
  team: [
    {
      slot: 'S1',
      name: 'THULASHH A/L RAJINI',
      matricId: 'ALAM024159',
    },
    {
      slot: 'S2',
      name: 'WAN MUHAMMAD AKID DANIEL NAUFAL WAN MOHD ASWADI',
      matricId: 'ALAM024097',
    },
  ] satisfies TeamMember[],
} as const;
