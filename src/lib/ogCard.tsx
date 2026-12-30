import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Link-preview card shared by the homepage and every project page. */
export function ogCard({ label, title, footer }: { label: string; title: string; footer: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#ffffff",
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(circle at 88% 12%, #4c1d95 0%, rgba(30,58,138,0.7) 28%, rgba(9,9,11,0) 58%)",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 8, color: "#ff5500" }}>{label}</div>
        <div
          style={{
            display: "flex",
            fontSize: Math.min(170, Math.floor(1700 / title.length)),
            letterSpacing: -5,
            lineHeight: 0.95,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "rgba(255,255,255,0.8)" }}>{footer}</div>
      </div>
    ),
    ogSize
  );
}
