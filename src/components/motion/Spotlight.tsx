"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Cursor spotlight: the .spot-tile nearest the pointer lights up fully, its
 * neighbours by half, and a soft glow tracks the cursor along the border.
 * Off on touch devices and for prefers-reduced-motion.
 */
export function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last: PointerEvent | null = null;
    const tiles = () => Array.from(root.querySelectorAll<HTMLElement>(".spot-tile"));

    const paint = () => {
      frame = 0;
      if (!last) return;
      const { clientX, clientY } = last;
      for (const t of tiles()) {
        const r = t.getBoundingClientRect();
        const d = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2));
        t.style.setProperty("--reveal", d < r.width * 0.8 ? "1" : d < r.width * 1.9 ? "0.5" : "0");
        t.style.setProperty("--mx", `${clientX - r.left}px`);
        t.style.setProperty("--my", `${clientY - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      last = null;
      for (const t of tiles()) t.style.setProperty("--reveal", "0");
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
