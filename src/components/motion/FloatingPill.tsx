"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

/**
 * Frosted "See our work ↓" pill. Smooth-scrolls to the target section.
 * Shown only while the top of the page (the hero) is in view, so it never covers
 * body text; it slides away as you scroll and comes back at the top.
 */
export function FloatingPill({ targetId, label }: { targetId: string; label: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!document.getElementById(targetId)) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      setHidden(window.scrollY > window.innerHeight * 0.35);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [targetId]);

  return (
    <a
      href={`#${targetId}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={`force-dark fixed bottom-[18px] left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-[10px] border border-line bg-[var(--glass-soft)] px-4 py-2.5 text-sm font-medium text-fg shadow-lg shadow-black/20 backdrop-blur-md transition-[opacity,translate] duration-300 ease-precision motion-reduce:transition-none ${
        hidden ? "pointer-events-none translate-y-3 opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      {label}
      <Icon name="arrowDown" size={16} />
    </a>
  );
}
