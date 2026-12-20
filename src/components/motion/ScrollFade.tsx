"use client";

import { useEffect } from "react";

/**
 * Scroll-linked reveal: every [data-scroll-fade] element fades from ~0.35 to 1
 * as it moves into view. Opacity follows scroll position (not a one-shot).
 * Skipped entirely for prefers-reduced-motion. Starts on the first scroll, so
 * nothing is dimmed on load (text below the fold keeps full contrast).
 */
export function ScrollFade() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fades = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-fade]"));
    if (!fades.length) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const h = window.innerHeight;
      for (const el of fades) {
        const top = el.getBoundingClientRect().top;
        el.style.opacity = String(Math.min(1, Math.max(0.35, (h - top) / (h * 0.45))));
      }
    };
    let started = false;
    const onScroll = () => {
      if (!started) {
        started = true;
        for (const el of fades) el.style.transition = "opacity .15s linear";
      }
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      for (const el of fades) {
        el.style.opacity = "";
        el.style.transition = "";
      }
    };
  }, []);

  return null;
}
