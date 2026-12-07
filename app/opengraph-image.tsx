import { ImageResponse } from "next/og";

export const alt =
  "Founders Diary: seven AI board members review, debate and vote on your idea";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const seatColors = [
  "#6d28d9",
  "#0f766e",
  "#15803d",
  "#be123c",
  "#475569",
  "#c2410c",
  "#a16207",
];

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#ffffff",
        padding: 72,
        fontFamily: "sans-serif",
        color: "#141414",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <svg width="44" height="46" viewBox="0 0 184 192">
          <rect width="48" height="192" rx="24" fill="#10a37f" />
          <path d="M72 0h16a96 96 0 0 1 0 192H72z" fill="#141414" />
        </svg>
        <div style={{ fontSize: 34, letterSpacing: -0.8 }}>founders diary</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: 80,
            lineHeight: 1,
            letterSpacing: -2.4,
            maxWidth: 900,
          }}
        >
          Every founder deserves a board.
        </div>
        <div style={{ marginTop: 24, fontSize: 30, color: "#6b6b6b" }}>
          Seven AI seats review, debate and vote on your idea.
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {seatColors.map((c) => (
          <div
            key={c}
            style={{ width: 44, height: 44, borderRadius: 12, background: c }}
          />
        ))}
      </div>
    </div>,
    size,
  );
}
