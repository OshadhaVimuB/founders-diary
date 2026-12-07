import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Brand mark on white, for iOS home screens
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
      }}
    >
      <svg width="104" height="108" viewBox="0 0 184 192">
        <rect width="48" height="192" rx="24" fill="#10a37f" />
        <path d="M72 0h16a96 96 0 0 1 0 192H72z" fill="#141414" />
      </svg>
    </div>,
    size,
  );
}
