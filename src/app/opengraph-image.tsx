import { ImageResponse } from "next/og";

export const alt = "M. Nurul Adzan - Fullstack Developer Portfolio";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(180deg, #342c4c 0%, #a6546a 46%, #f29b63 72%, #2b2128 72%, #221e26 100%)",
          color: "#ffffff",
          padding: "72px 84px",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
          }}
        >
          <circle cx="880" cy="454" r="142" fill="#ff9e64" opacity="0.34" />
          <circle cx="880" cy="454" r="90" fill="#ffe3a8" />
          <rect x="0" y="454" width="1200" height="176" fill="#2b2128" />
          <polygon points="828,454 932,454 1140,630 620,630" fill="#c36d37" />
          <polygon points="848,454 912,454 1068,630 692,630" fill="#221e26" />
          <polygon points="872,482 888,482 891,518 869,518" fill="#d8cfc4" />
          <polygon points="866,544 894,544 900,602 860,602" fill="#d8cfc4" />
        </svg>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            position: "relative",
          }}
        >
          <svg width="56" height="56" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="14" fill="#221e26" />
            <path
              d="M10 40V23l6.5 10 6.5-10v17M29 40V23l10 17V23M45 40l5.5-17L56 40m-8.6-4.5h6.2"
              fill="none"
              stroke="#ffe3a8"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontSize: "24px",
              letterSpacing: "0.14em",
              color: "#ffe3a8",
            }}
          >
            m-nurul-a.cv
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            maxWidth: "700px",
            marginBottom: "88px",
          }}
        >
          <div
            style={{
              fontSize: "68px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: "#ffffff",
            }}
          >
            M. NURUL ADZAN
          </div>
          <div
            style={{
              fontSize: "34px",
              marginTop: "18px",
              color: "#86efac",
            }}
          >
            Fullstack Developer
          </div>
          <div
            style={{
              fontSize: "24px",
              marginTop: "22px",
              color: "#f2ece6",
              lineHeight: 1.4,
            }}
          >
            Interactive 3D portfolio showcasing React, Next.js, TypeScript, and
            Three.js projects.
          </div>
        </div>

        <div style={{ display: "flex", position: "relative" }} />
      </div>
    ),
    {
      ...size,
    }
  );
}
