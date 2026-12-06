import { ImageResponse } from "next/og";

export const alt =
  "Founders Diary: seven AI board members review, debate and vote on your idea";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dots = [
  [12, 5],
  [17.5, 6.47],
  [21.53, 10.5],
  [23, 16],
  [21.53, 21.5],
  [17.5, 25.53],
  [12, 27],
];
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
        background: "#f5f3ee",
        backgroundImage:
          "radial-gradient(circle at 80% 30%, #ffd9c2 0%, #f1dcff 30%, transparent 60%)",
        padding: 72,
        fontFamily: "sans-serif",
        color: "#121212",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <svg width="42" height="48" viewBox="0 0 28 32">
          <rect
            x="5"
            y="3.2"
            width="3.6"
            height="25.6"
            rx="1.8"
            fill="#121212"
          />
          {dots.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === 3 ? 2.6 : 2.2}
              fill={i === 3 ? "#ff5b24" : "#121212"}
            />
          ))}
        </svg>
        <div style={{ fontSize: 34, letterSpacing: -1.5 }}>founders diary</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: 80,
            lineHeight: 1,
            letterSpacing: -4,
            maxWidth: 900,
          }}
        >
          Every founder deserves a board.
        </div>
        <div style={{ marginTop: 24, fontSize: 30, color: "#5e5b55" }}>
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
