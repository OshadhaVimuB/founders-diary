import { ImageResponse } from "next/og";
import { docBySlug, docs } from "@/lib/content/docs";

export const alt = "Founders Diary docs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return docs.map((d) => ({ slug: d.slug }));
}

// Doc title and group on the brand card
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const doc = docBySlug((await params).slug);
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
        <div style={{ fontSize: 34, letterSpacing: -0.8 }}>
          founders diary docs
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 28, color: "#10a37f" }}>
          {doc?.group ?? "Docs"}
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 76,
            lineHeight: 1.05,
            letterSpacing: -2.2,
            maxWidth: 1000,
          }}
        >
          {doc?.title ?? "Documentation"}
        </div>
        {doc && (
          <div
            style={{
              marginTop: 24,
              fontSize: 30,
              color: "#6b6b6b",
              maxWidth: 1000,
            }}
          >
            {doc.summary}
          </div>
        )}
      </div>
    </div>,
    size,
  );
}
