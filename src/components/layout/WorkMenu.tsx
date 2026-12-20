"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { WorkCategory } from "./Header";

/**
 * Desktop "Work" item with a dropdown of project types.
 * "Work" stays a normal link; the chevron is a disclosure button (aria-expanded).
 * Opens on mouse hover or on click/Enter, closes on Escape, on leaving, or when focus moves away.
 */
export function WorkMenu({
  active,
  categories,
  total,
}: {
  active: boolean;
  categories: WorkCategory[];
  total: number;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const hoverOpen = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    // Small delay so moving the mouse diagonally into the panel doesn't close it.
    closeTimer.current = window.setTimeout(() => setOpen(false), 120);
  };

  return (
    <li
      ref={rootRef}
      className="relative"
      onPointerEnter={hoverOpen}
      onPointerLeave={hoverClose}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <div
        className={`flex items-center rounded-btn border transition-colors duration-200 ${
          open || active ? "border-line bg-line-soft" : "border-transparent"
        }`}
      >
        <Link
          href="/work"
          aria-current={active ? "page" : undefined}
          className={`py-1.5 pr-1 pl-3 text-sm font-medium transition-colors hover:text-fg ${open || active ? "text-fg" : "text-muted"}`}
          onClick={() => setOpen(false)}
        >
          Work
        </Link>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label="Project types"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex size-7 items-center justify-center rounded-btn text-muted hover:text-fg"
        >
          <Icon
            name="chevronDown"
            size={16}
            className={`transition-transform duration-200 ease-precision motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full left-1/2 z-50 w-60 -translate-x-1/2 pt-2"
      >
        <ul className="rounded-btn border border-line bg-bg p-1.5 shadow-xl shadow-black/30">
          <li>
            <Link
              href="/work"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-md px-3 py-2 text-sm text-fg hover:bg-line-soft"
            >
              All work{" "}
              <span className="text-xs text-muted tabular-nums">{total}</span>
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.value}>
              <Link
                href={`/work?category=${c.value}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-md px-3 py-2 text-sm text-muted hover:bg-line-soft hover:text-fg"
              >
                {c.label}{" "}
                <span className="text-xs tabular-nums">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
