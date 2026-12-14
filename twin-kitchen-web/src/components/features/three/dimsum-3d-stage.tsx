"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
} from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { Pause, Play, Rotate3d } from "lucide-react";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { enhanceDimsumMaterials } from "@/lib/three/enhance-dimsum-materials";
import { DimsumParticles } from "./dimsum-particles";
import { STAGE_COLORS, type StageVariant } from "./dimsum-particles-data";

const MODEL_PATHS: Record<StageVariant, string> = {
  hero: "/models/twin-kitchen-hero.glb",
  about: "/models/twin-kitchen-about-steamer.glb",
};

interface DimsumModelProps {
  readonly modelPath: string;
  readonly isMoving: boolean;
}

function DimsumModel({ modelPath, isMoving }: DimsumModelProps): ReactElement {
  const gltf = useGLTF(modelPath);
  const clonedScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    const cleanup = enhanceDimsumMaterials(clonedScene);
    return cleanup;
  }, [clonedScene]);

  return (
    <Float
      speed={isMoving ? 1.3 : 0}
      rotationIntensity={isMoving ? 0.16 : 0}
      floatIntensity={isMoving ? 0.22 : 0}
    >
      <primitive object={clonedScene} />
    </Float>
  );
}

useGLTF.preload(MODEL_PATHS.hero);
useGLTF.preload(MODEL_PATHS.about);

export interface Dimsum3DStageProps {
  readonly variant: StageVariant;
  readonly className?: string;
}

export function Dimsum3DStage({
  variant,
  className = "",
}: Dimsum3DStageProps): ReactElement {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  const isMoving = !prefersReducedMotion && !isPaused;
  const modelPath = MODEL_PATHS[variant];
  const cameraConfig =
    variant === "hero"
      ? { position: [0, 0.55, 2.75] as [number, number, number], fov: 36 }
      : { position: [0.35, 0.45, 3.45] as [number, number, number], fov: 38 };
  const shadowY = variant === "hero" ? -0.62 : -1.05;

  return (
    <div
      className={`relative h-full w-full select-none ${className}`.trim()}
      aria-label={
        variant === "hero"
          ? "Model 3D interaktif dimsum siomay, hakau, dan cipratan chili oil Twin Kitchen"
          : "Model 3D interaktif klakat bambu dan dimsum Twin Kitchen"
      }
    >
      <Canvas
        dpr={[1, 2]}
        shadows
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={cameraConfig}
        className="h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.45} color={STAGE_COLORS.ambientLight} />
        <directionalLight position={[3, 4, 3]} intensity={1.15} color={STAGE_COLORS.keyLight} />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.1}
            color={STAGE_COLORS.envTop}
            position={[0, 4, 1]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[6, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color={STAGE_COLORS.envKey}
            position={[4, 1.5, 2.5]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[4, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color={STAGE_COLORS.envRim}
            position={[-4, 1.2, -2.5]}
            rotation={[0, (Math.PI * 2) / 3, 0]}
            scale={[4, 3, 1]}
          />
        </Environment>

        <Suspense fallback={null}>
          <DimsumModel modelPath={modelPath} isMoving={isMoving} />
          <DimsumParticles variant={variant} isReducedMotion={!isMoving} />
        </Suspense>

        <ContactShadows
          position={[0, shadowY, 0]}
          opacity={0.3}
          scale={4.2}
          blur={2.4}
          far={2.5}
          color={STAGE_COLORS.contactShadow}
        />

        <OrbitControls
          makeDefault
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          autoRotate={isMoving}
          autoRotateSpeed={variant === "hero" ? 1.1 : 0.9}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink ink-outline">
        <Rotate3d className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        <span>Geser 360°</span>
      </div>

      {!prefersReducedMotion ? (
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-pressed={isPaused}
          aria-label={
            isPaused
              ? "Putar animasi 3D dimsum"
              : "Jeda animasi 3D dimsum"
          }
          className="absolute bottom-2 right-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface/95 text-ink ink-outline transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          {isPaused ? (
            <Play className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Pause className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </div>
  );
}
