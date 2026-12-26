"use client";

import { useThree } from "@react-three/fiber";
import { useState, useEffect, useRef } from "react";
import { VIEWPORT, SCROLL } from "@/lib/constants";
import type { ViewportInfo } from "@/types";

export function useViewport(): ViewportInfo {
  const { viewport, size } = useThree();
  const isMobile = size.width < VIEWPORT.MOBILE_SCREEN;

  return {
    isMobile,
    width: viewport.width,
    height: viewport.height,
  };
}

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < VIEWPORT.MOBILE_SCREEN;
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < VIEWPORT.MOBILE_SCREEN);
    };

    checkMobile();

    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return isMobile;
}

export function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setPrefersReduced(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return prefersReduced;
}

// Deterministic 0..1 generator so scenery positions remain stable across renders.
export function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function calculateScrollProgress(
  scrollY: number,
  maxScroll: number
): number {
  return Math.max(0, Math.min(1, scrollY / maxScroll));
}

export function useJourneyScroll(
  heightMultiplier: number = SCROLL.JOURNEY_HEIGHT_MULTIPLIER
) {
  const scrollProgressRef = useRef(0);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [canScrollToProjects, setCanScrollToProjects] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const sceneHeight = window.innerHeight;
          const journeyScrollHeight = sceneHeight * heightMultiplier;
          const scrollPosition = window.scrollY;

          const progress = calculateScrollProgress(
            scrollPosition,
            journeyScrollHeight
          );

          // Cap 3D travel at 95% so the camera parks smoothly while projects enter view.
          scrollProgressRef.current = Math.min(
            progress,
            SCROLL.PROJECTS_SHOW_THRESHOLD
          );
          const nextHeaderVisible = progress <= SCROLL.HEADER_HIDE_THRESHOLD;
          const nextProjectsVisible =
            progress >= SCROLL.PROJECTS_SHOW_THRESHOLD;
          setIsHeaderVisible((prev) =>
            prev === nextHeaderVisible ? prev : nextHeaderVisible
          );
          setCanScrollToProjects((prev) =>
            prev === nextProjectsVisible ? prev : nextProjectsVisible
          );

          ticking = false;
        });

        ticking = true;
      }
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [heightMultiplier]);

  return {
    scrollProgressRef,
    isHeaderVisible,
    canScrollToProjects,
  };
}
