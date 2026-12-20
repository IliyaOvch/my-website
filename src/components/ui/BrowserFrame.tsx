import type { ReactNode } from "react";

/** Rounded 16px card with a minimal browser bar. Children are the "screen". */
export function BrowserFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-card border border-line bg-card ${className}`}>
      <div className="flex h-7 items-center gap-1.5 border-b border-line px-3" aria-hidden="true">
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
      </div>
      <div className="relative overflow-hidden">{children}</div>
    </div>
  );
}
