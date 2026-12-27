/**
 * Shared layout and visual tokens aligned with the 3D dusk-sunset palette.
 */

export const LAYOUT = {
  container: "max-w-6xl mx-auto",
  section: "py-20 sm:py-24 md:py-28 px-5 sm:px-8 lg:px-10",
} as const;

export const TEXT = {
  heading:
    "text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-tight leading-[1.1] text-[#f4ece4]",
  subheading: "text-base sm:text-lg text-[#c2b4be] leading-relaxed max-w-[60ch]",
  itemTitle: "text-xl sm:text-2xl font-semibold tracking-tight text-[#f4ece4]",
  body: "text-sm sm:text-base text-[#c2b4be] leading-relaxed max-w-[62ch]",
  meta: "text-xs sm:text-sm text-[#c2b4be]",
} as const;

export const INTERACTIVE = {
  focus:
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f29b63]",
  buttonBase:
    "inline-flex items-center justify-center min-h-11 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors motion-reduce:transition-none active:scale-[0.98]",
  buttonPrimary: "bg-[#f29b63] hover:bg-[#f6b184] text-[#1b1522]",
  buttonSecondary: "bg-[#352a3f] hover:bg-[#463752] text-[#f4ece4]",
} as const;

export const SURFACE = {
  canvas: "bg-[#1b1522]",
  band: "bg-linear-to-b from-[#2b2233] via-[#211929] to-[#1b1522]",
  panel: "bg-[#261e2f]",
  rule: "border-[#3f3142]",
} as const;
