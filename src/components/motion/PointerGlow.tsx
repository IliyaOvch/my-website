"use client";

import { useEffect } from "react";

/**
 * One listener for the whole page: the .glow element under the pointer gets
 * --gx/--gy so its CSS can draw a soft light that follows the cursor.
 * Mouse/trackpad only; nothing runs for touch or reduced motion.
 */
export function PointerGlow() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      if (!last) return;
      // A [data-glow-host] (e.g. a card whose link overlay covers it) lights the .glow inside it.
      const hit = (last.target as Element | null)?.closest?.<HTMLElement>(".glow, [data-glow-host]");
      const el = hit?.matches(".glow") ? hit : hit?.querySelector<HTMLElement>(".glow");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${last.clientX - r.left}px`);
      el.style.setProperty("--gy", `${last.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);
  return null;
}
