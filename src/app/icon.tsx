import { ImageResponse } from "next/og";

export const size = {
  width: 96,
  height: 96,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background:
            "linear-gradient(180deg, #342c4c 0%, #a6546a 36%, #f29b63 64%, #2b2128 64%, #2b2128 100%)",
          borderRadius: "21px",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <svg width="96" height="96" viewBox="0 0 64 64">
          <circle cx="32" cy="41" r="11.5" fill="#ff9e64" opacity="0.45" />
          <circle cx="32" cy="41" r="7.5" fill="#ffe3a8" />
          <rect y="41" width="64" height="23" fill="#2b2128" />
          <polygon points="28,41 36,41 58,64 6,64" fill="#c36d37" />
          <polygon points="29.6,41 34.4,41 50.5,64 13.5,64" fill="#221e26" />
          <polygon points="31.2,44.5 32.8,44.5 33.1,49.5 30.9,49.5" fill="#d8cfc4" />
          <polygon points="30.6,53.5 33.4,53.5 34.1,61.5 29.9,61.5" fill="#d8cfc4" />
          <path
            d="M8 27V12l6 9 6-9v15M26 27V12l11 15V12M43 27l6.5-15L56 27m-10.2-4.8h7.4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
