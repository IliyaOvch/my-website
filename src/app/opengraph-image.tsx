import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "radial-gradient(circle at 80% 10%, #1f1f1f, #000 60%)",
          color: "#fafafa",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: "#fdc003" }} />
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>{site.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>
          <div>WEBSITES BUILT BY HAND.</div>
          <div style={{ color: "#fdc003" }}>BUILT TO PERFORM.</div>
        </div>
        <div style={{ fontSize: 30, color: "#a3a3a3" }}>{site.tagline}</div>
      </div>
    ),
    size,
  );
}
