"use client";

import { useEffect, useMemo, useRef, type ReactElement } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createParticleDataset,
  type StageVariant,
} from "./dimsum-particles-data";

export interface DimsumParticlesProps {
  readonly variant: StageVariant;
  readonly isReducedMotion: boolean;
}

function createSteamSpriteTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5,
  );
  grad.addColorStop(0, "rgba(250, 247, 242, 0.7)");
  grad.addColorStop(0.55, "rgba(250, 247, 242, 0.22)");
  grad.addColorStop(1, "rgba(250, 247, 242, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function DimsumParticles({
  variant,
  isReducedMotion,
}: DimsumParticlesProps): ReactElement | null {
  const flakesRef = useRef<THREE.InstancedMesh | null>(null);
  const dropletsRef = useRef<THREE.InstancedMesh | null>(null);
  const steamRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const dataset = useMemo(() => createParticleDataset(variant), [variant]);

  const resources = useMemo(() => {
    const flakeGeo = new THREE.CircleGeometry(0.022, 5);
    const flakeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#6E110B"),
      roughness: 0.42,
      metalness: 0,
      side: THREE.DoubleSide,
    });

    const dropletGeo = new THREE.SphereGeometry(0.017, 10, 8);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#C93414"),
      roughness: 0.08,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      ior: 1.47,
    });

    const steamGeo = new THREE.PlaneGeometry(0.32, 0.32);
    const steamTex = createSteamSpriteTexture();
    const steamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#FAF7F2"),
      map: steamTex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    return {
      flakeGeo,
      flakeMat,
      dropletGeo,
      dropletMat,
      steamGeo,
      steamTex,
      steamMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      resources.flakeGeo.dispose();
      resources.flakeMat.dispose();
      resources.dropletGeo.dispose();
      resources.dropletMat.dispose();
      resources.steamGeo.dispose();
      resources.steamMat.dispose();
      resources.steamTex?.dispose();
    };
  }, [resources]);

  useFrame((state) => {
    if (isReducedMotion) {
      return;
    }
    const t = state.clock.getElapsedTime();

    const flakesMesh = flakesRef.current;
    if (flakesMesh) {
      for (let i = 0; i < dataset.flakes.length; i += 1) {
        const spec = dataset.flakes[i];
        if (!spec) {
          continue;
        }
        const angle = spec.baseAngle + t * spec.speed;
        const x = Math.cos(angle) * spec.radius;
        const z = Math.sin(angle) * spec.radius;
        const y = spec.baseY + Math.sin(t * spec.bobFreq + spec.phase) * spec.bobAmp;

        dummy.position.set(x, y, z);
        dummy.rotation.set(
          spec.rotX + t * 0.45,
          spec.rotY + t * 0.55,
          spec.rotZ + t * 0.3,
        );
        dummy.scale.set(spec.scale, spec.scale * 0.82, spec.scale);
        dummy.updateMatrix();
        flakesMesh.setMatrixAt(i, dummy.matrix);
      }
      flakesMesh.instanceMatrix.needsUpdate = true;
    }

    const dropletsMesh = dropletsRef.current;
    if (dropletsMesh) {
      for (let i = 0; i < dataset.droplets.length; i += 1) {
        const spec = dataset.droplets[i];
        if (!spec) {
          continue;
        }
        const angle = spec.baseAngle - t * spec.speed;
        const x = Math.cos(angle) * spec.radius;
        const z = Math.sin(angle) * spec.radius;
        const y = spec.baseY + Math.cos(t * spec.bobFreq + spec.phase) * spec.bobAmp;

        dummy.position.set(x, y, z);
        dummy.rotation.set(spec.rotX, spec.rotY + t * 0.35, spec.rotZ);
        dummy.scale.set(spec.scale * 0.9, spec.scale * 1.35, spec.scale * 0.9);
        dummy.updateMatrix();
        dropletsMesh.setMatrixAt(i, dummy.matrix);
      }
      dropletsMesh.instanceMatrix.needsUpdate = true;
    }

    const steamMesh = steamRef.current;
    if (steamMesh) {
      for (let i = 0; i < dataset.steam.length; i += 1) {
        const spec = dataset.steam[i];
        if (!spec) {
          continue;
        }
        const cycle = ((t * spec.riseSpeed + spec.phase) % 1.0 + 1.0) % 1.0;
        const y = spec.startY + cycle * 1.15;
        const x = spec.baseX + Math.sin(t * 0.9 + spec.phase) * spec.driftAmp;
        const z = spec.baseZ + Math.cos(t * 0.75 + spec.phase) * spec.driftAmp * 0.6;
        const envelope = Math.sin(cycle * Math.PI);
        const s = spec.scale * (0.45 + envelope * 0.85);

        dummy.position.set(x, y, z);
        dummy.quaternion.copy(state.camera.quaternion);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        steamMesh.setMatrixAt(i, dummy.matrix);
      }
      steamMesh.instanceMatrix.needsUpdate = true;
    }
  });

  if (isReducedMotion) {
    return null;
  }

  return (
    <group>
      <instancedMesh
        ref={flakesRef}
        args={[resources.flakeGeo, resources.flakeMat, dataset.flakes.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={dropletsRef}
        args={[resources.dropletGeo, resources.dropletMat, dataset.droplets.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={steamRef}
        args={[resources.steamGeo, resources.steamMat, dataset.steam.length]}
        frustumCulled={false}
      />
    </group>
  );
}
