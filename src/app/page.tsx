"use client";
import { useRef } from "react";
import SceneLoader from "@/components/SceneLoader";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import { useJourneyScroll } from "@/hooks";
import { SCROLL, getJourneyMetrics } from "@/lib/constants";
import milestonesData from "@/data/milestones.json";

function Header({ isVisible }: { isVisible: boolean }) {
  const opacity = isVisible ? "opacity-100" : "opacity-0";

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed top-0 left-0 w-full sm:w-[46rem] h-48 sm:h-56 pointer-events-none z-40 transition-opacity motion-reduce:transition-none ${SCROLL.TRANSITION_DURATION} ${opacity} bg-[radial-gradient(ellipse_at_top_left,rgba(24,16,34,0.82)_0%,rgba(24,16,34,0.48)_45%,transparent_75%)]`}
      />
      <header
        className={`fixed top-2 sm:top-4 md:top-8 left-2 sm:left-4 md:left-8 text-white z-50 pointer-events-none transition-opacity motion-reduce:transition-none ${SCROLL.TRANSITION_DURATION} max-w-[90vw] sm:max-w-none ${opacity}`}
      >
        <h1 className="text-3xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter leading-tight [text-shadow:0_2px_12px_rgba(0,0,0,0.7)]">
          M. NURUL ADZAN
        </h1>
        <p className="text-base sm:text-base md:text-lg lg:text-xl text-green-300 font-mono mt-1 sm:mt-2 [text-shadow:0_2px_10px_rgba(0,0,0,0.75)]">
          Fullstack Developer
        </p>
        <div
          className="mt-1 sm:mt-2 md:mt-3 text-xs sm:text-sm font-medium tracking-wide text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]"
          aria-label="Scroll to explore"
        >
          SCROLL TO RIDE ▼
        </div>
      </header>
    </>
  );
}

export default function Home() {
  const mainRef = useRef<HTMLElement>(null);
  const { scrollHeightVh } = getJourneyMetrics(milestonesData.length);
  const { scrollProgressRef, isHeaderVisible, canScrollToProjects } =
    useJourneyScroll(scrollHeightVh / 100);

  const projectsOpacity = canScrollToProjects
    ? "opacity-100"
    : "opacity-0 pointer-events-none";

  return (
    <main ref={mainRef}>
      <div
        className="fixed top-0 left-0 w-full h-screen z-0"
        role="presentation"
        aria-label="Interactive 3D touring scene"
      >
        <SceneLoader
          scrollProgressRef={scrollProgressRef}
          isActive={!canScrollToProjects}
        />
      </div>

      <Header isVisible={isHeaderVisible} />

      <div
        style={{ height: `${scrollHeightVh}vh` }}
        className="w-full relative z-10"
        aria-hidden="true"
      />

      <div
        className={`relative z-20 transition-opacity motion-reduce:transition-none ${SCROLL.TRANSITION_DURATION} ${projectsOpacity}`}
      >
        <section aria-label="Featured Projects">
          <Projects />
        </section>

        <Experience />

        <footer className="bg-black pb-12 px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-400">
          <div className="max-w-7xl mx-auto pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6">
            <span>&copy; 2026 M. Nurul Adzan</span>
            <a
              href="https://github.com/neizshya"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-green-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
            >
              GitHub
            </a>
            <a
              href="https://m-nurul-a.cv/"
              className="text-gray-300 hover:text-green-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-400"
            >
              m-nurul-a.cv
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
