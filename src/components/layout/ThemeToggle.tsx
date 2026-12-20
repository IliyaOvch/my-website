"use client";

import { Icon } from "@/components/ui/Icon";

export const THEME_KEY = "theme";

/**
 * Flips html.light and remembers the choice. Both icons are rendered and
 * shown/hidden with CSS, so server and client markup always match.
 */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const nextLight = !root.classList.contains("light");
    root.classList.toggle("light", nextLight);
    try {
      localStorage.setItem(THEME_KEY, nextLight ? "light" : "dark");
    } catch {
      /* storage unavailable: the toggle still works for this visit */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between dark and light theme"
      className="relative inline-flex size-9 items-center justify-center rounded-btn text-muted transition-colors duration-300 hover:bg-line-soft hover:text-fg"
    >
      <Icon name="sun" className="absolute opacity-100 transition-opacity duration-300 light:opacity-0" />
      <Icon name="moon" className="absolute opacity-0 transition-opacity duration-300 light:opacity-100" />
    </button>
  );
}
