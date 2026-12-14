"use client";

import { useSyncExternalStore, type ReactElement } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { StageVariant } from "./dimsum-particles-data";

let cachedWebGLSupport: boolean | null = null;

function subscribeNoop(): () => void {
  return () => {};
}

function getWebGLSnapshot(): boolean {
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

function getWebGLServerSnapshot(): boolean | null {
  return null;
}

function StageFallback({ variant }: { readonly variant: StageVariant }): ReactElement {
  if (variant === "hero") {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <Image
          src="/images/hero-dimsum.png"
          alt="Dimsum hangat Twin Kitchen dengan cipratan chili oil racikan dapur keluarga Taraju"
          width={520}
          height={520}
          priority
          sizes="(max-width: 768px) 70vw, 440px"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full items-center justify-center rounded-[24px] border border-border bg-surface-low"
      aria-label="Memuat tampilan 3D klakat bambu Twin Kitchen"
    >
      <div className="h-48 w-48 animate-pulse rounded-full bg-surface-alt" />
    </div>
  );
}

const DynamicDimsum3DStage = dynamic(
  () => import("./dimsum-3d-stage").then((mod) => mod.Dimsum3DStage),
  {
    ssr: false,
  },
);

export interface Dimsum3DLoaderProps {
  readonly variant: StageVariant;
  readonly className?: string;
}

export function Dimsum3DLoader({
  variant,
  className = "",
}: Dimsum3DLoaderProps): ReactElement {
  const isWebGLSupported = useSyncExternalStore(
    subscribeNoop,
    getWebGLSnapshot,
    getWebGLServerSnapshot,
  );

  if (isWebGLSupported !== true) {
    return <StageFallback variant={variant} />;
  }

  return <DynamicDimsum3DStage variant={variant} className={className} />;
}
