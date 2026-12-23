import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** iPhone and iPad home-screen icon: the logo mark, full-bleed because iOS rounds the corners itself. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fdc003" }}>
        <svg width="150" height="150" viewBox="0 0 24 24">
          <path d="M8 8h8M8 12h5M8 16h8" stroke="#0b0b0c" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    ),
    size,
  );
}
