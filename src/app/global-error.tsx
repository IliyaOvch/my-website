"use client";

import { site } from "@/config/site";

/** Last resort when the root layout itself fails. It gets no global CSS or fonts, so styles are inline. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          boxSizing: "border-box",
          textAlign: "center",
          background: "#0a0a0a",
          color: "#fafafa",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <title>{`Something went wrong | ${site.name}`}</title>
        <main>
          <h1 style={{ margin: 0, fontSize: 36, letterSpacing: "-0.025em" }}>Something went wrong.</h1>
          <p style={{ color: "#a3a3a3", margin: "16px 0 28px" }}>It&apos;s often temporary. Please try again.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ background: "#fff", color: "#18181b", border: 0, borderRadius: 8, padding: "12px 24px", font: "inherit", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
