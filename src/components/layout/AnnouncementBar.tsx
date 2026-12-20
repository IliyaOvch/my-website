"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export const ANNOUNCE_KEY = "announce-closed-v1";

export function AnnouncementBar() {
  function close() {
    document.documentElement.classList.add("announce-closed");
    try {
      localStorage.setItem(ANNOUNCE_KEY, "1");
    } catch {
      /* storage unavailable: hide for this visit only */
    }
  }

  return (
    <div data-announcement className="force-dark relative bg-[var(--announce)] text-xs text-white">
      <div className="container-x flex min-h-9 items-center justify-center py-2 pr-10 text-center">
        <p>
          Now booking new projects.{" "}
          <Link href="/start" className="font-semibold underline underline-offset-2 hover:no-underline">
            Start yours →
          </Link>
        </p>
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Dismiss announcement"
        className="absolute top-1/2 right-3 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}
