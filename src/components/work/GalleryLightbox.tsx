"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";

type Shot = { src: string; alt: string };

/**
 * Case study gallery: each image opens full-screen in a native <dialog>
 * (focus is trapped and Escape closes). Arrow keys, buttons and swipes move between shots.
 */
export function GalleryLightbox({ shots }: { shots: Shot[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (i: number, opener: HTMLButtonElement) => {
    openerRef.current = opener;
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + shots.length) % shots.length)), [shots.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => {
      setIndex(null);
      openerRef.current?.focus();
    };
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  const current = index === null ? null : shots[index];

  return (
    <>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {shots.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={(e) => open(i, e.currentTarget)}
            className="glow group relative cursor-zoom-in overflow-hidden rounded-card border border-line bg-card text-left transition-colors duration-200 hover:border-line-strong"
            data-testid="gallery-open"
          >
            <Image src={s.src} alt={s.alt} width={1600} height={1000} sizes="(min-width: 768px) 600px, 100vw" className="zoom-img w-full" />
            <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-btn border border-white/15 bg-black/60 px-2.5 py-1 text-xs text-white opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              <Icon name="search" size={14} /> View larger
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Image viewer"
        className="lightbox force-dark m-auto max-h-none max-w-none bg-transparent p-1.5 text-fg backdrop:bg-black/85 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) close(); // click on the backdrop
        }}
      >
        {current ? (
          <figure
            onTouchStart={(e) => {
              // One finger only, so pinch-to-zoom still works.
              swipeRef.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
            }}
            onTouchEnd={(e) => {
              const from = swipeRef.current;
              swipeRef.current = null;
              if (!from || shots.length < 2 || (window.visualViewport?.scale ?? 1) > 1) return;
              const dx = e.changedTouches[0].clientX - from.x;
              const dy = e.changedTouches[0].clientY - from.y;
              if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
            }}
            className="relative flex w-[min(92vw,1400px)] flex-col items-center gap-3"
          >
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              width={1600}
              height={1000}
              sizes="92vw"
              className="lightbox-img max-h-[80vh] w-auto rounded-card border border-line object-contain"
            />
            <figcaption className="flex w-full items-center justify-between gap-4 text-sm text-muted">
              <span aria-live="polite">
                {current.alt} <span className="tabular-nums">({(index ?? 0) + 1} of {shots.length})</span>
              </span>
              <span className="flex shrink-0 gap-2">
                {shots.length > 1 ? (
                  <>
                    <button type="button" className="btn btn-ghost h-9 px-3" onClick={() => step(-1)} aria-label="Previous image">
                      <Icon name="arrowLeft" size={16} />
                    </button>
                    <button type="button" className="btn btn-ghost h-9 px-3" onClick={() => step(1)} aria-label="Next image">
                      <Icon name="arrowRight" size={16} />
                    </button>
                  </>
                ) : null}
                <button type="button" className="btn btn-primary h-9 px-3" onClick={close} aria-label="Close image viewer" autoFocus>
                  <Icon name="close" size={16} />
                </button>
              </span>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </>
  );
}
