export type StageVariant = "hero" | "about";

export const STAGE_COLORS = {
  ambientLight: "#FFF8EE",
  keyLight: "#FFF7E8",
  envTop: "#FFF7EA",
  envKey: "#FFE2B8",
  envRim: "#FAF7F2",
  contactShadow: "#4A3828",
} as const;

export interface OrbitParticleSpec {
  readonly radius: number;
  readonly baseAngle: number;
  readonly baseY: number;
  readonly speed: number;
  readonly bobAmp: number;
  readonly bobFreq: number;
  readonly phase: number;
  readonly rotX: number;
  readonly rotY: number;
  readonly rotZ: number;
  readonly scale: number;
}

export interface SteamParticleSpec {
  readonly baseX: number;
  readonly baseZ: number;
  readonly startY: number;
  readonly riseSpeed: number;
  readonly driftAmp: number;
  readonly phase: number;
  readonly scale: number;
}

export interface ParticleDataset {
  readonly flakes: readonly OrbitParticleSpec[];
  readonly droplets: readonly OrbitParticleSpec[];
  readonly steam: readonly SteamParticleSpec[];
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function createParticleDataset(variant: StageVariant): ParticleDataset {
  const rng = createRng(variant === "hero" ? 202601 : 202602);
  const minRadius = variant === "hero" ? 0.72 : 0.88;
  const radiusSpread = variant === "hero" ? 0.42 : 0.50;
  const ySpread = variant === "hero" ? 0.56 : 0.88;

  const flakes: OrbitParticleSpec[] = [];
  for (let i = 0; i < 28; i += 1) {
    flakes.push({
      radius: minRadius + rng() * radiusSpread,
      baseAngle: rng() * Math.PI * 2,
      baseY: (rng() - 0.42) * ySpread,
      speed: 0.14 + rng() * 0.14,
      bobAmp: 0.04 + rng() * 0.05,
      bobFreq: 0.9 + rng() * 0.8,
      phase: rng() * Math.PI * 2,
      rotX: rng() * Math.PI,
      rotY: rng() * Math.PI,
      rotZ: rng() * Math.PI,
      scale: 0.7 + rng() * 0.75,
    });
  }

  const droplets: OrbitParticleSpec[] = [];
  for (let i = 0; i < 16; i += 1) {
    droplets.push({
      radius: minRadius + 0.06 + rng() * radiusSpread,
      baseAngle: rng() * Math.PI * 2,
      baseY: (rng() - 0.35) * ySpread,
      speed: 0.1 + rng() * 0.12,
      bobAmp: 0.05 + rng() * 0.05,
      bobFreq: 0.8 + rng() * 0.7,
      phase: rng() * Math.PI * 2,
      rotX: rng() * Math.PI,
      rotY: rng() * Math.PI,
      rotZ: rng() * Math.PI,
      scale: 0.65 + rng() * 0.7,
    });
  }

  const steam: SteamParticleSpec[] = [];
  const steamSpan = variant === "hero" ? 0.75 : 0.95;
  for (let i = 0; i < 18; i += 1) {
    steam.push({
      baseX: (rng() - 0.5) * steamSpan,
      baseZ: (rng() - 0.5) * steamSpan * 0.75,
      startY: variant === "hero" ? 0.05 : -0.15,
      riseSpeed: 0.16 + rng() * 0.12,
      driftAmp: 0.04 + rng() * 0.05,
      phase: rng() * 4.5,
      scale: 0.65 + rng() * 0.6,
    });
  }

  return { flakes, droplets, steam };
}
