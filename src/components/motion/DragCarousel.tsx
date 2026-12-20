"use client";

import { useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

/**
 * Horizontal, scroll-snapping carousel you can drag with a mouse, swipe on touch,
 * scroll with arrow keys (when focused) or move with the prev/next buttons.
 */
export function DragCarousel({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-slide]");
    const amount = card ? card.offsetWidth + 16 : el.clientWidth * 0.8;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * amount, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div>
      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        className="flex cursor-grab touch-pan-y snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] select-none active:cursor-grabbing motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return; // touch uses native scrolling
          const el = track.current!;
          drag.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false };
          el.style.scrollSnapType = "none";
          el.style.scrollBehavior = "auto";
          el.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.active) return;
          const dx = e.clientX - d.startX;
          if (Math.abs(dx) > 3) d.moved = true;
          track.current!.scrollLeft = d.startScroll - dx;
        }}
        onPointerUp={(e) => {
          const el = track.current!;
          drag.current.active = false;
          el.style.scrollSnapType = "";
          el.style.scrollBehavior = "";
          if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        }}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
      >
        {children}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={() => step(-1)} className="btn btn-ghost btn-sm px-3" aria-label="Previous">
          <Icon name="arrowLeft" size={16} />
        </button>
        <button type="button" onClick={() => step(1)} className="btn btn-ghost btn-sm px-3" aria-label="Next">
          <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  );
}
