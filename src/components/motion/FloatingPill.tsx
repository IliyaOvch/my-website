"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

/**
 * Frosted "See our work ↓" pill. Smooth-scrolls to the target section and
 * slides away once that section is on screen (comes back when you scroll up).
 */
export function FloatingPill({ targetId, label }: { targetId: string; label: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const io = new IntersectionObserver(
      ([entry]) => setHidden(entry.isIntersecting || entry.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [targetId]);

  return (
    <a
      href={`#${targetId}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={`fixed bottom-[18px] left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-[10px] border border-line bg-[var(--glass-soft)] px-4 py-2.5 text-sm font-medium text-fg shadow-lg shadow-black/20 backdrop-blur-md transition-[opacity,translate] duration-300 ease-precision motion-reduce:transition-none ${
        hidden ? "pointer-events-none translate-y-3 opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      {label}
      <Icon name="arrowDown" size={16} />
    </a>
  );
}
