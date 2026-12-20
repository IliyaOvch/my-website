import Link from "next/link";
import { site } from "@/config/site";

/** Gold geometric mark + wordmark. The wordmark uses currentColor, so it crossfades with the theme. */
export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="var(--accent)" />
      <path d="M8 8h8M8 12h5M8 16h8" stroke="var(--accent-ink)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[15px] font-semibold tracking-tight text-fg transition-colors duration-300 ${className}`}
    >
      <LogoMark />
      <span>{site.name}</span>
    </Link>
  );
}
