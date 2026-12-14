"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import "lenis/dist/lenis.css";

const motionOk = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type MotionRuntime = typeof import("./motion-runtime");

const loadMotionRuntimeAfterHydration = () => import("./motion-runtime");

const keepNativeScrollWhenChunkFailsToLoad = (error: unknown) => {
  if (error instanceof Error && error.name === "ChunkLoadError") return;
  throw error;
};

function runWhenMotionRuntimeLoads(start: (runtime: MotionRuntime) => () => void) {
  if (!motionOk()) return;
  let live = true;
  let stop: (() => void) | undefined;
  void loadMotionRuntimeAfterHydration().then((runtime) => {
    if (live) stop = start(runtime);
  }, keepNativeScrollWhenChunkFailsToLoad);
  return () => {
    live = false;
    stop?.();
  };
}

export function Motion() {
  const pathname = usePathname();
  useEffect(() => runWhenMotionRuntimeLoads((r) => r.startSmoothScrollOnGsapTicker()), []);
  useEffect(() => runWhenMotionRuntimeLoads((r) => r.revealSignaturesOnScroll()), [pathname]);
  return null;
}
