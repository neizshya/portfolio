"use client";

import dynamic from "next/dynamic";
import type { RefObject } from "react";
import { useCallback, useState } from "react";
import { useProgress } from "@react-three/drei";

const TouringScene = dynamic(() => import("./TouringScene"), {
  ssr: false,
});

interface SceneLoaderProps {
  scrollProgressRef: RefObject<number>;
  isActive: boolean;
}

export default function SceneLoader({
  scrollProgressRef,
  isActive,
}: SceneLoaderProps) {
  const [canvasReady, setCanvasReady] = useState(false);
  const { active, progress } = useProgress();
  const isLoading = !canvasReady || active;

  const handleReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  return (
    <div className="relative h-screen w-full">
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 bg-[#2b2233] flex items-center justify-center"
        >
          <div className="text-center">
            <div
              className="inline-block animate-spin motion-reduce:animate-none rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-300 mb-4"
              aria-hidden="true"
            />
            <p className="text-white text-xl font-mono">
              {progress > 0
                ? `Loading Experience... ${Math.round(progress)}%`
                : "Loading Experience..."}
            </p>
          </div>
        </div>
      )}
      <div
        className={
          isLoading
            ? "h-full w-full opacity-0"
            : "h-full w-full opacity-100 transition-opacity duration-500 motion-reduce:transition-none"
        }
      >
        <TouringScene
          scrollProgressRef={scrollProgressRef}
          isActive={isActive}
          onReady={handleReady}
        />
      </div>
    </div>
  );
}
