"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { WorkMenu } from "./WorkMenu";

export type WorkCategory = { value: string; label: string; count: number };

const nav = [
  { href: "/work", label: "Work" },
  { href: "/pricing", label: "Pricing" },
  { href: "/start", label: "Start a project" },
] as const;

export function Header({ workCategories = [], total = 0 }: { workCategories?: WorkCategory[]; total?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu after navigating (state reset during render, no effect needed).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Escape closes the mobile menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-[var(--glass)] backdrop-blur-md transition-[background-color,border-color,backdrop-filter] duration-300 ease-precision">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {/* "Start a project" is the gold button on desktop, so it isn't repeated here. */}
            <WorkMenu active={isActive("/work")} categories={workCategories} total={total} />
            {nav.filter((item) => item.href !== "/start" && item.href !== "/work").map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="rounded-btn border border-transparent px-3 py-1.5 text-sm font-medium text-muted transition-colors duration-200 hover:border-line hover:bg-line-soft hover:text-fg aria-[current=page]:border-line aria-[current=page]:bg-line-soft aria-[current=page]:text-fg"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/start" className="btn btn-gold btn-sm hidden sm:inline-flex">
            Start a project
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-btn text-fg hover:bg-line-soft md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className="border-t border-line bg-bg md:hidden"
      >
        <ul className="container-x flex flex-col py-3">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="block rounded-btn px-2 py-3 text-base font-medium text-muted hover:bg-line-soft hover:text-fg aria-[current=page]:text-fg"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
